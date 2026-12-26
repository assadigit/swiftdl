#!/bin/bash
# 11-release-01315.sh — publish release v0.13.15 (create-or-get at the tag),
# the fourth-report body, then the three assets (the installer, the extension
# zip, the firefox xpi). SHA256SUMS rides the follow-up pass, uploaded LAST.
set -e
cd /home/z/my-project/swiftdl
# the token: the env var first (the remote may carry no credentials —
# the sed below only ever matches a token-bearing remote URL), the
# remote's inline credentials as the fallback.
TOKEN="$SWIFTDL_TOKEN"
if [ -z "$TOKEN" ]; then
  TOKEN=$(git remote get-url origin 2>/dev/null | sed -E 's#https://([^@]+)@.*#\1#')
fi
API="https://api.github.com/repos/assadigit/swiftdl"
TAG="v0.13.15"
NAME="SwiftDL+ 0.13.15"
INST="/tmp/wbsrc/target/x86_64-pc-windows-msvc/release/bundle/nsis/SwiftDL_0.13.15_x64-setup.exe"
BODY="/tmp/relbody-01315.md"

# create-or-get: GET by tag first
code=$(curl -s -o /tmp/rel-get.json -w "%{http_code}" "$API/releases/tags/$TAG" -H "Authorization: Bearer $TOKEN")
echo "GET by tag: $code"
if [ "$code" = "200" ]; then
  RID=$(python3 -c "import json; print(json.load(open('/tmp/rel-get.json'))['id'])")
  echo "resolved existing release $RID"
else
  python3 - <<EOF
import json
body = open("$BODY").read()
json.dump({"tag_name": "$TAG", "name": "$NAME", "body": body, "draft": False, "prerelease": False}, open("/tmp/rel-create.json", "w"))
EOF
  code=$(curl -s -o /tmp/rel-create-resp.json -w "%{http_code}" -X POST "$API/releases" \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d @/tmp/rel-create.json)
  echo "POST: $code"
  RID=$(python3 -c "import json; print(json.load(open('/tmp/rel-create-resp.json'))['id'])")
fi
echo "release id: $RID"
echo "$RID" > /tmp/rel-id.txt

# the assets: the installer, the chromium zip, the firefox xpi
upload() { # name file
  local code
  code=$(curl -s -o /tmp/rel-up.json -w "%{http_code}" -X POST \
    "https://uploads.github.com/repos/assadigit/swiftdl/releases/$RID/assets?name=$1" \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/octet-stream" \
    --data-binary "@$2")
  echo "upload $1: $code $(python3 -c "import json; d=json.load(open('/tmp/rel-up.json')); print(d.get('size', d.get('message')))" 2>/dev/null)"
}

for f in "swiftdl-extension.zip /tmp/swiftdl-extension.zip" "swiftdl-firefox.xpi /tmp/swiftdl-firefox.xpi" "SwiftDL_0.13.15_x64-setup.exe $INST"; do
  set -- $f
  upload "$1" "$2"
done
echo "RELEASE-PUBLISHED id=$RID"
