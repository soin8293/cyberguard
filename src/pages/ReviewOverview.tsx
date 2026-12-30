import { ArrowRight, X } from "lucide-react";
import type { ReactNode } from "react";
import type { Review } from "@/utils/toolkitReview";
import { findingRoute } from "./WindowsAction";

export interface ReviewOverviewProps { review:Review; interactive:boolean }
type Finding=Review["findings"][number];
type Check=Review["coverage"][number];

const levels={high:"High",review:"Needs review",unknown:"Unknown"} as const;
const states={complete:"Complete",partial:"Partial",unknown:"Unknown"} as const;
const plural=(count:number,word:string)=>count+" "+word+(count===1?"":"s");

// Findings that open a settings row still belong to one of the twelve checks.
const settingChecks=new Map([
  ["Public firewall drop logging","firewall"],
  ["Unwanted app protection","defender"],
  ["Task Scheduler history","eventLogAvailability"]
]);
function findingCheck(finding:Finding) {
  const route=findingRoute(finding.id);
  return route && (settingChecks.get(route)??route);
}

function observed(review:Review,name:string) {
  return review.observations.find(item=>item.name===name)?.value ?? "Unknown";
}
function firewallProfiles(review:Review) {
  return ["Domain","Private","Public"].map(name=>({name,value:observed(review,name+" firewall")}));
}

/** One sentence built only from counts in the snapshot. It never says the PC is safe. */
export function overviewStatement({findings,coverage}:Review) {
  const high=findings.filter(f=>f.level==="high").length;
  const rest=findings.length-high;
  const unknown=findings.filter(f=>f.level==="unknown").length;
  const listed=!findings.length?"No findings listed":
    high?plural(high,"high-priority finding")+(rest?" and "+rest+" more listed":""):
    unknown===0 ? plural(rest,"finding")+" to review" : plural(findings.length,"finding")+" listed";
  const unread=coverage.filter(c=>c.status==="unknown");
  const gap=!unread.length?"":unread.length===1?unread[0].name+" could not be read.":
    unread.length+" of "+coverage.length+" checks could not be read.";
  return {listed:listed+".",gap};
}

function Jump({target,interactive,className,filter,children}:
  {target:string;interactive:boolean;className:string;filter?:string;children:ReactNode}) {
  return interactive
    ? <button type="button" data-jump={target} data-filter={filter} className={className}>{children}</button>
    : <div className={className}>{children}</div>;
}

const mapAreas=[
  {name:"Ports and access",checks:["tcpListeners","udpBindings","remoteAccess"]},
  {name:"Windows",checks:["os","windowsHotfixes","localAccounts","eventLogAvailability"]},
  {name:"Protection and storage",checks:["defender","osVolumeProtection"]}
];

function CheckNode({review,check,interactive,children}:ReviewOverviewProps & {check:Check;children?:ReactNode}) {
  const pinned=review.findings.filter(f=>findingCheck(f)===check.key);
  const worst=(["high","review","unknown"] as const).find(level=>pinned.some(f=>f.level===level));
  return <Jump target={"check-"+check.key} interactive={interactive} className="cg-node">
    <span className="cg-node-name">{check.name}</span>
    {children}
    <span className="cg-node-state"><i aria-hidden data-mark={check.status}/>{states[check.status]}</span>
    {pinned.length>0 && <span className="cg-pin" data-pin={worst}>{plural(pinned.length,"finding")}</span>}
  </Jump>;
}

export function CheckMap({review,interactive}:ReviewOverviewProps) {
  const node=(key:string,children?:ReactNode)=>{
    const check=review.coverage.find(item=>item.key===key);
    return check && <CheckNode key={key} review={review} check={check} interactive={interactive}>{children}</CheckNode>;
  };
  const unplaced=review.findings.filter(f=>!findingCheck(f)).length;
  return <section aria-labelledby="map-heading" className="cg-map">
    <div className="cg-map-head">
      <h2 id="map-heading">Check map</h2>
      <p>Windows checks grouped by area.{interactive && " Select a check for its result and directions."}</p>
    </div>
    <div className="cg-map-plan">
      <div className="cg-map-area">
        <h3>Network</h3>
        {node("networkProfiles")}
      </div>
      <div className="cg-map-area cg-map-wall">
        <h3>Firewall</h3>
        {node("firewall",<span className="cg-wall">
          {firewallProfiles(review).map(({name,value})=><span key={name} data-wall={value}><span>{name}</span> <b>{value}</b></span>)}
        </span>)}
        {node("firewallExplicitAdminPortAllows")}
      </div>
      <div className="cg-map-pc">
        {mapAreas.map(({name,checks})=><div key={name} className="cg-map-area">
          <h3>{name}</h3>
          {checks.map(key=>node(key))}
        </div>)}
      </div>
    </div>
    <div className="cg-map-key">
      <dl aria-label="Check coverage">
        {(Object.keys(states) as Array<keyof typeof states>).map(status=>{
          const count=review.coverage.filter(c=>c.status===status).length;
          return <div key={status}>
            <dt><i aria-hidden data-mark={status}/>{interactive && count>0
              ?<button type="button" data-jump="coverage" data-filter={status}>{states[status]}</button>:states[status]}</dt><dd>{count}</dd>
          </div>;
        })}
      </dl>
      <p>Partial covers part of an area. Unknown means no verified result.
        {unplaced>0 && " "+plural(unplaced,"finding")+" could not be placed on the map."}</p>
    </div>
  </section>;
}

export function FindingList({review,findings,interactive}:ReviewOverviewProps & {findings:Finding[]}) {
  const shown=findings.slice(0,6);
  const total=findings.length;
  const levelNames=Object.keys(levels) as Array<keyof typeof levels>;
  // Segment widths correspond to the share of reported findings.
  let start=0;
  const bars=levelNames.map(level=>({level,share:total?100*findings.filter(f=>f.level===level).length/total:0}))
    .filter(bar=>bar.share>0).map(({level,share})=>{
      const x=start;
      start+=share;
      return {level,x,width:share};
    });
  const names=new Map(review.coverage.map(c=>[c.key,c.name]));
  return <section aria-labelledby="finding-heading" className="cg-block">
    <h2 id="finding-heading">Findings</h2>
    {total===0?<p className="cg-note">No findings listed. Check coverage for gaps before drawing conclusions.</p>:<>
      <svg aria-hidden className="cg-severity" viewBox="0 0 100 8" preserveAspectRatio="none">
        {bars.map(({level,x,width})=><rect key={level} data-severity={level} x={x} width={width} height="8"/>)}
      </svg>
      <dl aria-label="Finding breakdown" className="cg-severity-key">
        {levelNames.map(level=>{
          const count=findings.filter(f=>f.level===level).length;
          return <div key={level}><dt><i aria-hidden data-severity={level}/>{interactive && count>0
            ?<button type="button" data-jump="findings" data-filter={level}>{levels[level]}</button>:levels[level]}</dt><dd>{count}</dd></div>;
        })}
      </dl>
      {interactive && <ul className="cg-findings">
        {shown.map(f=><li key={f.item}>
          <button type="button" aria-haspopup="dialog" data-open-finding={"finding-"+f.item}>
            <i aria-hidden data-severity={f.level}/>
            <span className="cg-finding-title">{f.title}
              <small>{f.item===review.focus?"Agent follow-up · ":""}{levels[f.level]}{names.has(findingCheck(f)??"") && " · "+names.get(findingCheck(f)!)}</small>
            </span>
            <span className="cg-open">Open</span>
          </button>
        </li>)}
      </ul>}
      {interactive && <button type="button" data-jump="findings" className="cg-more">
        {total>shown.length?"See all "+total+" findings":"Go to findings"} <ArrowRight size={16} aria-hidden/>
      </button>}
    </>}
  </section>;
}

export function FindingDialog() {
  return <dialog data-finding-dialog="" aria-label="Finding details" className="cg-dialog">
    <div className="cg-dialog-actions">
      <button type="button" data-close-finding="" className="min-h-11 text-sm font-semibold hover:underline">← Back to overview</button>
      <button type="button" data-close-finding="" aria-label="Close finding" className="p-3"><X size={18} aria-hidden/></button>
    </div>
    <div data-finding-body="" className="break-words"/>
  </dialog>;
}

export function ProtectionReadings({review,interactive,settingCount}:ReviewOverviewProps & {settingCount:number}) {
  const drive=review.coverage.find(check=>check.key==="osVolumeProtection");
  const profiles=firewallProfiles(review);
  const on=profiles.filter(p=>p.value==="On").length;
  const readings=[
    {label:"Real-time protection",value:observed(review,"Real-time protection"),target:"setting-real-time-protection"},
    {label:"Tamper protection",value:observed(review,"Tamper protection"),target:"setting-tamper-protection"},
    {label:"Firewall profiles",value:profiles.every(p=>p.value==="Unknown")?"Unknown":on+" of 3 on",target:"check-firewall"},
    {label:"Drive protection",value:drive && drive.status!=="unknown"?"Data returned":"Unverified",target:"check-osVolumeProtection"}
  ];
  return <section aria-labelledby="protection-heading" className="cg-block">
    <h2 id="protection-heading">Windows protection</h2>
    <div className="cg-readings">
      {readings.map(({label,value,target})=><Jump key={target} target={target} interactive={interactive} className="cg-reading">
        <span>{label}</span>
        <strong className={value==="Unknown"||value==="Unverified"?"cg-unread":undefined}>{value}</strong>
      </Jump>)}
    </div>
    {interactive && <button type="button" data-jump="settings" className="cg-more">See all {settingCount} settings <ArrowRight size={16} aria-hidden/></button>}
  </section>;
}

export function InstalledCounts({review,interactive}:ReviewOverviewProps) {
  const apps=review.registrations;
  if (!apps) return null;
  const rows=[
    {label:"Desktop records",value:apps.desktopStatus==="unknown"?"Unknown":apps.desktop.length,target:"desktop"},
    {label:"Packaged apps",value:apps.packageStatus==="unknown"?"Unknown":apps.packages.length,target:"packages"}
  ];
  return <section aria-labelledby="installed-heading" className="cg-block">
    <h2 id="installed-heading">Installed apps</h2>
    <div className="cg-readings">
      {rows.map(({label,value,target})=><Jump key={target} target={target} interactive={interactive} className="cg-reading">
        <span>{label}</span><span className={value==="Unknown"?"cg-value cg-unread":"cg-value"}>{value}</span>
      </Jump>)}
    </div>
    <p className="cg-note">The two lists can overlap.</p>
  </section>;
}
