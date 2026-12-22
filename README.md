# CyberGuard for Windows

Run a read-only check of Windows settings and installed apps. The results open in your default browser. No agent, account, API key, web server or npm install is required.

CyberGuard uses the [Apache License 2.0](LICENSE). See [third-party notices](windows/THIRD-PARTY.txt).

## Start in one command

1. On Windows, check that **PowerShell 7.5 or newer** and **Node.js 20 or newer** are installed. Windows PowerShell 5.1 alone cannot run this preview. In a terminal, check with `pwsh -Version` and `node --version`. If missing, install [Microsoft PowerShell](https://github.com/PowerShell/PowerShell/releases/latest) or [Node.js LTS](https://nodejs.org/en/download) and reopen Terminal.
2. Download a trusted ZIP. For the standalone release compare its SHA-256 with the published digest before extraction. Choose **Extract All**. Keep the folder together.
3. Open the folder containing **CyberGuard.cmd** in a regular, non-administrator PowerShell terminal. Run

~~~powershell
.\CyberGuard.cmd
~~~

If policy blocks a downloaded script, stop and ask your administrator. Do not weaken Windows security. If your browser asks to open Windows Security, confirm only the page you chose. Use Directions if a page is unavailable. Windows links target the computer viewing the report.

- **Using an agent?** Open this folder in a trusted local agent with terminal access and say **Start CyberGuard**. It runs the same check. No need to paste a report.
- **Check prerequisites only** with `.\CyberGuard.cmd setup`. This does not inspect device settings.
- **Results** are private snapshots in a new folder under %LOCALAPPDATA%. The terminal prints the dashboard path. Open it manually if the browser did not appear. No automatic fixes or background monitoring.
- **Partial** means limited scope. **Unknown** means a result was unavailable. Expand **How to check this** for manual steps or an optional agent request.
- **Privacy** Keep reports private. Your agent provider may process information visible in chat or tools. CyberGuard never requires an upload.

## Folder guide

| Path | Purpose |
| --- | --- |
| CyberGuard.cmd | Start here for a fresh Windows review |
| [windows](windows/README.md) | Bundled runtime and saved-report viewer |
| [START_HERE.md](START_HERE.md) | Developer build and project guide |
| [src](src) and [tools](tools) | Source, packaging and tests |
| [Agent guide](tools/agent-guide.md) | Verification and follow-up requests |

The packaged Windows runtime runs independently of the development checkout. The source build can reuse the bundled Toolkit.

## Use the dashboard

Select a nonzero finding category or coverage label to filter results. Choose Show all to clear the filter. In Settings, Open launches a Windows page on the **computer viewing the report**. Expand Directions for the precise control. View steps covers tools without a dedicated Settings link. A browser may ask before opening Windows or block the link.

Installed apps lets you copy a name and open the Windows app list. Evidence lets you copy reported file fingerprints for comparison. A copied fingerprint alone cannot authenticate a file. Run a new review to refresh the snapshot. CyberGuard does not change settings.
