import { useEffect, useRef, useState } from "react";
import { FolderOpen, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { readHandoff } from "@/utils/readHandoff";
import type { Review } from "@/utils/toolkitReview";
import DeviceReview from "./DeviceReview";

import "@/utils/reviewActions";

export default function ReviewHome() {
  const [review,setReview] = useState<Review>();
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const startHeading=useRef<HTMLHeadingElement>(null);
  const returnToOpen=useRef(false);
  useEffect(()=>{
    if (review || returnToOpen.current) {
      try { history.replaceState(null,"",location.href.split("#")[0]); } catch { /* offline viewer */ }
    }
    if (review) {
      window.scrollTo({top:0,behavior:"instant"});
      document.querySelector<HTMLElement>("#overview h1")?.focus({preventScroll:true});
    } else if (returnToOpen.current) {
      startHeading.current?.focus();
      returnToOpen.current=false;
    }
  },[review]);

  async function open(file:File) {
    setReview(undefined);
    setBusy(true);
    setMessage("");
    try {
      if (file.size > 8*1024*1024) throw new Error("size");
      setReview(readHandoff(await file.text(),Date.now()));
    } catch {
      setMessage("Unable to read this review. Choose the CyberGuard v2 HTML or summary JSON from your agent, up to 8 MiB. Keep raw Toolkit reports with the agent.");
    } finally {
      setBusy(false);
    }
  }

  const picker = <input ref={input} type="file" className="hidden" accept=".html,.json"
    aria-label="Choose a CyberGuard review" onChange={event=>{
      const file = event.target.files?.[0];
      event.target.value="";
      if (file) void open(file);
    }}/>;
  if (review) return <>{picker}<DeviceReview review={review} onClose={()=>{returnToOpen.current=true; setReview(undefined);}} /></>;

  return <main className="review-shell px-5 py-10">
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex gap-2 items-center font-bold text-xl"><ShieldCheck className="text-primary"/>CyberGuard</div>
      <Card className="p-6 space-y-4">
        <h1 ref={startHeading} tabIndex={-1} className="text-2xl font-bold">Saved reports</h1>
        <p>Open an existing CyberGuard HTML or summary JSON file on this device.</p>
        {picker}
        <button type="button" disabled={busy} onClick={()=>input.current?.click()}
          className="inline-flex items-center gap-2 min-h-11 rounded-md bg-cyber-navy text-background px-4 text-sm font-medium">
          <FolderOpen size={17} aria-hidden/>{busy?"Reading...":"Open an existing report"}
        </button>
        {message && <p role="alert">{message}</p>}
      </Card>
      <p className="text-sm text-muted-foreground">For a new review, run CyberGuard.cmd in the Windows kit folder or ask your local agent to start CyberGuard.</p>
    </div>
  </main>;
}
