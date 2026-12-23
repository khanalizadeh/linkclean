$ErrorActionPreference = 'Stop'

if ([Threading.Thread]::CurrentThread.GetApartmentState() -ne 'STA') {
    throw 'Start Linkclean using powershell.exe -STA.'
}

$nodePath = Join-Path $PSScriptRoot 'node.exe'
if (-not (Test-Path -LiteralPath $nodePath -PathType Leaf)) {
    $nodePath = (Get-Command node.exe -CommandType Application).Source
}
$cleanerPath = Join-Path $PSScriptRoot 'clean-clipboard.cjs'

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type -Name ClipboardSequence -Namespace Linkclean -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("user32.dll")]
public static extern uint GetClipboardSequenceNumber();
'@

function Get-CleanClipboardText([string] $original) {
    $startInfo = New-Object Diagnostics.ProcessStartInfo
    $startInfo.FileName = $nodePath
    $startInfo.Arguments = '"' + $cleanerPath + '"'
    $startInfo.UseShellExecute = $false
    $startInfo.CreateNoWindow = $true
    $startInfo.RedirectStandardInput = $true
    $startInfo.RedirectStandardOutput = $true
    $process = [Diagnostics.Process]::Start($startInfo)
    try {
        $process.StandardInput.Write([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($original)))
        $process.StandardInput.Close()
        $result = $process.StandardOutput.ReadToEnd()
        $process.WaitForExit()
        if ($process.ExitCode -ne 0) { throw 'Linkclean URL cleaner failed.' }
        if ($result) {
            [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($result))
        }
    } finally {
        $process.Dispose()
    }
}

$state = @{ Sequence = [Linkclean.ClipboardSequence]::GetClipboardSequenceNumber() }
$timer = New-Object Windows.Forms.Timer
$timer.Interval = 200
$timer.Add_Tick({
    $sequence = [Linkclean.ClipboardSequence]::GetClipboardSequenceNumber()
    if ($sequence -eq $state.Sequence) { return }

    try {
        $original = [Windows.Forms.Clipboard]::GetText()
        if ($original -match '^\s*https?://' -and $original.Contains('?')) {
            $cleaned = Get-CleanClipboardText $original
            if ($cleaned -and $sequence -eq [Linkclean.ClipboardSequence]::GetClipboardSequenceNumber()) {
                [Windows.Forms.Clipboard]::SetText($cleaned)
            }
        }
        $state.Sequence = $sequence
    } catch [Runtime.InteropServices.ExternalException] {
        # Another app may briefly hold the clipboard. Retry on the next tick.
    } catch {
        $state.Sequence = $sequence
        $tray.ShowBalloonTip(3000, 'Linkclean', 'Could not clean the copied link.', 'Warning')
    }
})

$menu = New-Object Windows.Forms.ContextMenuStrip
$context = New-Object Windows.Forms.ApplicationContext
$pauseItem = $menu.Items.Add('Pause cleaning')
$pauseItem.CheckOnClick = $true
$pauseItem.Add_Click({
    $state.Sequence = [Linkclean.ClipboardSequence]::GetClipboardSequenceNumber()
    $timer.Enabled = -not $pauseItem.Checked
})
$exitItem = $menu.Items.Add('Exit')
$exitItem.Add_Click({ $context.ExitThread() })

$icon = New-Object Drawing.Icon (Join-Path $PSScriptRoot 'Linkclean.ico')
$tray = New-Object Windows.Forms.NotifyIcon
$tray.Icon = $icon
$tray.Text = 'Linkclean'
$tray.ContextMenuStrip = $menu
$tray.Visible = $true

try {
    $timer.Start()
    [Windows.Forms.Application]::Run($context)
} finally {
    $timer.Dispose()
    $tray.Dispose()
    $icon.Dispose()
    $menu.Dispose()
    $context.Dispose()
}
