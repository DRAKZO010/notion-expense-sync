#!/bin/bash
set -e

REPO_OWNER="DRAKZO010"
REPO_NAME="notion-expense-sync"
DEFAULT_BRANCH="main"

if [ ! -f "package.json" ]; then
  echo "ERROR: package.json not found. Run this script from the project root containing the generated files."
  exit 1
fi

echo "Checking for GitHub CLI (gh)..."
if ! command -v gh >/dev/null 2>&1; then
  echo "ERROR: gh (GitHub CLI) not found. Install it: https://cli.github.com/ and run 'gh auth login' then re-run this script."
  exit 1
fi

echo "Ensure you're authenticated with 'gh auth status' (if not, run: gh auth login)"
gh auth status || { echo "gh is not authenticated. Run 'gh auth login' and authenticate, then re-run."; exit 1; }

echo "Creating GitHub repo ${REPO_OWNER}/${REPO_NAME} (public)..."
if gh repo view "${REPO_OWNER}/${REPO_NAME}" >/dev/null 2>&1; then
  echo "Repo already exists on GitHub: ${REPO_OWNER}/${REPO_NAME}"
else
  gh repo create "${REPO_OWNER}/${REPO_NAME}" --public --confirm
  echo "Repo created."
fi

echo "Initializing local git repository (or re-using existing)..."
if [ ! -d .git ]; then
  git init
fi

git checkout -B "${DEFAULT_BRANCH}"

git add --all
git commit -m "Initial commit: Notion Expense Sync (scaffold)" || echo "No changes to commit."

if git remote get-url origin >/dev/null 2>&1; then
  echo "Remote 'origin' already exists: $(git remote get-url origin)"
else
  git remote add origin "https://github.com/${REPO_OWNER}/${REPO_NAME}.git"
fi

echo "Pushing to origin/${DEFAULT_BRANCH}..."
git push -u origin "${DEFAULT_BRANCH}" --force

echo "Repository created/pushed: https://github.com/${REPO_OWNER}/${REPO_NAME}"
echo "Done."
