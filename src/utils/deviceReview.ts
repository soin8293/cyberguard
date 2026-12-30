import { z } from "zod";

const checks = {
  os: "Operating system", defender: "Microsoft Defender", firewall: "Firewall profiles",
  networkProfiles: "Network profiles", firewallExplicitAdminPortAllows: "Administrative port rules",
  remoteAccess: "Remote access", localAccounts: "Local accounts", tcpListeners: "TCP listeners",
  udpBindings: "UDP bindings", windowsHotfixes: "Windows hotfixes",
  eventLogAvailability: "Activity log access", osVolumeProtection: "Drive protection"
};

const check = z.object({
  checkId: z.string(), target: z.literal("local-machine"),
  coverage: z.enum(["complete", "partial", "unknown"]),
  queryStatus: z.enum(["failed", "succeeded"]),
  data: z.unknown().optional()
});
const report = z.object({
  schemaVersion: z.literal(4), evidenceTrust: z.literal("local-unverified"),
  observedAt: z.string().datetime({ offset: true }),
  auditScriptSha256: z.string().regex(/^[a-f0-9]{64}$/i),
  checks: z.record(z.string(),check),
  findings: z.array(z.object({
    id: z.string().min(1).max(160), level: z.enum(["high","review","unknown"])
  })).max(512)
});

const questions = new Map<string, [string, string]>([
  ["listener-tcp-22", ["Local listener · TCP 22", "This port is commonly used for SSH. Confirm the service and whether remote work depends on it. A local listener alone cannot establish internet access."]],
  ["listener-tcp-445", ["Local listener · TCP 445", "This port can support file sharing. Confirm the service and which devices need it. Local listening alone cannot establish internet access."]],
  ["selected-event-log-gap", ["Some activity logs were unavailable or disabled", "Identify which logs the check could read before drawing conclusions about past activity."]],
  ["os-volume-protection-unreadable", ["Drive protection could not be read", "A standard Windows session may lack permission to read BitLocker details. The encryption state is unknown in this report. Check the Windows drive in File Explorer for BitLocker status. Never share a recovery key."]],
  ["defender-realtime-off", ["Defender real-time protection was off", "Confirm which antivirus was active and who manages it."]],
  ["defender-tamper-off", ["Tamper protection was off", "Confirm policy ownership and which protections apply."]],
  ["defender-pua-audit", ["Unwanted app protection was auditing", "Check which approved installers may be affected before considering a policy change."]],
  ["defender-unreadable", ["Defender state was unavailable", "Verify the source and its permissions."]],
  ["firewall-unreadable", ["Firewall state was unavailable", "Verify the source and its permissions."]],
  ["firewall-public-dropped-log-off", ["Public firewall logging was limited", "Review the dropped packet log setting and storage requirements."]],
  ["taskscheduler-operational-off", ["Task Scheduler history was off", "Check log retention needs before changing coverage."]],
  ["rdp-enabled", ["Remote Desktop was enabled", "Check which remote sessions depend on it."]]
]);
for (const profile of ["domain","private","public"]) {
  questions.set("firewall-"+profile+"-off", [profile+" firewall was off", "Confirm the active network profile and policy owner."]);
  questions.set("firewall-"+profile+"-inbound-allow", [profile+" firewall allowed inbound by default", "Check active rules and required connections."]);
}
for (const port of [3389,5985,5986]) {
  questions.set("listener-tcp-"+port, ["Local listener · TCP "+port, "Identify the service and confirm access requirements. Internet reachability is unverified."]);
}

const flag = z.boolean().nullish();
const configured = z.union([z.number(),z.string()]).nullish();
const defenderFields = z.object({ antivirusEnabled:flag, puaConfiguredMode:configured,
  networkProtectionConfiguredMode:configured, controlledFolderAccessConfiguredMode:configured, realTimeEnabled: z.boolean().nullish(), tamperProtected: z.boolean().nullish() });
const firewallFields = z.array(z.object({ profile: z.string(), logBlocked:flag, enabled: z.boolean().nullish() }));
const state = (value?: boolean | null) => value === true ? "On" : value === false ? "Off" : "Unknown";

const settings = z.object({
  antivirus:z.enum(["On","Off","Unknown"]), pua:z.enum(["On","Off","Audit","Unknown"]),
  network:z.enum(["On","Off","Audit","Warn","Unknown"]), folders:z.enum(["On","Off","Audit","Block disk changes","Audit disk changes","Unknown"]),
  remoteDesktop:z.enum(["On","Off","Unknown"]), publicLog:z.enum(["On","Off","Unknown"]),
  taskHistory:z.enum(["On","Off","Unknown"]), securityLog:z.enum(["On","Off","Unknown"])
});
function decodeMode(input:unknown,labels:string[]) {
  return labels.find((label,i)=>label===input || String(i)===String(input)) ?? "Unknown";
}

export function projectDevice(raw: unknown, alias: string, sha256: string, now: number) {
  const data = report.extend({synthetic: z.literal(false).optional()}).parse(raw);
  const device = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/).parse(alias);
  const observed = Date.parse(data.observedAt);
  if (!Number.isFinite(observed) || observed > now || Object.keys(data.checks).length !== Object.keys(checks).length)
    throw new Error("Invalid time or check count");
  const coverage = Object.entries(checks).map(([key, name]) => {
    const result = data.checks[key];
    if (result?.checkId !== key) throw new Error("Unexpected check");
    const status = result.queryStatus === "failed" || result.data == null ? "unknown" :
      result.coverage === "complete" && key !== "os" ? "partial" : result.coverage;
    return { key, name, status };
  });
  const read = (key: string) => coverage.some(c => c.key === key && c.status !== "unknown") ? data.checks[key].data : null;
  const defender = defenderFields.parse(read("defender") ?? {});
  const firewall = firewallFields.parse(read("firewall") ?? []);
  const observations = [
    { name: "Real-time protection", value: state(defender.realTimeEnabled) },
    { name: "Tamper protection", value: state(defender.tamperProtected) },
    ...["Domain","Private","Public"].map(profile => {
      const rows = firewall.filter(row => row.profile === profile);
      return { name: profile + " firewall", value: state(rows.length === 1 ? rows[0].enabled : undefined) };
    })
  ];
  const remote = z.object({rdpConnectionsAllowed:flag}).safeParse(read("remoteAccess"));
  const logs = z.array(z.object({name:z.string(),queryStatus:z.string(),enabled:flag})).safeParse(read("eventLogAvailability"));
  function logState(name:string) {
    const rows=logs.success ? logs.data.filter(r=>r.name===name) : [];
    return state(rows.length===1 && rows[0].queryStatus==="succeeded"?rows[0].enabled:null);
  }
  const pub=firewall.filter(r=>r.profile==="Public");
  const basic=["Off","On","Audit"];
  const controls=settings.parse({
    antivirus:state(defender.antivirusEnabled),
    pua:decodeMode(defender.puaConfiguredMode,basic),
    network:decodeMode(defender.networkProtectionConfiguredMode,[...basic,"Unknown","Unknown","Unknown","Warn"]),
    folders:decodeMode(defender.controlledFolderAccessConfiguredMode,[...basic,"Block disk changes","Audit disk changes"]),
    remoteDesktop:state(remote.success?remote.data.rdpConnectionsAllowed:null),
    publicLog:state(pub.length===1?pub[0].logBlocked:null),
    taskHistory:logState("Microsoft-Windows-TaskScheduler/Operational"),securityLog:logState("Security")
  });
  const findings = mapFindings(data.findings.map(({id,level})=>({id,level})));
  return {format:"cyberguard.review.v2",source:"Windows Defense Toolkit / native 4",
    device, identity:"supplied alias",observedAt:data.observedAt,sha256,
    mode:"saved report",trust:data.evidenceTrust,findings,coverage,observations,controls:controls as z.infer<typeof settings>|null};
}

function mapFindings(rows:{id:string|null;level:"review"|"high"|"unknown"}[]) {
  const findings = rows.map(({id,level},index) => {
    const known = questions.get(id ?? "");
    const [title, question] = known ?? ["Unmapped Toolkit finding", "Review the original record privately. Its description was excluded."];
    return { item: index + 1, id: known ? id : null, level, title, question };
  });
  const rank = { high: 0, review: 1, unknown: 2 };
  findings.sort((a,b) => rank[a.level] - rank[b.level]);
  return findings;
}
export type DeviceSummary = ReturnType<typeof projectDevice>;

export const savedDevice = z.object({
  controls:settings.nullish(),
  format:z.literal("cyberguard.review.v2"), source:z.literal("Windows Defense Toolkit / native 4"),
  device:z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$/),
  observedAt:report.shape.observedAt.refine(s=>Number.isFinite(Date.parse(s))),
  sha256:z.string().regex(/^[a-f0-9]{64}$/),
  mode:z.literal("saved report"), identity:z.literal("supplied alias"),trust:report.shape.evidenceTrust,
  findings:z.array(z.object({item:z.number().int().positive(),id:z.string().nullable(),level:z.enum(["high","review","unknown"])})).max(512),
  coverage:z.array(z.object({key:z.string(),status:check.shape.coverage})).length(12),
  observations:z.array(z.object({name:z.string(),value:z.enum(["On","Off","Unknown"])})).length(5)
});

export function restoreDevice(summary:z.infer<typeof savedDevice>):DeviceSummary {
  const {device,format,source,identity,observedAt,sha256,mode,trust} = summary;
  const rows = [...summary.findings].sort((a,b)=>a.item-b.item);
  if (rows.some((f,i)=>f.item!==i+1 || (f.id!==null && !questions.has(f.id)))) throw new Error("findings");
  const coverage = Object.entries(checks).map(([key,name],i)=>{
    const row = summary.coverage[i];
    if (row.key!==key || (row.status==="complete" && key!=="os")) throw new Error("coverage");
    return {key,name,status:row.status};
  });
  const observations = ["Real-time protection","Tamper protection","Domain firewall","Private firewall","Public firewall"]
    .map((name,i)=>{
      if (summary.observations[i].name !== name) throw new Error("observation");
      return {name,value:coverage[i<2?1:2].status==="unknown"?"Unknown":summary.observations[i].value};
    });
  const controls=summary.controls ? {...summary.controls} : null;
  if (controls) {
    const unknown=(key:string)=>coverage.some(c=>c.key===key && c.status==="unknown");
    if(unknown("defender")) controls.antivirus=controls.pua=controls.network=controls.folders="Unknown";
    if(unknown("firewall")) controls.publicLog="Unknown";
    if(unknown("remoteAccess")) controls.remoteDesktop="Unknown";
    if(unknown("eventLogAvailability")) controls.taskHistory=controls.securityLog="Unknown";
  }
  return {device,format,source,identity,observedAt,sha256,mode,trust,controls,
    findings:mapFindings(rows.map(({id,level})=>({id,level}))),coverage,observations};
}
