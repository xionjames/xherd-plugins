#!/bin/sh
# Tests for the Odoo tracker plugins (odoo-project, odoo-helpdesk).
# No Odoo site and no network: run `sh plugins/odoo-project/test.sh`.
# Needs jq. Stops at the first failed case.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
project="$root/plugins/odoo-project/xherd-plugin.json"
base=https://odoo.example.com
n=0

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

ok() {
  n=$((n + 1))
}

# The id the manifest's `url` pattern reads from a URL ("" when it reads none).
# xherd prepends `^` and puts the escaped baseUrl in place of `{baseUrl}`.
url_id() {
  jq -r --arg base "$base" --arg u "$2" '
    ("^" + ($base | gsub("\\."; "\\.")) + (.data.tracker.url | ltrimstr("{baseUrl}"))) as $re
    | [$u | match($re)] | .[0].captures[0].string // ""' "$1"
}

# The id the manifest's `key` pattern reads from a key ("" when it reads none).
key_id() {
  jq -r --arg k "$2" '.data.tracker.key as $re | [$k | match($re)] | .[0].captures[0].string // ""' "$1"
}

# The link the manifest's first `links` rule makes of a text ("" when none).
link_of() {
  jq -r --arg base "$base" --arg t "$2" '
    .data.tracker.links[0] as $l
    | ([$t | match($l.pattern)] | .[0].captures[0].string // "") as $id
    | if $id == "" then "" else ($l.url | sub("\\{baseUrl\\}"; $base) | sub("\\{1\\}"; $id)) end' "$1"
}

expect() { # <what> <got> <want>
  [ "$2" = "$3" ] || fail "$1: got '$2', want '$3'"
  ok
}

# --- manifests ---------------------------------------------------------------

jq empty "$project" || fail "$project is not JSON"
ok
expect "project name" "$(jq -r .name "$project")" odoo-project
expect "project kind" "$(jq -r .kind "$project")" tracker
expect "project version" "$(jq -r .version "$project")" 0.1.0
expect "project command" "$(jq -c '.commands["ticket-get"]' "$project")" '["./odoo.sh","project.task"]'
expect "project settings" "$(jq -c '[.settings[].key]' "$project")" '["baseUrl","database","login","apiKey","keyPrefix"]'
expect "project secret" "$(jq -c '[.settings[] | select(.secret) | .key]' "$project")" '["apiKey"]'
expect "project keyPrefix" "$(jq -r '.settings[] | select(.key == "keyPrefix") | .default' "$project")" ODOO-
expect "project requires" "$(jq -c '[.requires[].name]' "$project")" '["curl","jq"]'
expect "project no checks" "$(jq -c '[.checks, .hosts, .data.tracker.hosts, .build]' "$project")" '[null,null,null,null]'
expect "project url length" "$(jq '.data.tracker.url | length <= 200' "$project")" true

# --- project regexes ---------------------------------------------------------

# 14-17 web client URLs (id first, model after it).
expect "p url 14" "$(url_id "$project" "$base/web#id=42&model=project.task&view_type=form")" 42
expect "p url 14 query" "$(url_id "$project" "$base/web?debug=1#id=42&model=project.task&view_type=form")" 42
expect "p url 14 action" "$(url_id "$project" "$base/web#id=42&cids=1&model=project.task&view_type=form")" 42
# 18+ URLs.
expect "p url 18 tasks" "$(url_id "$project" "$base/odoo/tasks/42")" 42
expect "p url 18 project" "$(url_id "$project" "$base/odoo/project/3/tasks/42")" 42
expect "p url 18 model" "$(url_id "$project" "$base/odoo/project.task/42")" 42
expect "p url 18 query" "$(url_id "$project" "$base/odoo/project/3/tasks/42?debug=1")" 42
# Not ours.
expect "p url helpdesk 14" "$(url_id "$project" "$base/web#id=42&model=helpdesk.ticket&view_type=form")" ""
expect "p url helpdesk 18" "$(url_id "$project" "$base/odoo/helpdesk/1/tickets/42")" ""
expect "p url helpdesk 18 model" "$(url_id "$project" "$base/odoo/helpdesk.ticket/42")" ""
expect "p url other model" "$(url_id "$project" "$base/web#id=42&model=project.task.type&view_type=form")" ""
expect "p url other host" "$(url_id "$project" "https://other.example.com/odoo/tasks/42")" ""
expect "p url host prefix" "$(url_id "$project" "https://odoo.example.com.evil.test/odoo/tasks/42")" ""
# Known limit: one capture group cannot require `model=` both before and after
# `id=`, so `web#model=project.task&id=42` (and a bare `web#id=42`) are read too.

expect "p key" "$(key_id "$project" ODOO-42)" 42
expect "p key bare" "$(key_id "$project" 42)" ""
expect "p key hash" "$(key_id "$project" "#42")" ""
expect "p key lower" "$(key_id "$project" odoo-42)" ""
expect "p key helpdesk" "$(key_id "$project" HD-42)" ""
expect "p key trailing" "$(key_id "$project" ODOO-42x)" ""

expect "p link" "$(link_of "$project" "see ODOO-7.")" "$base/web#id=7&model=project.task&view_type=form"
expect "p link none" "$(link_of "$project" "see XODOO-7 and odoo-7")" ""

echo "ok $n"
