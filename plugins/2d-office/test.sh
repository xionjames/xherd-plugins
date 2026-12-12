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

# --- sandbox -----------------------------------------------------------------
# The Herd page runs the view in a sandboxed frame: no inline script, no
# network, no storage, nothing built from strings.

for f in "$here"/index.html "$here"/shapes-preview.html; do
  name=$(basename "$f")
  total=$(grep -oi '<script' "$f" | wc -l | tr -d ' ')
  external=$(grep -oiE '<script[^>]*src=' "$f" | wc -l | tr -d ' ')
  expect "$name inline script" "$total" "$external"
  if grep -qiE '<[^>]*[[:space:]]on[a-z]+=' "$f"; then
    fail "$name: has an on...= attribute"
  fi
  ok
done

for f in "$here"/*.js; do
  name=$(basename "$f")
  if grep -nEw 'eval|fetch|innerHTML|localStorage' "$f"; then
    fail "$name: uses a word the sandbox forbids"
  fi
  ok
done

# --- index.html references ---------------------------------------------------

refs=$(grep -oE '(src|href)="[^"]+"' "$here/index.html" | sed 's/^[a-z]*="//; s/"$//')
[ -n "$refs" ] || fail "index.html: no references found"
ok
for ref in $refs; do
  case "$ref" in
    /api/v1/view-kit/xherd.css | /api/v1/view-kit/xherd-view.js) ok ;;
    /* | *://*) fail "index.html: $ref is not an own file or a kit file" ;;
    *) [ -f "$here/$ref" ] || fail "index.html: $ref does not exist"
       ok ;;
  esac
done

# --- shapes ------------------------------------------------------------------

for shape in character box desk zone handRaised bubbleSpinner bubbleIcon; do
  grep -qE "^[[:space:]]*$shape:" "$here/shapes.js" || fail "shapes.js: $shape is not exported"
  ok
done

echo "ok $n"
