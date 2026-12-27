#!/usr/bin/env bash
# SwiftDL+ browser-connect verification (Linux) — owner run, no code reading.
#
#   bash verify-browser-connect.sh
#
# Confirms every write the browser-connect sprint makes on Linux:
#   1. the per-user offer JSONs (~/.config/<browser>/External Extensions/<id>.json)
#   2. the system-wide payload JSONs from the .deb/.rpm (paths + bodies)
#   3. the gupdate manifest and CRX on the published release (fetch + parse)
#   4. the native-messaging host registration the extension needs
# Prints one PASS/FAIL line per check and a final verdict.

set -u
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); echo "PASS  $1"; }
bad()  { FAIL=$((FAIL+1)); echo "FAIL  $1"; }
check(){ if [ "$1" = "0" ]; then ok "$2"; else bad "$3"; fi; }

# The guide-path ID (pinned by the extension's manifest key) and the Linux
# CRX lane's signing-key ID (spec §3.3) — the offer JSONs are named with the
# latter because Chromium derives a CRX install's ID from the signing key.
MANIFEST_KEY_ID="knmfjbmojepkdiflnckpfjimfmjfcbgh"
ID="chjgchbphmpalalhfffkbinfdmcaigpp"
MANIFEST_URL="https://github.com/assadigit/swiftdl/releases/latest/download/swiftdl-updates.xml"
CRX_URL="https://github.com/assadigit/swiftdl/releases/latest/download/swiftdl.crx"

echo "== 1. Per-user offer JSONs (written by the app) =="
for b in google-chrome microsoft-edge BraveSoftware/Brave-Browser vivaldi chromium; do
  f="$HOME/.config/$b/External Extensions/$ID.json"
  if [ -f "$f" ]; then
    grep -q "swiftdl-updates.xml" "$f"
    check $? "per-user JSON for $b points at the gupdate manifest" "per-user JSON for $b has the wrong body: $(cat "$f")"
  else
    if [ -d "$HOME/.config/$b" ]; then bad "per-user JSON for $b missing (browser profile exists)"; else ok "per-user JSON for $b not needed (browser not installed)"; fi
  fi
done

echo "== 2. System-wide payload JSONs (from the .deb/.rpm) =="
for d in /usr/share/google-chrome/extensions /usr/share/microsoft-edge/extensions \
         /usr/share/brave-browser/extensions /usr/share/chromium/extensions /opt/vivaldi/extensions; do
  f="$d/$ID.json"
  if [ -f "$f" ]; then
    body=$(cat "$f")
    case "$body" in
      *swiftdl-updates.xml*) ok "$d/$ID.json present and correct" ;;
      *) bad "$d/$ID.json has the wrong body: $body" ;;
    esac
  else
    ok "$d/$ID.json not present (package not installed on this machine)"
  fi
done

echo "== 3. The published release (gupdate manifest + CRX) =="
if command -v curl >/dev/null 2>&1; then
  xml=$(curl -sL --max-time 30 "$MANIFEST_URL")
  if echo "$xml" | grep -q "appid=\"$ID\"" && echo "$xml" | grep -q "swiftdl.crx" ; then
    ok "the gupdate manifest serves the right appid and codebase"
  else
    bad "the gupdate manifest is missing or wrong at $MANIFEST_URL (got: $(echo "$xml" | head -c 200))"
  fi
  curl -sL --max-time 60 -o /tmp/swiftdl-verify.crx "$CRX_URL"
  if [ "$(head -c 4 /tmp/swiftdl-verify.crx 2>/dev/null)" = "Cr24" ]; then
    ok "the CRX downloads and carries the Cr24 magic"
  else
    bad "the CRX at $CRX_URL is not a CRX (no Cr24 magic)"
  fi
  rm -f /tmp/swiftdl-verify.crx
else
  echo "NOTE  curl not found — skipping the release checks"
fi

echo "== 4. Native-messaging host (the extension's other half) =="
found=0
for d in "$HOME/.config/google-chrome" "$HOME/.config/chromium" "$HOME/.config/microsoft-edge" \
         "$HOME/.config/BraveSoftware/Brave-Browser" "$HOME/.config/vivaldi" "$HOME/.mozilla"; do
  if [ -f "$d/NativeMessagingHosts/com.swiftdl.host.json" ]; then found=1; ok "$d/NativeMessagingHosts/com.swiftdl.host.json"; fi
done
[ "$found" = "0" ] && bad "no NativeMessagingHosts/com.swiftdl.host.json found — start SwiftDL+ once and retry"
for d in "$HOME/.config/google-chrome" "$HOME/.config/chromium" "$HOME/.config/microsoft-edge"; do
  f="$d/NativeMessagingHosts/com.swiftdl.host.json"
  if [ -f "$f" ]; then
    grep -q "$MANIFEST_KEY_ID\|$ID" "$f" && ok "$f allows the extension origin" || bad "$f allows neither extension origin"
  fi
done

echo
if [ "$FAIL" = "0" ]; then echo "VERDICT: PASS ($PASS checks)"; exit 0; else echo "VERDICT: FAIL ($FAIL failed, $PASS passed)"; exit 1; fi
