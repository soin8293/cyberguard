import { Boxes, ClipboardList, Layers3, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { areas, routeInfo, type Review } from "@/utils/toolkitReview";

export interface ReviewEvidenceProps { review: Review }

export default function ReviewEvidence({review:r}:ReviewEvidenceProps) {
  const c = r.combined;
  const p = r.plan;
  const apps = c?.supportedApps;
  const updates = c?.windowsUpdates;
  const lanes = c?.lanes;
  const hasAreas = lanes?.claim==="bounded-evidence-only";
  const signals = [
    ["Windows updates", updates?.status==="succeeded" ? updates.availableCount+" applicable · "+(updates.online?"online":"cached") : updates?"Unknown":"Not supplied"],
    ["Sign-in audit", c?.signInAudit?.status ?? "Not supplied"],
    ["Protection readiness", c?.protectionReadiness?.status ?? "Not supplied"],
    ["Startup inventory", c?.persistence?.status==="succeeded" ? c.persistence.total+" entries" : c?.persistence?"Unknown":"Not supplied"],
    ["Windows Secure Toolkit", c?.upstream?.status==="succeeded" ? c.upstream.leads+" leads · "+c.upstream.unknown+" unknown" : c?.upstream?"Unknown":"Not supplied"]
  ];
  return <>
    <Card className="p-5">
      <details className="group" open={!!c}>
        <summary className="flex items-center gap-2 cursor-pointer font-semibold"><Layers3 size={19}/>Eight defense areas
          <span className="ml-auto font-normal text-xs shrink-0">{hasAreas?"Case attached":c?"Unknown":"No case"}</span>
          <ChevronDown size={16} className="group-open:rotate-180"/></summary>
        <p className="mt-3 text-muted-foreground">{c ? "Combined case · "+c.createdAtUtc : "The agent needs the matching saved case to show area coverage."} Partial means some evidence was available.</p>
        <dl className="mt-3 divide-y">{(Object.keys(areas) as Array<keyof typeof areas>).map(key=>
          <div className="flex justify-between gap-3 py-2" key={key}><dt>{areas[key]}</dt><dd>{hasAreas?lanes[key].status:"unknown"}</dd></div>)}</dl>
        <h3 className="font-semibold mt-5">Optional sources</h3>
        <dl className="mt-2 divide-y">{signals.map(([label,value])=><div key={label} className="flex gap-2 justify-between py-2"><dt>{label}</dt><dd className="text-right">{value}</dd></div>)}</dl>
      </details>
    </Card>
    <div className="min-w-0 space-y-5">
      {apps && <Card className="p-5">
        <h3 className="flex items-center gap-2 font-semibold"><Boxes size={19}/>WinGet update signals</h3>
        {apps.status === "succeeded" ? <>
          <p className="text-xs text-muted-foreground mt-2">WinGet inventory · {apps.observedAtUtc}</p>
          <div className="divide-y mt-4">{apps.apps.map(a=><div className="py-3 flex flex-wrap justify-between items-center gap-2" key={a.id}>
            <div><b>{a.id}</b><p className="text-muted-foreground">{a.catalogStatus==="matched" ? "Version "+(a.installedVersion??"unknown") :
              a.catalogStatus==="ambiguous"?"Multiple matches":"No provider match"}</p></div>
            <div>Update flag · {a.providerUpdateFlag===null?"Unknown":a.providerUpdateFlag?"Yes":"No"}
              <p className="text-muted-foreground">Same-name processes · {a.runningProcessCount??"Unknown"}</p></div>
          </div>)}</div>
          <p>Advisories are unknown. An update flag cannot establish a vulnerability. Matching process names cannot prove ownership.</p>
        </> : <p className="mt-2 text-muted-foreground">The WinGet catalog was unavailable. Provider update flags are unknown.</p>}
      </Card>}
      {p && <Card className="p-5">
        <h3 className="flex items-center gap-2 font-semibold"><ClipboardList size={19}/>Proposed changes</h3>
        <>
          <p className="mt-2">Plan recorded {p.createdAtUtc}. Before you decide, ask your agent to show each original proposal, its impact, expiry, verification and recovery steps.</p>
          <p className="my-3 font-semibold">{p.proposals.length} proposed · {p.unavailable.length} unavailable</p>
          {[...p.proposals,...p.unavailable].map(row=>{
            const route = routeInfo(row.actionId);
            const proposal = p.proposals.find(prop=>prop.findingId===row.findingId);
            return <div key={row.findingId} className="border-t py-3">
              <b>{route.title}</b> · {row.findingId}
              <p>{route.impact}</p>
              {proposal ? <details className="mt-2">
                <summary className="cursor-pointer">Recorded expiry · {proposal.expiresAtUtc}</summary>
                <p className="break-all mt-2 text-xs">ID · {proposal.proposalId}<br/>Reported proposal SHA-256 · {proposal.proposalSha256}</p>
              </details> : <p className="font-semibold">Unavailable · Ask the agent to check the original plan.</p>}
            </div>;
          })}
        </>
      </Card>}
    </div>
  </>;
}
