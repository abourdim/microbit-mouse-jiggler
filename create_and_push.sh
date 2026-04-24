#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  create_and_push.sh
#  Initializes the git repo, commits, creates the GitHub repo,
#  and pushes. Idempotent — safe to re-run.
# ─────────────────────────────────────────────────────────────
set -euo pipefail

# ─── config (override via env) ──────────────────────────────
REPO_NAME="${REPO_NAME:-microbit-mouse-jiggler}"
GH_USER="${GH_USER:-workshop-diy}"
GH_USER=abourdim
VISIBILITY="${VISIBILITY:-public}"          # public | private
BRANCH="${BRANCH:-main}"
REMOTE_PROTO="${REMOTE_PROTO:-ssh}"         # ssh | https

# ─── helpers ────────────────────────────────────────────────
c_info()  { printf "\033[1;34m▶\033[0m %s\n" "$*"; }
c_ok()    { printf "\033[1;32m✓\033[0m %s\n" "$*"; }
c_warn()  { printf "\033[1;33m!\033[0m %s\n" "$*"; }
c_err()   { printf "\033[1;31m✗\033[0m %s\n" "$*" >&2; }
die()     { c_err "$*"; exit 1; }

command -v git >/dev/null || die "git is not installed."

# must run from the project root (where main.ts lives)
[[ -f main.ts ]] || die "Run this from the project root (no main.ts here)."

# ─── 1. rebuild HTML docs if the tool is there ──────────────
if [[ -f tools/build_docs.py ]]; then
    if command -v python3 >/dev/null && python3 -c "import markdown" 2>/dev/null; then
        c_info "Rebuilding HTML docs..."
        python3 tools/build_docs.py
        c_ok "HTML docs rebuilt."
    else
        c_warn "python3 + markdown not available — skipping HTML rebuild."
        c_warn "  Install with: pip install markdown"
    fi
fi

# ─── 2. git init ────────────────────────────────────────────
if [[ ! -d .git ]]; then
    c_info "Initializing git repo on branch '$BRANCH'..."
    git init -b "$BRANCH" >/dev/null
    c_ok "Repo initialized."
else
    c_ok "Git repo already exists."
    # ensure the branch name matches
    current=$(git symbolic-ref --short HEAD 2>/dev/null || echo "")
    if [[ -n "$current" && "$current" != "$BRANCH" ]]; then
        c_info "Renaming branch $current → $BRANCH..."
        git branch -m "$BRANCH"
    fi
fi

# ─── 3. stage + commit ──────────────────────────────────────
git add .
if git diff --cached --quiet; then
    c_ok "Nothing to commit (tree clean)."
else
    if [[ -f COMMIT_MSG.txt ]]; then
        c_info "Committing with COMMIT_MSG.txt..."
        git commit -F COMMIT_MSG.txt >/dev/null
    else
        c_info "Committing with default message..."
        git commit -m "Update" >/dev/null
    fi
    c_ok "Commit created."
fi

# ─── 4. remote + GitHub repo ────────────────────────────────
if [[ "$REMOTE_PROTO" == "ssh" ]]; then
    REMOTE_URL="git@github.com:${GH_USER}/${REPO_NAME}.git"
else
    REMOTE_URL="https://github.com/${GH_USER}/${REPO_NAME}.git"
fi

if git remote | grep -q '^origin$'; then
    c_ok "Remote 'origin' already set → $(git remote get-url origin)"
else
    if command -v gh >/dev/null && gh auth status >/dev/null 2>&1; then
        c_info "Creating GitHub repo ${GH_USER}/${REPO_NAME} (${VISIBILITY}) via gh..."
        # --source=. adds the remote, --push pushes; we push manually below to control branch
        gh repo create "${GH_USER}/${REPO_NAME}" \
            --"${VISIBILITY}" \
            --source=. \
            --remote=origin \
            --disable-wiki \
            >/dev/null
        c_ok "Remote created and added."
    else
        c_warn "gh CLI not available / not authenticated."
        c_warn "  → Create the repo manually on github.com, then:"
        c_warn "    git remote add origin ${REMOTE_URL}"
        c_warn "    git push -u origin ${BRANCH}"
        exit 0
    fi
fi

# ─── 5. push ────────────────────────────────────────────────
c_info "Pushing to origin/${BRANCH}..."
git push -u origin "$BRANCH"
c_ok "Pushed."

echo
c_ok "Done. Repo: https://github.com/${GH_USER}/${REPO_NAME}"
echo "   Import in MakeCode → Import URL → paste the URL above."
