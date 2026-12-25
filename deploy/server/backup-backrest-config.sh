#!/usr/bin/env bash
#
# Writes the Backrest config for the ops project (R3-05, D-430; Backrest itself runs in
# deploy/ops/compose.yaml, profile "backup").
#
#   sudo backup-backrest-config.sh [--force]
#
# Backrest only shows and restores: the backups are made by the systemd timers
# (backup-files.sh), so the config has repositories and no plans. Production only:
# sigrak-ops runs on the production servers only (D-497, D-508), and a staging folder
# left from an earlier layout is never read. It adds:
#   production-local    the local restic repository, mounted at /repos/production
#                       (deploy/backup/backrest/compose.backrest.yaml)
#   production-offsite  the off-site restic repository in S3
# The file holds the restic password and S3 keys: 0600, never in git. Backrest adds its
# own keys to the file later, so an existing file is kept unless --force is given.
# Backrest asks for a login user the first time it is opened; set one (password manager).
set -euo pipefail
# shellcheck source-path=SCRIPTDIR source=../backup/lib/backup-common.sh
source "$(dirname "$(readlink -f "$0")")/../backup/lib/backup-common.sh"

force=0
[[ ${1:-} == --force ]] && force=1
SIGRAK_ROOT=${SIGRAK_ROOT:-/opt/apps/sigrak}
config_dir=${BACKREST_CONFIG_DIR:-$SIGRAK_ROOT/ops/backrest}
config=$config_dir/config.json

echo "Backrest config"
if [[ -s $config && $force == 0 ]]; then
  ok "$config exists (kept; --force writes it again)"
  exit 0
fi

# json_string VALUE: a JSON string literal.
json_string() {
  local s=$1
  s=${s//\\/\\\\}
  s=${s//\"/\\\"}
  printf '"%s"' "$s"
}

repos=()
env=production
[[ -r $SIGRAK_ROOT/$env/stack.env ]] ||
  die "no $SIGRAK_ROOT/$env/stack.env: Backrest runs on the production servers only (D-497, D-508)"
backup_init "$env"
password=$(stack_value BACKUP_RESTIC_PASSWORD)
[[ -n $password ]] || die "$env: no BACKUP_RESTIC_PASSWORD in $STACK_ENV" "sudo $(dirname "$0")/backup-setup.sh production"
repos+=("{\"id\":\"$env-local\",\"uri\":\"/repos/$env\",\"password\":$(json_string "$password"),\"autoInitialize\":false,\"autoUnlock\":false}")
s3_env BACKUP_S3
if [[ -n $S3_BUCKET ]]; then
  repos+=("{\"id\":\"$env-offsite\",\"uri\":$(json_string "s3:$S3_URL/$S3_PATH/restic"),\"password\":$(json_string "$password"),\"env\":[$(json_string "AWS_ACCESS_KEY_ID=$S3_KEY"),$(json_string "AWS_SECRET_ACCESS_KEY=$S3_KEY_SECRET"),$(json_string "AWS_DEFAULT_REGION=$S3_REGION")],\"autoInitialize\":false,\"autoUnlock\":false}")
fi
ok "$env: local and off-site repositories"
[[ -d $SIGRAK_ROOT/staging ]] && note "$SIGRAK_ROOT/staging left out: Backrest shows production only (D-497)"

# Backrest needs each repository's id (guid); restic reads it from the repository.
with_guid=()
for repo in "${repos[@]}"; do
  id=$(sed -E 's/^\{"id":"([^"]+)".*/\1/' <<<"$repo")
  env=${id%%-*}
  backup_init "$env"
  s3_env BACKUP_S3
  docker_ca_args
  RESTIC_PASSWORD=$(stack_value BACKUP_RESTIC_PASSWORD)
  AWS_ACCESS_KEY_ID=$S3_KEY AWS_SECRET_ACCESS_KEY=$S3_KEY_SECRET AWS_DEFAULT_REGION=$S3_REGION
  export RESTIC_PASSWORD AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_DEFAULT_REGION
  if [[ $id == *-local ]]; then uri=/repo; else uri=s3:$S3_URL/$S3_PATH/restic; fi
  ca=()
  [[ -n ${S3_CA:-} ]] && ca=(--cacert /etc/sigrak-backup/ca.crt)
  guid=$(docker run --rm --network "$BACKUP_DOCKER_NETWORK" \
    -e RESTIC_PASSWORD -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_DEFAULT_REGION \
    -v "$BACKUP_DIR/restic:/repo:ro" "${CA_ARGS[@]}" "$RESTIC_IMAGE" "${ca[@]}" --no-lock --no-cache \
    -r "$uri" cat config 2>/dev/null | grep -o '"id": *"[0-9a-f]*"' | grep -o '[0-9a-f]\{64\}' || true)
  if [[ -z $guid ]]; then
    note "$id: repository not readable yet (run backup-setup.sh first), skipped"
    continue
  fi
  with_guid+=("${repo%\}},\"guid\":\"$guid\"}")
done
((${#with_guid[@]} > 0)) || die "no readable restic repository" "sudo $(dirname "$0")/backup-setup.sh production"

install -d -m 0700 "$config_dir"
tmp=$(mktemp "$config_dir/.config.XXXXXX")
chmod 0600 "$tmp"
{
  printf '{"modno":1,"version":6,"instance":"sigrak-ops","repos":['
  (
    IFS=,
    printf '%s' "${with_guid[*]}"
  )
  printf '],"plans":[]}\n'
} >"$tmp"
mv -f "$tmp" "$config"
ok "$config written (${#with_guid[@]} repositories)"
echo "NEXT: ops up -d --wait backrest (docs/server/pemantauan.md section 8; profile backup and deploy/backup/backrest/compose.backrest.yaml), then open it through SIGRAK ops and create the login user"
