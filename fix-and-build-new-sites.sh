#!/usr/bin/env bash

set -uo pipefail

REPO="$HOME/utility-sites"
FAILURES=0

cd "$REPO" || exit 1

echo "========================================"
echo "Preparing React/Vite sites 10 through 19"
echo "========================================"

for site_path in "$REPO"/site{10..19}-*; do
    [[ -d "$site_path" ]] || continue

    site="$(basename "$site_path")"

    echo
    echo "----------------------------------------"
    echo "Processing $site"
    echo "----------------------------------------"

    if [[ ! -f "$site_path/package.json" ]]; then
        echo "FAIL: package.json is missing"
        FAILURES=$((FAILURES + 1))
        continue
    fi

    cd "$site_path" || {
        echo "FAIL: Could not enter $site"
        FAILURES=$((FAILURES + 1))
        continue
    }

    # Remove old installs and potentially mismatched lockfiles.
    rm -rf node_modules dist
    rm -f package-lock.json

    echo "Installing dependencies and generating a clean package-lock.json..."

    if ! npm install; then
        echo "FAIL: npm install failed for $site"
        FAILURES=$((FAILURES + 1))
        cd "$REPO"
        continue
    fi

    echo "Building production version..."

    if ! npm run build; then
        echo "FAIL: Build failed for $site"
        FAILURES=$((FAILURES + 1))
        cd "$REPO"
        continue
    fi

    if [[ ! -f dist/index.html ]]; then
        echo "FAIL: $site did not create dist/index.html"
        FAILURES=$((FAILURES + 1))
        cd "$REPO"
        continue
    fi

    echo "PASS: $site is ready"

    cd "$REPO"
done

echo
echo "========================================"
echo "Checking static sites 20 through 25"
echo "========================================"

for site_path in "$REPO"/site{20..25}-*; do
    [[ -d "$site_path" ]] || continue

    site="$(basename "$site_path")"

    echo
    echo "Checking $site"

    if [[ ! -f "$site_path/index.html" ]]; then
        echo "FAIL: $site is missing index.html"
        FAILURES=$((FAILURES + 1))
        continue
    fi

    empty_files="$(find "$site_path" -type f -size 0 \
        ! -path '*/.git/*' \
        ! -name '.gitkeep')"

    if [[ -n "$empty_files" ]]; then
        echo "WARNING: Empty files found:"
        echo "$empty_files"
    fi

    if grep -RInE \
        'localhost|127\.0\.0\.1|YOUR_API_KEY|INSERT_API_KEY|CHANGE_ME|FIXME:' \
        "$site_path" \
        --exclude-dir=node_modules \
        --exclude-dir=dist; then
        echo "WARNING: Development references or placeholders found in $site"
    fi

    echo "PASS: $site has a deployable index.html"
done

echo
echo "========================================"

if [[ "$FAILURES" -gt 0 ]]; then
    echo "$FAILURES genuine failures remain."
    echo "Do not push or deploy yet."
    exit 1
fi

echo "All new sites passed installation and build checks."
echo "Sites 10–19 have clean lockfiles and production builds."
echo "Sites 20–25 have valid static entry pages."
