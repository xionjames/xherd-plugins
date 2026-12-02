#!/bin/sh
# xherd tracker commands for Odoo 14-19 through its JSON-RPC API (/jsonrpc).
# Usage: odoo.sh <model>   (project.task or helpdesk.ticket)
# stdin: {command, input: {key, issue, url, worktree}, settings, secrets}.
# Answers on stdout; on failure exits 1 with one `odoo: ...` line on stderr.
# The same file lives in plugins/odoo-project and plugins/odoo-helpdesk:
# keep both copies identical.
set -eu

die() {
  printf 'odoo: %s\n' "$*" >&2
  exit 1
}

model=${1:-}
case $model in
  project.task) default_prefix=ODOO- ;;
  helpdesk.ticket) default_prefix=HD- ;;
  *) die "unknown model '$model' (project.task or helpdesk.ticket)" ;;
esac

in=$(cat)
printf '%s' "$in" | jq -e 'type == "object"' >/dev/null 2>&1 || die "stdin is not a JSON object"

# A string field of stdin ("" when missing, null or false).
field() {
  printf '%s' "$in" | jq -r "($1) // \"\" | tostring"
}

setting() { # <key>: a required setting
  v=$(field ".settings.$1")
  [ -n "$v" ] || die "setting $1 is not set"
  printf '%s' "$v"
}

command=$(field .command)
case $command in
  ticket-get) ;;
  *) die "unknown command $command" ;;
esac

base=$(setting baseUrl)
base=${base%/}
db=$(setting database)
login=$(setting login)
# The key stays in stdin: it is only read by jq, never put in an argv.
[ -n "$(field .secrets.apiKey)" ] || die "setting apiKey is not set"

issue=$(field .input.issue)
key=$(field .input.key)
url=$(field .input.url)
case $issue in
  '' | *[!0-9]*) die "issue reference '$issue' is not a record id" ;;
esac

# A ticket given as a key must be <keyPrefix><issue>. A ticket given as a URL
# (key #<id>) was read by the manifest's url pattern and skips this.
confirm_key() {
  prefix=$(field .settings.keyPrefix)
  [ -n "$prefix" ] || prefix=$default_prefix
  [ -n "$url" ] && return 0
  [ "$key" = "$prefix$issue" ] || die "key $key does not match the prefix $prefix (setting keyPrefix)"
}

# rpc <service> <method> <who json> <rest json>: calls
# <service>.<method>(db, who, apiKey, ...rest) and prints its result.
rpc() {
  payload=$(printf '%s' "$in" | jq -c --arg s "$1" --arg m "$2" --arg db "$db" \
    --argjson who "$3" --argjson rest "$4" '
    {jsonrpc: "2.0", method: "call", id: 1,
     params: {service: $s, method: $m, args: ([$db, $who, .secrets.apiKey] + $rest)}}')
  reply=$(printf '%s' "$payload" | curl -sS --max-time 20 -H 'Content-Type: application/json' \
    --data-binary @- "$base/jsonrpc" 2>&1) ||
    die "cannot reach $base/jsonrpc: $(printf '%s\n' "$reply" | head -n 1)"
  error=$(printf '%s' "$reply" | jq -r '
    if type != "object" then "not a JSON-RPC answer"
    elif .error then (.error.data.message // .error.message // "error" | tostring)
    elif has("result") then ""
    else "not a JSON-RPC answer" end' 2>/dev/null) ||
    die "not a JSON-RPC answer from $base/jsonrpc"
  [ -z "$error" ] || die "$(printf '%s\n' "$error" | head -n 1)"
  printf '%s' "$reply" | jq -c .result
}

auth() {
  uid=$(rpc common authenticate "$(jq -nc --arg l "$login" '$l')" '[{}]')
  [ "$uid" != false ] || die "login refused for $login"
}

ticket_get() {
  fields='["name","description","stage_id","create_uid"]'
  [ "$model" != helpdesk.ticket ] || fields='["name","description","stage_id","create_uid","partner_id"]'
  rec=$(rpc object execute_kw "$uid" "$(jq -nc --arg m "$model" --arg i "$issue" --argjson f "$fields" \
    '[$m, "read", [[$i | tonumber]], {fields: $f}]')")
  [ "$rec" != "[]" ] || die "$model $issue not found"
  msgs=$(rpc object execute_kw "$uid" "$(jq -nc --arg m "$model" --arg i "$issue" '
    ["mail.message", "search_read",
     [[["model", "=", $m], ["res_id", "=", ($i | tonumber)], ["message_type", "=", "comment"]]],
     {fields: ["id", "author_id", "body", "date"], order: "id asc"}]')")
  link="$base/web#id=$issue&model=$model&view_type=form"
  # Every field is a string: xherd takes no null. Many2one fields are
  # [id, name] or false.
  printf '%s\n%s\n' "$rec" "$msgs" | jq -c --arg url "$link" --arg model "$model" '
    def str: if . == false or . == null then "" else tostring end;
    def name: if type == "array" then (.[1] | str) else "" end;
    .[0][0] as $t
    | {title: ($t.name | str),
       body: ($t.description | str),
       state: ($t.stage_id | name),
       url: $url,
       author: ((if $model == "helpdesk.ticket" then ($t.partner_id | name) else "" end)
         | if . == "" then ($t.create_uid | name) else . end),
       comments: [.[1][] | {
         id: (.id | tostring),
         kind: "comment",
         author: (.author_id | name),
         body: (.body | str),
         createdAt: (.date | str | if . == "" then "" else sub(" "; "T") + "Z" end)}]}' -s
}

confirm_key
auth
case $command in
  ticket-get) ticket_get ;;
esac
