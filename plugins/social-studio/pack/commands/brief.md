---
description: social-studio — start a post: ask for what is missing, write the brief
argument-hint: [<ticket key or URL>] <what the post is about>
---
# Brief

Arguments: `{{args}}`: optionally a ticket, then what the post is about.

Read the rules in `{{path:rules}}` first and follow them.

1. Mark the stage: `xherd stage enter brief`.
2. Read `brand/brand.md` and list `brand/` if they exist. This project may be
   brand new: then there is no brand kit yet. If the user has no logo, colours
   or fonts to give, say so in the first open question and suggest starting an
   identity job first (the `identity` workflow); if they do, this brief also
   collects the kit.
3. Work out what you still need to design the post. Typical gaps: which
   platforms and formats; the goal and audience; the exact headline, text and
   call to action; which photos or assets to use (ask the user to attach them in
   the chat); and, when there is no brand kit, the brand name, colours (hex),
   fonts, logo file, tone of voice, language and standing hashtags. Look at
   what the user attached (`.xherd/uploads/`) before asking for it. Ask only
   what you cannot infer, and never guess a brand colour, font or logo.
4. Write `.xherd/spec/brief.md` in the brief format. Put every question that
   blocks the design in `## Open questions` (the user answers them in xherd);
   put what you assumed under `## Assumptions`. In `## Brand` write
   "Unchanged" when the brand kit already covers the post, else the kit's
   content as far as you know it.
5. Open the gate: `xherd gate open brief`. Then stop and wait.
6. When the user answers the questions or asks for changes, update the brief
   (take answered questions out of `## Open questions`), and open the gate
   again.
