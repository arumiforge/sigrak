#!/usr/bin/env bash
# CalVer release helper for .github/workflows/release.yml (D-420).
#
#   release.sh next-version [YYYY-MM-DD]   next tag vYYYY.M.PATCH (date in Asia/Jakarta, default today)
#   release.sh last-tag                    newest release tag, empty when there is none
#   release.sh notes <version> [date]      Markdown section for CHANGELOG.md, from the
#                                          Conventional Commits since the last tag
#   release.sh changelog <notes-file>      put that section on top of CHANGELOG.md
#
# Versions: 2027.1.0 is the first release in January 2027, 2027.1.1 the next one in
# that month, 2027.2.0 the first in February. Run from the repository root.
set -euo pipefail

TZ_RELEASE="Asia/Jakarta"
CHANGELOG="CHANGELOG.md"
MARKER="<!-- releases: newest first; release.yml adds each section below this line -->"

die() {
  echo "release.sh: $*" >&2
  exit 1
}

today() { TZ="$TZ_RELEASE" date +%F; }

last_tag() {
  git tag --list 'v[0-9]*' --sort=-version:refname |
    grep -E '^v[0-9]{4}\.([1-9]|1[0-2])\.[0-9]+$' | head -n 1 || true
}

next_version() {
  local day="${1:-$(today)}" year month patch tag
  [[ "$day" =~ ^([0-9]{4})-([0-9]{2})-[0-9]{2}$ ]] || die "date must be YYYY-MM-DD, got '$day'"
  year="${BASH_REMATCH[1]}"
  month="$((10#${BASH_REMATCH[2]}))"
  patch=0
  tag="$(git tag --list "v${year}.${month}.*" --sort=-version:refname |
    grep -E "^v${year}\.${month}\.[0-9]+$" | head -n 1 || true)"
  if [ -n "$tag" ]; then
    patch="$((${tag##*.} + 1))"
  fi
  echo "v${year}.${month}.${patch}"
}

# One line per commit: "<short sha> <subject>", plus a "!" marker in front when the body
# carries a BREAKING CHANGE footer. Merge commits are left out.
commits_since() {
  local from="$1" range sha subject body
  if [ -n "$from" ]; then range="$from..HEAD"; else range="HEAD"; fi
  git log --no-merges --reverse --format='%h' "$range" | while read -r sha; do
    subject="$(git show -s --format='%s' "$sha")"
    body="$(git show -s --format='%b' "$sha")"
    if grep -qE '^BREAKING[ -]CHANGE:' <<<"$body"; then
      printf '! %s %s\n' "$sha" "$subject"
    else
      printf '  %s %s\n' "$sha" "$subject"
    fi
  done
}

notes() {
  local version="${1:-}" day="${2:-$(today)}" from line flag sha subject type scope bang desc entry
  [[ "$version" =~ ^v?[0-9]{4}\.([1-9]|1[0-2])\.[0-9]+$ ]] || die "version must be YYYY.M.PATCH, got '$version'"
  version="v${version#v}"
  from="$(last_tag)"

  local -a breaking=() features=() fixes=() perf=() other=()
  local cc='^([a-z]+)(\(([^)]+)\))?(!)?: (.+)$'
  while IFS= read -r line; do
    [ -n "$line" ] || continue
    flag="${line:0:1}"
    sha="$(cut -d' ' -f1 <<<"${line:2}")"
    subject="${line:2}"
    subject="${subject#* }"
    if [[ "$subject" =~ $cc ]]; then
      type="${BASH_REMATCH[1]}"
      scope="${BASH_REMATCH[3]}"
      bang="${BASH_REMATCH[4]}"
      desc="${BASH_REMATCH[5]}"
    else
      type="other"
      scope=""
      bang=""
      desc="$subject"
    fi
    entry="- ${scope:+**${scope}:** }${desc} (${sha})"
    # A breaking change is listed once, under its own heading.
    if [ "$flag" = "!" ] || [ -n "$bang" ]; then
      breaking+=("$entry")
      continue
    fi
    case "$type" in
      feat) features+=("$entry") ;;
      fix) fixes+=("$entry") ;;
      perf) perf+=("$entry") ;;
      refactor | build | revert | other) other+=("$entry") ;;
      # docs, test, ci, chore and style change nothing a release runs
      *) ;;
    esac
  done < <(commits_since "$from")

  echo "## ${version} — ${day}"
  echo
  if [ -n "$from" ]; then
    echo "Changes since ${from}."
  else
    echo "First CalVer release."
  fi
  section() {
    local title="$1"
    shift
    [ "$#" -gt 0 ] || return 0
    echo
    echo "### ${title}"
    echo
    printf '%s\n' "$@"
  }
  section "Breaking changes" "${breaking[@]+"${breaking[@]}"}"
  section "Features" "${features[@]+"${features[@]}"}"
  section "Fixes" "${fixes[@]+"${fixes[@]}"}"
  section "Performance" "${perf[@]+"${perf[@]}"}"
  section "Other changes" "${other[@]+"${other[@]}"}"
  if [ "$((${#breaking[@]} + ${#features[@]} + ${#fixes[@]} + ${#perf[@]} + ${#other[@]}))" -eq 0 ]; then
    echo
    echo "Maintenance only (documentation, tests, CI)."
  fi
}

changelog() {
  local notes_file="${1:-}" tmp
  [ -f "$notes_file" ] || die "notes file '$notes_file' not found"
  [ -f "$CHANGELOG" ] || die "$CHANGELOG not found"
  grep -qxF "$MARKER" "$CHANGELOG" || die "$CHANGELOG has no release marker line"
  tmp="$(mktemp)"
  awk -v marker="$MARKER" -v notes="$notes_file" '
    { print }
    $0 == marker && !done {
      print ""
      while ((getline line < notes) > 0) print line
      done = 1
    }
  ' "$CHANGELOG" >"$tmp"
  mv "$tmp" "$CHANGELOG"
}

cmd="${1:-}"
shift || true
case "$cmd" in
  next-version) next_version "$@" ;;
  last-tag) last_tag ;;
  notes) notes "$@" ;;
  changelog) changelog "$@" ;;
  *) die "usage: release.sh next-version [date] | last-tag | notes <version> [date] | changelog <notes-file>" ;;
esac
