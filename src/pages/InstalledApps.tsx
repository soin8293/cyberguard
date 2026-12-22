import WindowsAction from "./WindowsAction";
import { Boxes, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { WindowsInventory } from "@/utils/windowsInventory";

export interface InstalledAppsProps { apps:WindowsInventory; interactive:boolean }

export default function InstalledApps({apps,interactive}:InstalledAppsProps) {
  const sections=[
    {id:"desktop",name:"Desktop registrations",state:apps.desktopStatus,rows:apps.desktop.map(a=>({
      name:a.name,version:a.version,label:a.scope==="CurrentUser"?"Current user":"PC-wide"}))},
    {id:"packages",name:"Packaged apps",state:apps.packageStatus,rows:apps.packages.map(a=>({
      name:a.name,version:a.version,label:a.id}))}
  ];
  return <Card id="apps" data-section="" tabIndex={-1} data-inventory="" className="p-5 sm:p-6 space-y-4 text-sm">
    <h2 className="flex items-center gap-2 font-semibold text-lg"><Boxes size={20}/>Installed apps</h2>
    <p className="text-muted-foreground">Windows registrations · {new Date(apps.observedAt).toLocaleString("en-US",{timeZone:"UTC"})} UTC.
      The desktop and package lists may overlap. Portable apps and apps from other accounts may be missing. A registration alone cannot establish update status.</p>
    {interactive && <WindowsAction name="installed"/>}
    {interactive && <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 px-3 py-2 border rounded-md bg-background focus-within:ring-2 focus-within:ring-ring w-full sm:max-w-sm">
        <Search size={17} aria-hidden/><input type="search" aria-label="Find an app or version" data-app-search="" placeholder="Find an app or version" className="bg-transparent py-1 w-full min-w-0 outline-none"/>
      </label>
      <button type="button" data-clear-search="" hidden className="px-3 py-2 min-h-11 rounded-md font-medium bg-secondary hover:underline">Clear search</button>
      <span data-results="" className="text-muted-foreground" role="status"/>
    </div>}
    <div className="grid md:grid-cols-2 gap-5">
      {sections.map(section=><section key={section.name} id={section.id} tabIndex={-1} className="min-w-0">
        <h3 className="rounded-t-md px-4 py-3 bg-cyber-navy text-background flex justify-between gap-3 font-medium">{section.name}
          <span>{section.state==="unknown"?"Unknown":section.rows.length}</span></h3>
        {section.state==="unknown"?<p className="py-3">This source was unavailable.</p>:!section.rows.length?<p className="py-3">No records were returned.</p>:
          <ul aria-label={section.name} tabIndex={0} className="max-h-96 overflow-y-auto border divide-y rounded-b-md">
            {section.rows.map((row,i)=><li data-app-row="" key={i} className="px-4 py-3 [overflow-wrap:anywhere]">
              <div className="flex justify-between flex-wrap gap-2"><bdi className="font-medium">{row.name}</bdi>
                <bdi className="text-muted-foreground">{row.version||"Version unknown"}</bdi></div>
              <bdi className="text-xs text-muted-foreground">{row.label}</bdi>
              {interactive && <div data-request="" className="mt-1 text-xs">
                <button data-copy-request="" className="underline min-h-9 font-medium">Copy app name</button>
                <span hidden data-copy-text="">{row.name}</span>
                <span role="status" data-copy-status="" className="ml-2"/>
              </div>}
            </li>)}
          </ul>}
        {interactive && section.rows.length>0 && <p data-no-matches="" hidden className="py-3 text-muted-foreground">No matches in this list.</p>}
      </section>)}
    </div>
  </Card>;
}
