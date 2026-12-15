---
description: social-studio — record the approved commit (or fix it), then continue
argument-hint: <commit id, e.g. C01>
---
# Record the approved designs

Arguments: `{{args}}` (the commit id).

Read the rules in `{{path:rules}}` first and follow them.

xherd saves the approved files itself when the user approves the designs. You
record it, or fix it when it was refused.

1. Find the proposal in `.xherd/spec/commits.md`.
2. If `.xherd/commit-error.txt` exists, saving was refused. Read it, fix what
   it says changing only the proposed files, then save them yourself:
   `git add -- <files>` and `git commit -m "<message>"`, with no `--no-verify`.
   Delete the error file once the commit exists.
3. Get the sha with `git rev-parse HEAD`, and report it:
   `xherd commit done C01 --sha 3f2a9c1` (harmless when xherd already recorded it).
4. Continue with `{{path:deliver}}`.
