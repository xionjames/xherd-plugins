# xherd-plugins

External plugins for [xherd](https://github.com/xionjames/xherd). One folder per plugin under `plugins/`; the folder name equals the manifest `name`.

| Plugin | Kind | Does |
|---|---|---|
| [`flutter`](plugins/flutter) | toolchain | Flutter SDK versions through `fvm`, from a `.flutter-version` file |
| [`social-studio`](plugins/social-studio) | flow | Social media posts and visual identities as editable SVG with PNG exports, and short videos built with Remotion, from a brand kit kept in the project |
| [`odoo-project`](plugins/odoo-project) | tracker | Odoo Project tasks (`ODOO-42` keys and task URLs), Odoo 14 to 19 |
| [`odoo-helpdesk`](plugins/odoo-helpdesk) | tracker | Odoo Helpdesk tickets (`HD-42` keys and ticket URLs), Odoo 14 to 19 |
| [`2d-office`](plugins/2d-office) | view | A Herd view: a 2D office where each agent walks between desks as its job moves |

## Install

```sh
xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/flutter
xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/odoo-project
xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/odoo-helpdesk
xherd plugin install https://github.com/xionjames/xherd-plugins --path plugins/2d-office
```

Pin a release with a ref (`--ref flutter-v0.1.0`) instead of following `HEAD`. Restart xherd afterwards (`xherd daemon restart`).

Plugins run with the rights of the agents' user: read a plugin's commands in the preview before confirming.

## Find these plugins

- This repository has the GitHub topic `xherd-plugin`, so xherd's default `github` catalogue source lists it with no setup. Installing it without `--path` lets you pick one of the plugins under `plugins/`.
- For one catalogue entry per plugin, add the raw URL of the index under Settings → Plugins → *Catalogue sources*:
  `https://raw.githubusercontent.com/xionjames/xherd-plugins/main/xherd-catalog.json`

## Odoo notes

- `baseUrl` is the site without a trailing slash (`https://yourcompany.odoo.com`).
- Both plugins talk to Odoo 14 to 19 through `/jsonrpc` with the user's login and an API key (Preferences → Account Security → New API Key). They need `curl` and `jq`.
- `keyPrefix` only confirms keys: links and key reading use `ODOO-` / `HD-` until xherd can put settings in tracker patterns. With another value, keys stop working; task and ticket URLs still do.
- The Jira tracker's key pattern also matches `ODOO-12` and `HD-12`: with both trackers on, which one reads the key depends on xherd's order. Paste the Odoo URL to be sure.
- Helpdesk is an Odoo Enterprise app: on Community, `odoo-helpdesk` fails with Odoo's error.
- `odoo-helpdesk` posts its comments as internal notes, so the customer is not emailed. `odoo-project` posts them as Discussions messages, which go to the task's followers.

## Rules for plugins here

- No `build` step: everything a plugin runs is committed, with the executable bit set.
- No symlinks.
- Bump the manifest `version` on every change.
- Every plugin has an entry in `xherd-catalog.json`.
- The two `odoo.sh` copies (`plugins/odoo-project`, `plugins/odoo-helpdesk`) stay identical.
- `sh plugins/odoo-project/test.sh` and `sh plugins/2d-office/test.sh` pass.
