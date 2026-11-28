# shellcheck shell=sh
# /etc/profile.d/60-sigrak-shell.sh — installed by sigrak-setup.sh
# (D-418, docs/server/terminal-safety.md). Read by every login shell.

# Commands that start with a space, and repeated commands, stay out of the
# shell history: never type a secret on the command line, but if it happens,
# a leading space keeps it out of ~/.bash_history.
HISTCONTROL=ignoreboth
export HISTCONTROL

# Idle shells outside tmux log out after 15 minutes. Inside tmux the session
# is meant to survive a dropped connection, so no timeout there.
if [ -z "${TMUX:-}" ]; then
    TMOUT=900
    export TMOUT
else
    unset TMOUT 2>/dev/null || true
fi
