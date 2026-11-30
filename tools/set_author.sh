#!/usr/bin/env sh
# Replace the placeholder author on every commit, on every branch and tag, then set this repo's author.
# Run once, before the first push:
#
#   sh tools/set_author.sh "Prayush Shah" "<id>+<username>@users.noreply.github.com"
#
# Your noreply address is shown at https://github.com/settings/emails (Keep my email addresses private).
set -e
if [ $# -ne 2 ]; then echo 'usage: sh tools/set_author.sh "Your Name" "you@users.noreply.github.com"'; exit 2; fi
NAME="$1"
EMAIL="$2"
OLD="PRAYUSH_GITHUB_USERNAME@users.noreply.github.com"
export FILTER_BRANCH_SQUELCH_WARNING=1
git filter-branch -f --env-filter "
if [ \"\$GIT_AUTHOR_EMAIL\" = \"$OLD\" ]; then export GIT_AUTHOR_NAME=\"$NAME\" GIT_AUTHOR_EMAIL=\"$EMAIL\"; fi
if [ \"\$GIT_COMMITTER_EMAIL\" = \"$OLD\" ]; then export GIT_COMMITTER_NAME=\"$NAME\" GIT_COMMITTER_EMAIL=\"$EMAIL\"; fi
" --tag-name-filter cat -- --all
rm -rf .git/refs/original
git config user.name "$NAME"
git config user.email "$EMAIL"
echo "Done. Every commit now carries $NAME <$EMAIL>."
