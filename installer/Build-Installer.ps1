param(
    [Parameter(Mandatory)] [string] $WixDirectory,
    [Parameter(Mandatory)] [string] $NodeArchive
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$desktop = Join-Path $root 'desktop'
$dist = Join-Path $root 'dist'
$build = Join-Path $root '.installer-build'
$wix = (Resolve-Path -LiteralPath $WixDirectory).Path
$archive = (Resolve-Path -LiteralPath $NodeArchive).Path
$runtime = Join-Path $build 'node-v24.22.3-win-x64'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'

$expectedHash = 'E612AF99F626AB415EA225AF6BCE5C971FEB448CB5CAE250BB1C3FA50C5F7D9F'
if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expectedHash) {
    throw 'The Node.js archive does not match the official Windows x64 v24.22.3 checksum.'
}

New-Item -ItemType Directory -Force $build, $dist | Out-Null
Expand-Archive -LiteralPath $archive -DestinationPath $build -Force

$launcher = Join-Path $build 'Linkclean.exe'
$icon = Join-Path $desktop 'Linkclean.ico'
& $compiler /nologo /target:winexe /platform:x64 /reference:System.Windows.Forms.dll "/win32icon:$icon" "/out:$launcher" (Join-Path $PSScriptRoot 'Launcher.cs')
if ($LASTEXITCODE) { throw 'Linkclean launcher compilation failed.' }

$source = Join-Path $PSScriptRoot 'Linkclean.wxs'
$object = Join-Path $build 'Linkclean.wixobj'
$msi = Join-Path $dist 'Linkclean-1.0.0-x64.msi'
& (Join-Path $wix 'candle.exe') -nologo -arch x64 "-dDesktop=$desktop" "-dOutput=$build" "-dRuntime=$runtime" -out $object $source
if ($LASTEXITCODE) { throw 'WiX could not compile the Linkclean package.' }

& (Join-Path $wix 'light.exe') -nologo -spdb -out $msi $object
if ($LASTEXITCODE) { throw 'WiX could not link the Linkclean installer.' }
Get-Item -LiteralPath $msi
