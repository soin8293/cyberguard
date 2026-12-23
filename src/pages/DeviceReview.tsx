import WindowsAction, { findingRoute } from "./WindowsAction";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Monitor, Clock, ChevronDown, Fingerprint, Settings2, ClipboardCheck } from "lucide-react";
import { Bot, X } from "lucide-react";
import { followUp, type Review } from "@/utils/toolkitReview";
import ReviewEvidence from "./ReviewEvidence";
import AgentRequest from "./AgentRequest";
import ReviewNavigation from "./ReviewNavigation";
import { CheckMap, FindingChart, CoverageSummary, ProtectionTiles, ReviewMetrics } from "./ReviewOverview";
import InstalledApps from "./InstalledApps";

export interface DeviceReviewProps { review: Review; onClose?:()=>void; interactive?:boolean }

export default function DeviceReview({ review: r, onClose, interactive=true }: DeviceReviewProps) {
  const c=r.controls;
  const readiness=r.combined?.protectionReadiness;
  const smart=readiness?.smartAppControl;
  const additional=c ? [
    ["Antivirus",c.antivirus],["Unwanted app protection",c.pua],["Network protection",c.network],
    ["Controlled Folder Access",c.folders],["Smart App Control",readiness?.status==="partial" && smart?.queryStatus==="observed"?smart.mode??"Unknown":"Unknown"],
    ["Remote Desktop",c.remoteDesktop],["Public firewall drop logging",c.publicLog],
    ["Task Scheduler history",c.taskHistory],["Security log enabled",c.securityLog]
  ] : [];
  const findings = [...r.findings].sort((a,b)=>Number(b.item===r.focus)-Number(a.item===r.focus));
  const highlight = findings[0];
  const captured = new Date(r.observedAt).toLocaleString("en-US", {
    timeZone: "UTC", dateStyle: "medium", timeStyle: "medium"
  });
  const labels = { review: "Review", high: "High", unknown: "Unknown" };
  const colors = { review: "bg-warning-subtle", high: "bg-danger-subtle", unknown: "bg-secondary" };
  const missing=r.coverage.filter(c=>c.status==="unknown");
  const limited=r.coverage.filter(c=>c.status==="partial");
  const gaps=[
    ...missing.map(c=>c.name),
    ...(!r.registrations?["Installed apps"]: [
      ...(r.registrations.desktopStatus==="unknown"?["Desktop apps"]:[]),
      ...(r.registrations.packageStatus==="unknown"?["Packaged apps"]:[])
    ])
  ];
  const settings=[...r.observations.map(o=>[o.name,o.value]),...additional];
  return <div className={interactive?"review-shell cg-app":"review-shell"}>
    {interactive && <ReviewNavigation review={r}/>}
    <main className="min-w-0 w-full mx-auto max-w-7xl px-4 py-5 sm:p-7 xl:px-9 xl:py-6 space-y-5">
      {interactive && <div className="cg-return">
        <button data-jump="overview" className="text-sm font-semibold min-h-11 hover:underline">← Back to overview</button>
        {onClose && <button onClick={onClose} className="ml-auto text-sm font-medium min-h-11">Close report</button>}
      </div>}
      <header id="overview" data-section="" tabIndex={-1} className="space-y-5">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="min-w-0">
            <h1 tabIndex={-1} className="text-2xl sm:text-3xl font-bold tracking-tight">Windows security overview</h1>
            <div className={"flex items-center gap-2 text-sm mt-2 text-muted-foreground "}>
              <Monitor size={16} aria-hidden className="shrink-0"/><b className="text-foreground break-all">{["My-PC","This-PC"].includes(r.device)?"Windows PC":r.device}</b>
            </div>
          </div>
          <div className="text-sm space-y-1 text-muted-foreground">
            <div className="flex gap-2 items-center font-semibold text-foreground"><Clock size={16} aria-hidden/>
              {r.olderThanDayAtRender?"Historical snapshot · Over 24h old at review":"Saved snapshot"}</div>
            <time dateTime={r.observedAt}>{captured} UTC</time>
          </div>
        </div>
        <ProtectionTiles review={r} interactive={interactive}/>
        <ReviewMetrics review={r} interactive={interactive} settingCount={settings.length}/>
        {r.registrations && <p className="text-xs text-muted-foreground">Desktop and packaged app lists can overlap.</p>}
        {interactive && highlight && <Card className="cg-start flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-sm font-semibold text-muted-foreground mb-1">{r.focus?"Agent follow-up · Item "+r.focus:"Start here"}</h2>
            <p className="font-semibold">{highlight.title}</p>
          </div>
          <button type="button" aria-haspopup="dialog" data-open-finding={`finding-${highlight.item}`}
            className="min-h-11 rounded-md bg-cyber-navy px-4 text-sm font-semibold text-background hover:opacity-90">
            Open finding
          </button>
          <dialog data-finding-dialog="" aria-label="Finding details"
            className="m-auto w-[min(36rem,92vw)] max-h-[85dvh] overflow-auto rounded-lg bg-card text-card-foreground shadow-xl backdrop:bg-cyber-navy/60">
            <form method="dialog" className="sticky top-0 z-10 flex items-center justify-between bg-cyber-navy text-background px-4 py-2">
              <button className="min-h-11 text-sm font-semibold hover:underline">← Back to overview</button>
              <button aria-label="Close finding" className="p-3"><X size={18} aria-hidden/></button>
            </form>
            <div data-finding-body="" className="break-words"/>
          </dialog>
        </Card>}
        {gaps.length>0 && <Card className="border-l-4 border-l-warning p-4 text-sm">
          <p className="font-semibold">Could not verify {gaps.join(", ")}</p>
          <details className="mt-2 group/help">
            <summary className="flex items-center gap-2 cursor-pointer font-medium text-cyber-darkBlue min-h-11">
              How to check this <ChevronDown size={16} className="group-open/help:rotate-180"/>
            </summary>
            <div className="space-y-3 leading-relaxed">
              <p>Windows may limit access, or a source may be unavailable. An unknown result does not mean protection is off. Keep CyberGuard in a standard session.</p>
              {missing.some(c=>c.key==="osVolumeProtection") && <p>Open Start and search for Manage BitLocker or Device encryption. Look for the status of your Windows drive. If the status is hidden, leave it unverified. Never share a recovery key.</p>}
              {gaps.length>missing.length && <p>Compare the list with Settings → Apps → Installed apps in the same Windows account. Portable apps and other accounts can be missing.</p>}
              {interactive && <button data-jump="coverage" className="underline font-medium">Review Windows checks</button>}
              <details className="rounded-md bg-secondary p-3">
                <summary className="cursor-pointer font-semibold">Ask my agent to investigate</summary>
                <AgentRequest interactive={interactive} request={`Review my local CyberGuard snapshot from ${r.observedAt}. Help me verify these missing results: ${gaps.join(", ")}. Check the saved evidence first. Explain whether a setup step, access restriction or unavailable source is supported by the evidence. Give manual steps and propose the smallest next check. Do not elevate, collect new data, change settings, request recovery keys or upload files.`}/>
              </details>
            </div>
          </details>
        </Card>}
        <div className="cg-charts">
          <FindingChart review={r} interactive={interactive}/>
          <CoverageSummary review={r} interactive={interactive}/>
        </div>
        <CheckMap review={r} interactive={interactive}/>
      </header>
        <Card id="findings" data-section="" tabIndex={-1} className="min-w-0 overflow-hidden">
          <div className="bg-secondary text-foreground p-5">
            <h2 className="font-semibold text-xl flex gap-2 items-center">
              <Bot className="text-primary shrink-0" aria-hidden/>{r.focus?"Agent follow-up · Item "+r.focus:"Agent review"}
            </h2>
            {findings.length>0 && <p className="mt-2 text-sm text-muted-foreground">{interactive?"Expand a finding, choose “Ask my agent about this item” and copy the request.":"Select the request under a finding and paste it into your agent chat."}</p>}
          </div>
          {interactive && <button hidden data-reset-filter="" className="m-3 p-3 rounded-md bg-secondary font-semibold text-sm"/>}
          {r.findings.length === 0 && <p className="p-5">No findings were listed. Check coverage before drawing conclusions.</p>}
          {findings.map((f,i) => <details key={f.item} id={`finding-${f.item}`} data-finding={f.item} data-level={f.level} tabIndex={-1} open={i===0} className="border-t group scroll-mt-20">
            <summary className="px-4 sm:px-5 py-4 flex items-center gap-2 sm:gap-3 cursor-pointer hover:bg-muted focus-visible:outline-offset-[-3px]">
              <Badge variant="outline" className={colors[f.level]}>{labels[f.level]}</Badge>
              <span className="font-semibold text-sm flex-1">{f.title}</span><span className="text-xs text-muted-foreground">#{f.item}</span>
              <ChevronDown size={16} className="shrink-0 group-open:rotate-180"/>
            </summary>
            <div className="px-5 pb-5 text-sm leading-relaxed">
              <p>{f.question}</p>
              {interactive && <WindowsAction name={findingRoute(f.id)??""}/>}
              <details className="mt-4 bg-secondary rounded-md group/ask">
                <summary className="flex items-center justify-between gap-2 font-semibold cursor-pointer p-3 hover:underline text-cyber-darkBlue"><span>Ask my agent about this item</span><ChevronDown size={16} aria-hidden className="shrink-0 group-open/ask:rotate-180"/></summary>
                <div className="px-3 pb-3"><AgentRequest request={followUp(r,f.item)} interactive={interactive}/></div>
              </details>
              {f.id && <code className="block text-xs mt-3 text-muted-foreground break-all">{f.id}</code>}
            </div>
          </details>)}
        </Card>

      <Card id="settings" data-section="" tabIndex={-1} className="p-5 sm:p-6">
        <h2 className="flex items-center gap-2 font-semibold text-lg"><Settings2 size={20} aria-hidden/>Windows settings</h2>
        <p className="text-muted-foreground text-sm mt-1">This snapshot stays unchanged. {interactive && "Open launches Settings on the PC viewing this report. Choose Directions for the exact control if Windows opens a broader page or the browser blocks the link. Run CyberGuard again to refresh."}</p>
        {interactive?<div className="mt-4 grid md:grid-cols-2 gap-x-8">
          {settings.map(([label,value])=><div key={label} id={"setting-"+label.toLowerCase().replace(/ /g,"-")} data-detail-target="" tabIndex={-1} className="rounded-md border-t">
            <WindowsAction name={label} title={label} value={value}/>
          </div>)}
        </div>:        <dl className="mt-4 grid md:grid-cols-2 gap-x-10 text-sm">
          {settings.map(([label,value])=><div key={label} className="flex gap-3 items-center justify-between border-t py-3">
            <dt>{label}</dt>
            <dd className="font-medium text-right flex items-center gap-2">
              <span className={"shrink-0 w-2 h-2 rounded-full "+(value==="On"?"bg-primary":value==="Unknown"?"bg-cyber-gray":value==="Off"?"border border-cyber-gray":"bg-cyber-lightBlue")}/>
              {value}
            </dd>
          </div>)}
        </dl>}
      </Card>
      {r.registrations && <InstalledApps apps={r.registrations} interactive={interactive}/>}
      <Card id="coverage" data-section="" tabIndex={-1} className="p-5 sm:p-6">
        <h2 className="flex gap-2 items-center font-semibold text-lg"><ClipboardCheck size={20} aria-hidden/>Windows checks</h2>
        <p className="text-muted-foreground text-sm mt-1">{limited.length>0 && "Partial means the check covers part of the area. It can succeed with limited scope. "}Unknown means the check could not establish a result.</p>
        {interactive && <button hidden data-reset-filter="" className="my-3 p-3 rounded-md bg-secondary font-semibold text-sm"/>}
        {interactive?<div className="grid md:grid-cols-2 gap-x-8 mt-4">
          {r.coverage.map(check=><div key={check.key} id={"check-"+check.key} data-detail-target="" data-status={check.status} tabIndex={-1} className="rounded-md border-t">
            <WindowsAction name={check.key} title={check.name} value={check.status}/>
          </div>)}
        </div>:        <dl className="grid md:grid-cols-2 gap-x-10 text-sm mt-4">
          {r.coverage.map(check=><div key={check.key} className="flex justify-between items-center gap-2 py-3 border-t">
            <dt>{check.name}</dt>
            <dd className="flex gap-2 items-center font-medium capitalize">
              <span className={"shrink-0 w-3 h-3 rounded-sm "+({complete:"bg-primary",partial:"bg-cyber-lightBlue",unknown:"bg-cyber-gray"})[check.status]}/>
              {check.status}
            </dd>
          </div>)}
        </dl>}
      </Card>
      <section id="sources" data-section="" tabIndex={-1} className="space-y-5 text-sm [overflow-wrap:anywhere]">
        <h2 className="text-xl font-semibold">Evidence</h2>
        <div className="grid gap-5 xl:grid-cols-2 items-start"><ReviewEvidence review={r}/></div>
        <Card className="p-5">
          <h3 className="flex items-center font-semibold gap-2"><Fingerprint size={18}/>{r.source}</h3>
        <p className="mt-2">Compare these reported SHA-256 fingerprints with the private files. They cannot verify the author, device or imported summary.</p>
        {interactive && <div data-request="" className="my-3">
          <button data-copy-request="" className="px-3 min-h-11 bg-secondary font-semibold rounded-md">Copy fingerprints</button>
          <pre hidden data-copy-text="" className="whitespace-pre-wrap break-all select-all">{[r.sha256,r.combined?.sha256,r.registrations?.sha256,r.plan?.sha256].map((hash,i)=>hash?["Report","Case","Inventory","Plan"][i]+" "+hash:"").filter(Boolean).join("\n")}</pre>
          <span role="status" data-copy-status="" className="ml-2"/>
        </div>}
        <code className="block break-all select-all mt-2 text-xs text-muted-foreground">Report · {r.sha256}</code>
        {r.combined && <code className="block break-all select-all text-xs">Case · {r.combined.sha256}</code>}
        {r.registrations && <code className="block break-all select-all text-xs">Inventory · {r.registrations.sha256}</code>}
        {r.plan && <code className="block break-all select-all text-xs">Plan · {r.plan.sha256}</code>}
        </Card>
        <p className="text-muted-foreground">Windows links open pages on this computer. Changes require a separate decision.</p>
      </section>
    </main>
  </div>;
}
