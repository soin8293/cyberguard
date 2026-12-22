import { Bot, Boxes, PanelLeft, ClipboardCheck, FileSearch, LayoutDashboard, LockKeyhole, Settings2, ShieldCheck, Search } from "lucide-react";
import type { Review } from "@/utils/toolkitReview";

const sections = [
  ["overview","Overview",LayoutDashboard],
  ["findings","Findings",Bot],
  ["settings","Settings",Settings2],
  ["apps","Installed apps",Boxes],
  ["coverage","Coverage",ClipboardCheck],
  ["sources","Evidence",FileSearch],
] as const;

export interface ReviewNavigationProps { review:Review }

export default function ReviewNavigation({review}:ReviewNavigationProps) {
  const items=sections.filter(([id])=>id!=="apps" || review.registrations);
  return <>
    <aside className="cg-side">
      <div className="cg-brand"><ShieldCheck className="text-primary" size={28} aria-hidden/>CyberGuard</div>
      <nav aria-label="Review sections">
        {items.map(([id,label,Icon])=>
          <button type="button" key={id} data-nav="" data-jump={id} title={label}
            aria-label={label} aria-current={id==="overview"?"page":undefined}>
            <Icon size={18} aria-hidden/><span>{label}</span>
          </button>)}
      </nav>
      <div className="cg-private"><LockKeyhole size={16}/>Local · Read only</div>
    </aside>
    <div className="cg-bar">
      <button type="button" data-collapse="" aria-label="Compact navigation" aria-pressed="false"><PanelLeft size={19}/></button>
      <strong data-location="">Overview</strong>
      {review.registrations && <button data-jump="apps" type="button" className="cg-search" aria-label="Search installed apps"><Search size={16}/><span>Search installed apps</span></button>}
      <div className="flex gap-2 items-center text-xs font-medium ml-auto"><ShieldCheck size={18} className="text-primary"/>Read only</div>
    </div>
  </>;
}
