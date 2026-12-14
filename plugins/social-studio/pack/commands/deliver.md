---
description: social-studio — write the delivery sheet; once approved, the post is ready
---
# Deliver

Read the rules in `{{path:rules}}` first and follow them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter deliver`.
2. If `.xherd/spec/delivery.md` exists, try `xherd gate open deliver`.
   - Refused with `already_approved`: the user approved it. Tell the user, in
     one plain sentence, that the post is ready and that they finish the job
     from xherd (the *Finish locally* button). Do nothing else and stop.
   - Accepted: the gate is open again. Stop and wait.
3. Otherwise write `.xherd/spec/delivery.md` in the delivery format. Which flow
   this is, `.xherd/instructions.md` says (a `Flow:` line). For `post`: every
   file of the post (`ls` its folder), its size, and the first lines of each
   caption, so the user can copy them; in `## How to edit` name the fonts the
   SVGs need. For `identity`: the files of `brand/` and `## How to use`.
   Check that the project follows the layout in the format document (nothing
   at the top level but `README.md`, no stray files) and fix it first.
4. Open the gate: `xherd gate open deliver`, then stop and wait.
5. When the user asks for more changes to the designs, make them, export and
   check again as in `{{path:create}}`, and propose the files as the next
   commit id (`C02`…); after it is recorded, return to this command.
