#!/usr/bin/env bash

set -Eeuo pipefail

REPO="$HOME/utility-sites"
DOWNLOADS="$HOME/Downloads"
WORK="$HOME/utility-sites-import-work"

ZIP_GENERATED="$DOWNLOADS/all-generated-sites.zip"
ZIP_STATIC="$DOWNLOADS/all-sites-15-20-combined.zip"
ZIP_CASEPLAIN="$DOWNLOADS/CasePlain-complete-codebase.zip"
ZIP_KIMI="$DOWNLOADS/Kimi_Agent_Sequential Site Development.zip"

required_files=(
  "$ZIP_GENERATED"
  "$ZIP_STATIC"
  "$ZIP_CASEPLAIN"
  "$ZIP_KIMI"
)

echo "Checking required ZIP files..."

for file in "${required_files[@]}"; do
  if [[ ! -f "$file" ]]; then
    echo
    echo "Missing file:"
    echo "$file"
    echo
    echo "Move the ZIP into your Downloads folder and run this script again."
    exit 1
  fi
done

if [[ ! -d "$REPO/.git" ]]; then
  echo "Git repository not found at:"
  echo "$REPO"
  exit 1
fi

echo "Preparing temporary workspace..."

rm -rf "$WORK"
mkdir -p \
  "$WORK/generated" \
  "$WORK/static" \
  "$WORK/caseplain" \
  "$WORK/kimi"

unzip -q "$ZIP_GENERATED" -d "$WORK/generated"
unzip -q "$ZIP_STATIC" -d "$WORK/static"
unzip -q "$ZIP_CASEPLAIN" -d "$WORK/caseplain"
unzip -q "$ZIP_KIMI" -d "$WORK/kimi"

KIMI_BUNDLE="$(find "$WORK/kimi" -type f -name 'all-sites-codebases.zip' | head -n 1)"

if [[ -z "$KIMI_BUNDLE" ]]; then
  echo "Could not locate all-sites-codebases.zip inside the Kimi archive."
  exit 1
fi

mkdir -p "$WORK/kimi-sites"
unzip -q "$KIMI_BUNDLE" -d "$WORK/kimi-sites"

find_directory() {
  local name="$1"

  find "$WORK" \
    -type d \
    -name "$name" \
    ! -path '*/node_modules/*' \
    ! -path '*/dist/*' \
    | head -n 1
}

copy_site() {
  local source_name="$1"
  local destination_name="$2"
  local source

  source="$(find_directory "$source_name")"

  if [[ -z "$source" || ! -d "$source" ]]; then
    echo "Could not find source directory: $source_name"
    exit 1
  fi

  echo "Adding $destination_name from $source_name"

  rm -rf "$REPO/$destination_name"
  mkdir -p "$REPO/$destination_name"

  cp -a "$source/." "$REPO/$destination_name/"
}

copy_caseplain() {
  local source

  source="$(find "$WORK/caseplain" \
    -type f \
    -name package.json \
    -printf '%h\n' \
    | head -n 1)"

  if [[ -z "$source" ]]; then
    echo "Could not locate CasePlain project."
    exit 1
  fi

  echo "Adding site9-caseplain"

  rm -rf "$REPO/site9-caseplain"
  mkdir -p "$REPO/site9-caseplain"
  cp -a "$source/." "$REPO/site9-caseplain/"
}

copy_caseplain
copy_site "site06-recallgarage" "site10-recallgarage"
copy_site "site07-compclaims" "site11-compclaims"
copy_site "site09-degreeroi" "site12-degreeroi"
copy_site "site11-fedspendiq" "site13-fedspendiq"
copy_site "site14-zipafford" "site14-zipafford"

copy_site "site-01-recallrx" "site15-recallrx"
copy_site "site-04-eldercaremap" "site16-eldercaremap"
copy_site "site-05-netpaycalc" "site17-netpaycalc"
copy_site "site-08-recallalert" "site18-recallalert"
copy_site "site-20-furnaceiq" "site19-furnaceiq"

copy_site "site15" "site20-chemsafetyiq"
copy_site "site16" "site21-solarpayback"
copy_site "site17" "site22-regwatchhq"
copy_site "site18" "site23-movecostiq"
copy_site "site19" "site24-findcareiq"
copy_site "site20" "site25-hvaccostmap"

echo
echo "Removing generated and development-only files..."

find "$REPO" \
  -mindepth 1 \
  -maxdepth 2 \
  -type d \
  \( -name node_modules -o -name .vite \) \
  -prune \
  -exec rm -rf {} +

for site in "$REPO"/site{9..25}-*; do
  [[ -d "$site" ]] || continue

  if [[ -f "$site/vite.config.ts" ]]; then
    sed -i \
      "/kimi-plugin-inspect-react/d; s/plugins: \[inspectAttr(), react()\]/plugins: [react()]/" \
      "$site/vite.config.ts"
  fi

  if [[ -f "$site/vite.config.js" ]]; then
    sed -i \
      "/kimi-plugin-inspect-react/d; s/plugins: \[inspectAttr(), react()\]/plugins: [react()]/" \
      "$site/vite.config.js"
  fi

  if [[ -f "$site/package.json" ]]; then
    node - "$site/package.json" <<'NODE'
const fs = require("fs");

const packagePath = process.argv[2];
const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));

if (packageJson.devDependencies) {
  delete packageJson.devDependencies["kimi-plugin-inspect-react"];
}

if (packageJson.dependencies) {
  delete packageJson.dependencies["kimi-plugin-inspect-react"];
}

fs.writeFileSync(
  packagePath,
  JSON.stringify(packageJson, null, 2) + "\n"
);
NODE
  fi
done

echo
echo "New sites added successfully:"
echo

find "$REPO" \
  -mindepth 1 \
  -maxdepth 1 \
  -type d \
  -name 'site*' \
  -printf '%f\n' \
  | sort -V

echo
echo "The temporary extraction folder is:"
echo "$WORK"
echo
echo "Run ./check-all-sites.sh next."
