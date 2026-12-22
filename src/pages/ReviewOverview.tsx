import { ArrowDownRight, ArrowRight, Boxes, ClipboardCheck, ListChecks, Monitor, Settings2 } from "lucide-react";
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
  ["complete","Complete","text-primary"],
  ["partial","Partial","text-cyber-lightBlue"],
  ["unknown","Unknown","text-cyber-gray"]
] as const;

export function CoverageSummary({review,interactive}:ReviewOverviewProps) {
  const checks=review.coverage;
  const slices=states.flatMap(([status,,color])=>checks.filter(c=>c.status===status).map(()=>color));
  const arc=100/slices.length;
  return <Card className="p-5 sm:p-6">
    <h2 className="flex gap-2 items-center font-semibold text-lg"><ClipboardCheck size={19} aria-hidden/>Check coverage</h2>
    <div className="flex flex-wrap items-center justify-evenly gap-4 my-5">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 100 100" aria-hidden className="w-full h-full -rotate-90">
          {slices.map((tone,i)=><circle key={i} cx="50" cy="50" r="42" fill="none" stroke="currentColor"
            className={tone} strokeWidth="11" pathLength="100" strokeDasharray={`${arc-0.6} ${100-arc+0.6}`} strokeDashoffset={-i*arc}/>)}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center"><strong className="text-3xl">{checks.length}</strong><span className="text-sm text-muted-foreground">checks</span></div>
      </div>
      <dl className="space-y-3 min-w-32 text-sm">
        {states.map(([status,label,tone])=><div key={status} className="flex gap-4 justify-between">
          <dt className="flex items-center gap-2"><span className={"rounded-sm w-3 h-3 bg-current "+tone}/>
            {interactive && checks.some(c=>c.status===status)?<button className="underline underline-offset-4" data-jump="coverage" data-filter={status}>{label}</button>:label}</dt>
          <dd className="font-semibold">{checks.filter(c=>c.status===status).length}</dd>
        </div>)}
      </dl>
    </div>
    <p className="text-muted-foreground text-sm leading-relaxed">Partial means limited scope. Unknown means no verified result.</p>
    {interactive && <button type="button" data-jump="coverage" className="flex gap-2 items-center text-sm font-semibold mt-3 min-h-11 text-cyber-darkBlue hover:underline">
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
    <dl className="space-y-3 my-5">
      {rows.map(([level,label,tone])=>{
        const count=review.findings.filter(f=>f.level===level).length;
        return <div key={level} className="text-sm">
          <div className="flex justify-between mb-1"><dt>{interactive && count>0?<button className="underline underline-offset-4" data-jump="findings" data-filter={level}>{label}</button>:label}</dt><dd className="font-semibold">{count}</dd></div>
          <svg aria-hidden className="w-full h-2 rounded-full bg-secondary" viewBox="0 0 100 8" preserveAspectRatio="none">
            <rect width={total?100*count/total:0} height="8" rx="1" className={tone} fill="currentColor"/>
          </svg>
        </div>;
      })}
    </dl>
    <p className="text-muted-foreground text-sm">{total?"Share of findings in this snapshot.":"No findings listed. Check coverage for gaps."}</p>
    {interactive && <button data-jump="findings" className="flex gap-2 items-center text-sm font-semibold mt-3 min-h-11 text-cyber-darkBlue hover:underline">Review findings <ArrowRight size={16}/></button>}
  </Card>;
}
