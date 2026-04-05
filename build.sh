#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_NAME="go-proxy-ex"
BINARY_NAME="goproxyex"
BUILD_TIME="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
PACKAGE_TIME="$(date -u +%Y%m%dT%H%M%SZ)"

if git -C "$SCRIPT_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  GIT_COMMIT="$(git -C "$SCRIPT_DIR" rev-parse --short HEAD)"
else
  GIT_COMMIT="unknown"
fi

DIST_DIR="$SCRIPT_DIR/dist"
PACKAGE_ROOT="$DIST_DIR/${PROJECT_NAME}_${PACKAGE_TIME}"
ARCHIVE_PATH="$DIST_DIR/${PROJECT_NAME}_${PACKAGE_TIME}.tar.gz"

mkdir -p "$DIST_DIR"
rm -rf "$PACKAGE_ROOT"
mkdir -p "$PACKAGE_ROOT"

echo "==> Building ${BINARY_NAME}"
go build \
  -ldflags "-X main.BuildTime=${BUILD_TIME} -X main.GitCommit=${GIT_COMMIT}" \
  -o "$PACKAGE_ROOT/$BINARY_NAME" \
  "$SCRIPT_DIR"

echo "==> Copying README.md, LICENSE, deploy/"
cp "$SCRIPT_DIR/README.md" "$PACKAGE_ROOT/README.md"
cp "$SCRIPT_DIR/LICENSE" "$PACKAGE_ROOT/LICENSE"
cp -R "$SCRIPT_DIR/deploy" "$PACKAGE_ROOT/deploy"

echo "==> Creating archive ${ARCHIVE_PATH##*/}"
tar -C "$DIST_DIR" -czf "$ARCHIVE_PATH" "${PROJECT_NAME}_${PACKAGE_TIME}"

echo
echo "Build completed"
echo "  Build Time : $BUILD_TIME"
echo "  Git Commit : $GIT_COMMIT"
echo "  Binary     : $PACKAGE_ROOT/$BINARY_NAME"
echo "  Archive    : $ARCHIVE_PATH"
