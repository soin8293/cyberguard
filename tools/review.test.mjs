import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, copyFileSync, writeFileSync, readFileSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";

const keys = "os defender firewall networkProfiles firewallExplicitAdminPortAllows remoteAccess localAccounts tcpListeners udpBindings windowsHotfixes eventLogAvailability osVolumeProtection".split(" ");
function fixture() {
  const checks = Object.fromEntries(keys.map(checkId => [checkId, {
    checkId, target:"local-machine", queryStatus:"succeeded", coverage:"partial", data:{}
  }]));
  checks.defender.data = { realTimeEnabled: true, tamperProtected: false };
  checks.firewall.data = [{ profile:"Public", enabled:true }];
  checks.osVolumeProtection.queryStatus = "failed";
  return { schemaVersion:4, observedAt:"2026-01-01T00:00:00.0000000Z", auditScriptSha256:"a".repeat(64),
    evidenceTrust:"local-unverified", checks, findings:[
      { id:"listener-tcp-22",level:"review",evidence:"PRIVATE-MARKER" },
      { id:"<script>PRIVATE-MARKER</script>",level:"high",fixCommand:"PRIVATE-MARKER" }
    ] };
}
function setup(t) {
  const cwd = mkdtempSync(join(tmpdir(),"cg-review-"));
  t.after(()=>rmSync(cwd,{recursive:true,force:true}));
  copyFileSync("agent-dist/cyberguard.cjs",join(cwd,"review.cjs"));
  buildSync({entryPoints:["src/utils/readHandoff.ts"],outfile:join(cwd,"reader.cjs"),bundle:true,platform:"node"});
  const {readHandoff}=createRequire(import.meta.url)(join(cwd,"reader.cjs"));
  return { cwd, readHandoff, run(data, output="review.html", label="Work-PC", ...flags) {
    writeFileSync(join(cwd,"input.json"),typeof data==="string" ? data : JSON.stringify(data));
    return spawnSync(process.execPath,["review.cjs","input.json",label,output,...flags],{cwd,encoding:"utf8"});
  }};
}

test("an unreadable drive stays unknown and directs the user to a separate status check", t=>{
  const {run,cwd}=setup(t);
  const data=fixture();
  data.findings=[{id:"os-volume-protection-unreadable",level:"unknown"}];
  delete data.checks.osVolumeProtection.data;
  const result=run(data);
  assert.equal(result.status,0);
  const review=JSON.parse(result.stdout);
  assert.equal(review.coverage.find(row=>row.key==="osVolumeProtection").status,"unknown");
  assert.equal(review.findings[0].level,"unknown");
  const output=readFileSync(join(cwd,"review.html"),"utf8");
  assert.match(output,/Could not verify .*Drive protection/);
  assert.match(output,/Ask my agent to investigate/);
  assert.match(readFileSync(join(cwd,"review.html"),"utf8"),/File Explorer for BitLocker status/);
});

test("standalone copy keeps findings, strips private text and binds output to original bytes", t => {
  const {cwd,run}=setup(t);
  const result=run(fixture());
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(join(cwd,"review.html"),"utf8");
  const summary=JSON.parse(result.stdout);
  const hash=createHash("sha256").update(readFileSync(join(cwd,"input.json"))).digest("hex");
  assert.equal(summary.sha256,hash);
  assert.ok(html.includes(hash));
  assert.equal(summary.findings[0].id,null);
  assert.equal(summary.findings[0].level,"high");
  assert.deepEqual(summary.observations.map(o=>o.value),["On","Off","Unknown","Unknown","On"]);
  assert.doesNotMatch(html+result.stdout,/PRIVATE-MARKER|fixCommand|<script|<iframe|\ssrc=|\shref=|url\s*\(|firebase|demoData/i);
  const css=html.match(/<style>([^]*?)<\/style>/)[1];
  assert.ok(html.includes(createHash("sha256").update(css).digest("base64")));
  assert.notEqual(run(fixture()).status,0);
  assert.equal(readFileSync(join(cwd,"review.html"),"utf8"),html);
});

test("failed source overrides apparent settings and empty findings do not mean safe",t=>{
  const {run,cwd}=setup(t);
  const data=fixture();
  data.checks.defender.queryStatus="failed";
  data.findings=[];
  const result=run(data);
  assert.equal(JSON.parse(result.stdout).observations[0].value,"Unknown");
  assert.match(readFileSync(join(cwd,"review.html"),"utf8"),/No findings were listed/);
  assert.equal(run(data,"empty-interactive.html","Sample","--interactive").status,0);
  assert.doesNotMatch(readFileSync(join(cwd,"empty-interactive.html"),"utf8"),/data-open-finding="/);
});

test("bad input and unsafe destinations produce no review",t=>{
  const {cwd,run}=setup(t);
  const bad=fixture();
  delete bad.checks.os;
  for(const input of [bad,"{","x".repeat(2097153),{...fixture(),schemaVersion:5},{...fixture(),observedAt:"2099-01-01T00:00:00Z"}]){
    const result=run(input);
    assert.notEqual(result.status,0);
    assert.equal(result.stdout,"");
  }
  assert.notEqual(run(fixture(),"review.html","<script>").status,0);
  assert.equal(existsSync(join(cwd,"review.html")),false);
  for(const name of ["public","dist","OneDrive","checkout"]){
    mkdirSync(join(cwd,name));
    if(name==="checkout") mkdirSync(join(cwd,name,".git"));
    const out=join(name,"review.html");
    assert.notEqual(run(fixture(),out).status,0);
    assert.equal(existsSync(join(cwd,out)),false);
  }
});

function paired() {
  const data=fixture();
  data.findings.push({id:"defender-pua-audit",level:"review"});
  const digest=createHash("sha256").update(JSON.stringify(data)).digest("hex");
  const when="2026-01-01T00:03:00+00:00";
  const ids=["OpenJS.NodeJS.LTS","OpenJS.NodeJS","Git.Git","Microsoft.PowerShell","Microsoft.VisualStudioCode","Google.Chrome","Microsoft.Edge"];
  const areas="outsideExposure browserDownloadsDocuments updatesAndSoftware protectiveControls accountsAndSignIns persistenceAndTriage recovery defenderAgentSafety".split(" ");
  const envelope={kind:"windows-defense-case",schemaVersion:1,createdAtUtc:when,nativePath:"PRIVATE-MARKER",nativeSha256:digest,
    case:{mode:"Check",synthetic:false,case:{source:"native-windows-schema-4",sourceSha256:digest},privateReportPath:"PRIVATE-MARKER",
      lanes:{schemaVersion:1,claim:"bounded-evidence-only",...Object.fromEntries(areas.map(a=>[a,{status:a==="defenderAgentSafety"?"unknown":"partial"}]))},
      upstream:{status:"succeeded",findings:[{title:"PRIVATE-MARKER"}],unknownChecks:[]},
      windowsUpdates:{status:"succeeded",queryStatus:"observed",availableCount:4,online:false},
      supportedApps:{status:"succeeded",observedAtUtc:when,processQueryStatus:"unknown",
        apps:ids.map((id,i)=>({id,catalogStatus:i===1?"ambiguous":"matched",providerUpdateFlag:true,advisoryStatus:"unknown",
        runningProcessCount:5,installedVersion:i===2?"PRIVATE-MARKER":"1.2.3"}))}}};
  const plan={schemaVersion:1,kind:"owner-review-only",sourceSha256:digest,createdAtUtc:when,proposals:[
    {findingId:"defender-pua-audit",actionId:"enable-pua-blocking",proposalId:"a".repeat(32),proposalSha256:"b".repeat(64),
    expiresAtUtc:"2026-01-01T00:15:00Z",operation:"PRIVATE-MARKER"}],unavailable:[]};
  return {data,envelope,plan,digest};
}

test("case, inventory and plan survive HTML and JSON import without raw instructions",t=>{
  const {cwd,run,readHandoff}=setup(t);
  const {data,envelope,plan,digest}=paired();
  writeFileSync(join(cwd,"case.json"),JSON.stringify(envelope));
  writeFileSync(join(cwd,"plan.json"),JSON.stringify(plan));
  const sha=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
  const key=digest+":3:"+sha(envelope)+":"+sha(plan);
  const result=run(data,"new.html","PC","--case","case.json","--plan","plan.json","--focus",key);
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(join(cwd,"new.html"),"utf8");
  assert.doesNotMatch(html+result.stdout,/PRIVATE-MARKER|<script|<iframe|\ssrc=|\shref=|url\s*\(/i);
  const r=JSON.parse(result.stdout);
  assert.equal(r.focus,3);
  assert.equal(r.combined.upstream.leads,1);
  assert.equal(r.plan.proposals[0].findingId,"defender-pua-audit");
  const apps=r.combined.supportedApps.apps;
  assert.equal(apps[0].runningProcessCount,null);
  assert.equal(apps[1].providerUpdateFlag,null);
  assert.equal(apps[2].installedVersion,null);
  for (const input of [html,result.stdout]) assert.deepEqual(readHandoff(input,Date.parse(r.renderedAt)),r);
  assert.match(html,/4 applicable/);
  assert.match(html,/Agent follow-up/);
  assert.match(html,/Block potentially unwanted apps/);
  assert.ok(html.includes("--focus "+key));

  assert.notEqual(run(data,"missing.html","PC","--focus",key).status,0);
  writeFileSync(join(cwd,"case.json"),JSON.stringify(envelope,null,2));
  assert.notEqual(run(data,"changed.html","PC","--case","case.json","--plan","plan.json","--focus",key).status,0);
});

test("mismatched, synthetic, future, impossible and duplicate attachments fail closed",t=>{
  const {cwd,run}=setup(t);
  const {data,envelope,plan,digest}=paired();
  const bad="e".repeat(64);
  for (const change of [
    e=>e.nativeSha256=bad, e=>e.case.case.sourceSha256=bad, e=>e.case.synthetic=true,
    e=>e.case.privateReportPath="different",e=>e.case.supportedApps.apps[1].id="Git.Git",
    e=>e.case.lanes.defenderAgentSafety.status="partial",e=>e.createdAtUtc="2099-01-01T00:00:00Z"
  ]){
    const clone=structuredClone(envelope);
    change(clone);
    writeFileSync(join(cwd,"bad.json"),JSON.stringify(clone));
    assert.notEqual(run(data,"bad.html","PC","--case","bad.json").status,0);
  }
  for(const change of [
    p=>p.sourceSha256=bad,p=>p.proposals[0].actionId="enable-task-history",
    p=>p.proposals.push(p.proposals[0]),p=>p.createdAtUtc="2026-01-03T00:00:00Z",
    p=>p.proposals[0].expiresAtUtc="2026-01-04T00:00:00Z"
  ]){
    const clone=structuredClone(plan);
    change(clone);
    writeFileSync(join(cwd,"bad.json"),JSON.stringify(clone));
    assert.notEqual(run(data,"bad.html","PC","--plan","bad.json").status,0);
  }
  for (const args of [["--focus",bad+":1"],["--focus",digest+":9"],["--apply","true"],["--case","x","--case","x"]])
    assert.notEqual(run(data,"bad.html","PC",...args).status,0);
  assert.equal(existsSync(join(cwd,"bad.html")),false);
});

test("the browser rejects raw evidence, ignores injected text and never trusts supplied finding titles",t=>{
  const {run,readHandoff}=setup(t);
  const data=fixture();
  const r=JSON.parse(run(data).stdout);
  r.findings[0].title="PRIVATE-MARKER";
  r.coverage[0].name="PRIVATE-MARKER";
  assert.doesNotMatch(JSON.stringify(readHandoff(JSON.stringify(r),Date.now())),/PRIVATE-MARKER/);
  const renamed=structuredClone(r);
  renamed.observations[0].name="PRIVATE-MARKER";
  assert.throws(()=>readHandoff(JSON.stringify(renamed),Date.now()));
  assert.throws(()=>readHandoff(JSON.stringify({...r,observations:[...r.observations].reverse()}),Date.now()));
  for (const input of [data,{...r,focus:88},{...r,device:"<img>"},{...r,observedAt:"2099-01-01T00:00:00Z"},
      {...r,findings:[r.findings[1],r.findings[1]]}])
    assert.throws(()=>readHandoff(JSON.stringify(input),Date.now()));
});

test("interactive inventory round-trips, binds follow-ups and excludes unsafe fields", t=>{
  const {cwd,run,readHandoff}=setup(t);
  const {data,envelope,digest}=paired();
  const sha=v=>createHash("sha256").update(JSON.stringify(v)).digest("hex");
  const inventory={source:"local-windows-registrations-v1", nativeHash:digest, caseHash:sha(envelope),
    started:"2026-01-01T00:04:00Z",observedAt:"2026-01-01T00:05:00Z",
    desktop:[{name:"Sample Editor",scope:"CurrentUser",version:"2.7",publisher:"PRIVATE-MARKER"},
      {name:"<script>PRIVATE-MARKER",scope:"LocalMachine",version:""}],
    packages:[{name:"Tools",version:"1.0",id:"Org.Sample"}]};
  writeFileSync(join(cwd,"case.json"),JSON.stringify(envelope));
  writeFileSync(join(cwd,"apps.json"),JSON.stringify(inventory));
  const key=digest+":1:"+sha(envelope)+":-:"+sha(inventory);
  const args=["--interactive","--case","case.json","--inventory","apps.json"];
  const result=run(data,"report.html","PC",...args,"--focus",key);
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(join(cwd,"report.html"),"utf8");
  const summary=JSON.parse(result.stdout);
  assert.equal(summary.registrations.desktop[1].name,"Private label omitted");
  assert.equal(summary.registrations.desktop[1].version,"");
  assert.equal(summary.registrations.packages[0].id,"Org.Sample");
  assert.deepEqual(readHandoff(html,Date.parse(summary.renderedAt)),summary);
  assert.ok(html.includes("--focus "+key));
  const links=[...html.matchAll(/ href="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(links.includes("ms-settings:appsfeatures"));
  for (const page of ["threatsettings","network","smartscreenpua","ransomwareprotection","smartapp"]) {
    assert.ok(links.includes("windowsdefender://"+page+"/"),page);
  }
  assert.ok(links.every(link=>/^(?:windowsdefender:\/\/(threatsettings|network|smartscreenpua|ransomwareprotection|smartapp)\/|ms-settings:(appsfeatures|remotedesktop|deviceencryption|about|network-status|otherusers|windowsupdate-history))$/.test(link)));
  assert.equal([...html.matchAll(/data-status="/g)].length,12);
  assert.ok(html.includes("Copy fingerprints"));
  const scripts=Array.from(html.matchAll(/<script>([^]*?)<\/script>/g));
  assert.equal(scripts.length,1);
  assert.ok(html.includes("script-src 'sha256-"+createHash("sha256").update(scripts[0][1]).digest("base64")+"'"));
  assert.doesNotMatch(result.stdout+html,/PRIVATE-MARKER|<iframe|\ssrc=/);
  for(const bad of [{nativeHash:"a".repeat(64)},{caseHash:"b".repeat(64)},{started:"2025-01-01T00:00:00Z"},
      {observedAt:"2099-01-01T00:00:00Z"},{desktopStatus:"unknown"},{packages:[{}]}]){
    writeFileSync(join(cwd,"apps.json"),JSON.stringify({...inventory,...bad}));
    assert.notEqual(run(data,"bad.html","PC",...args).status,0);
    assert.throws(()=>readHandoff(JSON.stringify({...summary,registrations:{...summary.registrations,...bad}}),Date.now()));
  }
  writeFileSync(join(cwd,"apps.json"),JSON.stringify({...inventory,desktop:[],desktopStatus:"unknown"}));
  assert.notEqual(run(data,"bad.html","PC",...args,"--focus",key).status,0);
  assert.equal(existsSync(join(cwd,"bad.html")),false);
  const unavailable=run(data,"incomplete.html","PC",...args);
  assert.equal(JSON.parse(unavailable.stdout).registrations.desktopStatus,"unknown");
  writeFileSync(join(cwd,"apps.json"),JSON.stringify({...inventory,desktop:[],packages:[],packageStatus:"observed"}));
  const partial=JSON.parse(run(data,"empty.html","PC",...args).stdout).registrations;
  assert.equal(partial.desktopStatus,"unknown");
  assert.equal(partial.packageStatus,"observed");
  const empty=readFileSync(join(cwd,"empty.html"),"utf8");
  const metric=id=>empty.split('data-jump="'+id+'"')[1].split("</button>")[0];
  assert.match(metric("desktop"),/>Unknown<\/span>/);
  assert.match(metric("packages"),/>0<\/span>/);
  assert.match(empty,/No records were returned/);
});

test("additional settings preserve unknowns and older summaries remain usable", t=>{
  const {run,readHandoff}=setup(t);
  const data=fixture();
  Object.assign(data.checks.defender.data,{puaConfiguredMode:"1",networkProtectionConfiguredMode:"0",controlledFolderAccessConfiguredMode:"2"});
  data.checks.remoteAccess.data={rdpConnectionsAllowed:false};
  data.checks.eventLogAvailability.data=[{name:"Security",queryStatus:"failed",enabled:true}];
  const s=JSON.parse(run(data).stdout);
  assert.deepEqual([s.controls.pua,s.controls.network,s.controls.folders,s.controls.remoteDesktop,s.controls.securityLog],
    ["On","Off","Audit","Off","Unknown"]);
  s.coverage[1].status="unknown";
  assert.equal(readHandoff(JSON.stringify(s),Date.now()).controls.network,"Unknown");
  delete s.controls;
  delete s.registrations;
  assert.equal(readHandoff(JSON.stringify(s),Date.now()).controls,null);
});

test("review overview links only to available evidence and retains severity order",t=>{
  const {cwd,run}=setup(t);
  const result=run(fixture(),"snapshot.html","Sample","--interactive");
  assert.equal(result.status,0,result.stderr);
  const html=readFileSync(join(cwd,"snapshot.html"),"utf8");
  const root=html.split('<template id="cyberguard-review">')[0];
  assert.match(root,/class="review-shell cg-app"/);
  assert.match(root,/Finding breakdown/);
  assert.doesNotMatch(root,/<\/svg>Read only<\/div>/);
  assert.match(root,/Back to overview/);
  assert.doesNotMatch(root,/data-section-menu|Search installed apps/);
  assert.match(root,/Windows protection/);
  assert.match(root,/Check map/);
  assert.match(root,/data-jump="setting-real-time-protection"/);
  assert.match(root,/data-jump="setting-tamper-protection"/);
  assert.match(root,/data-jump="check-osVolumeProtection"[^>]*>[^]*?Unverified/);
  const targets=[...root.matchAll(/data-jump="([a-zA-Z-]+)"/g)].map(match=>match[1]);
  const checks=JSON.parse(result.stdout).coverage;
  for(const check of checks) {
    assert.ok(targets.includes("check-"+check.key), check.key);
    assert.ok(root.includes('id="check-'+check.key+'" data-detail-target="" data-status="'+check.status+'"'));
  }
  assert.deepEqual([...new Set(targets.filter(id=>!id.includes("-")))].sort(),["coverage","findings","overview","settings","sources"]);
  for(const id of targets) assert.equal(root.split(' id="'+id+'"').length,2);
  assert.doesNotMatch(root,/Desktop records|Packaged apps|Threat Trends|Security score/i);
  assert.ok(root.indexOf('data-finding="2"')<root.indexOf('data-finding="1"'));
  assert.equal([...root.matchAll(/data-open-finding="finding-2"/g)].length,1);
  assert.match(root,/data-finding-dialog=""[\s\S]*Back to overview/);
  assert.match(root,/<details id="finding-2" data-finding="2"/);
  const summary=JSON.parse(result.stdout);
  const map=root.split('class="cg-map"')[1].split('class="cg-map-key"')[0];
  const nodes=new Map([...map.matchAll(/data-jump="check-([^"]+)"([^]*?)<\/button>/g)].map(match=>[match[1],match[2]]));
  assert.equal(nodes.size,summary.coverage.length);
  for(const check of summary.coverage) assert.match(nodes.get(check.key),new RegExp('data-mark="'+check.status+'"'),check.key);
  assert.match(nodes.get("tcpListeners"),/1 finding</);
  assert.equal([...map.matchAll(/class="cg-pin/g)].length,1);
  assert.match(root,/1 finding could not be placed on the map/);
  for(const [profile,value] of [["Domain","Unknown"],["Private","Unknown"],["Public","On"]])
    assert.match(nodes.get("firewall"),new RegExp('data-wall="'+value+'"><span>'+profile+'<'));
  for(const [status,label] of [["complete","Complete"],["partial","Partial"],["unknown","Unknown"]]){
    const count=summary.coverage.filter(check=>check.status===status).length;
    assert.match(root,new RegExp(label+'(?:</button>)?<\\/dt><dd[^>]*>'+count+'<\\/dd>'));
  }
});
