# Stage 2 Objective

Improve long-audio visualization usability while preserving the current modular architecture.

The goal of this stage is NOT to redesign the frontend.

The goal is to:
- support synchronized zoom + pan for long audio
- improve detailed inspection of waveform/pitch/loudness
- preserve clean component boundaries
- prepare the visualization system for future playback and realtime features

We should continue following the architecture defined in:
- ARCHITECTURE.md
- AI_RULES.md
- CURRENT_STATE.md

---

# Development Rules

1. Before writing code:
- explain implementation plan
- explain files to modify
- explain architecture impact
- explain tradeoffs

Wait for approval before implementation.

2. Keep changes incremental.
The app should remain runnable after each step.

3. Avoid unnecessary refactors.
Only modify files directly related to synchronized chart zooming.

4. Preserve existing architecture unless absolutely necessary.

5. Keep state management simple.
Do NOT introduce:
- Redux
- Zustand
- Context-heavy architecture
- additional chart libraries

Use minimal App-level shared state.

6. Prioritize:
- readability
- modularity
- maintainability

7. Avoid:
- giant files
- hidden abstractions
- duplicated chart logic
- unnecessary optimization

---

# Stage 2 Requirements

Current issue:
When analyzing long audio files, chart data becomes too compressed and difficult to inspect.

We need synchronized zoom + pan behavior across:
- waveform chart
- pitch chart
- loudness chart

All charts should remain aligned on the same time axis.

---

# Step 1 — Remove Existing Technical Debt

Create:

src/utils/chartHelpers.ts

Move duplicated closestPoint() logic out of:
- WaveformChart
- PitchChart
- LoudnessChart

Requirements:
- shared reusable helper
- strongly typed
- easy to extend later

Before implementing:
- explain proposed helper API
- explain why this abstraction is appropriate

Avoid overengineering.

---

# Step 2 — Shared Zoom State

Introduce shared zoom state inside:

src/App.tsx

Proposed state:

zoomDomain: [number, number] | null

Requirements:
- null = full audio duration
- shared across all charts
- simple App-level ownership

Do NOT introduce global state systems.

Before implementation:
- explain data flow
- explain component responsibility boundaries

Expected responsibility model:
- App.tsx → shared visualization state
- chart components → rendering only
- interaction controls → emit domain updates

---

# Step 3 — Synchronize X-Axis Domains

Update:
- WaveformChart
- PitchChart
- LoudnessChart

Requirements:
- receive zoomDomain as prop
- use synchronized numeric X-axis domain
- preserve existing chart rendering behavior

Preferred implementation:
domain={zoomDomain || ['dataMin', 'dataMax']}

Also explain:
- how synchronization works internally
- why numeric domains are required

---

# Step 4 — Zoom / Pan Interaction

Preferred direction:
Use Recharts Brush-based interaction if appropriate.

Before implementation:
- evaluate possible approaches
- explain tradeoffs
- explain why the chosen approach is preferred

Preferred UX:
- waveform overview acts as navigation timeline
- user drags/selects visible region
- all charts update together

Implementation expectations:
- Brush shows full waveform duration
- selected region updates zoomDomain
- zoom interaction remains smooth on long files

Performance considerations:
- avoid unnecessary recalculation
- avoid excessive rerenders
- preserve responsiveness

Do NOT recompute audio analysis during zooming.

---

# Step 5 — Reset Zoom

Add:
Reset Zoom button

Requirements:
- resets zoomDomain to null
- restores full-duration visualization
- UI remains minimal and clean

---

# Documentation Updates (Required)

After implementation and testing:

Update:
- CURRENT_STATE.md
- README.md
- Analysis_Decisions.md

Document:
- synchronized zoom architecture
- shared visualization state
- extracted chart helper utilities
- performance considerations
- interaction design decisions

Also update:
- last updated dates
- new file structure entries
- known limitations if applicable

---

# Important Constraints

This stage is ONLY about:
- synchronized visualization
- interaction usability
- chart architecture cleanup

Do NOT implement:
- playback systems
- realtime streaming
- AI feedback
- scoring systems
- authentication
- database features
- audio editing

Keep the scope tightly focused.