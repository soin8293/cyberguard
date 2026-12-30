# CyberGuard for Windows

CyberGuard turns a read-only Windows security check into an interactive dashboard. It shows which settings Windows reported, what needs review, and where evidence was unavailable.

![CyberGuard overview with a check map, findings, and Windows protection readings](docs/images/overview.png)

*Example report generated from sample Windows data.*

## What I built

- A PowerShell launcher that checks prerequisites, collects a Windows snapshot, and opens the dashboard with one command.
- A React and TypeScript report renderer that packages the results into a standalone HTML file for offline use.
- An interactive map of 12 checks with direct links to evidence, findings, and Windows settings where supported.
- Validation for imported evidence, with explicit handling for limited coverage and checks that could not establish a result.

## Try the Windows preview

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

## Look closer

Open a finding to see its context and suggested next steps.

![CyberGuard finding details with an explanation and an optional assistant prompt](docs/images/finding.png)

The dashboard reports a point-in-time snapshot. **Partial** means a check had limited scope. **Unknown** means the report could not establish a result. Windows may prompt before opening a Settings link. Directions are available in the report.

## Build and test

Run `npm.cmd ci` and `npm.cmd run test:review`. See the [build and packaging guide](START_HERE.md).

CyberGuard uses the [Apache License 2.0](LICENSE). See the [third-party notices](windows/THIRD-PARTY.txt).
