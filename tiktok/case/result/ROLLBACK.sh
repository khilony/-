#!/bin/sh
set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
ORIGINAL_FILE="$SCRIPT_DIR/../js/original/tiktok_env.js"
TARGET_FILE=${1:-}

if [ -z "$TARGET_FILE" ]; then
  echo "usage: $0 <tiktok_env.js-copy>" >&2
  exit 64
fi
if [ ! -f "$TARGET_FILE" ]; then
  echo "rollback target is not a regular file: $TARGET_FILE" >&2
  exit 66
fi

cp "$TARGET_FILE" "$TARGET_FILE.before-rollback"
cp "$ORIGINAL_FILE" "$TARGET_FILE"

ORIGINAL_HASH=$(shasum -a 256 "$ORIGINAL_FILE" | awk '{print $1}')
RESTORED_HASH=$(shasum -a 256 "$TARGET_FILE" | awk '{print $1}')
if [ "$ORIGINAL_HASH" != "$RESTORED_HASH" ]; then
  echo "ROLLBACK_FAILED original=$ORIGINAL_HASH restored=$RESTORED_HASH" >&2
  exit 1
fi

echo "ROLLBACK_OK sha256=$RESTORED_HASH backup=$TARGET_FILE.before-rollback"
