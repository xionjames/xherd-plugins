---
description: social-studio — start a visual identity: ask what the brand is, write the discovery
argument-hint: [<ticket key or URL>] <the brand or project>
---
# Discovery

Arguments: `{{args}}`: the brand or project the identity is for.

Read the rules in `{{path:rules}}` first and follow them.

1. Mark the stage: `xherd stage enter discover`.
2. Read `brand/brand.md` and list `brand/` when they exist: this may be a
   refresh of an existing identity, and what exists is to be kept unless the
   user says otherwise. Look at what the user attached (`.xherd/uploads/`).
3. Write `.xherd/spec/discovery.md` in the discovery format. Fill in what the
   user already told you and what the attachments show; every other section
   starts with a question in `## Open questions` rather than a guess. Ask
   plainly, a few at a time, never more than eight: what the brand does and for
   whom, three words for its personality, what must stay and what to avoid,
   accounts or brands they like (ask them to attach examples), and where it
   will be used.
4. Open the gate: `xherd gate open discover`, then stop and wait.
5. When the user answers or asks for changes, update the document (take
   answered questions out of `## Open questions`) and open the gate again.
