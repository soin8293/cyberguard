import { ArrowDownRight, ArrowRight, Boxes, ClipboardCheck, HardDrive, ListChecks, LockKeyhole, Monitor, Settings2, ShieldCheck, BrickWall } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import type { Review } from "@/utils/toolkitReview";

export interface ReviewOverviewProps { review:Review; interactive:boolean }

export function ReviewMetrics({review:r,interactive,settingCount}:ReviewOverviewProps & {settingCount:number}) {
  const apps=r.registrations;
  const metrics=[
    {label:"Findings",value:r.findings.length,icon:ListChecks,tone:r.findings.some(item=>item.level==="high")?"bg-danger-subtle":r.findings.length?"bg-warning-subtle":"bg-secondary",target:"findings"},
    {label:"Windows settings",value:settingCount,icon:Settings2,tone:"bg-info-subtle",target:"settings"},
    ...(apps?[
      {label:"Desktop records",value:apps.desktopStatus==="unknown"?"Unknown":apps.desktop.length,icon:Monitor,tone:"bg-secondary",target:"desktop"},
      {label:"Packaged apps",value:apps.packageStatus==="unknown"?"Unknown":apps.packages.length,icon:Boxes,tone:"bg-secondary",target:"packages"},
    ]:[])
  ];
  return <div className={apps?"grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4":"grid grid-cols-2 gap-3 sm:gap-4"}>
    {metrics.map(({label,value,icon:Icon,tone,target})=>{
      const contents=<>
        <span className="flex justify-between items-center gap-1">
          <span className={"inline-flex p-2 rounded-lg text-cyber-navy "+tone}><Icon size={18} aria-hidden/></span>
          {interactive && <ArrowDownRight className="text-muted-foreground" size={18} aria-hidden/>}
        </span>
        <span className={"block my-1 font-bold tracking-tight "+(typeof value==="number"?"text-3xl":"text-lg")}>{value}</span>
        <span className="block text-sm font-medium text-muted-foreground">{label}</span>
      </>;
      return <Card key={label} className="cg-stat min-w-0">{interactive?
        <button data-jump={target} type="button" className="block w-full h-full text-left p-3 sm:p-4 rounded-lg hover:bg-secondary">{contents}</button>:
        <div className="p-4">{contents}</div>}</Card>;
    })}
  </div>;
}

const states=[
  ["complete","Complete","text-primary","bg-success-subtle"],
  ["partial","Partial","text-cyber-lightBlue","bg-info-subtle"],
  ["unknown","Unknown","text-muted-foreground","bg-secondary"]
] as const;

export function CoverageSummary({review,interactive}:ReviewOverviewProps) {
  const checks=review.coverage;
  const slices=states.flatMap(([status,,color])=>checks.filter(c=>c.status===status).map(()=>color));
  const arc=slices.length ? 100/slices.length : 0;
  return <Card className="p-5 sm:p-6">
    <h2 className="flex gap-2 items-center font-semibold text-lg"><ClipboardCheck size={19} aria-hidden/>Check coverage</h2>
    <div className="flex flex-wrap items-center justify-evenly gap-4 my-5">
      <div className="relative w-40 h-40">
        <svg viewBox="0 0 100 100" aria-hidden className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r="42" fill="none" className="text-secondary" stroke="currentColor" strokeWidth="14"/>
          {slices.map((tone,i)=><circle key={i} cx="50" cy="50" r="42" fill="none" stroke="currentColor"
            className={tone} strokeWidth="14" pathLength="100" strokeDasharray={`${arc*.92} ${100-arc*.92}`} strokeDashoffset={-i*arc}/>)}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center"><strong className="text-3xl">{checks.length}</strong><span className="text-sm text-muted-foreground">checks</span></div>
      </div>
      <dl className="space-y-3 min-w-32 text-sm">
        {states.map(([status,label,tone])=><div key={status} className="flex gap-4 justify-between">
          <dt className="flex items-center gap-2"><span className={"rounded-sm w-3 h-3 bg-current "+tone}/>
            {interactive && checks.some(c=>c.status===status)?<button className="cg-chart-chip" data-jump="coverage" data-filter={status}>{label}</button>:label}</dt>
          <dd className="font-semibold">{checks.filter(c=>c.status===status).length}</dd>
        </div>)}
      </dl>
    </div>
    <p className="text-muted-foreground text-sm leading-relaxed">Each segment is one Windows check. Partial means limited scope. Unknown means no verified result.</p>
    {interactive && <button type="button" data-jump="coverage" className="cg-chart-action">
      Inspect all {checks.length} checks <ArrowRight size={16} aria-hidden/>
    </button>}
  </Card>;
}

export function FindingChart({review,interactive}:ReviewOverviewProps) {
  const rows=[
    ["high","High priority","text-danger"],
    ["review","Needs review","text-warning"],
    ["unknown","Unknown","text-cyber-lightBlue"]
  ] as const;
  const total=review.findings.length;
  return <Card className="p-5 sm:p-6">
    <h2 className="flex gap-2 items-center font-semibold text-lg"><ListChecks size={19}/>Finding breakdown</h2>
    <dl className="space-y-4 my-5">
      {rows.map(([level,label,tone])=>{
        const count=review.findings.filter(f=>f.level===level).length;
        return <div key={level} className="text-sm">
          <div className="flex justify-between mb-1"><dt>{interactive && count>0?<button className="cg-chart-chip" data-jump="findings" data-filter={level}>{label}</button>:label}</dt><dd className="font-semibold tabular-nums">{count}{total>0 && <span className="ml-2 text-xs font-normal text-muted-foreground">({Math.round(100*count/total)}%)</span>}</dd></div>
          <svg aria-hidden className="w-full h-3 rounded-full bg-secondary" viewBox="0 0 100 8" preserveAspectRatio="none">
            <rect width={total?100*count/total:0} height="8" rx="1" className={tone} fill="currentColor"/>
          </svg>
        </div>;
      })}
    </dl>
    <p className="text-muted-foreground text-sm">{total?"Bars show each category’s share of this snapshot.":"No findings listed. Check coverage for gaps."}</p>
    {interactive && <button data-jump="findings" className="cg-chart-action">Review findings <ArrowRight size={16}/></button>}
  </Card>;
}

function OverviewTile({target,interactive,children}:{target:string;interactive:boolean;children:ReactNode}) {
  const classes="cg-overview-tile";
  return interactive
    ? <button type="button" data-jump={target} className={classes}>{children}<ArrowDownRight size={16} aria-hidden className="absolute right-3 top-3 text-muted-foreground"/></button>
    : <div className={classes}>{children}</div>;
}

export function ProtectionTiles({review,interactive}:ReviewOverviewProps) {
  const observations=new Map(review.observations.map(item=>[item.name,item.value]));
  const driveCheck=review.coverage.find(check=>check.key==="osVolumeProtection");
  const profiles=["Domain","Private","Public"].map(name=>({
    name, value: observations.get(name+" firewall") ?? "Unknown",
  }));
  const tiles=[
    {label:"Real-time protection", icon:ShieldCheck, value:observations.get("Real-time protection") ?? "Unknown", target:"setting-real-time-protection"},
    {label:"Firewall profiles", icon:BrickWall, value:profiles.filter(profile=>profile.value==="On").length+" of 3 reported on", target:"check-firewall"},
    {label:"Tamper protection", icon:LockKeyhole, value:observations.get("Tamper protection") ?? "Unknown", target:"setting-tamper-protection"},
    {label:"Drive protection", icon:HardDrive, value:driveCheck && driveCheck.status!=="unknown" ? "Check returned data" : "Unverified", target:"check-osVolumeProtection"},
  ];
  return <section aria-labelledby="protection-heading">
    <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h2 id="protection-heading" className="text-lg font-semibold">Windows protection</h2>
      <p className="text-sm text-muted-foreground">Status at the time of this check</p>
    </div>
    <div className="cg-protection-grid">
      {tiles.map(({label,icon:Icon,value,target})=><OverviewTile key={target} target={target} interactive={interactive}>
        <Icon size={19} aria-hidden className="text-cyber-darkBlue"/>
        <span className="text-sm font-medium">{label}</span>
        <strong className="text-lg leading-tight">{value}</strong>
        {target==="check-firewall" && <span className="flex flex-wrap gap-1">
          {profiles.map(profile=><span key={profile.name} className={"rounded-md px-1.5 py-0.5 text-xs "+(profile.value==="On"?"bg-success-subtle":"bg-secondary")}>{profile.name} {profile.value.toLowerCase()}</span>)}
        </span>}
        {value==="Unverified" && <span className="text-xs text-muted-foreground">Encryption state unavailable</span>}
      </OverviewTile>)}
    </div>
  </section>;
}

export function CheckMap({review,interactive}:ReviewOverviewProps) {
  return <Card className="p-4 sm:p-6">
    <h2 className="flex items-center gap-2 text-lg font-semibold"><ClipboardCheck size={19} aria-hidden/>Check map</h2>
    <p className="mt-1 mb-4 text-sm text-muted-foreground">
      {interactive?"Select a check to see its result and directions.":"Coverage for each Windows check in this snapshot."}
    </p>
    <div className="cg-check-grid">
      {review.coverage.map(check=>{
        const [,label,tone,surface]=states.find(([status])=>status===check.status) ?? states[2];
        return <OverviewTile key={check.key} target={"check-"+check.key} interactive={interactive}>
          <span className="pr-4 text-sm font-medium">{check.name}</span>
          <span className={"inline-flex items-center gap-1.5 self-start rounded-full px-2 py-0.5 text-xs font-semibold "+surface}>
            <span aria-hidden className={"size-2 shrink-0 rounded-full bg-current "+tone}/>{label}
          </span>
        </OverviewTile>;
      })}
    </div>
  </Card>;
}
