import { importReview } from "./toolkitReview";

export function readHandoff(text:string, now:number) {
  // Never parse an imported document as HTML, including in a detached DOM.
  const marker = '<template id="cyberguard-review">';
  if (text.startsWith("<!doctype html>")) {
    const start = text.indexOf(marker);
    const end = text.indexOf("</template>",start);
    if (start < 0 || end < 0 || text.lastIndexOf(marker) !== start) throw new Error("Missing summary");
    const encoded = text.slice(start+marker.length,end);
    text = new TextDecoder("utf-8",{fatal:true}).decode(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)));
  }
  return importReview(JSON.parse(text),now);
}
