$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot)
$bt = "$env:ANDROID_HOME\build-tools\35.0.0"
$android = "$env:ANDROID_HOME\platforms\android-35\android.jar"
$java = "$env:JAVA_HOME\bin"
$env:Path = "$java;$env:Path"
$release = 'Midad-1.2.0.apk'
function Invoke-BuildStep($tool) {
    & $tool @args
    if ($LASTEXITCODE -ne 0) {throw "Build failed in $tool"}
}
New-Item -Force -ItemType Directory build/res/drawable,build/classes,build/dex | Out-Null
Copy-Item web/icon192.png build/res/drawable/icon.png
Invoke-BuildStep "$bt\aapt2.exe" compile --dir build/res -o build/res.zip
Invoke-BuildStep "$bt\aapt2.exe" link -o build/base.apk -I $android --manifest android/AndroidManifest.xml -A web build/res.zip
Invoke-BuildStep "$java\javac.exe" -encoding UTF-8 --release 8 -classpath $android -d build/classes android/MainActivity.java android/StudyReminder.java
Invoke-BuildStep "$java\jar.exe" cf build/app.jar -C build/classes .
Invoke-BuildStep "$bt\d8.bat" --lib $android --output build/dex --min-api 26 build/app.jar
Invoke-BuildStep "$java\jar.exe" uf build/base.apk -C build/dex classes.dex
Invoke-BuildStep "$bt\zipalign.exe" -f -p 4 build/base.apk build/aligned.apk
$keys = Join-Path $env:USERPROFILE '.android\midad-release'
New-Item -Force -ItemType Directory $keys | Out-Null
$ks = Join-Path $keys 'midad.jks'
$pass = Join-Path $keys 'signing.txt'
if (!(Test-Path $ks)) {
    $bytes = New-Object byte[] 36
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    [IO.File]::WriteAllText($pass,[Convert]::ToBase64String($bytes))
    Invoke-BuildStep "$java\keytool.exe" -genkeypair -keystore $ks '-storepass:file' $pass -alias midad -dname 'CN=Midad Android' -keyalg RSA -keysize 3072 -validity 10000
}
Invoke-BuildStep "$bt\apksigner.bat" sign --ks $ks --ks-pass "file:$pass" --out $release build/aligned.apk
Invoke-BuildStep "$bt\apksigner.bat" verify --verbose $release
Invoke-BuildStep "$bt\aapt.exe" dump badging $release | Select-Object -First 8
Get-FileHash $release
