#!/bin/bash
# 12-sums-01314.sh — the three-way SHA256SUMS pass (the house recipe from
# the 0.13.11/0.13.12/0.13.13 records): local hash == API re-download hash
# == GitHub's reported digest for every asset; the sums file uploaded LAST.
set -e
cd /home/z/my-project/swiftdl
TOKEN="$SWIFTDL_TOKEN"
API="https://api.github.com/repos/assadigit/swiftdl"
RID=$(cat /tmp/rel-id.txt)

# the assets from the API, re-downloaded and hashed
curl -s -H "Authorization: Bearer $TOKEN" "$API/releases/$RID" > /tmp/rel-full.json
python3 - <<'EOF'
import json, hashlib, os, urllib.request

rel = json.load(open("/tmp/rel-full.json"))
os.makedirs("/tmp/sums", exist_ok=True)
rows = []
for a in sorted(rel["assets"], key=lambda a: a["name"]):
    if a["name"] == "SHA256SUMS.txt":
        continue
    # the API re-download (the asset's own url, authenticated)
    req = urllib.request.Request(a["url"], headers={"Authorization": f"Bearer {open('/tmp/tok').read().strip()}", "Accept": "application/octet-stream"})
    data = urllib.request.urlopen(req).read()
    local = hashlib.sha256(data).hexdigest()
    # GitHub's reported digest (the API's own sha256)
    gh = (a.get("digest") or "").replace("sha256:", "")
    expected = open("/tmp/sums/expected-" + a["name"] + ".txt").read().strip()
    assert len(data) == a["size"], f"{a['name']}: size {len(data)} != {a['size']}"
    assert local == gh, f"{a['name']}: api-redownload {local} != github digest {gh}"
    assert local == expected, f"{a['name']}: {local} != local expected {expected}"
    rows.append(f"{local}  {a['name']}")
    print(f"THREE-WAY OK  {a['name']}  {len(data)} B  {local[:16]}…")
open("/tmp/sums/SHA256SUMS.txt", "w").write("\n".join(rows) + "\n")
print("sums file:", len(open('/tmp/sums/SHA256SUMS.txt').read()), "bytes,", len(rows), "lines")
EOF
