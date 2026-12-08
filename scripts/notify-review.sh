#!/usr/bin/env bash
# Emails the reviewer that an automated content pull request is waiting, through Gmail's SMTP server.
# GitHub does not reliably notify anyone about pull requests opened by GitHub Actions, so the
# workflows send this themselves.
#
#   scripts/notify-review.sh <subject> <body.md> <pull-request-url>
#   NOTIFY_KIND=report scripts/notify-review.sh <subject> <body.md> <run-url>   (a report, nothing to approve)
#
# Reads SMTP_USERNAME (the Gmail address that sends), SMTP_PASSWORD (a Gmail app password) and
# NOTIFY_EMAIL (who receives it) from the environment, set from repository secrets. Without them it
# prints a notice and does nothing, so the workflows still work in forks and before setup.
set -euo pipefail

subject=$1
body_file=$2
url=$3

if [ -z "${SMTP_USERNAME:-}" ] || [ -z "${SMTP_PASSWORD:-}" ] || [ -z "${NOTIFY_EMAIL:-}" ]; then
  echo "::notice::Review email not sent: set the SMTP_USERNAME, SMTP_PASSWORD and NOTIFY_EMAIL repository secrets."
  exit 0
fi

mail=$(mktemp)
{
  printf 'From: AIToolVerse automation <%s>\r\n' "$SMTP_USERNAME"
  printf 'To: <%s>\r\n' "$NOTIFY_EMAIL"
  printf 'Subject: %s\r\n' "$subject"
  printf 'Date: %s\r\n' "$(date -R)"
  printf 'MIME-Version: 1.0\r\n'
  printf 'Content-Type: text/plain; charset=UTF-8\r\n'
  printf 'Content-Transfer-Encoding: 8bit\r\n'
  printf '\r\n'
  if [ "${NOTIFY_KIND:-review}" = "report" ]; then
    printf 'Details: %s\r\n\r\n' "$url"
  else
    printf 'Review and approve: %s\r\n' "$url"
    printf 'Approve in one tap: %s/files#submit-review\r\n\r\n' "$url"
  fi
  sed 's/$/\r/' "$body_file"
} > "$mail"

curl --silent --show-error --fail --ssl-reqd \
  --url 'smtps://smtp.gmail.com:465' \
  --user "$SMTP_USERNAME:$SMTP_PASSWORD" \
  --mail-from "$SMTP_USERNAME" \
  --mail-rcpt "$NOTIFY_EMAIL" \
  --upload-file "$mail"
rm -f "$mail"
echo "Review email sent."
