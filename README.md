# Linkclean

Linkclean is a Windows tray app that removes known tracking parameters from URLs copied to the clipboard. It preserves functional query parameters, their original encoding and order, and URL fragments. For example, `https://example.com/search?q=tea&utm_source=newsletter#results` becomes `https://example.com/search?q=tea#results`.

## Install on Windows

Download the [Windows x64 installer](https://github.com/khanalizadeh/linkclean/releases/latest) and open it on Windows 10 or 11. Then launch **Linkclean** from the Start menu. The installer includes the Node.js runtime and installs Linkclean for your Windows account. To remove it, choose **Exit** from the tray menu, then uninstall Linkclean from **Settings → Apps → Installed apps**.

## Run from source

With Node.js on PATH, run this from the project root:

```powershell
powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File .\desktop\Start-Linkclean.ps1
```

Linkclean watches for newly copied text while it runs. When a clipboard item contains a single HTTP or HTTPS URL with removable tracking parameters, Linkclean replaces the item with the cleaned URL as plain text. Links with recognized signature parameters are left intact. Processing stays on your device.

Right-click the tray icon to pause or exit. Linkclean runs in your Windows session and starts when you launch it.

## Tracking coverage

Linkclean uses a local list of known tracking query parameters. Short names such as `si` are removed only on sites where they are known tracking parameters. Unknown parameters, redirect destinations, and fragments are preserved. Sites can add new tracking parameters at any time.

The rules draw on [Firefox Copy Clean Link](https://searchfox.org/firefox-main/source/toolkit/components/antitracking/StripOnShareLists), [Brave's query filter](https://github.com/brave/adblock-lists/blob/master/brave-lists/query-filter.json), and [Google Ads URL parameter documentation](https://support.google.com/google-ads/answer/16193746).

## Build the installer

Extract the [WiX 3.14.1 binaries](https://github.com/wixtoolset/wix3/releases/tag/wix3141rtm) and download the [Node.js 24.22.3 Windows x64 ZIP](https://nodejs.org/en/download/archive/v24.22.3). Run the following in PowerShell, using the folder containing WiX's `candle.exe` and `light.exe`:

```powershell
.\installer\Build-Installer.ps1 -WixDirectory C:\tools\wix -NodeArchive C:\downloads\node-v24.22.3-win-x64.zip
```

The MSI is written to `dist/Linkclean-1.0.0-x64.msi`.
