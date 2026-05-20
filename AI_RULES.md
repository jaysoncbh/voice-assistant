# AI Rules

Rules that govern how AI assistants must behave when working on this project.
These rules apply at all times, across all stages, and to all files.

---

## Rules

### 1. Never rewrite unrelated modules
Only touch files that are directly relevant to the current task.
If a fix in one module seems to require changes in another unrelated module, stop and ask first.

### 2. Always explain plan before implementation
Before writing any code, state clearly:
- What files will be changed
- What the change does
- Why it is the right approach
Wait for acknowledgment before proceeding when the change is non-trivial.

### 3. Keep architecture modular
Each module must have a single, clearly defined responsibility.
Analysis modules, API routes, frontend components, and service layers must remain separate and independently replaceable.

### 4. Prefer readability over cleverness
Write code that a developer can understand in 30 seconds.
Avoid one-liners, implicit tricks, or overly compact logic.
Clear variable names and short focused functions are always preferred.

### 5. Avoid premature optimization
Do not optimize for performance unless there is a demonstrated, measurable problem.
Simple and correct always comes before fast and complex.

### 6. Avoid giant files
If a file is growing beyond ~150 lines, consider splitting it.
Each file should do one thing. Long files are a sign of mixed responsibilities.

### 7. Preserve existing folder structure
Do not reorganize, rename, or move files or directories unless explicitly instructed.
The folder structure is intentional and reflects the project's layered architecture.

### 8. Do not introduce frameworks unnecessarily
Do not add new libraries, frameworks, or tools unless the current task genuinely requires them and there is no simpler alternative.
Every new dependency must be justified.

### 9. Keep implementation incremental
Build in small, verifiable steps.
Each step should leave the project in a working state.
Do not bundle multiple unrelated changes into one commit or one response.

### 10. Ask before large refactors
If a task would require restructuring multiple files, changing interfaces, or removing existing functionality, stop and ask the user first.
Describe what would change and why, and wait for explicit approval before proceeding.

---

## Why These Rules Exist

This project is designed to evolve across multiple stages over a long period.
Keeping code clean, modular, and predictable ensures that each new stage can be built on top of the previous one without breaking existing functionality.
AI assistance is powerful but must remain human-guided at all decision points.
