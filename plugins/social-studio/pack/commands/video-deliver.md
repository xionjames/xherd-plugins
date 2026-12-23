---
description: social-studio — write the video's delivery sheet; once approved, the work is ready
---
# Video delivery

Read the rules in `{{path:rules}}` and then `{{path:video-rules}}` and follow
them. Arguments: `{{args}}`.

1. Mark the stage: `xherd stage enter deliver`.
2. Run `git status --porcelain --untracked-files=all`. When the video's folder
   has changes, or a file under its `src/` or `public/` is newer than the video
   file (`find videos/<folder>/src videos/<folder>/public -newer videos/<folder>/export/<short-slug>.mp4`),
   the video file may be older than the project: say so, and ask
   with `xherd ask` whether to make the video again (`{{path:video-render}}`),
   unless the user already said to keep this file.
3. If `.xherd/spec/delivery.md` exists and no newer video was saved since you
   wrote it (`find videos/<folder>/export -name '*.mp4' -newer .xherd/spec/delivery.md`
   prints nothing), try `xherd gate open deliver`.
   - Refused with `already_approved`: the user approved it. Tell the user, in
     one plain sentence and in the language they have been using, that the
     video is ready and that they finish the job from xherd (the *Finish
     locally* button). Do nothing else and stop.
   - Accepted: the gate is open again. Stop and wait.
4. Write `.xherd/spec/delivery.md` in the delivery format of the video rules.
   - Size, length and weight come from
     `ffprobe -v error -show_entries format=duration,size:stream=width,height -of json videos/<folder>/export/<short-slug>.mp4`,
     and the cover's size the same way from `export/cover.png`.
   - Give the first lines and hashtags of `caption.md`, so the user can copy
     them.
   - Check that the video's folder and the project's `README.md` follow the
     layout in the video rules (no stray files) and fix that first.
5. Only when `.xherd/instructions.md` has no "Agent instructions" section (the
   job has no saved agent): write `./.xherd/agent-draft.md` with your write
   tool, so xherd can offer to save an agent from this job. Keep it general,
   nothing about this video: the user is not a programmer (plain words, no git
   talk), read `brand/brand.md` first and follow it exactly, the project
   layout, the format and voice this job used, the language they write in, and
   anything in `.xherd/spec/user-notes.md` they had to repeat or correct.
   Then offer it:
   `xherd agent propose --name social-studio --description "Social media posts and brand work" --instructions-file ./.xherd/agent-draft.md`.
6. Open the gate: `xherd gate open deliver`, then stop and wait.
7. When the user asks for more changes to the video, follow
   `{{path:video-render}}` with their request: it makes the changes, renders
   and proposes the files as the next commit id. After it is recorded, this
   command runs again.
