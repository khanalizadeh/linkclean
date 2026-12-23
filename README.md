# Linkclean

Linkclean is a Windows tray app that removes known tracking parameters from URLs copied to the clipboard. It preserves functional query parameters, their original encoding and order, and URL fragments. For example, `https://example.com/search?q=tea&utm_source=newsletter#results` becomes `https://example.com/search?q=tea#results`.

## Run on Windows

With Node.js on PATH, run this from the project root:

```powershell
powershell.exe -NoProfile -STA -ExecutionPolicy Bypass -File .\desktop\Start-Linkclean.ps1
```

Linkclean watches for newly copied text while it runs. When a clipboard item contains a single HTTP or HTTPS URL with removable tracking parameters, Linkclean replaces the item with the cleaned URL as plain text. Links with recognized signature parameters are left intact. Processing stays on your device.

Right-click the tray icon to pause or exit. Linkclean runs in your Windows session and starts when you launch it.
