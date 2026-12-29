# social-studio

A flow plugin for non-code work: social media posts and visual identities, made as **editable SVG** (real shapes and text) with PNG exports at each platform's size, and short videos built with [Remotion](https://remotion.dev) that you can adjust by hand or by asking.

| Flow | Stages |
|---|---|
| `post` | Brief → Design (one commit gate) → Deliver |
| `identity` | Discovery → Directions → Identity kit (one commit gate) → Deliver |
| `video` | Brief → Build (one commit gate) → Render (one commit gate) → Deliver |

## Agents

The plugin brings two saved agents, set on the first stage of each flow; the later stages keep them. Change them on xherd's Flows page.

| Agent | Flows |
|---|---|
| `social-studio-designer` | `post`, `identity` |
| `social-studio-video-editor` | `video` |

Updating the plugin writes these assignments again.

## Set up on a Mac

1. `brew install librsvg` (the agent exports PNGs with `rsvg-convert`; it asks when it is missing).
2. `xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/social-studio`, then `xherd daemon restart`.
3. Settings → Repo profiles → import `profile.json` (`POST /profiles/import`). It matches every project under `~/xherd/projects`; edit its `match` when your workspace is elsewhere.
4. Start a job with **New project** (a local project with no remote) and the workflow `social-studio` → `identity` first, then `post`. Approving the delivery leaves the job at xherd's *Finish locally* card, which is where the user accepts it as done. The flow expects a project with no `origin`.

## Videos

Install once, only if you make videos (the agent asks you when one is missing):

- Node.js and ffmpeg: `brew install node ffmpeg`.
- [Voicebox](https://voicebox.sh), only for a voice-over generated on your computer. Keep it open while the video is built. Your own recording, or no voice-over, needs nothing.

Each video downloads its own packages, and may need a browser to draw frames, a voice model or a speech model (for captions from a recording). The agent tells you before downloading.

Hand over footage, pictures, logo and music, and describe the video. Not sure how it should go? Ask for ideas: you get three storyboards, chosen from the plugin's own templates (product, sale, before and after, tips, testimonial, event, behind the scenes). The agent also asks whether you have a video you like and searches for a few public examples to look at. Paste a link, or better, attach a screenshot or screen recording (the agent often cannot watch a linked video); the plan borrows its pace and structure, not its design.

You approve the plan, then run the action **Video editor** to watch and edit it in Remotion Studio, or ask for changes in the chat. Approving that version makes the final MP4.

**Licence:** Remotion is free for one person and for companies of up to 3 people; larger organisations may have to pay for a licence ([remotion.pro](https://remotion.pro)).

## What a project looks like

The layout is defined in `pack/FORMAT.md` ("The project"): `brand/` (the brand kit, `brand.md`, logos, palette, assets, templates, explorations), `posts/<date>-<slug>/` (`brief.md`, `source/`, `export/`, `refs/`, `caption.md`), `videos/<date>-<slug>/` (the editable project, its copies of your files and `export/`) and a top-level `README.md`. The prompts keep to it.

## Limits

- Claude Code only.
- PNG exports use fonts installed on the computer; brand fonts must be installed.
- Figma, Inkscape and Illustrator open the SVGs with text and shapes editable; Canva may import one as a flat graphic.
