---
description: social-studio — answer the user's question, or turn the change they ask for into a commit proposal
argument-hint: <question or change>
---
# Ask

Arguments: `{{args}}`.

Read the rules in `{{path:rules}}` first and follow them.

Answer the question in plain words. When the user asks for a change to a
post, make it as in `{{path:create}}`, export and look at the PNGs again, and
propose the files as the next unused commit id. Do not commit yourself.

When the change is to a video, read `{{path:video-rules}}` first. Before the
final video is made, follow "Changes" in `{{path:video-build}}`; after, follow
`{{path:video-render}}` with the request.
