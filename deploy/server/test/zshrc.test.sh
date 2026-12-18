#!/usr/bin/env bash
# shellcheck disable=SC2015
#
# Checks the short commands in deploy/server/files/home/zshrc, the ~/.zshrc that
# sigrak-setup.sh writes for ADMIN_USER (RS-117, RS-127):
#   - zsh -n on the template; it sets INTERACTIVE_COMMENTS, so a pasted guide line with a
#     trailing `# comment` runs the command only (checked in zsh -i against a control without it);
#   - the whole ~/.zshrc block in docs/server/terminal-zsh-neovim.md is the template's, and the
#     guide's one-line way to add the option on a running server is idempotent;
#   - the block from "# short commands" to "# end of short commands" is the same text
#     as the ~/.zshrc block in docs/server/terminal-zsh-neovim.md, the lines added with
#     `cat >> ~/.zshrc` there are the template's, and the `ops` function in
#     docs/server/pemantauan.md is the template's;
#   - the block run in zsh with stand-in sudo, docker and git under a fake /opt/apps/sigrak:
#     ops always loads compose.yaml and the Backrest override, adds compose.apps.yaml and
#     --profile backup only when their files exist, and passes arguments through unchanged;
#     the reset functions run in the production folder, take the email as one argument
#     (never as command text) and only print usage without one; latest-tag prints the
#     12-character tag; deploy runs deploy.sh;
#   - with Docker Compose present: the file list ops builds is a valid sigrak-ops project.
# The staging copy without the production-only lines is checked in sigrak-setup.test.sh.
#
#   bash deploy/server/test/zshrc.test.sh
set -euo pipefail

repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
template="${repo}/deploy/server/files/home/zshrc"
pass=0
fail=0
ok() { printf '  [ok] %s\n' "$*"; pass=$((pass + 1)); }
bad() { printf '  [!!] %s\n' "$*"; fail=$((fail + 1)); }
same() { # same <description> <expected> <actual>
    if [[ "$2" == "$3" ]]; then ok "$1"; else bad "$1"; diff <(printf '%s\n' "$2") <(printf '%s\n' "$3") | sed 's/^/       /' || true; fi
}

command -v zsh >/dev/null || { echo "zsh is needed for this test (apt install zsh)" >&2; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "== Template"
if zsh -n "$template"; then ok "zsh -n on the template"; else bad "zsh -n on the template"; fi
block() { sed -n '/^# short commands$/,/^# end of short commands$/p' "$1"; }
tpl_block="$(block "$template")"
grep -qx '# production only (sigrak-1, sigrak-2)' <<<"$tpl_block" && ok "production-only marker in the block" ||
    bad "no '# production only' line in the block"
for name in deploy latest-tag reset-password reset-2fa ops; do
    grep -qE "^(alias ${name}=|${name}\(\) \{)" <<<"$tpl_block" && ok "template defines ${name}" || bad "template lacks ${name}"
done
prod_part="$(sed -n '/^# production only/,/^# end of short commands$/p' <<<"$tpl_block")"
for name in reset-password reset-2fa ops; do
    grep -q "^${name}() {" <<<"$prod_part" && ok "${name} is in the production-only part" || bad "${name} is outside the production-only part"
done

grep -qxE 'setopt .*\bINTERACTIVE_COMMENTS\b.*' "$template" && ok "template sets INTERACTIVE_COMMENTS (guide lines end in # comments)" ||
    bad "template lacks setopt INTERACTIVE_COMMENTS"

echo "== Same text as the guides"
whole() { sed -n '/^# history$/,/^# end of short commands$/p' "$1"; }
same "the whole ~/.zshrc block in terminal-zsh-neovim.md is the template's (label sigrak-1)" \
    "$(whole "$template" | sed 's/@LABEL@/sigrak-1/')" "$(whole "${repo}/docs/server/terminal-zsh-neovim.md")"
# The line that adds the option on a running server: idempotent, and after it a pasted
# `command   # comment <you>` runs the command only.
add_line="$(grep -m1 -E "^grep .*interactive.*>> ~/\.zshrc$" "${repo}/docs/server/terminal-zsh-neovim.md" || true)"
if [[ -n "$add_line" ]]; then
    mkdir -p "${tmp}/home"
    printf '%s\n' 'setopt HIST_IGNORE_SPACE' >"${tmp}/home/.zshrc"
    HOME="${tmp}/home" zsh -f -c "${add_line}; ${add_line}"
    [[ "$(grep -c 'INTERACTIVE_COMMENTS' "${tmp}/home/.zshrc")" == 1 ]] &&
        ok "guide: adding INTERACTIVE_COMMENTS twice leaves one line" || bad "guide: the add line is not idempotent"
    printf '%s\n' 'setopt INTERACTIVE_COMMENTS' >"${tmp}/home/.zshrc"
    HOME="${tmp}/home" zsh -f -c "${add_line}"
    [[ "$(grep -c 'INTERACTIVE_COMMENTS' "${tmp}/home/.zshrc")" == 1 ]] &&
        ok "guide: nothing added when the template line is there" || bad "guide: the add line duplicates the template's option"
    # Comments matter only in an interactive shell: feed the lines to zsh -i on stdin, as a paste.
    pasted() { # pasted <zshrc>: output of a pasted line with a trailing comment, after sourcing <zshrc>
        (cd "$tmp" && printf 'PS1=\nsource %s\nprint ran      # expect: /home/<you>/.zshrc; x > y | z\nexit\n' "$1" |
            HOME="${tmp}/home" zsh -f -i 2>&1 | tr -d '\r') || true
    }
    : >"${tmp}/home/plain.zshrc"
    out="$(pasted "${tmp}/home/plain.zshrc")"
    grep -q 'ran$' <<<"$out" && bad "control: without the option the comment was ignored too, so the next check proves nothing" ||
        ok "control: without the option the pasted comment breaks the line"
    rm -f "${tmp}/y"
    out="$(pasted "${tmp}/home/.zshrc")"
    grep -q 'ran$' <<<"$out" && ! grep -q 'zsh:' <<<"$out" && [[ ! -e "${tmp}/y" ]] &&
        ok "with the option on, a pasted trailing # comment is ignored" || bad "trailing comment not ignored: ${out}"
else
    bad "no line in terminal-zsh-neovim.md that adds INTERACTIVE_COMMENTS to ~/.zshrc"
fi

same "block equals the ~/.zshrc block in terminal-zsh-neovim.md" \
    "$(block "${repo}/docs/server/terminal-zsh-neovim.md")" "$tpl_block"
heredoc() { # heredoc <file> <first line>: the lines of the `cat >> ~/.zshrc` heredoc starting with it
    awk -v first="$2" '/^cat >> ~\/\.zshrc <<.EOF.$/ { on = 1; next } /^EOF$/ { on = 0 } on && $0 == first { take = 1 } on && take' "$1"
}
added="$(heredoc "${repo}/docs/server/terminal-zsh-neovim.md" "alias deploy='sudo /opt/apps/sigrak/src/deploy/server/deploy.sh'")"
same "lines added with cat >> in terminal-zsh-neovim.md are the template's" \
    "$(sed -n '/^alias deploy=/,/^reset-2fa() {/p' <<<"$tpl_block"; sed -n '/^reset-2fa() {/,/^}/p' <<<"$tpl_block" | tail -n +2)" "$added"
fn() { sed -n "/^$2() {/,/^}/p" <<<"$1"; }
same "ops in pemantauan.md is the template's" \
    "$(fn "$tpl_block" ops)" "$(fn "$(heredoc "${repo}/docs/server/pemantauan.md" 'ops() {')" ops)"

echo "== Run in zsh with stand-ins"
root="${tmp}/sigrak"
mkdir -p "${tmp}/bin" "${root}/production" "${root}/ops" "${root}/src/deploy/server"
# sudo runs the command as it is; docker and git print what they were given.
cat >"${tmp}/bin/sudo" <<'EOF'
#!/usr/bin/env bash
exec "$@"
EOF
cat >"${tmp}/bin/docker" <<'EOF'
#!/usr/bin/env bash
{ printf 'cwd %s\n' "$PWD"; printf '%s\n' "$@"; } >"$STUB_LOG"
EOF
cat >"${tmp}/bin/git" <<'EOF'
#!/usr/bin/env bash
case " $* " in
    *" pull "*) exit 0 ;;
    *" log "*) echo 'b8059475da4f0123456789abcdef0123456789ab feat(staff): reset link' ;;
esac
EOF
cat >"${root}/src/deploy/server/deploy.sh" <<'EOF'
#!/usr/bin/env bash
printf 'deploy.sh %s\n' "$*" >"$STUB_LOG"
EOF
chmod +x "${tmp}/bin/"* "${root}/src/deploy/server/deploy.sh"
printf '%s\n' "${tpl_block//\/opt\/apps\/sigrak/${root}}" >"${tmp}/block.zsh"
export STUB_LOG="${tmp}/calls"
run() { # run <zsh command line>: exit code and stdout+stderr in $out, stub log in $calls
    : >"$STUB_LOG"
    set +e
    # A script file, not zsh -c: zsh expands aliases there only on lines read after the definition.
    printf 'source %s\n%s\n' "${tmp}/block.zsh" "$1" >"${tmp}/run.zsh"
    out="$(PATH="${tmp}/bin:${PATH}" zsh -f "${tmp}/run.zsh" 2>&1)"
    rc=$?
    set -e
    calls="$(cat "$STUB_LOG")"
}

d="${root}/src/deploy"
ops_base="compose
-p
sigrak-ops
-f
${d}/ops/compose.yaml
-f
${d}/backup/backrest/compose.backrest.yaml"
run 'ops ps'
same "ops: compose.yaml and the Backrest override, nothing else" "cwd ${PWD}
${ops_base}
--env-file
${root}/ops/stack.env
ps" "$calls"
touch "${root}/ops/compose.apps.yaml"
run 'ops up -d --wait'
same "ops: compose.apps.yaml added when it exists" "cwd ${PWD}
${ops_base}
-f
${root}/ops/compose.apps.yaml
--env-file
${root}/ops/stack.env
up
-d
--wait" "$calls"
mkdir -p "${root}/ops/backrest"
touch "${root}/ops/backrest/config.json"
run "ops logs --tail=100 'two words' '\$HOME'"
same "ops: --profile backup once Backrest has its config; arguments unchanged" "cwd ${PWD}
${ops_base}
-f
${root}/ops/compose.apps.yaml
--profile
backup
--env-file
${root}/ops/stack.env
logs
--tail=100
two words
\$HOME" "$calls"
rm -f "${root}/ops/compose.apps.yaml"
run 'ops pull'
same "ops: compose.apps.yaml left out again once it is removed" "cwd ${PWD}
${ops_base}
--profile
backup
--env-file
${root}/ops/stack.env
pull" "$calls"

email="o'neil\"; touch ${tmp}/pwned; \$(id)@example.com"
for cmd in reset-password reset-2fa; do
    run "${cmd} \"\$1\"" # no argument
    [[ $rc == 2 && "$out" == "usage: ${cmd} <email>" && -z "$calls" ]] &&
        ok "${cmd}: usage and exit 2 without an email, nothing run" || bad "${cmd} without an email: rc=${rc} out=${out} calls=${calls}"
    printf '%s' "$email" >"${tmp}/email"
    run "${cmd} \"\$(cat ${tmp}/email)\""
    same "${cmd}: production folder and stack, the email as one argument" "cwd ${root}/production
compose
-p
sigrak-production
-f
deploy/compose.yaml
--env-file
stack.env
run
--rm
web
node
ace
staff:${cmd}
--email
${email}" "$calls"
done
[[ ! -e "${tmp}/pwned" ]] && ok "an email with quotes and \$( ) runs nothing" || bad "the email was run as a command"

run 'latest-tag'
same "latest-tag: 12-character tag and the commit title" "b8059475da4f feat(staff): reset link" "$out"
run 'deploy production b8059475da4f'
same "deploy: runs deploy.sh with the arguments" "deploy.sh production b8059475da4f" "$calls"

echo "== Compose files ops builds"
if docker compose version >/dev/null 2>&1; then
    sed -E 's/^(GLITCHTIP_DB_PASSWORD|GLITCHTIP_SECRET_KEY|MONITOR_DB_PASSWORD|PRODUCTION_REDIS_PASSWORD|PRODUCTION_REDIS_CACHE_PASSWORD)=.*/\1=test/' \
        "${repo}/deploy/ops/stack.env.example" >"${tmp}/ops.env"
    if services="$(docker compose -p sigrak-ops -f "${repo}/deploy/ops/compose.yaml" \
        -f "${repo}/deploy/backup/backrest/compose.backrest.yaml" -f "${repo}/deploy/ops/compose.apps.example.yaml" \
        --env-file "${tmp}/ops.env" --profile backup config --services 2>&1)"; then
        grep -qx backrest <<<"$services" && ok "the three files and the backup profile make a valid project with backrest" ||
            bad "backrest missing from the project"
        mounts="$(docker compose -p sigrak-ops -f "${repo}/deploy/ops/compose.yaml" \
            -f "${repo}/deploy/backup/backrest/compose.backrest.yaml" --env-file "${tmp}/ops.env" --profile backup \
            config --format json | jq -r '.services.backrest.volumes[] | select(.type == "bind") | .source + " " + .target')"
        grep -qx '/opt/apps/sigrak/production/backups/restic /repos/production' <<<"$mounts" &&
            ok "backrest mounts production's local restic repository" || bad "backrest without /repos/production: ${mounts}"
        grep -q '/staging/' <<<"$mounts" && bad "backrest mounts a staging folder (sigrak-ops is production only, D-497)" ||
            ok "no staging folder mounted (Docker would create it on the production server)"
    else
        bad "docker compose config failed: ${services}"
    fi
else
    echo "  [--] docker compose not available: compose check skipped"
fi

echo
echo "passed: ${pass}, failed: ${fail}"
[[ "$fail" == 0 ]]
