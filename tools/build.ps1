$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$bt = "$env:ANDROID_HOME\build-tools\35.0.0"
$android = "$env:ANDROID_HOME\platforms\android-35\android.jar"
$java = "$env:JAVA_HOME\bin"
$env:Path = "$java;$env:Path"
$manifest = [xml](Get-Content -Raw -Encoding UTF8 android/AndroidManifest.xml)
$version = $manifest.manifest.versionName
$code = $manifest.manifest.versionCode
if ($version -notmatch '^\d+\.\d+\.\d+$') {throw 'Use a numeric major.minor.patch Android version.'}
$release = "Midad-$version.apk"
function Invoke-BuildStep($tool) {
    & $tool @args
    if ($LASTEXITCODE -ne 0) {throw "Build failed in $tool"}
}
New-Item -Force -ItemType Directory build/res/drawable,build/classes,build/dex | Out-Null
Copy-Item web/icon192.png build/res/drawable/icon.png
Invoke-BuildStep "$bt\aapt2.exe" compile --dir build/res -o build/res.zip
Invoke-BuildStep "$bt\aapt2.exe" link -o build/base.apk -I $android --manifest android/AndroidManifest.xml -A web build/res.zip
$sources = @(Get-ChildItem android -Filter *.java -Recurse -File | ForEach-Object { $_.FullName })
Invoke-BuildStep "$java\javac.exe" -encoding UTF-8 --release 8 -classpath $android -d build/classes @sources
Invoke-BuildStep "$java\jar.exe" cf build/app.jar -C build/classes .
Invoke-BuildStep "$bt\d8.bat" --lib $android --output build/dex --min-api 26 build/app.jar
Invoke-BuildStep "$java\jar.exe" uf build/base.apk -C build/dex classes.dex
Invoke-BuildStep "$bt\zipalign.exe" -f -p 4 build/base.apk build/aligned.apk
$keys = Join-Path $env:USERPROFILE '.android\midad-release'
$ks = Join-Path $keys 'midad.jks'
$pass = Join-Path $keys 'signing.txt'
if (!(Test-Path $ks) -or !(Test-Path $pass)) {throw 'Restore the original Midad signing key and password before building.'}
Invoke-BuildStep "$bt\apksigner.bat" sign --ks $ks --ks-pass "file:$pass" --v4-signing-enabled false --out build/signed.apk build/aligned.apk
$cert = Invoke-BuildStep "$bt\apksigner.bat" verify --print-certs build/signed.apk
if ($cert -notcontains 'Signer #1 certificate SHA-256 digest: fd9e6d0d596552f5b980bbc5e001ad50a660eb5f1fa095521414f54d3c1b84ee') {throw 'The APK does not match the original Midad signing certificate.'}
$info = Invoke-BuildStep "$bt\aapt.exe" dump badging build/signed.apk
if (!$info[0].StartsWith("package: name='com.fazalzama.midad' versionCode='$code' versionName='$version'")) {throw 'Unexpected Android package or version.'}
Copy-Item -LiteralPath build/signed.apk -Destination $release
Write-Output "Verified $release (version code $code) with the original Midad certificate."
