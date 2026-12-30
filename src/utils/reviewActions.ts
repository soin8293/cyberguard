// The report is also rendered as standalone HTML, without a React runtime.
function showSection(id:string, record=true) {
  const shell=document.querySelector<HTMLElement>(".cg-app");
  const target=document.getElementById(id);
  const group=target?.closest<HTMLElement>("[data-section]");
  if (!shell || !target || !group || !shell.contains(group)) return;
  if (target.hasAttribute("data-detail-target")) filterPanel(group);
  const fragment=target.hasAttribute("data-detail-target") ? id : group.id;
  const current=shell.querySelector<HTMLElement>("[data-nav][aria-current]")?.dataset.jump;
  if (record && (location.hash.slice(1) || current)!==fragment) {
    try { history.pushState(null,"","#"+fragment); } catch { /* sandboxed local viewer */ }
  }
  const previous=document.getElementById(current||"overview");
  if (previous) previous.dataset.position=String(window.scrollY);
  shell.querySelectorAll<HTMLElement>("[data-section]").forEach(panel=>{
    panel.hidden=panel!==group;
  });
  shell.dataset.view=group.id;
  const label=shell.querySelector("[data-location]");
  shell.querySelectorAll<HTMLElement>("[data-nav]").forEach(item=>{
    if (item.dataset.jump===group.id) {
      item.setAttribute("aria-current","page");
      if (label) label.textContent=item.getAttribute("aria-label");
    } else item.removeAttribute("aria-current");
  });
  if (id==="desktop" || id==="packages") {
    // A total should always lead to the full list, even after a previous search.
    const search=group.querySelector<HTMLInputElement>("[data-app-search]");
    if (search?.value) {
      search.value="";
      search.dispatchEvent(new Event("input",{bubbles:true}));
    }
    target.querySelector("ul")?.scrollTo(0,0);
  }
  const focus=id==="apps" && record?target.querySelector<HTMLElement>("[data-app-search]"):target;
  (focus??target).focus({preventScroll:true});
  if (target!==group) target.scrollIntoView({behavior:"instant",block:"start"});
  else window.scrollTo({top:id==="apps" && record?0:Number(group.dataset.position||0),behavior:"instant"});
}

function filterPanel(panel:HTMLElement,filter?:string,label="") {
  const reset=panel.querySelector<HTMLButtonElement>("[data-reset-filter]");
  if (!reset) return;
  panel.querySelectorAll<HTMLElement>("[data-level],[data-status]").forEach(row=>{
    row.hidden=!!filter && (row.dataset.level??row.dataset.status)!==filter;
  });
  reset.hidden=!filter;
  reset.textContent=filter?label+" · Show all":"";
}

function restoreView() {
  const id=location.hash.slice(1);
  showSection(document.getElementById(id)?.matches("[data-section],[data-detail-target]")?id:"overview",false);
}
window.addEventListener("popstate",restoreView);
if (document.querySelector(".cg-app") && location.hash) restoreView();

document.addEventListener("click",async event=>{
  const closeFinding=event.target instanceof Element?event.target.closest("[data-close-finding]"):null;
  if (closeFinding) {
    closeFinding.closest("dialog")?.close();
    return;
  }
  const compact=event.target instanceof Element?event.target.closest("[data-collapse]"):null;
  if (compact) {
    const active=compact.closest(".cg-app")?.classList.toggle("cg-compact");
    compact.setAttribute("aria-pressed",String(active));
    return;
  }
  const findingId = event.target instanceof Element
    ? event.target.closest<HTMLElement>("[data-open-finding]")?.dataset.openFinding
    : undefined;
  if (findingId) {
    const finding = document.getElementById(findingId);
    const dialog=document.querySelector<HTMLDialogElement>("[data-finding-dialog]");
    const body=dialog?.querySelector<HTMLElement>("[data-finding-body]");
    if (finding instanceof HTMLDetailsElement && dialog && body) {
      const heading=document.createElement("h2");
      heading.className="flex flex-wrap items-center gap-3 p-5";
      const summary=finding.querySelector("summary");
      const content=finding.querySelector(":scope > div");
      if (!summary || !content) return;
      for (const label of summary.children) {
        if (label.tagName!=="svg") heading.append(label.cloneNode(true));
      }
      body.replaceChildren(heading,content.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop=0;
    }
    return;
  }
  const reset=event.target instanceof Element?event.target.closest<HTMLElement>("[data-reset-filter]"):null;
  if (reset) {
    const panel=reset.closest<HTMLElement>("[data-section]");
    if (panel) filterPanel(panel);
    panel?.focus();
    return;
  }
  const jump=event.target instanceof Element?event.target.closest<HTMLElement>("[data-jump]"):null;
  if (jump?.dataset.jump) {
    const panel=document.getElementById(jump.dataset.jump);
    if (panel && !jump.hasAttribute("data-nav")) filterPanel(panel,jump.dataset.filter,jump.textContent??"");
    showSection(jump.dataset.jump);
    if (jump.dataset.filter) window.scrollTo({top:0,behavior:"instant"});
    return;
  }
  const clear=event.target instanceof Element?event.target.closest("[data-clear-search]"):null;
  if (clear) {
    const search=clear.closest("[data-inventory]")?.querySelector<HTMLInputElement>("[data-app-search]");
    if (search) {
      search.value="";
      search.focus();
      search.dispatchEvent(new Event("input",{bubbles:true}));
    }
    return;
  }
  const button=event.target instanceof Element ? event.target.closest("button[data-copy-request]") : null;
  const container=button?.closest("[data-request]");
  const source=container?.querySelector<HTMLElement>("[data-copy-text]");
  const status=container?.querySelector("[data-copy-status]");
  if (!button || !source || !status || !source.textContent) return;
  try {
    await navigator.clipboard.writeText(source.textContent);
    status.textContent=source.hidden?"Copied.":"Copied. Paste into your agent chat to continue.";
  } catch {
    source.hidden=false;
    source.focus();
    const range=document.createRange();
    range.selectNodeContents(source);
    const selection=window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    status.textContent="Copy is unavailable. Select the text and press Ctrl+C, or use your device’s Copy action.";
  }
});

document.addEventListener("input",event=>{
  const field=event.target;
  if (!(field instanceof HTMLInputElement) || !field.matches("[data-app-search]")) return;
  const parent=field.closest("[data-inventory]");
  if (!parent) return;
  const query=field.value.trim().toLowerCase();
  let visible=0;
  parent.querySelectorAll<HTMLElement>("[data-app-row]").forEach(row=>{
    row.hidden=!Array.from(row.querySelectorAll("bdi")).some(value=>value.textContent?.toLowerCase().includes(query));
    if (!row.hidden) visible++;
  });
  const clear=parent.querySelector<HTMLButtonElement>("[data-clear-search]");
  if (clear) clear.hidden=!query;
  parent.querySelectorAll<HTMLElement>("[data-no-matches]").forEach(empty=>{
    const list=empty.previousElementSibling;
    empty.hidden=!!list?.querySelector("[data-app-row]:not([hidden])");
  });
  const status=parent.querySelector("[data-results]");
  if (status) status.textContent=query ? visible+" matching records" : "";
});
