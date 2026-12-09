#!/bin/sh
# Tests for the 2d-office view plugin.
# No xherd and no browser: run `sh plugins/2d-office/test.sh`.
# Needs jq. Stops at the first failed case.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
manifest="$here/xherd-plugin.json"
n=0

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

ok() {
  n=$((n + 1))
}

expect() { # <what> <got> <want>
  [ "$2" = "$3" ] || fail "$1: got '$2', want '$3'"
  ok
}

# --- manifest ----------------------------------------------------------------

jq empty "$manifest" || fail "$manifest is not JSON"
ok
expect "name" "$(jq -r .name "$manifest")" 2d-office
expect "kind" "$(jq -r .kind "$manifest")" view
expect "version" "$(jq -r .version "$manifest")" 0.1.0
expect "label" "$(jq -r .label "$manifest")" "2D office"
expect "entry" "$(jq -r .data.view.entry "$manifest")" index.html
expect "no build" "$(jq -c '[.build, .commands]' "$manifest")" '[null,null]'

# --- catalogue ---------------------------------------------------------------

catalog="$root/xherd-catalog.json"
entry=$(jq -c '.plugins[] | select(.name == "2d-office")' "$catalog")
[ -n "$entry" ] || fail "catalog 2d-office: no entry"
ok
expect "catalog path" "$(printf '%s' "$entry" | jq -r .path)" plugins/2d-office
expect "catalog name/kind" "$(printf '%s' "$entry" | jq -c '[.name, .kind]')" "$(jq -c '[.name, .kind]' "$manifest")"
expect "catalog url" "$(printf '%s' "$entry" | jq -r .url)" https://github.com/xionjames/xherd-plugins
expect "catalog no ref" "$(printf '%s' "$entry" | jq 'has("ref")')" false
expect "catalog description" "$(printf '%s' "$entry" | jq '.description | type')" '"string"'

echo "ok $n"
