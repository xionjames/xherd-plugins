---
description: social-studio — build the editable video from the approved brief and open it for review
---
# Video build

Read the rules in `{{path:rules}}` and then `{{path:video-rules}}` and follow
them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter build`.
2. Read `.xherd/spec/brief.md` (approved), `brand/brand.md`, and the video's
   folder when it exists. If `brand/brand.md` does not exist, write it from the
   brief's `## Brand` section in the brand kit format, and copy the logo and
   reusable images into `brand/logo/` and `brand/assets/`. If the brief says the
   brand changed, update the kit.
3. When the video is already built (the user asked for changes, or the job
   reopens an earlier video), follow "Changes" below instead of steps 4 to 8.
4. Choose the folder, `videos/<YYYY-MM-DD>-<short-slug>/` (today's date, from
   `date +%F`), and copy the approved brief there as `brief.md`.
5. Copy each file in the brief's `## Files` table to its new name under
   `public/`, from `.xherd/uploads/` or from the full path the brief gives.
   Make a folder with `mkdir -p videos/<folder>/public/footage` first. Never
   change, move or delete an original. A file that is missing or will not open:
   say which with `xherd ask` and stop.
6. When the brief has a generated voice, follow "Generated voice" in the video
   rules: step 1 (Voicebox must answer), then from step 5: one clip per scene,
   then `voice.json`.
7. Write the project by "Remotion code" in the video rules: `package.json`,
   `tsconfig.json`, `.gitignore`, `src/`. Scene lengths, words, sounds and style
   come from the brief; a scene that speaks lasts at least as long as its clip.
   Every item the brief lists, animations and effects included, is its own
   named item.
8. When the brief has captions, add them by "Captions" in the video rules. Show
   the user transcribed words before you rely on them.
9. Install and check. Run each command on its own:
   - `cd videos/<folder>`
   - `npm install`
   - `npx remotion still src/index.ts Video ../../.xherd/scratch/still.png --frame=45`
   - `cd ../..`

   Look at the picture with your image-reading tool, and draw one frame of each
   other scene the same way. Fix errors, text off the picture, low contrast and
   wrong fonts before going on. Remotion downloads a browser to draw frames the
   first time: when the brief's `## Before you approve` did not say so, ask
   first.
10. Take the snapshot of `src/` ("Keeping the user's edits").
11. Register the editor: `xherd action ls`, then
    `xherd action add studio --label "Video editor" --run 'cd videos/<folder> && npm install && npx remotion studio src/index.ts --port=$XHERD_PORT_BASE' --kind service`
    Keep the single quotes. Registering the same id again replaces it. You
    cannot run it: the user does.
12. Write `HOW-TO-EDIT.md` by the video rules (the port comes from
    `printenv XHERD_PORT_BASE`), and add the video's line to the project's
    `README.md`.
13. List what changed with `git status --porcelain --untracked-files=all`.
    Choose the next unused commit id (while your earlier proposal of this video
    is still `proposed`, reuse its id), add or update the entry (heading and `files`) in
    `.xherd/spec/commits.md`, and propose every file of the video's folder
    except `export/` and `caption.md`, plus `README.md` and the `brand/` files
    you wrote. Never `node_modules` or `.xherd/`.
    `xherd commit propose C01 --subject "Spring sale video" --message "Add the spring sale video: editable project, footage and voice-over" --files videos/2026-12-23-spring-sale/brief.md,videos/2026-12-23-spring-sale/src/index.ts,README.md`
    Do not commit yourself.
14. Tell the user in a few plain words: run "Video editor" in xherd to watch and
    edit, or ask for changes here; approving keeps this version and the final
    video is made next. Say that they should stop the editor when done and not
    run it on public or shared Wi-Fi, because other devices on the network may
    be able to reach it. Then stop and wait.

## Changes

1. First compare `src/` with the snapshot ("Keeping the user's edits"): what
   differs, and what `.xherd/scratch/user-edits.md` lists, is the user's work
   and stays. A request that would change it: say which and ask.
2. Edit only the lines the request needs; never rewrite a whole file.
3. Copy any new or replaced file as in step 5, and add newly asked captions as
   in step 8. For a generated voice that is new or different, first follow
   "Generated voice" steps 1 to 4 (language, licence, permission for a cloned
   voice) and write the result under `## Voice-over` in the folder's
   `brief.md`; when only words changed, step 1 is enough. Then generate only
   the clips of the scenes that changed, update `voice.json`, and adjust their
   lengths and captions.
4. Keep `brief.md` in the video's folder true to what the video now says.
5. Do steps 9 to 14, proposing the commit again.
