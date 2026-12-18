#!/usr/bin/env python3
"""Higgsfield helper for the video studio: turn jobs.json into Higgsfield batch requests, then save the results.

Higgsfield is a connector (no key). Claude makes the calls with the Higgsfield tools; this script does the
bookkeeping around them so nothing is retyped by hand.

  1. Check prompts first:  python3 kie.py batch jobs.json --out clips/     (dry run, sends nothing)
  2. Upload refs:          media_upload -> curl PUT -> media_confirm, then write refs/media.json:
                           {"refs/product.png": "<media id>", "refs/cast.png": "<media id>"}
  3. Plan:                 python3 hf.py plan jobs.json --media refs/media.json --out clips/
                           -> clips/hf-requests.json (groups of <= 12) and a credit estimate
  4. Quote + yes:          estimate_video_cost on one request (count = copies) to confirm the price, tell the
                           owner the total, get a yes. Then generate_video_batch once per group.
  5. Wait:                 jobs_wait (groups of <= 12) until all terminal; save each reply to clips/hf-wait-N.json
  6. Save:                 python3 hf.py fetch clips/hf-wait-*.json --plan clips/hf-requests.json --out clips/
                           -> NAME_01.mp4, NAME_02.mp4 ... plus clips/hf-log.jsonl

Jobs use the same file as kie.py. Extra fields for Higgsfield: "model" (default "magi_2"), "audio" (default
false: our edit lays the song over everything), "start": "refs/x.png" to open on an exact picture (MAGI-2 can't
mix a start frame with reference images).
"""
import argparse, json, pathlib, re, sys, time, urllib.request

DEFAULT_MODEL = "magi_2"
# Credits per second, from Higgsfield quotes (2026-12-18: 5 s = 12.5, 8 s = 20, audio on or off the same).
RATE = {"magi_2": 2.5}
KIE_MODELS = {"nano-banana-pro", "nano-banana-edit", "kling4-ref", "h3-ref", "kling45-i2v", "topaz-upscale"}


def load(path):
    return json.loads(pathlib.Path(path).read_text())


def prompt_of(job, base):
    text = job.get("prompt") or (base / job["prompt_file"]).read_text()
    # Kling-style "@image_2" -> plain words other models understand.
    return re.sub(r"@image_(\d+)", r"reference image \1", text)


def plan(args):
    jobs, base = load(args.jobs), pathlib.Path(args.jobs).parent
    media = load(args.media) if args.media else {}
    out = pathlib.Path(args.out); out.mkdir(parents=True, exist_ok=True)
    items, names, missing, credits, unknown = [], {}, set(), 0.0, set()
    for job in jobs:
        if job.get("kind") == "image":
            continue
        model = job.get("model") or DEFAULT_MODEL
        if model in KIE_MODELS:  # a Kie short name in the file: use the Higgsfield default instead
            model = DEFAULT_MODEL
        params = dict(model=model, prompt=prompt_of(job, base), duration=int(job.get("duration", 5)),
                      aspect_ratio=job.get("aspect", "9:16"), generate_audio=bool(job.get("audio", False)))
        medias = []
        if job.get("start"):
            medias.append(dict(value=media.get(job["start"], job["start"]), role="start_image"))
            if job.get("refs"):
                print(f"note: {job['name']} has a start frame, so its {len(job['refs'])} reference images are left out")
        else:
            for ref in job.get("refs", []):
                medias.append(dict(value=media.get(ref, ref), role="image_references"))
        for m in medias:
            if not re.fullmatch(r"[0-9a-fA-F-]{36}", m["value"]):
                missing.add(m["value"])
        if medias:
            params["medias"] = medias
        for k in range(int(job.get("count", 1))):
            idx = len(items)
            items.append(dict(index=idx, params=params))
            names[idx] = f"{job['name']}_{k + 1:02d}"
        if model in RATE:
            credits += RATE[model] * params["duration"] * int(job.get("count", 1))
        else:
            unknown.add(model)
    groups = [items[i:i + 12] for i in range(0, len(items), 12)]
    dest = out / "hf-requests.json"
    dest.write_text(json.dumps(dict(groups=groups, names=names), indent=1))
    print(f"{len(items)} clips in {len(groups)} group(s) -> {dest}")
    if missing:
        print("NOT READY: upload these and add them to the media file first: " + ", ".join(sorted(missing)))
    est = f"about {credits:g} Higgsfield credits"
    if unknown:
        est += f" (plus {', '.join(sorted(unknown))}: quote with estimate_video_cost)"
    print(f"Estimate: {est}. Confirm with estimate_video_cost before asking the owner.")
    return 1 if missing else 0


def urls_in(obj):
    found = []
    if isinstance(obj, str):
        if re.match(r"https?://", obj) and re.search(r"\.(mp4|mov|webm)(\?|$)", obj, re.I):
            found.append(obj)
    elif isinstance(obj, dict):
        for v in obj.values():
            found += urls_in(v)
    elif isinstance(obj, list):
        for v in obj:
            found += urls_in(v)
    return found


def fetch(args):
    names = {int(k): v for k, v in load(args.plan)["names"].items()}
    out = pathlib.Path(args.out); out.mkdir(parents=True, exist_ok=True)
    jobs = []
    for f in args.results:
        data = load(f)
        jobs += data.get("jobs", data) if isinstance(data, dict) else data
    ok = bad = 0
    with open(out / "hf-log.jsonl", "a") as log:
        for j in jobs:
            idx = j.get("index")
            name = names.get(idx, f"clip-{idx}")
            urls = urls_in(j)
            if not urls:
                print(f"no video for {name}: {j.get('status')} {j.get('error', '')}".strip())
                bad += 1
                continue
            dest = out / f"{name}.mp4"
            urllib.request.urlretrieve(urls[0], dest)
            log.write(json.dumps(dict(name=name, job=j.get("job_id"), file=str(dest), t=time.time())) + "\n")
            print(f"saved {dest}")
            ok += 1
    print(f"{ok} saved, {bad} missing")
    return 1 if bad else 0


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("plan"); a.add_argument("jobs"); a.add_argument("--media"); a.add_argument("--out", default="clips")
    b = sub.add_parser("fetch"); b.add_argument("results", nargs="+"); b.add_argument("--plan", required=True)
    b.add_argument("--out", default="clips")
    args = p.parse_args()
    sys.exit(plan(args) if args.cmd == "plan" else fetch(args))


if __name__ == "__main__":
    main()
