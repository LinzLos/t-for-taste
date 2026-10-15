# t no. 2 · The Short List — decision log

Per `docs/build-log/README.md`: **who, what, why.** The series argues that taste is a set of
decisions, so a log that attributes every decision to Lindsay would be a lie that makes the argument
worthless. This one separates three things:

- **Hers** — she decided it, often against what the agent proposed.
- **Proposed, accepted** — the agent put it forward, she took it or amended it.
- **Agent, unreviewed** — the agent decided it without asking, because it sat below the line where it
  would have stopped to ask. These are the ones to know about before describing this work as design
  judgement. Several of them are load-bearing.

Written 2026-10-14 from the session record, so the attributions are contemporaneous rather than
reconstructed. `t no. 1` has no log; anything written for it later would be reconstruction and should
say so.

---

## Hers

| What | Why |
|---|---|
| **Transcribe for real, and name where the audio goes.** Chosen from three framed options, against the agent's lean toward not transcribing at all. | t no. 1 promises it never writes down what you say. She took the option that breaks that promise deliberately and pays for it with a standing disclosure, rather than the safer option that kept the promise by doing less. |
| **The model indicator is parked.** | "Slim scope that looks and behaves sensibly and doesn't look like every other thing out there." A model picker in the composer bar is in every AI product shipping; it is the one element that would make this look like all of them. |
| **Episode 3 is the lever**, not the run view. | It is in your hands rather than watched. |
| **Manual Levers stays as the source page and the grip sits on top of it.** | Hers, and it corrected the agent's framing as well as her own earlier one: the feedback becomes free, because the system moving *is* the confirmation, and the surface where you would notice a problem survives. |
| **Lotion is dropped; real systems named in plain words.** Reverses her own 2026-09-02 decision. | The joke costs comprehension, and in a short clip comprehension is the whole budget. |
| **Marike stays.** | Established copy world; the vocabulary was the problem, not the person. |
| **Episode 2 is not sorted and must not launch.** | She could not stop or restart without being asked a question she had not asked for. |
| **A testing capability, then a shared list of sample sentences.** | Building the voice path meant talking to the screen; the agent's browser cannot be granted a microphone at all. |
| **The five series rules rewritten in plain words.** Rejected the agent's first draft outright: "still very opaque." | A rule nobody can read is not a rule. |
| **Raised both gaps the agent had shipped past:** voice can only add, never stop or edit or delete; and a kept request goes nowhere. | Both are her own "help that isn't" pattern. The agent built them and did not flag them. |

## Proposed, accepted

| What | Why |
|---|---|
| **Chip states applied from her Figma component set** (153:498). | She supplied the frames. The agent sampled them rather than eyeballing, and found that `available` and `condition` are drawn identically — so a condition needed no style of its own, which was less work than either of them expected. |
| **The honest claim is "authoring collapses, monitoring doesn't."** | Agent's correction to her overclaim that the UI goes away entirely. She took it and then improved on it. |

## Agent, unreviewed

These were decided while building, without asking. They are not neutral implementation.

| What | Why it was decided that way | Status |
|---|---|---|
| **The matcher rule: half a capability's words, at least one.** | Substring matching finds nothing in a spoken sentence. This threshold is invented, and it is the brain of the episode — it decides what the system appears to understand. | **Load-bearing. Never reviewed.** |
| **Spoken and typed input get two different matchers.** | Typing gives fragments, speech gives sentences. | Never reviewed. |
| **The name "The Short List."** | Flagged to her as a working title. | Still a working title. |
| **All four caption lines**, the tagline, and the disclosure wording. | Written to the ELI5 rule from t no. 1. | Never reviewed. |
| **The steps row sits above the field.** | Picking by voice made a step vanish, because steps only rendered in the typing branch. Moved above and made removable in both. | **Conflicts with her Figma frame**, which shows steps inside the field row. Unresolved. |
| **The shared composer moved to `src/composer/`.** | So episode 2 was not a copy of episode 1. | Architecture. Never reviewed. |
| **The fake microphone, and that typing in its panel *is* speaking.** | She asked for a testing capability; its shape was the agent's. | Never reviewed. |
| **The fourteen test phrases.** | Grown from her first-build script. | Never reviewed. |
| **Composer rhythm tightened for short viewports; 560 stage height; blurb; draft status.** | The chassis caps the stage at 62vh and the content did not fit on a laptop. | Never reviewed. |

## Corrections the agent made to its own work

Worth recording because they are the difference between a thing that runs and a thing that is right.

| What was wrong | How it was found |
|---|---|
| A step picked by voice vanished on screen. | Driving the real interaction rather than reading the code. |
| The chip row was empty at rest, contradicting the episode's own caption. | The harness, within minutes of existing. |
| Taken chips were filtered out, giving absence two meanings and breaking a rule from the first build. | The harness. |
| Record mode had never once played: a React effect's cleanup cancelled its own timer, and StrictMode hid it. | Trying to capture a poster. |

## Still open

- Where closing lives, once the grip only toggles listening. **Hers to decide.**
- Whether a kept request goes somewhere, or only promises not to get lost. **Hers to decide.**
- The punchline: keep "curate it to my taste", or "tell me if something looks off".
- The steps row conflict above.
