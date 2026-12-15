# social-studio

A flow plugin for non-code work: social media posts and visual identities, made as **editable SVG** (real shapes and text) with PNG exports at each platform's size.

| Flow | Stages |
|---|---|
| `post` | Brief → Design (one commit gate) → Deliver |
| `identity` | Discovery → Directions → Identity kit (one commit gate) → Deliver |

## Set up on a Mac

1. `brew install librsvg` (the agent exports PNGs with `rsvg-convert`; it asks when it is missing).
2. `xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/social-studio`, then `xherd daemon restart`.
3. Settings → Repo profiles → import `profile.json` (`POST /profiles/import`). It matches every project under `~/xherd/projects`; edit its `match` when your workspace is elsewhere.
4. Start a job with **New project** (a local project with no remote) and the workflow `social-studio` → `identity` first, then `post`. Approving the delivery leaves the job at xherd's *Finish locally* card, which is where the user accepts it as done. The flow expects a project with no `origin`.

## What a project looks like

The layout is defined in `pack/FORMAT.md` ("The project"): `brand/` (the brand kit, `brand.md`, logos, palette, assets, templates, explorations), `posts/<date>-<slug>/` (`brief.md`, `source/`, `export/`, `refs/`, `caption.md`) and a top-level `README.md`. The prompts keep to it.

## Limits

- Claude Code only.
- PNG exports use fonts installed on the computer; brand fonts must be installed.
- Figma, Inkscape and Illustrator open the SVGs with text and shapes editable; Canva may import one as a flat graphic.
