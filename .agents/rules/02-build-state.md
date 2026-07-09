# Rule: Build-State Tracking (always-on, mandatory)
BUILD_STATE.md at the repo root is the single source of truth for build progress.

1. **At the START of every task**: read `BUILD_STATE.md` fully. Work on "Now building" if set, else the top of "Backlog" (or ask which package to build). Never guess what's done — this file is authoritative over memory.
2. **When you START a package**: move it into "In progress" with today's date and a remaining-work checklist. Update "Now building".
3. **When you FINISH a package**: add a row to "Completed" (date, package, 1-line summary, key files, which invariants you verified), clear "In progress", set "Now building" to none, and set "Next up" to the new top of Backlog. Update "Last updated".
4. **Log any new decision** under "Decisions & deviations" and anything needing human input under "Blockers / needs-human".
5. **Keep it concise** — status, not prose. This file must ALWAYS reflect reality; if the code and this file disagree, fix the file.
