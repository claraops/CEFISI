#!/usr/bin/env bash
# Self-check of the pure helpers of cefisi-deploy (no server, no Docker): bash Deploy/test.sh
set -u
here="$(cd "$(dirname "$0")" && pwd)"
# shellcheck disable=SC1091
. "$here/cefisi-deploy"
set +e
REPO=owner/name
fail=0
check() { if ! "$@"; then echo "FAIL: $*"; fail=1; fi; }
not() { ! "$@"; }

check valid_branch main
check valid_branch feat/pages
check valid_branch release-1.2
check not valid_branch '--force'
check not valid_branch 'a..b'
check not valid_branch 'x;rm -rf /'
check not valid_branch ''

check valid_password 'Abcdefghij12'
check not valid_password 'short1A'
check not valid_password 'alllowercase123'
check not valid_password "Abcdefghij12'x"

tmp="$(mktemp -d)"; ENV_FILE="$tmp/.env"
set_env A one; set_env B 'two $x'; set_env A three
check test "$(envval A)" = three
check test "$(envval B)" = 'two $x'
check test "$(grep -c '^A=' "$ENV_FILE")" = 1
check test "$(stat -c %a "$ENV_FILE" 2>/dev/null || echo 600)" = 600

curl() { echo "$FAKE"; }
FAKE='{"check_runs":[{"status":"completed","conclusion":"success"}]}'; check test "$(ci_state abc)" = ok
FAKE='{"check_runs":[{"status":"in_progress","conclusion":null}]}'; check test "$(ci_state abc)" = pending
FAKE='{"check_runs":[{"status":"completed","conclusion":"failure"}]}'; check test "$(ci_state abc)" = failed
FAKE='{"check_runs":[]}'; check test "$(ci_state abc)" = none
curl() { return 22; }; check test "$(ci_state abc)" = unknown

rm -rf "$tmp"
[ "$fail" = 0 ] && echo "cefisi-deploy: all checks passed" || exit 1
