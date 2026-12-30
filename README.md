# CyberGuard for Windows

CyberGuard checks Windows security settings and installed apps and opens the results in a local dashboard. Use it alongside Windows Security, including Microsoft Defender, with an optional AI agent for follow-up.

[Download the Windows preview](https://github.com/soin8293/cyberguard-visuals/releases) · [Verify the download](#verify-before-running) · [Agent guide](tools/agent-guide.md)

![CyberGuard dashboard showing the Windows check map, findings and protection readings](docs/images/overview.png)

*Example report generated from sample data.*

## What you can do

- Open any of the 12 checks on the map to see what Windows reported and where to look next.
- Review findings and follow links to related Windows settings where supported. Use the directions when Windows opens a broader page or the browser blocks the link.
- Use **Ask my agent about this item** to copy a question about one finding into a trusted AI assistant, or follow the directions yourself.

CyberGuard checks the PC when you run it. It leaves Windows settings alone, and it has no background monitoring, automatic fixes or account requirement. **Partial** means a check covered only part of an area. **Unknown** means the check could not establish the result. A finding is a reason to look closer. A report with no findings cannot establish that a PC is secure.

## Verify before running

1. Use the [GitHub release page](https://github.com/soin8293/cyberguard-visuals/releases) to download `CyberGuard-Windows.zip` and `SHA256.txt` from the same release. In PowerShell, run `Get-FileHash .\CyberGuard-Windows.zip -Algorithm SHA256` before extracting. Compare the full hash with the ZIP's entry in `SHA256.txt`. Stop on a mismatch.
2. Extract the entire ZIP into a new folder. The preview is unsigned. Use the official repository and release page as your source. Keep Windows execution policy in place.
3. In a regular, non-administrator terminal in that folder, make sure PowerShell 7.5+ and Node.js 20+ are available with `pwsh -Version` and `node --version`.
4. Run `.\CyberGuard.cmd setup` to verify prerequisites and bundled files, then run `.\CyberGuard.cmd` to collect results and open the report.

The launcher prints the path to the new report under `%LOCALAPPDATA%`. Reports can include installed apps and security settings. Keep them local unless you choose to share them. The report itself does not contact an AI service.

## Source and review

| Start here | What it does |
| --- | --- |
| [CyberGuard.cmd](CyberGuard.cmd) | Entry point for setup and a Windows check |
| [tools/windows](tools/windows) | PowerShell launcher, inventory collection and kit README |
| [windows/Toolkit](windows/Toolkit) | Bundled Windows checks and evidence collection |
| [src](src) and [tools/review.tsx](tools/review.tsx) | Validate the inputs and render the offline dashboard |
| [Build guide](START_HERE.md) | Rebuild the viewer or kit and run tests |
| [Security policy](SECURITY.md) | Report a security issue privately |

![Finding details with an explanation, Windows directions and an optional assistant prompt](docs/images/finding.png)

[Apache License 2.0](LICENSE) · [Third-party notices](windows/THIRD-PARTY.txt)
