#!/bin/bash
# 11-release-01312.sh — publish release v0.13.12 (create-or-get at the tag),
# the lane's user-facing body, then the extension assets.
set -e
cd /home/z/my-project/swiftdl
TOKEN=$(git remote get-url origin | sed -E 's#https://([^@]+)@.*#\1#')
API="https://api.github.com/repos/assadigit/swiftdl"

# create-or-get: GET by tag first
code=$(curl -s -o /tmp/rel-get.json -w "%{http_code}" "$API/releases/tags/v0.13.12" -H "Authorization: Bearer $TOKEN")
echo "GET by tag: $code"
if [ "$code" = "200" ]; then
  RID=$(python3 -c "import json; print(json.load(open('/tmp/rel-get.json'))['id'])")
  echo "resolved existing release $RID"
else
  python3 - <<'EOF'
import json
body = open('/tmp/relbody-01312.md').read()
json.dump({"tag_name": "v0.13.12", "name": "SwiftDL 0.13.12", "body": body, "draft": False, "prerelease": False}, open('/tmp/rel-create.json', 'w'))
EOF
  code=$(curl -s -o /tmp/rel-create-resp.json -w "%{http_code}" -X POST "$API/releases" \
    -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d @/tmp/rel-create.json)
  echo "POST: $code"
  RID=$(python3 -c "import json; print(json.load(open('/tmp/rel-create-resp.json'))['id'])")
fi
echo "release id: $RID"
echo "$RID" > /tmp/rel-id.txt
