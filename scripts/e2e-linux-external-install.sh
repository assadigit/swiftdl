#!/usr/bin/env bash
# The in-sandbox Linux external-install e2e (browser-connect spec §3.3).
# Proves the whole silent-install lane with a real Chromium binary:
#   1. pack the real extension as a CRX3 (the release chain's crx3 path)
#   2. derive the CRX ID exactly as Chromium's id_util does, and prove the
#      derivation against the repo's pinned manifest key (it must reproduce
#      the pinned ID knmfjbmojepkdiflnckpfjimfmjfcbgh)
#   3. drop <id>.json in Chromium's module-relative external-extensions scan
#      dir (the same DIR_EXTERNAL_EXTENSIONS loader that reads
#      /usr/share/chromium/extensions — reachable without root)
#   4. start Chromium headless against a fresh profile, let it install
#   5. assert the extension landed in the profile's Preferences
set -u
CHROME=${CHROME:-/tmp/chromium-test/chrome-linux/chrome}
EXTDIR=/home/z/my-project/swiftdl/extension
WORK=$(mktemp -d /tmp/swiftdl-e2e.XXXXXX)
[ -x "$CHROME" ] || { echo "E2E SKIP: no Chromium at $CHROME"; exit 2; }

echo "== 1+2. Pack the CRX, derive the ID, validate the derivation"
APPID=$(python3 - "$WORK" <<'EOF'
import base64, hashlib, json, sys
sys.path.insert(0, "/home/z/.venv/lib/python3.12/site-packages")
from crx3 import creator, key_util, id_util
w = sys.argv[1]
key = key_util.create_private_key()
open(f"{w}/key.pem", "wb").write(key_util.get_private_key_data(key))
creator.create_crx_file("/home/z/my-project/swiftdl/extension", f"{w}/key.pem", f"{w}/swiftdl.crx")
pub = key_util.get_public_key_data(key_util.extract_public_key_from_private_key(key))
letters = "abcdefghijklmnop"
def crx_id(pub):
    raw = id_util.calc_crx_id_by_public_key(pub)
    return "".join(letters[(b >> 4) & 0x0F] + letters[b & 0x0F] for b in raw)
# Validation: the derivation must reproduce the pinned manifest-key ID.
manifest = json.load(open("/home/z/my-project/swiftdl/extension/manifest.json"))
pinned = crx_id(base64.b64decode(manifest["key"]))
assert pinned == "knmfjbmojepkdiflnckpfjimfmjfcbgh", f"derivation wrong: {pinned}"
print("derivation reproduces the pinned manifest-key ID:", pinned, file=sys.stderr)
appid = crx_id(pub)
version = manifest["version"]
open(f"{w}/appid.txt", "w").write(appid)
print(appid)
EOF
) || exit 1
VERSION=$(python3 -c "import json; print(json.load(open('$EXTDIR/manifest.json'))['version'])")
echo "CRX packed; appid $APPID, version $VERSION"

echo "== 3. Write the external-extensions JSON (local CRX form, Linux-sanctioned)"
mkdir -p "$(dirname "$CHROME")/extensions"
cat > "$(dirname "$CHROME")/extensions/$APPID.json" <<EOF
{"external_crx": "$WORK/swiftdl.crx", "external_version": "$VERSION"}
EOF
cat "$(dirname "$CHROME")/extensions/$APPID.json"

echo "== 4. Start Chromium headless, give it time to scan + install"
"$CHROME" --headless=new --no-sandbox --disable-gpu --user-data-dir="$WORK/profile" about:blank >/dev/null 2>&1 &
CPID=$!
sleep 15
kill $CPID 2>/dev/null; sleep 1

echo "== 5. Assert the install landed in the profile"
python3 - "$WORK/profile" "$APPID" <<'EOF'
import json, os, sys
profile, appid = sys.argv[1], sys.argv[2]
p = os.path.join(profile, "Default", "Preferences")
prefs = json.load(open(p)) if os.path.exists(p) else {}
settings = prefs.get("extensions", {}).get("settings", {})
if appid in settings:
    e = settings[appid]
    print(f"E2E PASS: {appid} installed silently — state={e.get('state')}, location={e.get('location')}, path={e.get('path','')[:70]}")
    sys.exit(0)
hits = [k for k in settings if k != "nke" and len(k) == 32]
print(f"E2E FAIL: appid not installed. 32-char ids present: {hits}")
sys.exit(1)
EOF
RC=$?
rm -rf "$WORK" "$(dirname "$CHROME")/extensions/$APPID.json"
exit $RC
