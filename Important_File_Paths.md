Important File Paths — Quick Reference

Master Architecture

~/Desktop/voice-assistant/# AI Voice Assistant - System Architectu.md
The long-term vision document. Defines all layers the system will eventually have (UI → API → Analysis → Scoring → LLM → Memory). Read this before starting any new stage. It governs what gets built and in what order.



AI Rules

~/Desktop/voice-assistant/AI_RULES.md
Behavioral contract for any AI working on this project. 10 rules including: never rewrite unrelated modules, always explain plan before coding, ask before large refactors, keep files small and modular. AI must obey this at all times.



Analysis Method Decisions

~/Desktop/voice-assistant/Analysis_Decisions.md
Records every audio attribute (waveform, pitch, loudness), what algorithm was chosen, why, what was rejected, and what the future upgrade path is. Reference this before adding or changing any analysis module to maintain consistency.



Current State

~/Desktop/voice-assistant/Current_state.md
Snapshot of exactly where the project is right now — every file built, versions, bugs fixed, API contract, architecture decisions, what is NOT built yet, and handoff notes. The first file to read when resuming work or handing off to a new AI.



README

~/Desktop/voice-assistant/README.md
User-facing project overview. Covers objective, Stage 1 feature list, folder structure, dependencies with versions, installation & run instructions, API reference, and architecture principles. Keep this updated whenever a stage is completed or new features are added.