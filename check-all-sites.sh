#!/usr/bin/env bash

set -uo pipefail

REPO="$HOME/utility-sites"
REPORT="$REPO/site-check-report.txt"
FAILURES=0

cd "$REPO" || exit 1
: > "$REPORT"

check_static_site() {
  local site="$1"

  echo "Checking static site: $site" | tee -a "$REPORT"

  if [[ ! -f "$site/index.html" ]]; then
    echo "FAIL: Missing index.html" | tee -a "$REPORT"
    FAILURES=$((FAILURES + 1))
    return
  fi

  if grep -RInE \
    'localhost|127\.0\.0\.1|YOUR_API_KEY|INSERT_API_KEY|CHANGE_ME|TODO:|FIXME:' \
    "$site" \
    --exclude='site-check-report.txt' \
    --exclude-dir='node_modules' \
    --exclude-dir='dist' \
    >> "$REPORT" 2>&1; then
    echo "WARNING: Placeholder or development references found." | tee -a "$REPORT"
  fi

  echo "PASS: Static site is deployable" | tee -a "$REPORT"
}

check_node_site() {
  local site="$1"

  echo "Checking Node/Vite site: $site" | tee -a "$REPORT"

  pushd "$site" >/dev/null || {
    echo "FAIL: Cannot enter $site" | tee -a "$REPORT"
    FAILURES=$((FAILURES + 1))
    return
  }

  rm -rf node_modules dist

  if [[ -f package-lock.json ]]; then
    if ! npm ci >> "$REPORT" 2>&1; then
      echo "FAIL: npm ci failed" | tee -a "$REPORT"
      FAILURES=$((FAILURES + 1))
      popd >/dev/null
      return
    fi
  else
    if ! npm install >> "$REPORT" 2>&1; then
      echo "FAIL: npm install failed" | tee -a "$REPORT"
      FAILURES=$((FAILURES + 1))
      popd >/dev/null
      return
    fi
  fi

  if ! npm run build >> "$REPORT" 2>&1; then
    echo "FAIL: npm run build failed" | tee -a "$REPORT"
    FAILURES=$((FAILURES + 1))
    popd >/dev/null
    return
  fi

  if [[ ! -f dist/index.html ]]; then
    echo "FAIL: dist/index.html was not created" | tee -a "$REPORT"
    FAILURES=$((FAILURES + 1))
    popd >/dev/null
    return
  fi

  if npm run 2>/dev/null | grep -qE '^[[:space:]]+lint'; then
    if ! npm run lint >> "$REPORT" 2>&1; then
      echo "WARNING: Lint errors found, but the production build succeeded." | tee -a "$REPORT"
    fi
  fi

  echo "PASS: Production build created" | tee -a "$REPORT"

  popd >/dev/null
}

echo "Utility Sites Readiness Check" | tee -a "$REPORT"
echo "=============================" | tee -a "$REPORT"
echo | tee -a "$REPORT"

for site_path in "$REPO"/site*; do
  [[ -d "$site_path" ]] || continue

  site="$(basename "$site_path")"

  echo "----------------------------------------" | tee -a "$REPORT"

  if [[ -f "$site/package.json" ]]; then
    check_node_site "$site"
  else
    check_static_site "$site"
  fi

  echo | tee -a "$REPORT"
done

echo "========================================" | tee -a "$REPORT"

if [[ "$FAILURES" -gt 0 ]]; then
  echo "$FAILURES site checks failed." | tee -a "$REPORT"
  echo "Do not push or deploy yet." | tee -a "$REPORT"
  echo "Full report: $REPORT" | tee -a "$REPORT"
  exit 1
fi

echo "All sites passed the deployment check." | tee -a "$REPORT"
echo "Full report: $REPORT" | tee -a "$REPORT"
