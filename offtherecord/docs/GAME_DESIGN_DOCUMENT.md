# Game design document: WorldSwerve

The game is called **WorldSwerve** (owner, 2026-12-16). The folder, Vercel project and code still say
`offtherecord`; "Off the record" lives on as the once-a-game secret move.

## Core loop
Cold open (title card over the map) → choose your player (face-off against the counterpart) → intel briefing →
3 to 5 calls. Each call: a crisis card with a portrait, 2 to 4 big action tiles (verb, odds, what it puts out,
locks), optional intel, Off the Record or your special → the consequence sequence plays out on the map (odds roll,
your move, backfires, rivals responding, butterflies from earlier calls, fires) → … → ending → front page with the
world you made and the endings you've found → replay with another character or chase another ending.

## The game screen (2026-12-17 redesign: "make the player play, not read")
- **Full screen, no site chrome.** HUD on top (pause, decision pips, intel, fires, Chaos clock, mute), LED meters,
  the world map in the middle, the table (crisis card, tiles, commit bar) at the bottom.
- **World map.** Natural Earth 110m (public domain), projected at build time (`scripts/build-map.ts` →
  `src/content/world-map.ts`). Each scenario has a `theater` (the view box), actors (named groups of countries with a
  leader portrait) whose colour shows their stance towards you, hotspots and a "you are here" marker. Tap an actor
  to see its stance, what it cares about and its leader.
- **Verbs.** Every choice has a verb (negotiate, bluff, threaten, ally, leak, pressure, statement, conceal,
  manipulate, act) shown as an icon tile; the commit button says the verb.
- **Odds.** Some moves are gambles: `chance = clamp(base + (trait − 50)/100, 0.1, 0.9)`, rolled from the seed with
  key `odds:<round>`. Failure applies `fail` effects, result text, flags and sway. The roll is animated as a needle.
- **Actors and stance.** Stance 0 to 100. It moves through what the actor `cares` about (stat → weight) and through
  direct `sway` from a choice or event. Actors whose countries are all the player's home are left out; the
  player's home countries are removed from shared actors.
- **Reactions.** Rivals act on their own between calls when their condition holds: at most one per gap, each once.
  They show as "X RESPONDS" with the leader's portrait and change stats and stance.
- **Intel.** 2 tokens a game (3 if Strategy ≥ 75). Spending one on a call shows each tile's exact effects and
  stance swings instead of dots. Recorded in the moves so the server can replay it.
- **Chaos clock.** Chaos scenarios set a `timer` (seconds per call). Run out and you freeze: the scenario's `freeze`
  effects land instead of a move.
- **Fires.** Chaos events can light a fire (`label`, `penalty`); every burning fire hits the stats each gap until a
  choice that `douse`s it is played. Tiles show "Puts out …"; the HUD flame lists what's burning.
- **Unlocks.** Hard scenarios open at level 2 (Strategist); the Daily Crisis is never locked.
- **Results.** The front page, then "The world you made" (final map, each actor's start → end stance), "How you got
  here" (every move and what followed from it, including butterflies from earlier calls) and the endings found
  (locked ones show a teaser).
- **Conspiracy board.** A light table: draggable red strings between pinned evidence cards (or tap pin, tap pin),
  field-work leads, an interview room with portraits and typed answers, a lab scan with a stamp, and "Make the call"
  with exhibit pins. Every action costs an hour from the deadline.
- **Sound.** Synthesised in the browser (Web Audio), no audio files; mute is remembered.

## World variables
Each scenario defines 3 to 5 stats, 0 to 100, with which end is good (`high`, `low`, or `mid` = the middle is best),
a score weight and tags (`public`, `diplomacy`, `tech`, `economy`, `chaos`). Meters show green/amber/red by how good the
reading is for you, not by the raw number.

## Effects
- **Immediate:** a choice's `effects`. Positive effects scale by the choice's trait: ×(0.6 + trait/100 × 0.8).
- **Delayed (butterfly):** a choice can `schedule` an event N decisions later, with an optional chance rolled from the
  run's seed. Events can have conditions checked when they fire.
- **Conditional:** beats, choices (`requires`), events and endings use a small condition language: stats, flags,
  character, trait, relation (rival/ally/neutral to the counterpart), earlier picks, leaked, wildcard count.
- **Character-specific:** exclusive options, per-character copy (`bodyBy`, `resultBy`), counterpart per character.
- **Wildcards:** between decisions, a seeded roll (base chance + Chaos stat) may fire a random event from the pool.

## Off the record
Once per game. The chosen move's effects on `public` stats are held back. Two decisions later a seeded leak check
runs (40% + scenario chaos/250 + your Chaos trait/500). Leak: the held-back negatives land doubled plus −8 on public
stats, logged as "OFF THE RECORD · LEAKED". No leak: the hidden effects are dropped, logged as "BURIED". Putin's
Plausible Deniability means his never leak.

## Characters and abilities
| Character | Ability | Kind |
| --- | --- | --- |
| Donald Trump | The Deal: good effects of this move land twice | amplify |
| Xi Jinping | The Long View: see every option's hidden delayed consequences | foresight |
| Vladimir Putin | Plausible Deniability: off-the-record never leaks (always on) | deniable |
| Kim Jong Un | State TV Exclusive: force a wildcard now | wildcard |
| Volodymyr Zelenskyy | Address the World: hits to approval/trust become gains | spin |
| Benjamin Netanyahu | Coalition Math: this move's bad effects don't happen | shield |
| Narendra Modi | Strategic Autonomy: halve everything, cancel delayed consequences | hedge |
| Emmanuel Macron | Château Summit: diplomacy gains double, losses vanish | summit |
| Jensen Huang | Compute Surge: +10 to every tech and economy stat | surge |
| Elon Musk | Post It Anyway: coin flip, effects double or vanish | gamble |

Traits (0 to 100, invented for the game): Influence, Negotiation, Risk tolerance, Public perception, Economic
leverage, Strategy, Chaos potential. Each character lists rivals and allies; the counterpart in a scenario decides
the relation, which unlocks or locks options and copy. Art is an original halftone silhouette (hair, outfit,
glasses, beard, rim-light colour), never a photo or likeness.

## Determinism and randomness
Every random thing comes from `roll(seed, key)`: an order-independent hash of the run's seed and a named key. Same
scenario + character + seed + moves = same game, which is what lets the server replay and check every score.
Daily Crisis seeds come from the date.

## Endings and scoring
Endings are checked in order; the last has no condition (the fallback). Each has a tone (triumph, pyrrhic,
stalemate, disaster, absurd), a splash headline, a body, a bonus and a teaser shown to players who haven't seen it.

| Mode | Score |
| --- | --- |
| What If? | average weighted stat quality × 6, −40 per scored stat left in the red, + ending bonus |
| Chaos | absurdity points + Chaos stat × 3 + 60 per wildcard + average quality × 2 + secret objective + ending bonus |
| Conspiracy | ending bonus + 60 per solid exhibit cited − 80 per planted/misleading exhibit + 30 per connection + 20 per action left |

## Conspiracy engine
Budget of 7 to 8 actions. Lead, question, and lab check cost 1; connecting two pieces of evidence is free (a wrong
connection is a "dead end"). Evidence credibility (confirmed, strong, weak, anonymous, misleading, planted) is hidden
until you lab-check it. The Truth Meter for a chosen theory starts at 20; unchecked supporting evidence adds 6;
checked evidence adds its real weight (confirmed +18 … planted −15); connections add their strength. It describes
your evidence, not reality. The call is a theory plus 1 to 3 exhibits; endings depend on theory, how many cited
exhibits are solid, whether any is tainted, and connections. After the call the real story is revealed.

## Balance (from `scripts/balance.ts`, every path × every character × several seeds)
Every ending in every scenario is reachable; no ending takes more than about 60% of runs. Rare endings (for example
Billionaire "king" ~0.5%, Leader Swap "nobody" ~0.1%) are deliberate. Tests fail if an ending becomes unreachable or
dominant (>65%), or if any case can't be solved within its budget.

## Content rules for writers (built-in, admin and player scenarios)
- Satire, clearly fictional; real public figures only in What If? and Chaos, never accused of real crimes; no
  invented quotes framed as real; no fake "leaked" documents presented as authentic.
- Conspiracy cases use invented people, companies and documents only.
- Every scenario passes `validateScenario` (3+ stats, 3 to 5 rounds, 2 to 4 choices with at least 2 open to everyone,
  effects within ±40, 3+ endings with a final fallback, Chaos has a chaos stat, cases solvable within budget).
- Player scenarios use a narrower builder (three world templates, effects ±20, 3 to 5 decisions, 3 to 4 endings,
  optional one-step delayed consequence), an automatic content filter and human approval.
