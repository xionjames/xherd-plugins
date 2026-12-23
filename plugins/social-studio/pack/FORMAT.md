# social-studio document formats (v0)

Gate documents live in the job's spec folder, `.xherd/spec/` in the worktree
(never committed). They are Markdown. Approval is by content: editing an
approved document re-opens its gate. Write them in the language the user
writes in; keep the headings below in English.

Every gate document ends with `## Assumptions`: what you assumed without being
told ("None." when nothing).

## The project

The job's repository is a local project (no remote) that holds everything the
user keeps between posts. Keep it in exactly this order; never leave a file at
the top level, and never create a folder that is not listed here without
saying why in the delivery sheet:

```text
README.md                          what this project is and where things are (the map below)
brand/
    brand.md                       the brand kit (below): the one source of truth
    logo/                          primary.svg, mark.svg, mono-dark.svg, mono-light.svg
                                   and a .png of each (transparent background)
    colors.svg                     the palette as swatches with names and hex values
    assets/                        reusable images, patterns, textures, photos
    templates/                     reusable layouts as SVG (quote-card.svg, announcement.svg)
    explorations/<date>-<name>/    directions that were considered (identity jobs)
posts/
    2026-12-09-spring-sale/        one folder per post: <date>-<short-slug>
        brief.md                   a copy of the approved brief (the .xherd folder is not kept)
        source/                    editable SVGs, one per size: ig-feed-4x5.svg
        export/                    the PNGs to upload, same names: ig-feed-4x5.png
        refs/                      photos and files given for this post
        caption.md                 captions, hashtags, alt text
videos/
    2026-12-09-spring-sale/        one folder per video, also its editable project
                                   (layout in the video rules)
```

Names are lowercase, with `-` between words and no spaces or accents
(`ig-story-9x16.svg`, `spring-sale`). Dates are `YYYY-MM-DD`. A file lives in
the folder that matches what it is; when a file does not fit any folder, ask.
`README.md` has one line per folder as above plus one line per post (date,
name, formats); update it in the same commit as a new post.

## brand/brand.md

```markdown
# <Brand name>

## Voice
Tone, words to use and avoid, language(s), emoji policy.

## Colours
- primary: #1A3FD0 (buttons, headlines)
- accent: #FF6A3D
- background: #F7F5F0
- text: #14161A

## Fonts
- headline: "Poppins" bold
- body: "Inter" regular
(Fonts must be installed on this computer; name a fallback.)

## Logo and assets
- brand/logo.svg: use on light backgrounds, minimum 120 px wide, clear space = height of the "S".
- brand/assets/pattern.png: …

## Layout habits
Margins, how headlines sit, photo style, what the brand never does.

## Audience and goals
Who follows the account and what the posts are for.

## Handles and hashtags
Accounts to tag, standing hashtags.
```

Colours are hex values. Never invent one: ask.

## brief.md

```markdown
---
flow: post
stage: brief
---
# <Post name>

## Goal
What the post should achieve and for whom, in one or two lines.

## Message
The headline and text that appear on the image (final wording), plus the call to action.

## Platforms and formats
- Instagram feed 4:5 (1080×1350)
- Instagram story (1080×1920)

## Visuals
What goes in the image: their photos (paths of uploads), brand assets, shapes, mood.

## Brand
"Unchanged" when brand/brand.md exists and applies. Otherwise (first post, or a
change) the brand kit content to write or update: colours, fonts, logo file,
voice, hashtags. Anything not given is an open question, never a guess.

## Open questions
- … one item per question (or "None.")

## Assumptions
- …
```

Once a question is answered, take it out of `## Open questions` and record
the answer where it belongs; when none are left the section reads "None.".

## discovery.md (identity)

```markdown
---
flow: identity
stage: discover
---
# <Brand name>: discovery

## The brand
What it does, for whom, where (country, city, online), since when.

## Personality
Three to five words ("warm, direct, playful") and what it is never.

## Audience
Who the posts are for.

## Keep and avoid
What exists and must stay (a logo, a colour, a name's spelling), colours, styles or competitors to stay away from.

## References
Accounts, brands, images the user likes, with why (attached files are in `.xherd/uploads/`).

## Where it will be used
Platforms and formats, print, packaging, a website.

## Open questions
- …

## Assumptions
- …
```

## directions.md (identity)

```markdown
---
flow: identity
stage: explore
---
# <Brand name>: directions

## Direction A: <name>
![Direction A](../../brand/explorations/2026-12-09-first/direction-a.png)
Idea in two lines, then: logo concept, palette (name and hex), fonts (headline and body, and whether
they are already installed), how a post looks.

## Direction B: <name>
…

## Chosen direction
"Not chosen yet. Tell me which one you prefer and what to change." Once they answer: the
letter and the adjustments, and the pictures above are redrawn to show them.

## Assumptions
- …
```

## caption.md

```markdown
## Instagram feed
Caption text, ready to paste.

Hashtags: #one #two

Alt text: one sentence describing the image for screen readers.

## Instagram story
…
```

## delivery.md

```markdown
---
flow: post
stage: deliver
---
# <Post name>: ready to publish

## Files
| Platform | Size | Export | Editable source |
|---|---|---|---|
| Instagram feed | 1080×1350 | posts/…/ig-feed-4x5.png | posts/…/ig-feed-4x5.svg |

## Captions
Pointer to posts/…/caption.md, with the first lines of each caption.

## How to edit
One or two lines: which program opens the .svg (below), which fonts it needs.

For an identity job the table lists the files of `brand/` instead (logos,
palette, templates), and `## How to use` gives five short rules: logo sizes
and clear space, the palette's roles, the fonts, what never to do, where the
templates are.

## Assumptions
- …
```

## Platform sizes

Pixels, width × height. Use these unless the brief says otherwise; when unsure
whether a size is current, say so in `## Assumptions`.

| Format | Size | Notes |
|---|---|---|
| Instagram feed, portrait (default) | 1080×1350 (4:5) | the most space in the feed |
| Instagram feed, square | 1080×1080 | |
| Instagram story / reel cover / TikTok | 1080×1920 (9:16) | keep the top and bottom 250 px free of text and logos (app buttons cover them) |
| Facebook feed | 1200×630 (landscape) or 1080×1350 | |
| X (Twitter) | 1600×900 (16:9) | |
| LinkedIn | 1200×627 (landscape) or 1080×1350 | |
| Pinterest | 1000×1500 (2:3) | |
| YouTube thumbnail | 1280×720 | |

## The SVG files

- `width`, `height` and `viewBox` are the exact pixel size (`viewBox="0 0 1080 1350"`).
- Real shapes (`rect`, `circle`, `path`) and real text (`<text>`, one `<tspan>` per line; no text turned into outlines), so the user can edit them. Put each element in a `<g>` with a meaningful `id` (`background`, `headline`, `logo`, `cta`).
- Colours and fonts come from `brand/brand.md`; a font stack always ends with a generic family (`font-family="Poppins, Helvetica, sans-serif"`).
- No external references: a photo or logo is embedded as a base64 `data:` URI inside `<image>`, so the file opens anywhere. Keep each file under 8 MiB.
- Text must fit: no line may run past the margins (at least 64 px) and the contrast between text and its background must be readable.
- Figma, Inkscape and Illustrator open these files with text and shapes editable. Canva may bring an SVG in as one flat graphic: tell the user so when it matters.
