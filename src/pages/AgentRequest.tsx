import { Copy } from "lucide-react";

export interface AgentRequestProps { request:string; interactive?:boolean }

export default function AgentRequest({request,interactive=true}:AgentRequestProps) {
  return <div data-request="" className="space-y-3">
    <p data-copy-text="" className="bg-secondary text-foreground text-sm rounded-md border px-4 py-3 leading-relaxed select-all [overflow-wrap:anywhere] max-h-52 overflow-auto" tabIndex={0}>{request}</p>
    {interactive && <button type="button" data-copy-request="" className="inline-flex gap-2 items-center px-4 py-3 rounded-md font-semibold text-sm bg-cyber-navy text-background hover:opacity-90 focus-visible:outline-offset-4">
      <Copy size={16} aria-hidden/>Copy request
    </button>}
    <p data-copy-status="" role="status" className="text-xs leading-relaxed text-muted-foreground">Nothing is sent automatically. Paste into a trusted agent chat.</p>
  </div>;
}
