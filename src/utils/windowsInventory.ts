import { z } from "zod";

const digest = z.string().regex(/^[a-f0-9]{64}$/i).transform(v=>v.toLowerCase());
const instant = z.string().datetime({offset:true}).refine(v=>Number.isFinite(Date.parse(v)));
const text = z.string().max(512).transform(v=>{
  const clean = v.replace(/\p{C}/gu,"").trim();
  return /[<>@\\]|https?:|[a-z]:\/|www\./i.test(clean) ? "Private label omitted" : clean;
});
const app = z.object({name:text.refine(Boolean),version:text});
const sourceState = z.enum(["observed","unknown"]).optional();
const registrations = z.object({
  source:z.literal("local-windows-registrations-v1"),
  nativeHash:digest, caseHash:digest, started:instant, observedAt:instant,
  desktopStatus:sourceState, packageStatus:sourceState,
  desktop:z.array(app.extend({scope:z.enum(["LocalMachine","CurrentUser"])})).max(4000),
  packages:z.array(app.extend({id:text.refine(Boolean)})).max(2000)
});
export const savedInventory = registrations.extend({sha256:digest});
export type WindowsInventory = z.infer<typeof savedInventory>;

export function validateInventory(data:WindowsInventory, native:string,
  combined:{sha256:string;createdAtUtc:string}|null, now:number) {
  const started=Date.parse(data.started), captured=Date.parse(data.observedAt);
  if (!combined || data.nativeHash!==native || data.caseHash!==combined.sha256 ||
      started<Date.parse(combined.createdAtUtc) || captured<started || captured>now ||
      (data.packageStatus==="unknown" && data.packages.length) ||
      (data.desktopStatus==="unknown" && data.desktop.length))
    throw new Error("inventory");
  return {...data,
    desktopStatus:data.desktopStatus ?? (data.desktop.length ? "observed" : "unknown"),
    packageStatus:data.packageStatus ?? (data.packages.length ? "observed" : "unknown")};
}

export function parseInventory(file:{raw:unknown;sha256:string}, native:string,
  combined:{sha256:string;createdAtUtc:string}|null, now:number) {
  const parsed=registrations.safeParse(file.raw);
  if (!parsed.success) throw new Error("inventory");
  return validateInventory({...parsed.data,sha256:digest.parse(file.sha256)},native,combined,now);
}
