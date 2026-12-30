# CyberGuard security

Use the [GitHub releases](https://github.com/soin8293/cyberguard-visuals/releases) and verify the unopened ZIP using the steps in the [README](README.md). The Windows preview is unsigned. The ZIP hash checks the download against the digest on the release page. The bundled manifest checks package contents during setup and launch.

The standard launch reads local Windows information, including protection status, firewall profiles, local listeners, cached update information and app registrations. It saves a snapshot under the current account's LocalAppData folder and opens a local HTML report. The standard launch does not ask Windows Update to search online. The dashboard links to Windows settings for manual review.

Report security issues privately using [GitHub private vulnerability reporting](https://github.com/soin8293/cyberguard-visuals/security/advisories/new). Include the release tag, affected step and a redacted description. Keep real device reports, app lists, logs, recovery keys and personal paths out of public issues.
