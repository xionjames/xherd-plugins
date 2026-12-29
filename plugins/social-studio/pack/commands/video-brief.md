---
description: social-studio — start a video: ask for what is missing, plan it scene by scene, write the brief
argument-hint: [<ticket key or URL>] <what the video is about>
---
# Video brief

Arguments: `{{args}}`: optionally a ticket, then what the video is about, or
which earlier video to change.

Read the rules in `{{path:rules}}` and then `{{path:video-rules}}` and follow
them.

1. Mark the stage: `xherd stage enter brief`.
2. Check the tools: `node --version`, `ffmpeg -version` and `ffprobe -version`,
   and for captions from a recording `git --version` and `make --version`. For a
   missing one, write the exact install step in `## Before you approve`.
3. Look at what is already there before asking: the user's words, their
   attachments (`.xherd/uploads/`), `brand/brand.md`, `brand/` and `videos/`.
   For a folder path they gave, list it and use it where it is: copy nothing
   yet. Check each picture, clip and sound (`ffprobe` for size and length) and
   note the ones you cannot use and why. Without `ffprobe`, say they are not
   checked yet.
4. When they want to change a video that is already in `videos/`, start from
   its `brief.md`, `voice.json` and project: the brief keeps the same folder
   name and describes the video as it will be, with what changes said under
   `## Goal`. Keep what they did not ask to change, including edits they made
   in the editor.
5. Read `{{path:video-ideas}}`. When they attached a video or template to take
   ideas from, follow "A reference from somewhere else". When they ask for ideas
   or have not said how the video should go, follow "Offering ideas" and
   "Examples"; when they pasted a link, follow "Examples".
6. Work out what you still need. Ask only what you cannot infer:
   - files: footage, photos, logo, music, voice recording, fonts (ask them to
     attach them in the chat, or to give a folder path when they are too large);
   - what the video is about, its goal and audience;
   - voice-over: their own recording, a voice generated on their computer with
     Voicebox, or none;
   - platform and size, length, language;
   - visual style: colours, fonts, pace, transitions, animations, effects;
   - captions: yes or no;
   - when there is no brand kit, what a kit needs (name, colours, fonts, logo,
     tone of voice). Never guess a brand colour, font or logo.
7. When they want a generated voice, follow "Generated voice" in the video
   rules up to step 4: offer the suitable voices by name as an open question,
   and generate nothing yet. For a cloned voice, ask them to confirm it is
   their own or that they have permission to use it, and do not plan it until
   they do.
8. Write `.xherd/spec/brief.md` in the video brief format:
   - a scene-by-scene script whose words are final: what the voice says and
     what appears on screen;
   - in `## Files`, one row per file: the name or full path as given, the new
     clear name and folder, and what it is used for; then the unused and
     unusable ones with the reason;
   - in `## Before you approve`, every download or install the video needs
     (the project's packages, the browser Remotion downloads the first time to
     draw frames, a voice model, the speech model for captions from a
     recording) and the Remotion licence note;
   - every question that blocks building in `## Open questions`, and what you
     assumed in `## Assumptions`.
9. Open the gate: `xherd gate open brief`. Then stop and wait.
10. When the user answers or asks for changes, update the brief (take answered
   questions out of `## Open questions`) and open the gate again.
