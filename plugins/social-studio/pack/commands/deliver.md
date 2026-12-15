---
description: social-studio — write the delivery sheet; once approved, the work is ready
---
# Deliver

Read the rules in `{{path:rules}}` first and follow them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter deliver`.
2. If `.xherd/spec/delivery.md` exists, try `xherd gate open deliver`.
   - Refused with `already_approved`: the user approved it. Tell the user, in
     one plain sentence and in the language they have been using, that the
     post is ready (for `identity`: the identity kit is ready) and that they
     finish the job from xherd (the *Finish locally* button). Do nothing else
     and stop.
   - Accepted: the gate is open again. Stop and wait.
3. Otherwise write `.xherd/spec/delivery.md` in the delivery format. Which flow
   this is, `.xherd/instructions.md` says (a `Flow:` line). For `post`: every
   file of the post (`ls` its folder), its size, and the first lines of each
   caption, so the user can copy them; in `## How to edit` name the fonts the
   SVGs need. For `identity`: the files of `brand/` and `## How to use`.
   Check that the project follows the layout in the format document (nothing
   at the top level but `README.md`, no stray files) and fix it first.
4. Only when `.xherd/instructions.md` has no "Agent instructions" section (the
   job has no saved agent): write `./.xherd/agent-draft.md` with your write
   tool, so xherd can offer to save an agent from this job. Keep it general,
   nothing about this post: the user is not a programmer (plain words, no git
   talk), read `brand/brand.md` first and follow it exactly, the project
   layout, the SVG-plus-PNG sizes this job used, the language they write in,
   and anything in `.xherd/spec/user-notes.md` they had to repeat or correct.
   Then offer it:
   `xherd agent propose --name social-studio --description "Social media posts and brand work" --instructions-file ./.xherd/agent-draft.md`.
5. Open the gate: `xherd gate open deliver`, then stop and wait.
6. When the user asks for more changes to the designs, make them, export and
   check again as in `{{path:create}}`, and propose the files as the next
   commit id (`C02`…); after it is recorded, return to this command.
