import { ExternalLink, ChevronDown } from "lucide-react";

// Only these fixed destinations may leave the report. Never use an imported URL.
const destinations = {
  threat:["windowsdefender://threatsettings/","Virus & threat protection settings"],
  firewall:["windowsdefender://network/","Firewall & network protection"],
  reputation:["windowsdefender://smartscreenpua/","Reputation-based protection"],
  ransomware:["windowsdefender://ransomwareprotection/","Ransomware protection"],
  smart:["windowsdefender://smartapp/","Smart App Control"],
  remote:["ms-settings:remotedesktop","Remote Desktop"],
  encryption:["ms-settings:deviceencryption","Device encryption"],
  system:["ms-settings:about","About this PC"],
  profiles:["ms-settings:network-status","Network & internet"],
  users:["ms-settings:otherusers","Other users"],
  updates:["ms-settings:windowsupdate-history","Update history"],
  apps:["ms-settings:appsfeatures","Installed apps"],
  guide:["","View steps"]
} as const;

type Route = readonly [keyof typeof destinations,string];
const virus:Route=["threat","Open Windows Security → Virus & threat protection → Manage settings."];
const firewall:Route=["firewall","Open Windows Security → Firewall & network protection. Choose the matching network profile."];
const logs:Route=["guide","Search Start for Event Viewer. Expand Windows Logs → Security. Open Properties to inspect the log."];
const listeners:Route=["guide","Search Start for Resource Monitor. On Network, expand Listening Ports and match the port and process."];
const routes=new Map<string,Route>([
  ["Real-time protection",virus],["Tamper protection",virus],["Antivirus",virus],
  ["Domain firewall",firewall],["Private firewall",firewall],["Public firewall",firewall],
  ["Unwanted app protection",["reputation","Open Windows Security → App & browser control → Reputation-based protection settings. Look for potentially unwanted app blocking."]],
  ["Network protection",["guide","Windows Security has no dedicated switch for this policy. Check the reported mode with your administrator or ask your agent to explain the saved Defender policy."]],
  ["Controlled Folder Access",["ransomware","Open Windows Security → Virus & threat protection → Manage ransomware protection."]],
  ["Smart App Control",["smart","Open Windows Security → App & browser control → Smart App Control settings, if available."]],
  ["Remote Desktop",["remote","Settings → System → Remote Desktop. Availability depends on your Windows edition."]],
  ["Public firewall drop logging",["firewall","Search Start for Windows Defender Firewall with Advanced Security. Open Properties → Public Profile → Logging → Customize. Inspect Log dropped packets."]],
  ["Task Scheduler history",["guide","Search Start for Task Scheduler. Choose Task Scheduler Library, select a task and inspect its History tab."]],
  ["Security log enabled",logs],
  ["os",["system","Settings → System → About. Compare the Windows edition and build."]],
  ["defender",virus],["firewall",firewall],
  ["networkProfiles",["profiles","Settings → Network & internet → your active connection → Properties."]],
  ["firewallExplicitAdminPortAllows",["firewall","Search Start for Windows Defender Firewall with Advanced Security. Inspect Inbound Rules and their Protocols and Ports tabs."]],
  ["localAccounts",["users","Settings → Accounts → Other users. This list may omit built-in accounts."]],
  ["tcpListeners",listeners],["udpBindings",["guide","Open PowerShell and run Get-NetUDPEndpoint to view local UDP endpoints. A local endpoint does not establish outside access."]],["eventLogAvailability",logs],
  ["windowsHotfixes",["updates","Settings → Windows Update → Update history. Installed hotfixes and update history may differ."]],
  ["osVolumeProtection",["encryption","Search Start for Device encryption or Manage BitLocker. Check the Windows drive status. Never share a recovery key."]],
  ["installed",["apps","Settings → Apps → Installed apps. Search for the app by name."]]
]);
routes.set("remoteAccess",routes.get("Remote Desktop")!);

export function findingRoute(id:string|null) {
  if (!id) return;
  if (id.startsWith("listener-tcp-")) return "tcpListeners";
  if (id.startsWith("firewall-")) return id==="firewall-public-dropped-log-off"?"Public firewall drop logging":"firewall";
  if (id.startsWith("defender-")) return id==="defender-pua-audit"?"Unwanted app protection":"defender";
  return new Map([["rdp-enabled","remoteAccess"],["selected-event-log-gap","eventLogAvailability"],
    ["taskscheduler-operational-off","Task Scheduler history"],["os-volume-protection-unreadable","osVolumeProtection"]]).get(id);
}

export default function WindowsAction({name,title,value}:{name:string;title?:string;value?:string}) {
  const route=routes.get(name);
  if (!route) return null;
  const [uri,label]=destinations[route[0]];
  const contents=<>
    {title && <span className="flex-1 font-medium">{title}</span>}
    {value && <span className="font-semibold">{value}</span>}
    <span className="inline-flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-cyber-darkBlue font-semibold">
      {uri?<>{title?"Open":"Open "+label}<ExternalLink size={15} aria-hidden/></>:<>View steps<ChevronDown size={15} aria-hidden/></>}
    </span>
  </>;
  const row="flex items-center gap-3 py-3 min-h-11 text-sm rounded-md hover:bg-secondary px-2";
  return <div className="min-w-0 text-sm">
    {uri && <a href={uri} className={row} aria-label={[title,value,"Open "+label].filter(Boolean).join(", ")}>{contents}</a>}
    <details className="group/help">
      <summary className={uri?"cursor-pointer text-xs text-muted-foreground hover:underline px-2 pb-3":"cursor-pointer "+row}>
        {uri?"Directions · "+label:contents}
      </summary>
      <p className="px-2 pb-3 leading-relaxed text-muted-foreground">{route[1]}</p>
    </details>
  </div>;
}
