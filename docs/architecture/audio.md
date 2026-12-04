# Audio

This fork of Scim.GG ("Boss Simulator") removed audio entirely: the runtime synthesizer, the
event and frame-sound rules, the audio settings and the sound data in the trimmed cache are gone.
The simulator is silent by design, which also removes the per-tick and per-frame audio work.

Research notes that cite sound ids as *evidence* for a mechanic (for example
[`docs/research/`](../research/)) are unchanged: those ids document what the game itself played,
not something this build plays. The upstream project's [sound-effect synthesizer](audio-synth.md) and [sound-ID audit](audio-sound-ids.md)
are kept only as research records of what the game played.
