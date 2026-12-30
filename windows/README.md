# CyberGuard for Windows

Run a read-only check of Windows settings and installed apps. The results open in your default browser. No agent, account, API key, web server or npm install is required.

## Start in one command

1. On Windows, check that **PowerShell 7.5 or newer** and **Node.js 20 or newer** are installed. Windows PowerShell 5.1 alone cannot run this preview. In a terminal, check with `pwsh -Version` and `node --version`. If missing, install [Microsoft PowerShell](https://github.com/PowerShell/PowerShell/releases/latest) or [Node.js LTS](https://nodejs.org/en/download) and reopen Terminal.
2. Download a trusted ZIP. For the standalone release run `Get-FileHash .\CyberGuard-Windows.zip -Algorithm SHA256` and compare the full hash with `SHA256.txt` from the same GitHub release before extraction. Choose **Extract All**. Keep the folder together.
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

This unsigned preview is for evaluation. Use Saved-Reports.html for past results. Keep the remaining files together.

## Read the dashboard

- Confirm the UTC capture time. The dashboard shows one saved observation. It does not monitor the PC.
- Select **Findings** to see observations that may need a closer look. Choose **Windows settings** to inspect each recorded value. The number includes unknown values.
- Choose **Installed apps** to search both lists when available. The separate totals jump to the full desktop or package list and clear an earlier search. These lists may overlap.
- The check map labels complete, partial and unknown checks. Select a tile for its result and directions, or open **Coverage** to see the full list. **Evidence** lists additional evidence, limitations and file fingerprints.
- On a narrow screen, use the labeled tabs at the top. An older report may lack an app list. Never interpret missing evidence or zero findings as proof the PC is secure.

## Start directly in agent chat

> Read SKILL.md in this extracted CyberGuard Windows folder. Check setup. If ready, run one read-only Windows check with installed apps. Verify the results, tell me what you could not check and open the local dashboard. Do not elevate, upload files, install anything or change Windows settings.

For a saved review, tell the agent which source files to use and ask it to skip fresh collection.

## What to expect

The viewer needs only a modern browser. The agent launcher requires Windows, PowerShell 7.5 or newer and Node.js 20 or newer. Use a regular account. Missing prerequisites, execution policy restrictions or unavailable tools should be reported. Do not weaken security policy or elevate to make it run.

The read-only check records Windows settings, log coverage, local listeners, cached update counts and desktop and packaged apps. It writes a new private folder under LocalAppData named CyberGuard followed by a random identifier. It leaves installed software and settings alone. App lists may overlap. Missing data stays unknown. Each report shows a point in time.

Keep that review folder private. The application sends nothing automatically. An agent service may process anything visible in chat or tool output. Use an approved session and avoid uploading reports or pasting raw logs. The copied follow-up contains the capture time, item number and file fingerprints. It does not include your installed app names or private paths.

The included [agent guide](SKILL.md) covers the commands and verification. This preview has no automatic fixes, background monitoring or automatic updates.

## Limits, privacy and removal

- **Drive status unknown.** A standard account may be unable to read BitLocker details. Check your Windows drive in File Explorer. A missing result does not mean encryption is off. Do not send recovery keys or approve elevation for this kit.
- **Missing activity logs.** A failed query cannot establish whether logging is disabled. Cached update counts also cannot establish that a PC is fully patched.
- **Local files.** Each successful Check writes the dashboard, a source map, device observations, app registrations and a copy of the collection scripts to a new private folder. Review creates a separate dashboard and source map. Failed runs may leave partial output. Keep the source folders together. The dashboard itself contains private app and settings data. The agent may process file paths and command output according to its own settings.
- **Update or remove.** Verify a new ZIP separately and extract it into an empty folder. Never mix versions. To remove the kit, close the viewer and remove the extracted folder. The kit creates no background service. Reports remain in separate LocalAppData folders until you remove them. Identify each by its exact dashboard path and retain any sources needed for follow-up.
- **Report a problem.** Stop at the failed step. Contact the person who supplied this preview privately with the ZIP digest, Windows and runtime versions, step and a redacted error. Omit report files, device names, personal paths, logs and secrets. For a security issue, use private reporting at https://github.com/soin8293/cyberguard-visuals/security/advisories/new.

[Third-party license texts and versions](THIRD-PARTY.txt)
