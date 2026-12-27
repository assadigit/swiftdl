# SwiftDL+ browser-connect verification (Windows) - owner run, no code reading.
#
#   powershell -ExecutionPolicy Bypass -File verify-browser-connect.ps1
#
# Confirms every write the browser-connect sprint makes on Windows:
#   1. the Edge offer: HKCU\Software\Microsoft\Edge\Extensions\<edge-id> with
#      update_url = the Edge Add-ons URL Microsoft's doc names
#   2. the Chrome/Brave offers, pointing at the Chrome Web Store (live when
#      a listing ever exists; present-but-dormant until then)
#   3. the native-messaging host registration (HKCU NativeMessagingHosts per browser)
#   4. the Firefox allow-list form of the same host
# Prints one PASS/FAIL line per check and a final verdict.

$ErrorActionPreference = "Continue"
$script:Pass = 0; $script:Fail = 0
function Ok($msg)   { $script:Pass++; Write-Host "PASS  $msg" }
function Bad($msg)  { $script:Fail++; Write-Host "FAIL  $msg" }

# The Edge Add-ons listing's own ID. MOCKED until the listing is live: when
# the owner reads the real ID off the listing, this one line changes.
$EdgeId = "eclipseedgeaaaaaaaaaaaaaaaaaaaaa"
$KeyedId = "knmfjbmojepkdiflnckpfjimfmjfcbgh"   # pinned by the extension's manifest key
$EdgeUpdateUrl = "https://edge.microsoft.com/extensionwebstorebase/v1/crx"
$WebstoreUrl = "https://clients2.google.com/service/update2/crx"

Write-Host "== 1. The Edge offer (the one-click lane) =="
$edge = "HKCU:\Software\Microsoft\Edge\Extensions\$EdgeId"
if (Test-Path $edge) {
    $v = (Get-ItemProperty $edge -Name update_url -ErrorAction SilentlyContinue).update_url
    if ($v -eq $EdgeUpdateUrl) { Ok "HKCU\Software\Microsoft\Edge\Extensions\$EdgeId has the Edge Add-ons update_url" }
    else { Bad "HKCU\Software\Microsoft\Edge\Extensions\<id> update_url is '$v', expected '$EdgeUpdateUrl'" }
} else {
    Bad "HKCU\Software\Microsoft\Edge\Extensions\<id> is missing - start SwiftDL+ once with the Edge offer setting on"
}

Write-Host "== 2. The Chrome / Brave offers =="
foreach ($pair in @(@("Chrome", "Software\Google\Chrome"), @("Brave", "Software\BraveSoftware\Brave-Browser"))) {
    $name, $root = $pair
    $k = "HKCU:\$root\Extensions\$KeyedId"
    if (Test-Path $k) {
        $v = (Get-ItemProperty $k -Name update_url -ErrorAction SilentlyContinue).update_url
        if ($v -eq $WebstoreUrl) { Ok "$name offer present with the Web Store update_url" }
        else { Bad "$name offer update_url is '$v', expected '$WebstoreUrl'" }
    } else { Ok "$name offer not written (dormant until a Web Store listing exists)" }
}

Write-Host "== 3. Native-messaging host (the extension's other half) =="
foreach ($pair in @(@("Chrome", "Software\Google\Chrome"), @("Edge", "Software\Microsoft\Edge"),
                    @("Brave", "Software\BraveSoftware\Brave-Browser"))) {
    $name, $root = $pair
    $k = "HKCU:\$root\NativeMessagingHosts\com.swiftdl.host"
    if (Test-Path $k) {
        $file = (Get-ItemProperty $k)."(default)"
        if ($file -and (Test-Path $file)) { Ok "$name native host registered -> $file" }
        else { Bad "$name native host path is broken: '$file'" }
    } else { Bad "$name NativeMessagingHosts\com.swiftdl.host missing - start SwiftDL+ once and retry" }
}
$ff = "HKCU:\Software\Mozilla\NativeMessagingHosts\com.swiftdl.host"
if (Test-Path $ff) {
    $file = (Get-ItemProperty $ff)."(default)"
    $body = if ($file) { Get-Content $file -Raw -ErrorAction SilentlyContinue } else { $null }
    if ($body -and $body -match "swiftdl@harshhh.me") { Ok "Firefox native host registered with the add-on allow-list" }
    else { Bad "Firefox native host file missing or lacks the allow-list" }
} else { Ok "Firefox host not registered (Firefox not installed / not offered)" }

Write-Host ""
if ($script:Fail -eq 0) { Write-Host "VERDICT: PASS ($script:Pass checks)"; exit 0 }
else { Write-Host "VERDICT: FAIL ($script:Fail failed, $script:Pass passed)"; exit 1 }
