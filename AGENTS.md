# AGENTS.md

## Test
- Each plugin has its own script: `sh plugins/<name>/test.sh`. The catalog must parse: `jq . xherd-catalog.json`.

## View plugins
- They run sandboxed: no inline script, fetch, storage or eval; text goes in with `textContent`. Kit files by absolute path, own files relative.
- `plugins/2d-office/test.sh` greps for the forbidden words, comments included.
- Tests do not render views: check layout and behaviour in a browser.
- The host posts data only when it changes (no heartbeat): do not read a quiet gap as a reconnect.
- In the snapshot, `savedAgents[].jobs` lists every job that ever used the agent; a job's current agent is its `agent` field.
- Job statuses: queued, running, waiting-input, blocked, idle, parked, paused, watching, done, cancelled, error.
