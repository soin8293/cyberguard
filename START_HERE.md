# CyberGuard for Windows

For a new review follow the [one-command quick start](README.md). To revisit a saved snapshot open windows/Saved-Reports.html. Use Findings to copy an item-specific question for your agent. Keep the original private evidence folder together.

## Build from source

With Node.js 20+, PowerShell 7.5+ and npm installed, use npm.cmd ci, then npm.cmd run test:review. To package the bundled Toolkit, run

~~~powershell
pwsh -NoProfile -File tools/package-windows.ps1 -ToolkitRoot .\windows\Toolkit
~~~

The kit ZIP appears in agent-dist. The package script also accepts a separate Toolkit checkout. Verify the archive with tools/verify-windows-kit.ps1 and test it with tools/test-windows-kit.ps1 in a new temporary folder. Tests substitute synthetic inputs. Keep the windows folder synchronized with the verified kit as a unit. Never bundle device reports or private case material.
