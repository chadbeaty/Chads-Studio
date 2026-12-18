#!/usr/bin/env python3
"""Kie.ai client for the video studio: upload references, make images and clips, download results.

The API key is never stored in files. In a cloud session the network proxy adds it to requests
for api.kie.ai and kieai.redpandaai.co (saved once as a network secret). Elsewhere set KIE_API_KEY.

Commands
  kie.py balance
  kie.py upload FILE [FILE ...]               -> prints a public URL per file (Kie deletes them after 24 h)
  kie.py batch JOBS.json --out DIR             -> DRY RUN: checks every prompt, shows what would be sent
  kie.py batch JOBS.json --out DIR --live      -> runs every job at once, waits, downloads into DIR
  kie.py raw MODEL INPUT.json --out DIR --name NAME   -> any Kie model, input passed as-is
  kie.py status TASK_ID

A jobs file is a list like:
  [{"name": "hook-321", "kind": "video", "model": "kling4-ref",
    "prompt": "...", "refs": ["refs/product.png", "refs/cast.png"],
    "duration": 5, "aspect": "9:16", "resolution": "1080p", "count": 2},
   {"name": "product-ref", "kind": "image", "model": "nano-banana-pro",
    "prompt": "...", "refs": ["competitor.png"], "aspect": "1:1", "resolution": "2K", "count": 2}]
"prompt_file" may replace "prompt". Local ref paths are uploaded; http(s) URLs are used as-is.
Outputs are saved as NAME_01.ext, NAME_02.ext ... and every task is logged to DIR/kie-log.jsonl.
"""
import argparse, base64, json, mimetypes, os, re, sys, time, hashlib, pathlib, threading
from concurrent.futures import ThreadPoolExecutor
import requests

API = "https://api.kie.ai"
UPLOAD = "https://kieai.redpandaai.co"
# Placeholder: in a cloud session the proxy swaps in the saved key.
KEY = os.environ.get("KIE_API_KEY") or "proxy-injected"
H = {"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"}
CACHE = pathlib.Path(os.environ.get("KIE_UPLOAD_CACHE", pathlib.Path.home() / ".cache/kie-uploads.json"))

# Short names -> how to build each model's input. Add models here when Kie adds them.
MODELS = {
    # images (reference images, product box, cast)
    "nano-banana-pro": dict(id="nano-banana-pro", kind="image"),
    "nano-banana-edit": dict(id="google/nano-banana-edit", kind="image"),
    # video from reference images (product + cast), no start frame needed
    "kling4-ref": dict(id="kling-4.0/reference-to-video", kind="video"),
    "h3-ref": dict(id="minimax-h3/reference-to-video", kind="video"),
    # video from a start frame
    "kling45-i2v": dict(id="kling-4.5-preview/image-to-video", kind="video"),
    # upscale an existing clip (only if a keeper came out soft)
    "topaz-upscale": dict(id="topaz/video-upscale", kind="video"),
}

_rate_lock = threading.Lock()
_recent = []


def _rate_limit():
    """Kie allows 20 new tasks per 10 s per account; stay under it."""
    with _rate_lock:
        while True:
            now = time.time()
            _recent[:] = [t for t in _recent if now - t < 10]
            if len(_recent) < 18:
                _recent.append(now)
                return
            time.sleep(0.5)


def _check(r):
    r.raise_for_status()
    j = r.json()
    code = j.get("code")
    if code not in (200, None) or j.get("success") is False:
        hint = {401: "key missing or wrong (save it as a network secret for this host)",
                402: "not enough Kie credits: top up at kie.ai",
                429: "too many requests, slow down",
                422: "a field is wrong for this model"}.get(code, "")
        raise RuntimeError(f"Kie error {code}: {j.get('msg')} {hint}".strip())
    return j


def balance():
    return _check(requests.get(f"{API}/api/v1/chat/credit", headers=H, timeout=30))["data"]


def _load_cache():
    try:
        return json.loads(CACHE.read_text())
    except Exception:
        return {}


def upload(path):
    """Upload a local file once per 20 hours (Kie deletes uploads after 24 h)."""
    p = pathlib.Path(path)
    data = p.read_bytes()
    digest = hashlib.sha256(data).hexdigest()
    cache = _load_cache()
    hit = cache.get(digest)
    if hit and time.time() - hit["t"] < 20 * 3600:
        return hit["url"]
    mime = mimetypes.guess_type(p.name)[0] or "application/octet-stream"
    if len(data) < 8 * 1024 * 1024:
        body = {"base64Data": f"data:{mime};base64," + base64.b64encode(data).decode(),
                "uploadPath": "video-studio", "fileName": f"{digest[:12]}-{p.name}"}
        j = _check(requests.post(f"{UPLOAD}/api/file-base64-upload", headers=H, json=body, timeout=120))
    else:
        hh = {"Authorization": H["Authorization"]}
        with open(p, "rb") as fh:
            j = _check(requests.post(f"{UPLOAD}/api/file-stream-upload", headers=hh, timeout=600,
                                     files={"file": (p.name, fh, mime)},
                                     data={"uploadPath": "video-studio", "fileName": f"{digest[:12]}-{p.name}"}))
    url = j["data"]["downloadUrl"]
    cache[digest] = {"url": url, "t": time.time()}
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache))
    return url


def _url(ref, base):
    if str(ref).startswith(("http://", "https://")):
        return ref
    p = pathlib.Path(ref)
    if not p.is_absolute():
        p = base / p
    return upload(p)


def build_input(job, base):
    m = MODELS.get(job["model"], dict(id=job["model"], kind=job.get("kind", "video")))
    prompt = job.get("prompt") or (base / job["prompt_file"]).read_text()
    refs = [_url(r, base) for r in job.get("refs", [])]
    mid = m["id"]
    if mid == "nano-banana-pro":
        inp = dict(prompt=prompt, image_input=refs, aspect_ratio=job.get("aspect", "1:1"),
                   resolution=job.get("resolution", "2K"), output_format="png")
    elif mid == "google/nano-banana-edit":
        inp = dict(prompt=prompt, image_urls=refs, aspect_ratio=job.get("aspect", "1:1"), output_format="png")
    elif mid == "kling-4.0/reference-to-video":
        inp = dict(prompt=prompt, image_urls=refs, duration=int(job.get("duration", 5)),
                   resolution=job.get("resolution", "1080p"), aspect_ratio=job.get("aspect", "9:16"))
    elif mid == "minimax-h3/reference-to-video":
        inp = dict(prompt=prompt, reference_image_urls=refs, duration=int(job.get("duration", 6)),
                   resolution=job.get("resolution", "2K"), aspect_ratio=job.get("aspect", "9:16"))
    elif mid == "kling-4.5-preview/image-to-video":
        inp = dict(prompt=prompt, first_frame_url=refs[0], resolution=job.get("resolution", "1080p"),
                   duration=int(job.get("duration", 5)))
        if len(refs) > 1:
            inp["last_frame_url"] = refs[1]
    elif mid == "topaz/video-upscale":
        inp = dict(video_url=refs[0], upscale_factor=str(job.get("factor", "2")))
    else:  # any other model: pass "input" through, with refs available as {"refs"}
        inp = dict(job.get("input", {}))
        if refs and "refs_field" in job:
            inp[job["refs_field"]] = refs
        if "prompt" in job or "prompt_file" in job:
            inp.setdefault("prompt", prompt)
    inp.update(job.get("extra", {}))
    return mid, m.get("kind", job.get("kind", "video")), inp


LIMITS = {"kling-4.0/reference-to-video": 8000, "minimax-h3/reference-to-video": 7000,
          "nano-banana-pro": 20000, "google/nano-banana-edit": 5000, "kling-4.5-preview/image-to-video": 52000}
STOP = {"the", "any", "and", "for", "with", "its", "his", "her", "their", "that", "this", "not", "put", "add", "on"}
NEG = re.compile(r"(?:^|\n|\.\s)\s*(?:-\s*)?(?:banned:|do not (?:add|put|show|include|change|use)|don't|never|no |without )([^.\n]*)", re.I)


def lint(job, mid, prompt):
    """Catch prompt mistakes before credits are spent. Returns (errors, warnings)."""
    errors, warns = [], []
    left = re.findall(r"\{[a-z_]+\}", prompt)
    if left:
        errors.append(f"unfilled slots {sorted(set(left))}")
    n_refs = len(job.get("refs", []))
    used = {int(x) for x in re.findall(r"@image_(\d+)", prompt)}
    if used and max(used) > n_refs:
        errors.append(f"prompt names @image_{max(used)} but only {n_refs} refs are attached")
    if mid == "kling-4.0/reference-to-video" and n_refs and not used:
        warns.append("refs attached but the prompt never names @image_1..: the model may ignore them")
    if len(prompt) > LIMITS.get(mid, 10 ** 9):
        errors.append(f"prompt is {len(prompt)} characters; {mid} allows {LIMITS[mid]}")
    # banned item that the prompt also asks for, e.g. "no logo on the hub caps" + "silver hub caps"
    banned_spans = [(m.start(1), m.end(1)) for m in NEG.finditer(prompt)]
    positive = prompt
    for a, b in reversed(banned_spans):
        positive = positive[:a] + " " + positive[b:]
    positive = positive.lower()
    for a, b in banned_spans:
        for item in re.split(r",|;| or | and |/", prompt[a:b].lower()):
            item = re.sub(r"^\s*(any|the|a|an|extra|other)\s+", "", item.strip()).strip(" .")
            words = [w for w in re.findall(r"[a-z]+", item) if len(w) > 2 and w not in STOP]
            if len(words) >= 2 and " ".join(words[-2:]) in positive:
                errors.append(f"contradiction: bans '{item}' but also asks for '{' '.join(words[-2:])}'")
    return errors, warns


def create(model_id, inp):
    _rate_limit()
    j = _check(requests.post(f"{API}/api/v1/jobs/createTask", headers=H,
                             json={"model": model_id, "input": inp}, timeout=60))
    return j["data"]["taskId"]


def status(task_id):
    return _check(requests.get(f"{API}/api/v1/jobs/recordInfo", headers=H,
                               params={"taskId": task_id}, timeout=30))["data"]


def wait(task_id, timeout=1800):
    delay, t0 = 3, time.time()
    while True:
        d = status(task_id)
        if d.get("state") == "success":
            return d
        if d.get("state") == "fail":
            raise RuntimeError(f"task {task_id} failed: {d.get('failCode')} {d.get('failMsg')}")
        if time.time() - t0 > timeout:
            raise TimeoutError(f"task {task_id} still {d.get('state')} after {timeout}s")
        time.sleep(delay)
        delay = min(delay * 1.4, 20)


def download(url, dest):
    with requests.get(url, stream=True, timeout=300) as r:
        r.raise_for_status()
        with open(dest, "wb") as fh:
            for chunk in r.iter_content(1 << 20):
                fh.write(chunk)


def _log(out, rec):
    with open(out / "kie-log.jsonl", "a") as fh:
        fh.write(json.dumps(rec) + "\n")


def run_one(job, idx, out, base):
    name = f"{job['name']}_{idx:02d}"
    try:
        mid, kind, inp = build_input(job, base)
        tid = create(mid, inp)
        print(f"started {name} ({mid}) task {tid}", flush=True)
        d = wait(tid, timeout=job.get("timeout", 2400))
        urls = json.loads(d["resultJson"]).get("resultUrls", [])
        saved = []
        for k, u in enumerate(urls):
            ext = pathlib.Path(u.split("?")[0]).suffix or (".png" if kind == "image" else ".mp4")
            dest = out / (f"{name}{ext}" if k == 0 else f"{name}-{k + 1}{ext}")
            download(u, dest)
            saved.append(str(dest))
        _log(out, dict(name=name, model=mid, task=tid, credits=d.get("creditsConsumed"),
                       seconds=d.get("costTime"), files=saved, t=time.time()))
        print(f"saved {name}: {', '.join(saved)} ({d.get('creditsConsumed')} credits)", flush=True)
        return dict(name=name, ok=True, files=saved, credits=d.get("creditsConsumed") or 0)
    except Exception as e:  # keep the rest of the batch going
        _log(out, dict(name=name, error=str(e), t=time.time()))
        print(f"FAILED {name}: {e}", flush=True)
        return dict(name=name, ok=False, error=str(e), credits=0)


def check(jobs, base):
    """Dry run: lint every prompt and show what would be sent. Nothing is uploaded or charged."""
    bad = 0
    for j in jobs:
        m = MODELS.get(j.get("model", "magi_2"), dict(id=j.get("model", "magi_2")))
        prompt = j.get("prompt") or (base / j["prompt_file"]).read_text()
        errors, warns = lint(j, m["id"], prompt)
        flag = "FIX" if errors else ("CHECK" if warns else "OK")
        print(f"[{flag}] {j['name']} x{j.get('count', 1)}  {m['id']}  refs={len(j.get('refs', []))}  "
              f"{len(prompt)} chars")
        for e in errors:
            print(f"    error: {e}")
        for w in warns:
            print(f"    warning: {w}")
        bad += bool(errors)
    total = sum(int(j.get("count", 1)) for j in jobs)
    print(f"\nDRY RUN: {total} generations, nothing sent. "
          + ("Fix the errors above, then add --live." if bad else "Add --live to fire."))
    return bad == 0


def batch(jobs, out, base):
    out.mkdir(parents=True, exist_ok=True)
    work = [(j, i + 1) for j in jobs for i in range(int(j.get("count", 1)))]
    with ThreadPoolExecutor(max_workers=min(24, len(work) or 1)) as ex:
        results = list(ex.map(lambda w: run_one(w[0], w[1], out, base), work))
    ok = sum(r["ok"] for r in results)
    credits = sum(float(r["credits"] or 0) for r in results)
    print(f"\ndone: {ok}/{len(results)} saved in {out}, {credits:g} credits (about ${credits * 0.005:.2f})")
    for r in results:
        if not r["ok"]:
            print(f"  failed: {r['name']}: {r['error']}")
    return results


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("balance")
    u = sub.add_parser("upload"); u.add_argument("files", nargs="+")
    b = sub.add_parser("batch"); b.add_argument("jobs"); b.add_argument("--out", required=True)
    b.add_argument("--live", action="store_true", help="actually generate (default is a dry run)")
    b.add_argument("--skip-lint", action="store_true", help="fire even if the checker found problems")
    r = sub.add_parser("raw"); r.add_argument("model"); r.add_argument("input")
    r.add_argument("--out", required=True); r.add_argument("--name", default="raw")
    s = sub.add_parser("status"); s.add_argument("task")
    a = ap.parse_args()
    if a.cmd == "balance":
        c = balance()
        print(f"{c} credits (about ${float(c) * 0.005:.2f})")
    elif a.cmd == "upload":
        for f in a.files:
            print(f, upload(f))
    elif a.cmd == "batch":
        p = pathlib.Path(a.jobs)
        jobs, base = json.loads(p.read_text()), p.parent.resolve()
        passed = check(jobs, base)
        if not a.live:
            sys.exit(0 if passed else 1)
        if not passed and not a.skip_lint:
            sys.exit("Not firing: fix the errors above (or add --skip-lint).")
        res = batch(jobs, pathlib.Path(a.out), base)
        sys.exit(0 if all(x["ok"] for x in res) else 1)
    elif a.cmd == "raw":
        out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
        job = dict(name=a.name, model=a.model, input=json.loads(pathlib.Path(a.input).read_text()))
        res = run_one(job, 1, out, pathlib.Path(".").resolve())
        sys.exit(0 if res["ok"] else 1)
    elif a.cmd == "status":
        print(json.dumps(status(a.task), indent=2))


if __name__ == "__main__":
    main()
