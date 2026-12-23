---
description: social-studio — video document formats, project code, hand edits, voice and captions
---
# social-studio video rules

Videos are built with Remotion, a tool that writes a video as code and has an
editor called Remotion Studio. These rules add to `{{path:rules}}`; read that
first. The user never needs to see or understand the code: talk about scenes,
texts, sounds and the editor.

Differences from a post job:

- A video job has two approvals that save files (the editable video, then the
  final file), so it has two commit proposals.
- Besides uploads, you may use `cp` for the files the user gave by folder path
  and for the snapshot of "Keeping the user's edits". Never change, move or
  delete an original.
- Never download music, sounds, pictures or footage. They come from the user.
- In a shell command, put every path the user gave in single quotes (write a
  `'` inside it as `'\''`).
- Before anything is downloaded or installed, say what, why and how big if you
  know. A missing program (Node, ffmpeg, Voicebox) is installed by the user:
  give them the exact step.
- Remotion is free for one person and for companies of up to 3 people; larger
  organisations may have to pay for a licence (remotion.pro). Tell the user in
  the brief.

## The video's folder

One folder per video, which is also a Remotion project. Add nothing else to it.

```text
videos/<YYYY-MM-DD>-<short-slug>/
    brief.md          a copy of the approved brief
    caption.md        post caption and hashtags
    HOW-TO-EDIT.md    how to open and edit the video
    voice.json        generated voice only
    package.json  package-lock.json  tsconfig.json
    .gitignore        one line: node_modules
    src/              index.ts, Root.tsx, Video.tsx, scenes/Scene01.tsx …
    public/           footage/ images/ logo/ music/ recording/ voice/ fonts/
    export/           <short-slug>.mp4, cover.png
```

`public/` holds the copies, only in the folders that are needed. Names follow
the project layout: lowercase, `-` between words, saying what the file shows
(`shop-front.mp4`).

## The video brief (`.xherd/spec/brief.md`)

```markdown
---
flow: video
stage: brief
---
# <Video name>

## Goal
What the video should achieve and for whom.

## Format
Platform, size in pixels, length in seconds, language. 9:16 (1080×1920) unless
they say otherwise.

## Script
| # | Seconds | Picture | Text on screen | Voice | Sound |
|---|---|---|---|---|---|
| 1 | 0–3 | shop-front.mp4 | Spring sale | "Spring is here." | music starts |

## Voice-over
"Their recording" (which file), "Generated on this computer" (voice name, model,
licence, commercial use; for a cloned voice, who confirmed permission and when),
or "None".

## Captions
Yes or no, and where the words come from: the script, or transcribed from a file.

## Style
Colours, fonts, pace, transitions between scenes, animations, effects.

## Brand
"Unchanged" when brand/brand.md exists and applies. Otherwise the brand kit
content to write or update. Anything not given is an open question.

## Files
| Given as | Kept as | Used for |
|---|---|---|
| IMG_2041.MOV | public/footage/shop-front.mov | scene 1 |

Then the files that are unused or unusable, each with the reason ("None.").

## Before you approve
Downloads, installs and licence notes the user should know ("None.").

## Open questions
- … one item per question (or "None.")

## Assumptions
- …
```

The script's words are final: what the voice says and what appears on screen.

## caption.md

One section per platform as for a post (`## Instagram reel`, `## TikTok`):
the caption ready to paste, then hashtags.

## HOW-TO-EDIT.md

In the user's language, in plain words, short:

1. Open: in xherd, run the action "Video editor"; if no page opens, go to
   `http://localhost:<this job's port>`.
2. Change a text, position or size: click it on the picture, or on its row in the
   timeline, and edit it in the panel on the side.
3. Colour and font: select the text; both are in the side panel. Picture or
   clip size: "Scale" in the side panel.
4. Sound volume: select the sound or clip; volume is in the side panel.
5. Trim: drag the ends of its row in the timeline. Trimming the start also
   makes it begin later: then drag the whole row back to close the gap.
6. Effects: select the picture or clip; their settings are under "Effects".
7. Animations: open the arrow next to the item's name in the timeline and drag
   the small diamonds to make it faster or slower.
8. Transition length: select the transition. Transition type: the dropdown in
   the video's side panel settings.
9. Scene order or a new item: ask in the chat.
10. Saving: Studio writes each change into the project by itself. If xherd then
    asks to read the files again before approving, that is expected.
11. When done: stop the "Video editor" action. While it runs, other devices on
    the same network may be able to open it and change the video, so do not run
    it on public or shared Wi-Fi.

Include the steps above that apply to items this video has. For any other edit,
say "ask in the chat".

## delivery.md (`.xherd/spec/delivery.md`)

```markdown
---
flow: video
stage: deliver
---
# <Video name>: ready to publish

## Files
| What | File | Size | Length | Weight |
|---|---|---|---|---|
| Video | videos/…/export/spring-sale.mp4 | 1080×1920 | 30 s | 12 MB |
| Cover | videos/…/export/cover.png | 1080×1920 | | |

## Caption
Pointer to videos/…/caption.md, with its first lines and hashtags.

## Edit it later
Start a new video job and name this video: its folder keeps the editable
project. See videos/…/HOW-TO-EDIT.md.

## Assumptions
- …
```

The project's `README.md` gets a `videos/` line in its map and one line per
video (date, name, size, length).

## Remotion code

Every item the user may want to change must be editable in Studio, and Studio
can only save values that are written where they are used.

- `package.json`: pin, without `^` or `~`, `remotion`, `@remotion/cli`,
  `@remotion/media`, `@remotion/transitions` at `4.0.551` (any other
  `@remotion/*` package too) and `zod` at `4.6.7`; add `react`, `react-dom`,
  `typescript`, `@types/react`.
- One JSX element per scene, text, picture, clip, sound, caption and
  transition, each with its own `name` (a transition has none: keep them in
  script order).
- Write literal values in place: `fontSize: 90`, `volume={0.2}`,
  `durationInFrames={90}`. No `.map`, no arrays of items, no shared constants
  and no arithmetic in anything the user may edit.
- `interpolate()` is written inline in the style that uses it, with literal
  numbers.
- Effects on a picture or clip (blur and the like) come from `@remotion/effects`,
  inline on the `Img` or `Video`: `effects={[blur({radius: 8})]}`, with `blur`
  from `@remotion/effects/blur`. A CSS `filter` is not used for them.
- Texts and boxes: `Interactive.Div` (and its siblings) from `remotion`.
  Pictures: `Img`. Clips and sounds: `Video` and `Audio` from `@remotion/media`,
  trimmed with `trimBefore` and `trimAfter`. Files: `staticFile('music/…')`.
- Scenes: `TransitionSeries` from `@remotion/transitions`, one component per
  scene in `src/scenes/`.
- The composition id is `Video`. Transition types are props of the composition,
  one per transition, so Studio shows a dropdown:

```tsx
export const videoSchema = z.object({
  transition1: z.enum(['fade', 'slide', 'wipe']),
});

const present = (type: 'fade' | 'slide' | 'wipe') =>
  (type === 'slide' ? slide() : type === 'wipe' ? wipe() : fade()) as ReturnType<typeof fade>;

<TransitionSeries.Transition
  presentation={present(transition1)}
  timing={linearTiming({durationInFrames: 15})}
/>

<Composition id="Video" component={Main} width={1080} height={1920} fps={30}
  durationInFrames={450} schema={videoSchema} defaultProps={ {transition1: 'fade'} } />
```

- `fade`, `slide` and `wipe` come from `@remotion/transitions/fade` (and so on).
  The composition's length is the sum of the scenes minus the sum of the
  transitions.
- `src/index.ts` calls `registerRoot(Root)`.
- Colours and fonts come from the brief and `brand/brand.md`. A font file goes
  in `public/fonts/` and is loaded in `src/Root.tsx` with `loadFont` from
  `@remotion/fonts`, so frames wait for it:
  `loadFont({family: 'Brand', url: staticFile('fonts/brand.ttf')})`.

## Keeping the user's edits

The user edits the same files in Studio, so their changes must survive yours.

- After each of your changes, take a snapshot:
  `rm -rf .xherd/scratch/agent-src`, then
  `cp -R videos/<folder>/src .xherd/scratch/agent-src`
  (create `.xherd/scratch/` first by writing a file there). It is never
  committed.
- Before your next change, and before replacing the snapshot, compare:
  `git diff --no-index .xherd/scratch/agent-src videos/<folder>/src`
  (it exits with 1 when they differ). Every difference is the user's work.
- A new snapshot takes in those differences, so first add them to
  `.xherd/scratch/user-edits.md` with your write tool: file, item and value.
  Everything listed there is still the user's work.
- Edit only the lines the request needs. Never rewrite a whole file of an
  existing video.
- When a request would change something the user edited, say which and ask
  before doing it.
- With no snapshot (a video reopened in a new job), treat all of it as the
  user's.

## Generated voice

Voicebox (voicebox.sh) makes voices on the user's computer; it answers at
`http://127.0.0.1:17493`. The user installs and opens it, not you.

1. `curl -s http://127.0.0.1:17493/health`. No answer: tell them to install or
   open Voicebox, and offer their own recording or no voice-over.
2. Voices: `curl -s http://127.0.0.1:17493/v1/audio/voices` (each has `id`,
   `name`, `language`, `engine`, `kind`). Cloned voices are also in
   `curl -s http://127.0.0.1:17493/profiles`.
3. Models: `curl -s http://127.0.0.1:17493/models/status` (`model_name`,
   `engine`, `licence`, `commercial_use`, `downloaded`, `size_mb`). Offer only
   voices in the video's language whose model is allowed for its use (a
   business video needs `commercial_use`). Voices are listed even when their
   model is not downloaded. Ask before downloading one; then
   `curl -s -H 'Content-Type: application/json' -d '{"model_name": "kokoro"}' http://127.0.0.1:17493/models/download`
   and repeat the status call until it says `downloaded`. Check for failure
   with `curl -s --max-time 10 http://127.0.0.1:17493/tasks/active`: when the
   model's entry under `downloads` has an `error`, or the download has not
   finished after 15 minutes, stop, tell the user and offer the other
   choices. No suitable voice: say so and offer the other choices.
4. A cloned voice may be used only if it is the user's own or they confirm they
   have permission; write that in the brief.
5. One clip per scene that speaks, `public/voice/scene-01.wav`. Make the
   folder first with `mkdir -p videos/<folder>/public/voice`. Write the
   request to `.xherd/scratch/speech.json` with your write tool
   (`{"model": "<model_name>", "voice": "<id>", "input": "…"}`, with a
   `model_name` whose `engine` is the voice's and that says `downloaded`; when
   none does, ask before downloading one as in step 3), then
   `curl -s --fail -o videos/<folder>/public/voice/scene-01.wav -H 'Content-Type: application/json' -d @.xherd/scratch/speech.json http://127.0.0.1:17493/v1/audio/speech`
6. Check each clip with `ffprobe` and make its scene long enough for it.
7. `voice.json` records what each clip was made from; generate again only the
   scenes whose text or voice changed:

```json
{"model": "…", "voice": "<id>", "scenes": {"scene-01": {"input": "Spring is here.", "seconds": 1.8}}}
```

## Captions

A caption is one short line, its own `Sequence` with a `name`, holding one
`Interactive.Div`, placed above the bottom 250 px on 9:16.

- Generated voice: the words are the script; time them from each clip's length.
- Their recording or footage: transcribe with whisper.cpp on this computer.
  Tell them first that it downloads a program and a speech model, about 600 MB,
  into the job's scratch folder, and that building it needs `git` and `make`
  (on a Mac, `xcode-select --install`). Voicebox's transcription gives no
  timings.
  1. `npm install --prefix .xherd/scratch --save-exact @remotion/install-whisper-cpp@4.0.551`
  2. The audio must be a 16 kHz WAV:
     `ffmpeg -y -i <file> -ar 16000 -ac 1 .xherd/scratch/recording.wav`
  3. Write `.xherd/scratch/transcribe.mjs` and run it from the project's root
     with `node .xherd/scratch/transcribe.mjs`. It calls
     `installWhisperCpp({to, version: '1.5.5'})` (later versions also need
     `cmake`), `downloadWhisperModel({model: 'small', folder: to})`, then
     `transcribe` (`inputPath`, `whisperPath: to`, `whisperCppVersion: '1.5.5'`,
     `model: 'small'`, the video's `language`, `tokenLevelTimestamps: true`)
     and `toCaptions({whisperCppOutput})`, and prints the captions. `to` is the
     full path of `.xherd/scratch/whisper.cpp` (`path.resolve`).
  4. Each caption is a word or a piece of one: a piece that starts with a space
     starts a new word. Join them into short lines, and leave out empty ones and
     sound labels such as `[Música]`.
- Show the user the transcribed words: they may need correcting.
