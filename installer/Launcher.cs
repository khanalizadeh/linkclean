using System;
using System.Diagnostics;
using System.IO;
using System.Threading;
using System.Windows.Forms;

internal static class Launcher
{
    [STAThread]
    private static void Main()
    {
        bool firstInstance;
        using (var instance = new Mutex(true, @"Local\Linkclean.Tray", out firstInstance))
        {
            if (!firstInstance)
                return;

            try
            {
                var system = Environment.GetFolderPath(Environment.SpecialFolder.System);
                var powershell = Path.Combine(system, @"WindowsPowerShell\v1.0\powershell.exe");
                var script = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Start-Linkclean.ps1");
                var start = new ProcessStartInfo(powershell,
                    "-NoProfile -STA -ExecutionPolicy Bypass -File \"" + script + "\"")
                {
                    UseShellExecute = false,
                    CreateNoWindow = true
                };
                using (var watcher = Process.Start(start))
                {
                    watcher.WaitForExit();
                    if (watcher.ExitCode != 0)
                        throw new InvalidOperationException("The clipboard watcher exited with an error.");
                }
            }
            catch (Exception error)
            {
                MessageBox.Show(error.Message, "Linkclean", MessageBoxButtons.OK, MessageBoxIcon.Error);
            }
        }
    }
}
