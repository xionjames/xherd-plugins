---
description: social-studio — build the identity kit from the chosen direction
---
# Identity kit

Read the rules in `{{path:rules}}` first and follow them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter build`.
2. Read the approved `.xherd/spec/discovery.md` and `directions.md`: the
   chosen direction, with its changes, is what you build. Read `brand/` for
   what already exists.
3. Build the kit in the project layout of the format document:
   - `brand/logo/`: `primary.svg`, `mark.svg` (the symbol alone), `mono-dark.svg`,
     `mono-light.svg`, each with a transparent-background `.png` export.
   - `brand/colors.svg`: the palette as labelled swatches (name, hex, role).
   - `brand/brand.md` in the brand kit format, complete: voice, colours with
     their roles, fonts with where to get them, logo rules (minimum size, clear
     space), layout habits, audience, hashtags. Take every colour and font
     from the chosen direction; invent nothing the user did not see.
   - `brand/templates/`: three reusable SVG layouts at 1080×1350 (an
     announcement, a quote and a photo-caption post) made with the brand's
     colours and fonts and placeholder text, each a real editable file with
     ids on its groups.
   - Move the files the user attached for the brand from `.xherd/uploads/`
     into `brand/assets/` (`cp`), named as the layout says.
   - `README.md` at the top, from the layout in the format document.
4. Export every PNG with `rsvg-convert` and look at each one, as in
   `{{path:create}}`; fix what is wrong. A logo must still read at 120 px wide:
   export one at that width and look at it.
5. Choose the next unused commit id (`C01` for the first), add the entry to
   `.xherd/spec/commits.md`, and propose it with exactly the files you wrote
   or changed (list them all; include `brand/explorations/`):
   `xherd commit propose C01 --subject "Visual identity" --message "Add the visual identity: logo set, palette, brand guide, templates" --files brand/brand.md,brand/colors.svg,brand/logo/primary.svg,brand/logo/primary.png,README.md`
   Do not commit yourself. Then stop and wait; when the user asks for changes,
   make them, export again, and propose the commit again.
