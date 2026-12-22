import { z } from "zod";
import { parseInventory, savedInventory, validateInventory } from "./windowsInventory";
import { projectDevice, restoreDevice, savedDevice, type DeviceSummary } from "./deviceReview";

const hash = z.string().regex(/^[a-f0-9]{64}$/i).transform(s => s.toLowerCase());
const date = z.string().datetime({ offset: true }).refine(s => Number.isFinite(Date.parse(s)));
const count = z.number().int().min(0).max(10000000);
const catalog = ["OpenJS.NodeJS.LTS", "OpenJS.NodeJS", "Git.Git", "Microsoft.PowerShell",
  "Microsoft.VisualStudioCode", "Google.Chrome", "Microsoft.Edge"] as const;
const app = z.object({
  id: z.enum(catalog),
  catalogStatus: z.enum(["matched", "not-matched-by-provider", "ambiguous"]),
  installedVersion: z.unknown().transform(v => typeof v === "string" && /^\d{1,9}(\.\d{1,9}){0,5}$/.test(v) ? v : null),
  providerUpdateFlag: z.boolean().nullable(), runningProcessCount: count.nullable(),
  advisoryStatus: z.literal("unknown")
});
const inventory = z.object({
  status: z.literal("succeeded"), observedAtUtc: date, processQueryStatus: z.enum(["observed","unknown"]),
  apps: z.array(app).length(catalog.length)
}).transform(data => {
  if (new Set(data.apps.map(a => a.id)).size !== catalog.length) throw new Error("Duplicate package");
  return { ...data, apps: data.apps.map(a => ({
    ...a, installedVersion: a.catalogStatus === "matched" ? a.installedVersion : null,
    providerUpdateFlag: a.catalogStatus === "matched" ? a.providerUpdateFlag : null,
    runningProcessCount: data.processQueryStatus === "observed" ? a.runningProcessCount : null
  })) };
});
export const areas = {
  outsideExposure: "External access", browserDownloadsDocuments: "Browser & downloads",
  updatesAndSoftware: "Updates & software", protectiveControls: "Protection settings",
  accountsAndSignIns: "Accounts & sign-ins", persistenceAndTriage: "Startup & activity",
  recovery: "Recovery", defenderAgentSafety: "Agent permissions"
};
const lane = z.object({status:z.enum(["partial","unknown"])});
const lanes = z.union([
  z.object({ schemaVersion:z.literal(1), claim:z.literal("unknown") }),
  z.object({ schemaVersion:z.literal(1), claim:z.literal("bounded-evidence-only"),
    outsideExposure:lane, browserDownloadsDocuments:lane, updatesAndSoftware:lane,
    protectiveControls:lane, accountsAndSignIns:lane, persistenceAndTriage:lane, recovery:lane,
    defenderAgentSafety:z.object({status:z.literal("unknown")})
  })
]);
const unavailable = z.object({status:z.enum(["failed","unknown","timeout"])});
const status = z.object({status:z.enum(["succeeded","partial","unknown","failed"])});
const extras = z.object({
  lanes, supportedApps:z.union([unavailable,inventory]).optional(),
  windowsUpdates:z.union([unavailable,z.object({status:z.literal("succeeded"),
    queryStatus:z.literal("observed"), availableCount:count, online:z.boolean()})]).optional(),
  signInAudit:status.optional(), protectionReadiness:z.object({
    status:z.enum(["partial","unknown"]),
    smartAppControl:z.object({queryStatus:z.enum(["observed","unknown"]),
      mode:z.enum(["Off","On","Evaluation","Unknown"]).catch("Unknown").nullable().optional()}).optional()
  }).optional(),
  persistence:z.union([unavailable,z.object({status:z.literal("succeeded"),total:count})]).optional(),
  upstream:z.union([unavailable,z.object({status:z.literal("succeeded"),findings:z.array(z.unknown()),
    unknownChecks:z.array(z.unknown())}).transform(v=>({status:v.status,leads:v.findings.length,unknown:v.unknownChecks.length}))]).optional()
});
const envelope = z.object({
  kind:z.literal("windows-defense-case"),schemaVersion:z.literal(1),createdAtUtc:date,
  nativeSha256:hash,nativePath:z.string().min(1),
  case:z.object({ mode:z.literal("Check"), synthetic:z.literal(false), privateReportPath:z.string(),
    case:z.object({source:z.literal("native-windows-schema-4"),sourceSha256:hash}) })
});
const routes = {
  "enable-pua-blocking": {title:"Block potentially unwanted apps", impact:"Check approved installers first.", ids:["defender-pua-audit"]},
  "enable-task-history": {title:"Enable Task Scheduler history", impact:"Review log retention and disk space.", ids:["taskscheduler-operational-off"]},
  "enable-public-dropped-logging": {title:"Log dropped packets on public networks", impact:"Review log location and size.", ids:["firewall-public-dropped-log-off"]},
  "enable-active-firewall-profile": {title:"Enable firewall protection", impact:"Confirm remote access and recovery first.", ids:["domain","public","private"].map(p=>"firewall-"+p+"-off")},
  "enable-defender-realtime": {title:"Enable real-time protection", impact:"No fixed execution route.", ids:["defender-realtime-off"]}
};
export function routeInfo(key:keyof typeof routes) { return routes[key]; }
const route = z.object({
  actionId:z.enum(["enable-pua-blocking","enable-task-history","enable-public-dropped-logging","enable-active-firewall-profile","enable-defender-realtime"]),
  findingId:z.string()
});
const planSchema = z.object({
  schemaVersion:z.literal(1),kind:z.literal("owner-review-only"),createdAtUtc:date,sourceSha256:hash,
  proposals:z.array(route.extend({proposalId:z.string().regex(/^[a-f0-9]{32}$/i), proposalSha256:hash, expiresAtUtc:date})).max(6),
  unavailable:z.array(route).max(7)
});

export interface Artifact { raw: unknown; sha256: string }

function readCase(file:Artifact, native:DeviceSummary, now:number) {
  const e = envelope.parse(file.raw);

  if (e.nativeSha256 !== native.sha256 || e.case.case.sourceSha256 !== native.sha256 ||
      e.nativePath !== e.case.privateReportPath )
    throw new Error("case");
  const result = z.object({case:extras}).parse(file.raw).case;
  const combined = { ...result, createdAtUtc:e.createdAtUtc, sha256:hash.parse(file.sha256) };
  validateCaseTime(combined,Date.parse(native.observedAt),now);
  return combined;
}

function validateCaseTime(result:Pick<z.infer<typeof extras>,"supportedApps"> & {createdAtUtc:string}, observed:number, now:number) {
  const time = Date.parse(result.createdAtUtc);
  if (time < observed || time > now) throw new Error("case");
  if (result.supportedApps?.status === "succeeded") {
    const captured = Date.parse(result.supportedApps.observedAtUtc);
    if (captured > time || captured < observed) throw new Error("case");
  }

}

function readPlan(file:Artifact, native:DeviceSummary, now:number) {
  const p = planSchema.parse(file.raw);
  const time = Date.parse(p.createdAtUtc);
  const age = time - Date.parse(native.observedAt);
  const entries = [...p.proposals,...p.unavailable];
  if (p.sourceSha256 !== native.sha256 || time > now || age < 0 || age > 86400000 ||
    new Set(entries.map(row=>row.findingId)).size !== entries.length ||
    new Set(p.proposals.map(row=>row.proposalId.toLowerCase())).size !== p.proposals.length ||
    new Set(p.proposals.map(row=>row.proposalSha256)).size !== p.proposals.length ||
    entries.some(row=>!routes[row.actionId].ids.includes(row.findingId) ||
      native.findings.filter(f=>f.id === row.findingId).length !== 1) ||
    p.proposals.some(row=>row.actionId === "enable-defender-realtime" ||
      Date.parse(row.expiresAtUtc) <= Date.parse(native.observedAt) || Date.parse(row.expiresAtUtc) > time + 900000))
    throw new Error("plan");
  return {...p, sha256:hash.parse(file.sha256)};
}

function focusKey(native:string,item:number,extra?:string,plan?:string,apps?:string) {
  return native+":"+item+(extra || plan ? ":"+(extra??"-")+":"+(plan??"-") : "")+(apps?":"+apps:"");
}

export function buildReview(report:Artifact, alias:string, now:number, extra?:Artifact, plan?:Artifact, focus?:string, apps?:Artifact) {
  const native = projectDevice(report.raw, alias, hash.parse(report.sha256), now);
  const selected = native.findings.find(f=>focusKey(native.sha256,f.item,extra?.sha256,plan?.sha256,apps?.sha256) === focus);
  if (focus !== undefined && !selected) throw new Error("focus");
  const combined = extra ? readCase(extra,native,now) : null;
  const registrations = apps ? parseInventory(apps,native.sha256,combined,now) : null;
  return { ...native, registrations, format:"cyberguard.review.v2", renderedAt:new Date(now).toISOString(),
    olderThanDayAtRender:now-Date.parse(native.observedAt)>86400000,
    focus:selected?.item ?? null, combined,
    plan:plan ? readPlan(plan,native,now) : null };
}
export type Review = ReturnType<typeof buildReview>;

const artifactSummary = z.object({sha256:hash,createdAtUtc:date});
const agentSummary = savedDevice.extend({
  registrations:savedInventory.nullish(),
  focus:count.positive().nullable(), plan:planSchema.extend({sha256:hash}).nullable(),
  combined:extras.extend({...artifactSummary.shape, upstream:z.union([unavailable,
    z.object({status:z.literal("succeeded"),leads:count,unknown:count})
      .transform(({status,leads,unknown})=>({status,leads,unknown}))]).optional()}).nullable()
});

export function importReview(json:unknown, now:number):Review {
  const r = agentSummary.parse(json);
  const {combined,plan,focus} = r;
  const native = restoreDevice(r);
  const observation = Date.parse(r.observedAt);
  if (observation > now || (focus && !native.findings.some(f=>f.item === focus))) throw new Error("summary");
  const checked = combined ? {...combined,createdAtUtc:combined.createdAtUtc,sha256:combined.sha256} : null;
  if (checked) validateCaseTime(checked,observation,now);
  return {...native, format:r.format, renderedAt:new Date(now).toISOString(),
    olderThanDayAtRender:now-observation>86400000, combined:checked, focus,
    registrations:r.registrations ? validateInventory(r.registrations,native.sha256,checked,now) : null,
    plan:plan ? readPlan({raw:plan,sha256:plan.sha256},native,now) : null};
}

export function followUp(r:Review, item:number) {
  const key=focusKey(r.sha256,item,r.combined?.sha256,r.plan?.sha256,r.registrations?.sha256);
  return "Read CyberGuard SKILL.md. Review saved finding #"+item+" from "+r.observedAt+
    " using --focus "+key+" with the same evidence files. Stop if missing or mismatched. "+
    "Explain what was observed, what is uncertain and the safest next step that preserves my access. "+
    "Return the focused dashboard. No new checks, uploads or changes.";
}
