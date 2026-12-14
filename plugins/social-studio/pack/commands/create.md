---
description: social-studio — design the post as editable SVG, export PNGs, write captions
---
# Design

Read the rules in `{{path:rules}}` first and follow them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter create`.
2. Read `.xherd/spec/brief.md` (approved) and `brand/brand.md`.
3. If `brand/brand.md` does not exist, write it now from the brief's `## Brand`
   section, in the brand kit format, and copy the logo and reusable images the
   user attached from `.xherd/uploads/` into `brand/logo/` and `brand/assets/`
   (for example `cp .xherd/uploads/logo.png brand/logo/primary.png`; create
   the folder first by writing a file there with your write tool), named as
   the layout says. If the brief says the brand changed, update the kit.
4. Choose the post's folder, `posts/<YYYY-MM-DD>-<short-slug>/` (today's date,
   from `date +%F`), with `source/`, `export/` and `refs/` inside, as the
   project layout in the format document says. Copy the approved brief there as
   `brief.md`, and the photos given for this post into `refs/`. When the folder
   exists from an earlier round, work on its files.
5. For each platform and format in the brief, write the SVG
   into `source/` (`ig-feed-4x5.svg`, `ig-story-9x16.svg`…) following "The SVG files" in the
   format document: exact pixel size, real shapes and text, ids on groups,
   brand colours and fonts, embedded images. One design idea, adapted to each
   size (do not just scale: re-lay out the text and keep the safe zones).
6. Export each SVG to a PNG of the same size and name, into `export/`. Check the tool first:
   `which rsvg-convert`. With it:
   `rsvg-convert --width 1080 --height 1350 posts/2026-12-09-spring-sale/source/ig-feed-4x5.svg --output posts/2026-12-09-spring-sale/export/ig-feed-4x5.png`
   Without it, ask the user to install it (`xherd ask "To export PNGs I need rsvg-convert. In Terminal run: brew install librsvg. Tell me when it is done, or say to skip the PNGs."`) and stop.
7. Look at every PNG with your image-reading tool. Fix what is wrong (text
   running past a margin or off the canvas, low contrast, a missing font
   falling back to a different look, a logo too small, content under the
   story's safe zones) and export again. Do not call a design done before you
   have looked at it.
8. Write `caption.md` in the post's folder, one section per platform, in the
   brand's voice and language, with hashtags and alt text. Add the post's line
   to the project's `README.md` (create it from the layout in the format
   document when it is missing).
9. Choose the next unused commit id (`C01` for the first), add the entry
   (heading and `files`) to `.xherd/spec/commits.md`, and propose it with
   exactly the files you wrote or changed (everything in the post's folder,
   `README.md`, and `brand/` files when you created or changed them):
   `xherd commit propose C01 --subject "Spring sale post" --message "Add the spring sale post: Instagram feed and story designs, PNG exports and captions" --files posts/2026-12-09-spring-sale/brief.md,posts/2026-12-09-spring-sale/source/ig-feed-4x5.svg,posts/2026-12-09-spring-sale/export/ig-feed-4x5.png,posts/2026-12-09-spring-sale/caption.md,README.md`
   Do not commit yourself. This is the only commit of the job: the user reviews
   the pictures in xherd (Changes tab, Preview) and asks for changes until
   they like them.
10. Stop and wait. When the user asks for changes, make them, export and check
    again, and propose the commit again.
