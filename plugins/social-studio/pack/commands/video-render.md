---
description: social-studio — make the final video file as the project stands and put it up for approval
---
# Video render

Read the rules in `{{path:rules}}` and then `{{path:video-rules}}` and follow
them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter render`.
2. Read `.xherd/spec/brief.md` and `.xherd/spec/commits.md` to find the video's
   folder. The project is rendered as it stands, the user's edits included: do
   not restore or tidy anything they changed.
3. When the user asked for changes, make them first by steps 1 to 4 of
   "Changes" in `{{path:video-build}}`, take the snapshot of `src/` ("Keeping
   the user's edits"), then continue here.
4. `ffmpeg -version` and `ffprobe -version` must work. When they do not, tell
   the user in plain words how to install ffmpeg and stop.
5. Render the video and a cover. Run each command on its own. Choose for the
   cover a frame that shows the subject and the main text:
   - `cd videos/<folder>`
   - `npm install`
   - `npx remotion render src/index.ts Video export/<short-slug>.mp4`
   - `npx remotion still src/index.ts Video export/cover.png --frame=45`
   - `cd ../..`

   Remotion may download a browser the first time: ask before, unless the brief
   said so.
6. Check the file:
   - `ffprobe -v error -show_entries format=duration,size:stream=codec_type,width,height -of json videos/<folder>/export/<short-slug>.mp4`:
     the size matches the brief, and the length matches the project.
   - When the video should have sound:
     `ffmpeg -i videos/<folder>/export/<short-slug>.mp4 -af volumedetect -f null -`.
     A silent sound track is still a track, so read the volume.
   - Draw one frame of each scene into `.xherd/scratch/` with
     `ffmpeg -y -ss <seconds> -i videos/<folder>/export/<short-slug>.mp4 -frames:v 1 .xherd/scratch/frame-01.png`
     and look at each with your image-reading tool, and at the cover.

   Fix what is yours, take the snapshot again and render again. When the cause is the user's own edit, or
   the length now differs from the brief because of one, tell them and ask
   before changing it.
7. Write `videos/<folder>/caption.md` by the video rules, from the brief and the
   brand kit, in the video's language.
8. Register the player: `xherd action ls`, then
   `xherd action add play --label "Play final video" --run 'open videos/<folder>/export/<short-slug>.mp4' --kind task`
9. When the length or size differs from the video's line in `README.md`, correct
   that line.
10. List what changed with `git status --porcelain --untracked-files=all`.
    Choose the next unused commit id (while your earlier proposal of this video
    is still `proposed`, reuse its id), add or update the entry (heading and `files`) in
    `.xherd/spec/commits.md`, and propose the video file, the cover,
    `caption.md`, and whatever else changed in the video's folder since the last
    commit (edits made in the editor, files added from it), plus `README.md` and
    `brand/` files when they changed. Never `node_modules` or `.xherd/`.
    `xherd commit propose C02 --subject "Spring sale final video" --message "Add the final spring sale video, its cover and caption" --files videos/2026-12-23-spring-sale/export/spring-sale.mp4,videos/2026-12-23-spring-sale/export/cover.png,videos/2026-12-23-spring-sale/caption.md`
    Do not commit yourself.
11. Tell the user in a few plain words: run "Play final video" in xherd to watch
    it (the approval page cannot play it), then approve, or say what to change.
    Give the size, length and weight. Then stop and wait.
