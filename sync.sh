#!/usr/bin/env bash
# sync.sh — يدفع أي تعديلات محلية إلى GitHub تلقائيًا
# Usage: bash sync.sh "وصف التعديل"
set -e
cd "$(dirname "$0")"
export GIT_SSH_COMMAND="ssh -i ~/.ssh/edugate_github -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
git add -A
git commit -m "${1:-sync: $(date -u +%Y-%m-%dT%H:%M:%SZ)}" || { echo "لا توجد تعديلات"; exit 0; }
git push git@github.com:thabitahmed789-png/edugate-website.git main:main
echo "تم الرفع إلى github.com/thabitahmed789-png/edugate-website"
