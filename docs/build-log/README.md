# Build log

Screenshots at key points from first visual to landing, per episode, with a note on who did what.
The point of the series is that taste is a set of decisions. This log is the evidence of where each decision came from.

Convention per episode: `docs/build-log/NN-slug/` holds numbered PNGs and a `LOG.md` with one entry per screenshot.
Each entry says **who** (agent or Lindsay), **what changed**, and **why**, in that order.

**Three owners, not two.** "Agent or Lindsay" was too coarse and drifted in one direction: the T/01
spec carries sixteen decisions attributed to Lindsay and none to the agent, which reads as though she
called everything. She did not, and a log that says she did makes the series' own argument worthless.
Each decision is now one of:

- **Hers** — she decided it, often against what the agent proposed.
- **Proposed, accepted** — the agent put it forward, she took it or amended it.
- **Agent, unreviewed** — the agent decided it without asking. Some of these are load-bearing, and
  they are the ones to know about before describing the work as design judgement.

Record the owner when the decision is made. Reconstructing it later is guesswork, and a log that says
so is worth more than one that pretends otherwise. `02-short-list/LOG.md` is the first written this
way.

Capturing a frame: the agent can screenshot a built copy with headless Chrome. Mid-animation frames come from
`__tl.pause().seek(t)` in the dev console (dev builds only), then a normal screenshot.
