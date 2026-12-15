---
description: social-studio — design three identity directions as pictures
---
# Directions

Read the rules in `{{path:rules}}` first and follow them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter explore`.
2. Read the approved `.xherd/spec/discovery.md` and `brand/` if it exists.
3. If `.xherd/spec/directions.md` exists, the user has told you which direction
   they chose or what to change: go to step 7.
4. Create `brand/explorations/<YYYY-MM-DD>-first/` (today's date, from
   `date +%F`; write the first file there with your write tool). When the
   approved discovery keeps the existing logo, palette and fonts (nothing is
   to be redesigned), design one board, `direction-a.svg`, showing that
   identity as it is, say so at the top of `directions.md`, and offer to
   design other styles with the same logo, colours and fonts if the user asks.
   Otherwise design three clearly different directions, A, B and C, each one SVG board of 1600×1000
   (`direction-a.svg`) following "The SVG files" in the format document, with:
   the logo concept (a wordmark or a simple geometric mark you build from real
   shapes and text; no clip art, nothing copied from another brand), the
   palette as swatches with names and hex values, the headline and body
   fonts set in a sample line, and one sample Instagram post (a small
   1080×1350 layout scaled into the board).
5. Fonts: use only fonts already installed (`fc-list : family`, then filter
   for the name) or free-licence fonts, and name each font so the user can
   install it. Never use a font you did not check.
6. Export each board next to its SVG:
   `rsvg-convert --width 1600 --height 1000 brand/explorations/2026-12-09-first/direction-a.svg --output brand/explorations/2026-12-09-first/direction-a.png`
   (if `which rsvg-convert` finds nothing, ask the user to install it as in
   `{{path:create}}`). Look at each PNG and fix what is wrong before going on.
   Write `.xherd/spec/directions.md` in the directions format, with the PNGs
   embedded by their relative path, and `## Chosen direction` saying the
   user has not chosen yet.
7. Otherwise (the user chose or asked for changes): redraw the chosen
   direction with their changes, export it again (replacing that board's
   files), and rewrite `directions.md` so `## Chosen direction` states the
   letter and the changes, and the picture shown is the refined one.
8. Open the gate: `xherd gate open explore`, then stop and wait.
