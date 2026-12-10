#!/bin/sh
# Tests for the Odoo tracker plugins (odoo-project, odoo-helpdesk).
# No Odoo site and no network: run `sh plugins/odoo-project/test.sh`.
# Needs jq. Stops at the first failed case.
set -eu

here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
project="$root/plugins/odoo-project/xherd-plugin.json"
helpdesk="$root/plugins/odoo-helpdesk/xherd-plugin.json"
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
# One capture group cannot require `model=` both before and after `id=`, so
# `web#model=helpdesk.ticket&id=42` and a bare `web#id=42` are read here too:
# odoo.sh refuses them (see "url model" below).

expect "p key" "$(key_id "$project" ODOO-42)" 42
expect "p key bare" "$(key_id "$project" 42)" ""
expect "p key hash" "$(key_id "$project" "#42")" ""
expect "p key lower" "$(key_id "$project" odoo-42)" ""
expect "p key helpdesk" "$(key_id "$project" HD-42)" ""
expect "p key trailing" "$(key_id "$project" ODOO-42x)" ""

expect "p link" "$(link_of "$project" "see ODOO-7.")" "$base/web#id=7&model=project.task&view_type=form"
expect "p link none" "$(link_of "$project" "see XODOO-7 and odoo-7")" ""

# --- helpdesk manifest -------------------------------------------------------

jq empty "$helpdesk" || fail "$helpdesk is not JSON"
ok
expect "helpdesk name" "$(jq -r .name "$helpdesk")" odoo-helpdesk
expect "helpdesk kind" "$(jq -r .kind "$helpdesk")" tracker
expect "helpdesk version" "$(jq -r .version "$helpdesk")" 0.1.0
expect "helpdesk command" "$(jq -c '.commands["ticket-get"]' "$helpdesk")" '["./odoo.sh","helpdesk.ticket"]'
expect "helpdesk comment command" "$(jq -c '.commands["ticket-comment"]' "$helpdesk")" '["./odoo.sh","helpdesk.ticket"]'
expect "helpdesk settings" "$(jq -c '[.settings[].key]' "$helpdesk")" '["baseUrl","database","login","apiKey","keyPrefix"]'
expect "helpdesk secret" "$(jq -c '[.settings[] | select(.secret) | .key]' "$helpdesk")" '["apiKey"]'
expect "helpdesk keyPrefix" "$(jq -r '.settings[] | select(.key == "keyPrefix") | .default' "$helpdesk")" HD-
expect "helpdesk requires" "$(jq -c '[.requires[].name]' "$helpdesk")" '["curl","jq"]'
expect "helpdesk no checks" "$(jq -c '[.checks, .hosts, .data.tracker.hosts, .build]' "$helpdesk")" '[null,null,null,null]'
expect "helpdesk url length" "$(jq '.data.tracker.url | length <= 200' "$helpdesk")" true

# --- helpdesk regexes --------------------------------------------------------

# 14-17 web client URLs (id first, model after it).
expect "h url 14" "$(url_id "$helpdesk" "$base/web#id=42&model=helpdesk.ticket&view_type=form")" 42
expect "h url 14 query" "$(url_id "$helpdesk" "$base/web?debug=1#id=42&model=helpdesk.ticket&view_type=form")" 42
expect "h url 14 action" "$(url_id "$helpdesk" "$base/web#id=42&cids=1&model=helpdesk.ticket&view_type=form")" 42
# 18+ URLs.
expect "h url 18 tickets" "$(url_id "$helpdesk" "$base/odoo/tickets/42")" 42
expect "h url 18 helpdesk" "$(url_id "$helpdesk" "$base/odoo/helpdesk/1/tickets/42")" 42
expect "h url 18 model" "$(url_id "$helpdesk" "$base/odoo/helpdesk.ticket/42")" 42
expect "h url 18 query" "$(url_id "$helpdesk" "$base/odoo/helpdesk/1/tickets/42?debug=1")" 42
# Not ours.
expect "h url project 14" "$(url_id "$helpdesk" "$base/web#id=42&model=project.task&view_type=form")" ""
expect "h url project 18" "$(url_id "$helpdesk" "$base/odoo/project/3/tasks/42")" ""
expect "h url project 18 tasks" "$(url_id "$helpdesk" "$base/odoo/tasks/42")" ""
expect "h url project 18 model" "$(url_id "$helpdesk" "$base/odoo/project.task/42")" ""
expect "h url other model" "$(url_id "$helpdesk" "$base/web#id=42&model=helpdesk.ticket.type&view_type=form")" ""
expect "h url other host" "$(url_id "$helpdesk" "https://other.example.com/odoo/tickets/42")" ""
expect "h url host prefix" "$(url_id "$helpdesk" "https://odoo.example.com.evil.test/odoo/tickets/42")" ""
# As for Project, `web#model=project.task&id=42` and a bare `web#id=42` are
# read here too: odoo.sh refuses them (see "url model" below).

expect "h key" "$(key_id "$helpdesk" HD-42)" 42
expect "h key bare" "$(key_id "$helpdesk" 42)" ""
expect "h key hash" "$(key_id "$helpdesk" "#42")" ""
expect "h key lower" "$(key_id "$helpdesk" hd-42)" ""
expect "h key project" "$(key_id "$helpdesk" ODOO-42)" ""
expect "h key trailing" "$(key_id "$helpdesk" HD-42x)" ""

expect "h link" "$(link_of "$helpdesk" "see HD-7.")" "$base/web#id=7&model=helpdesk.ticket&view_type=form"
expect "h link none" "$(link_of "$helpdesk" "see XHD-7 and hd-7")" ""
expect "h link not project" "$(link_of "$helpdesk" "see ODOO-7")" ""

# --- odoo.sh: the two copies ---------------------------------------------------

pscript="$root/plugins/odoo-project/odoo.sh"
hscript="$root/plugins/odoo-helpdesk/odoo.sh"
cmp -s "$pscript" "$hscript" || fail "the two odoo.sh copies differ"
ok
[ -x "$pscript" ] && [ -x "$hscript" ] || fail "odoo.sh is not executable"
ok

# --- odoo.sh against a fake curl -----------------------------------------------

# The fake curl reads the JSON-RPC payload on stdin, logs it (one per line in
# $FAKE_DIR/log, its URL in $FAKE_DIR/urls) and answers with the canned reply
# $FAKE_DIR/reply/<service>.<method>, or object.<model>.<method> for
# execute_kw. No reply file: it fails like an unreachable host.
fake=$(mktemp -d)
trap 'rm -rf "$fake"' EXIT
mkdir "$fake/bin" "$fake/reply"
apikey=sekret-api-key-123
cat >"$fake/bin/curl" <<'EOF'
#!/bin/sh
for a in "$@"; do
  case $a in *"$FAKE_KEY"*) echo "fake curl: the API key is in argv" >&2; exit 99 ;; esac
done
for a in "$@"; do url=$a; done
payload=$(cat)
printf '%s\n' "$payload" >>"$FAKE_DIR/log"
printf '%s\n' "$url" >>"$FAKE_DIR/urls"
name=$(printf '%s' "$payload" | jq -r '.params
  | if .service == "object" then "object.\(.args[3]).\(.args[4])" else "\(.service).\(.method)" end')
[ -f "$FAKE_DIR/reply/$name" ] || { echo "curl: (7) Failed to connect to odoo.example.com port 443" >&2; exit 7; }
cat "$FAKE_DIR/reply/$name"
EOF
chmod +x "$fake/bin/curl"

answer() { # <name> <reply json>
  printf '%s' "$2" >"$fake/reply/$1"
}

# The stdin xherd sends: req <command> <key> <issue> [url] [settings to merge] [secrets]
req() {
  jq -nc --arg c "$1" --arg k "$2" --arg i "$3" --arg u "${4:-}" \
    --argjson s "${5:-null}" --argjson sec "${6:-null}" --arg key "$apikey" '
    {command: $c,
     input: {key: $k, issue: $i, url: (if $u == "" then null else $u end), worktree: "/tmp/wt"},
     settings: ({baseUrl: "https://odoo.example.com/", database: "db1", login: "me@example.com"}
       + ($s // {}) | with_entries(select(.value != null))),
     secrets: ($sec // {apiKey: $key})}'
}

# run_odoo <script> <model> <stdin>: sets out, err, rc; the log starts empty.
run_odoo() {
  : >"$fake/log"
  : >"$fake/urls"
  set +e
  out=$(printf '%s' "$3" | FAKE_DIR="$fake" FAKE_KEY="$apikey" PATH="$fake/bin:$PATH" "$1" "$2" 2>"$fake/err")
  rc=$?
  set -e
  err=$(cat "$fake/err")
}

# A failed call: exit 1, exactly one stderr line, no key anywhere.
expect_error() { # <what> <stderr line>
  [ "$rc" -ne 0 ] || fail "$1: exit 0, want a failure"
  ok
  expect "$1 stderr" "$err" "$2"
  case "$out$err" in *"$apikey"*) fail "$1: the API key was printed" ;; esac
  ok
}

calls() { wc -l <"$fake/log" | tr -d ' '; }
logged() { # <line number> <jq filter>: a logged request, filtered
  sed -n "${1}p" "$fake/log" | jq -c "$2"
}

# Project: ticket-get.
answer common.authenticate '{"jsonrpc":"2.0","id":1,"result":7}'
answer object.project.task.read '{"jsonrpc":"2.0","id":1,"result":[{"id":42,"name":"Fix the login","description":"<p>Steps</p>","stage_id":[3,"In Progress"],"create_uid":[2,"Mitchell Admin"]}]}'
answer object.mail.message.search_read '{"jsonrpc":"2.0","id":1,"result":[{"id":9,"author_id":[5,"Marc Demo"],"body":"<p>first</p>","date":"2024-05-01 10:20:30"},{"id":12,"author_id":false,"body":"<p>second</p>","date":"2024-05-02 08:00:00"}]}'
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42)"
expect "p get exit" "$rc" 0
expect "p get" "$(printf '%s' "$out" | jq -cS .)" "$(jq -ncS '{
  title: "Fix the login", body: "<p>Steps</p>", state: "In Progress",
  url: "https://odoo.example.com/web#id=42&model=project.task&view_type=form",
  author: "Mitchell Admin",
  comments: [
    {id: "9", kind: "comment", author: "Marc Demo", body: "<p>first</p>", createdAt: "2024-05-01T10:20:30Z"},
    {id: "12", kind: "comment", author: "", body: "<p>second</p>", createdAt: "2024-05-02T08:00:00Z"}]}')"
expect "p get stderr" "$err" ""
expect "p get calls" "$(calls)" 3
expect "p get url" "$(sed -n 1p "$fake/urls")" https://odoo.example.com/jsonrpc
expect "p get auth" "$(logged 1 '[.jsonrpc, .method, .params.service, .params.method, .params.args]')" \
  "[\"2.0\",\"call\",\"common\",\"authenticate\",[\"db1\",\"me@example.com\",\"$apikey\",{}]]"
expect "p get read" "$(logged 2 '.params.args')" \
  "[\"db1\",7,\"$apikey\",\"project.task\",\"read\",[[42]],{\"fields\":[\"name\",\"description\",\"stage_id\",\"create_uid\"]}]"
expect "p get messages" "$(logged 3 '.params.args[3:]')" \
  '["mail.message","search_read",[[["model","=","project.task"],["res_id","=",42],["message_type","=","comment"]]],{"fields":["id","author_id","body","date"],"order":"id asc"}]'

# Helpdesk: the customer is the author; false fields read as "".
answer object.helpdesk.ticket.read '{"jsonrpc":"2.0","id":1,"result":[{"id":42,"name":"Printer down","description":false,"stage_id":false,"create_uid":[2,"Mitchell Admin"],"partner_id":[8,"Azure Interior"]}]}'
answer object.mail.message.search_read '{"jsonrpc":"2.0","id":1,"result":[]}'
run_odoo "$hscript" helpdesk.ticket "$(req ticket-get HD-42 42)"
expect "h get exit" "$rc" 0
expect "h get" "$(printf '%s' "$out" | jq -cS .)" "$(jq -ncS '{
  title: "Printer down", body: "", state: "",
  url: "https://odoo.example.com/web#id=42&model=helpdesk.ticket&view_type=form",
  author: "Azure Interior", comments: []}')"
expect "h get read" "$(logged 2 '.params.args[3:]')" \
  '["helpdesk.ticket","read",[[42]],{"fields":["name","description","stage_id","create_uid","partner_id"]}]'
expect "h get messages model" "$(logged 3 '.params.args[5][0][0]')" '["model","=","helpdesk.ticket"]'
answer object.helpdesk.ticket.read '{"jsonrpc":"2.0","id":1,"result":[{"id":42,"name":"Printer down","description":"<p>x</p>","stage_id":[1,"New"],"create_uid":[2,"Mitchell Admin"],"partner_id":false}]}'
run_odoo "$hscript" helpdesk.ticket "$(req ticket-get HD-42 42)"
expect "h get no partner" "$(printf '%s' "$out" | jq -r .author)" "Mitchell Admin"

# Errors.
answer common.authenticate '{"jsonrpc":"2.0","id":1,"result":false}'
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42)"
expect_error "login refused" "odoo: login refused for me@example.com"
expect "login refused calls" "$(calls)" 1
answer common.authenticate '{"jsonrpc":"2.0","id":1,"result":7}'

answer object.project.task.read '{"jsonrpc":"2.0","id":1,"result":[]}'
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42)"
expect_error "not found" "odoo: project.task 42 not found"

answer object.helpdesk.ticket.read '{"jsonrpc":"2.0","id":1,"error":{"code":200,"message":"Odoo Server Error","data":{"name":"builtins.KeyError","message":"Object helpdesk.ticket doesn'"'"'t exist\nmore detail"}}}'
run_odoo "$hscript" helpdesk.ticket "$(req ticket-get HD-42 42)"
expect_error "rpc error" "odoo: Object helpdesk.ticket doesn't exist"

rm "$fake/reply/common.authenticate"
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42)"
expect_error "unreachable" "odoo: cannot reach https://odoo.example.com/jsonrpc: curl: (7) Failed to connect to odoo.example.com port 443"
answer common.authenticate '{"jsonrpc":"2.0","id":1,"result":7}'

run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" '{"login":null}')"
expect_error "missing login" "odoo: setting login is not set"
expect "missing login calls" "$(calls)" 0
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" "" '{}')"
expect_error "missing key" "odoo: setting apiKey is not set"
expect "missing key calls" "$(calls)" 0

run_odoo "$pscript" project.task "$(req ticket-delete ODOO-42 42)"
expect_error "unknown command" "odoo: unknown command ticket-delete"

# keyPrefix: a key must carry it (the plugin's default when unset or empty);
# a ticket given as a URL (key #42) skips the check.
answer object.project.task.read '{"jsonrpc":"2.0","id":1,"result":[{"id":42,"name":"Fix the login","description":false,"stage_id":false,"create_uid":false}]}'
answer object.mail.message.search_read '{"jsonrpc":"2.0","id":1,"result":[]}'
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" '{"keyPrefix":"ODOO-"}')"
expect "prefix default" "$rc" 0
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" '{"keyPrefix":""}')"
expect "prefix empty" "$rc" 0
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" '{"keyPrefix":"TASK-"}')"
expect_error "prefix other" "odoo: key ODOO-42 does not match the prefix TASK- (setting keyPrefix)"
expect "prefix other calls" "$(calls)" 0
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 43)"
expect_error "prefix issue" "odoo: key ODOO-42 does not match the prefix ODOO- (setting keyPrefix)"
run_odoo "$hscript" helpdesk.ticket "$(req ticket-get ODOO-42 42)"
expect_error "prefix helpdesk" "odoo: key ODOO-42 does not match the prefix HD- (setting keyPrefix)"
expect "prefix helpdesk calls" "$(calls)" 0
run_odoo "$pscript" project.task "$(req ticket-get "#42" 42 "https://odoo.example.com/odoo/tasks/42" '{"keyPrefix":"TASK-"}')"
expect "prefix url" "$rc" 0
expect "prefix url title" "$(printf '%s' "$out" | jq -r .title)" "Fix the login"

# url model: a /web# URL must name the plugin's model; the 18+ form is
# already pinned to it by the manifest.
run_odoo "$pscript" project.task "$(req ticket-get "#42" 42 "$base/web#model=project.task&id=42&view_type=form")"
expect "url model first" "$rc" 0
run_odoo "$pscript" project.task "$(req ticket-get "#42" 42 "$base/web?debug=1#id=42&model=project.task")"
expect "url model query" "$rc" 0
run_odoo "$pscript" project.task "$(req ticket-get "#42" 42 "$base/web#model=helpdesk.ticket&id=42")"
expect_error "url model other" "odoo: $base/web#model=helpdesk.ticket&id=42 is not a project.task URL"
expect "url model other calls" "$(calls)" 0
run_odoo "$pscript" project.task "$(req ticket-get "#42" 42 "$base/web#id=42&model=project.task.type")"
expect_error "url model longer" "odoo: $base/web#id=42&model=project.task.type is not a project.task URL"
run_odoo "$hscript" helpdesk.ticket "$(req ticket-get "#42" 42 "$base/web#id=42")"
expect_error "url model bare" "odoo: $base/web#id=42 is not a helpdesk.ticket URL"
expect "url model bare calls" "$(calls)" 0

# baseUrl must be https: the API key goes with every call.
run_odoo "$pscript" project.task "$(req ticket-get ODOO-42 42 "" '{"baseUrl":"http://odoo.example.com"}')"
expect_error "http baseUrl" "odoo: setting baseUrl must start with https://"
expect "http baseUrl calls" "$(calls)" 0

# --- ticket-comment ------------------------------------------------------------

# The stdin of ticket-comment: req's, plus the body.
comment_req() { # <key> <issue> <body> [url]
  req ticket-comment "$1" "$2" "${4:-}" | jq -c --arg b "$3" '.input.body = $b'
}
version() { # <server_version_info[0]>: what common.version answers
  answer common.version "$(jq -nc --argjson v "$1" '{jsonrpc: "2.0", id: 1,
    result: {server_version: "x", server_version_info: [$v, 0, 0, "final", 0, ""], protocol_version: 1}}')"
}
nl='
'
body="a & b <c> \"q\"${nl}line 2"
escaped='a &amp; b &lt;c&gt; "q"<br>line 2<!-- xherd -->'

# Before 17: the body goes as is (already HTML), no body_is_html.
version 16
answer object.project.task.message_post '{"jsonrpc":"2.0","id":1,"result":101}'
run_odoo "$pscript" project.task "$(comment_req ODOO-42 42 "$body")"
expect "p comment exit" "$rc" 0
expect "p comment out" "$out" null
expect "p comment stderr" "$err" ""
expect "p comment calls" "$(calls)" 3
expect "p comment version" "$(logged 2 '[.params.service, .params.method, .params.args]')" '["common","version",[]]'
expect "p comment post" "$(logged 3 '.params.args')" "$(jq -nc --arg k "$apikey" --arg b "$escaped" \
  '["db1", 7, $k, "project.task", "message_post", [[42]],
    {body: $b, message_type: "comment", subtype_xmlid: "mail.mt_comment"}]')"

# 17 and later (saas versions too): body_is_html, else Odoo escapes it again.
# Helpdesk posts an internal note: a comment would email the customer, a follower.
version 17
answer object.helpdesk.ticket.message_post '{"jsonrpc":"2.0","id":1,"result":101}'
run_odoo "$hscript" helpdesk.ticket "$(comment_req HD-42 42 "$body")"
expect "h comment out" "$out" null
expect "h comment post" "$(logged 3 '.params.args[3:]')" "$(jq -nc --arg b "$escaped" \
  '["helpdesk.ticket", "message_post", [[42]],
    {body: $b, message_type: "comment", subtype_xmlid: "mail.mt_note", body_is_html: true}]')"
version '"saas~17"'
run_odoo "$hscript" helpdesk.ticket "$(comment_req HD-42 42 "x")"
expect "h comment saas" "$(logged 3 '.params.args[6].body_is_html')" true
version 19
crlf=$(printf 'one\r\ntwo\rthree')
run_odoo "$pscript" project.task "$(comment_req "#42" 42 "$crlf" "https://odoo.example.com/odoo/tasks/42")"
expect "p comment crlf" "$(logged 3 '.params.args[6] | [.body, .body_is_html]')" \
  '["one<br>two<br>three<!-- xherd -->",true]'

# Errors: the key check comes first; Odoo's error is passed on.
run_odoo "$pscript" project.task "$(comment_req HD-42 42 "x")"
expect_error "comment prefix" "odoo: key HD-42 does not match the prefix ODOO- (setting keyPrefix)"
expect "comment prefix calls" "$(calls)" 0
answer object.project.task.message_post '{"jsonrpc":"2.0","id":1,"error":{"code":200,"message":"Odoo Server Error","data":{"message":"Record does not exist or has been deleted."}}}'
run_odoo "$pscript" project.task "$(comment_req ODOO-42 42 "x")"
expect_error "comment rpc error" "odoo: Record does not exist or has been deleted."
run_odoo "$pscript" project.task "$(comment_req ODOO-42 42 "")"
expect_error "comment empty" "odoo: the comment body is empty"
expect "comment empty calls" "$(calls)" 0
# A failed common.version stops the comment: no message_post.
answer common.version '{"jsonrpc":"2.0","id":1,"error":{"code":200,"message":"Odoo Server Error","data":{"message":"version unavailable"}}}'
run_odoo "$pscript" project.task "$(comment_req ODOO-42 42 "x")"
expect_error "comment version error" "odoo: version unavailable"
expect "comment version error calls" "$(calls)" 2

# Catalogue index: one entry per plugin folder, each naming the manifest at its path.
catalog="$root/xherd-catalog.json"
plugin_count=$(find "$root/plugins" -mindepth 2 -maxdepth 2 -name xherd-plugin.json | wc -l | tr -d ' ')
jq -e --argjson n "$plugin_count" '.xherdCatalog == 1 and (.plugins | length) == $n' "$catalog" >/dev/null ||
  fail "catalog: not xherdCatalog 1 with one entry per plugin folder ($plugin_count)"
ok
for name in flutter odoo-project odoo-helpdesk; do
  entry=$(jq -c --arg n "$name" '.plugins[] | select(.name == $n)' "$catalog")
  [ -n "$entry" ] || fail "catalog $name: no entry"
  path=$(printf '%s' "$entry" | jq -r '.path')
  manifest="$root/$path/xherd-plugin.json"
  [ -f "$manifest" ] || fail "catalog $name: no manifest at $path"
  expect "catalog $name name/kind" "$(jq -c '[.name, .kind]' "$manifest")" \
    "$(printf '%s' "$entry" | jq -c '[.name, .kind]')"
  expect "catalog $name url" "$(printf '%s' "$entry" | jq -r '.url')" \
    https://github.com/xionjames/xherd-plugins
  expect "catalog $name no ref" "$(printf '%s' "$entry" | jq 'has("ref")')" false
  expect "catalog $name description" "$(printf '%s' "$entry" | jq '.description | type')" '"string"'
done

echo "ok $n"
