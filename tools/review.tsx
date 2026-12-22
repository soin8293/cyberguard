import { createHash } from "node:crypto";
import { openSync, closeSync, fstatSync, readSync, writeFileSync, realpathSync, existsSync } from "node:fs";
import { basename, dirname, resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import DeviceReview from "@/pages/DeviceReview";
import { buildReview } from "@/utils/toolkitReview";

declare const REVIEW_CSS: string;
declare const REVIEW_ACTIONS: string;
const usage = "node cyberguard.cjs REPORT.json DEVICE-ALIAS NEW-REVIEW.html [--case CASE.json] [--inventory APPS.json] [--interactive] [--plan PLAN.json] [--focus KEY-FROM-REVIEW]";
function checkLocal(path: string) {
  if (/^[\\/]{2}/.test(path) || /:/.test(path.replace(/^[a-z]:[\\/]/i, ""))) throw new Error("location");
}

function destination(path: string) {
  checkLocal(path);
  const folder = realpathSync.native(dirname(resolve(path)));
  checkLocal(folder);
  for (let current = folder; ; current = dirname(current)) {
    if (existsSync(resolve(current, ".git")) || /^(public|wwwroot|htdocs|dist|onedrive.*)$/i.test(basename(current)))
      throw new Error("location");
    if (current === dirname(current)) break;
  }
  return resolve(folder, basename(path));
}

function readArtifact(input:string) {
  if (!/\.json$/i.test(input)) throw new Error("usage");
  checkLocal(input);
  const source = realpathSync.native(input);
  checkLocal(source);
  const fd = openSync(source, "r");
  let bytes: Buffer;
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || !stat.size || stat.size > 2 * 1024 * 1024) throw new Error("size");
    bytes = Buffer.alloc(stat.size);
    if (readSync(fd, bytes, 0, stat.size, 0) !== stat.size || fstatSync(fd).size !== stat.size)
      throw new Error("read");
  } finally { closeSync(fd); }
  const raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  const hash = createHash("sha256").update(bytes).digest("hex");
  return {raw,sha256:hash};
}

function run(args:string[]) {
  if (args.length===1 && args[0]==="--help") return console.log(usage);
  const [input,device,output,...rest] = args;
  const interactive = rest.includes("--interactive");
  const options=rest.filter(s=>s!=="--interactive");
  if(rest.length-options.length>1) throw new Error("usage");
  if (args.length < 3 || !/\.html$/i.test(output) || options.length%2) throw new Error("usage");
  const flags = new Map<string,string>();
  for (let i=0; i<options.length; i+=2) {
    const flag = options[i];
    if (!["--case","--plan","--focus","--inventory"].includes(flag) || flags.has(flag) || !options[i+1]) throw new Error("usage");
    flags.set(flag,options[i+1]);
  }
  const target = destination(output);
  const optional = (flag:string) => {
    const path = flags.get(flag);
    return path ? readArtifact(path) : undefined;
  };
  const review = buildReview(readArtifact(input),device,Date.now(),optional("--case"),optional("--plan"),flags.get("--focus"),optional("--inventory"));
  const summary = JSON.stringify(review);
  const payload = Buffer.from(summary).toString("base64");
  const markup = renderToStaticMarkup(<DeviceReview review={review} interactive={interactive}/>);
  const styleHash = createHash("sha256").update(REVIEW_CSS).digest("base64");
  const scriptHash=createHash("sha256").update(REVIEW_ACTIONS).digest("base64");
  const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; style-src 'sha256-" + styleHash + "'" +
    (interactive ? "; script-src 'sha256-"+scriptHash+"'" : "");
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>CyberGuard | Windows device review</title><style>' + REVIEW_CSS + '</style></head><body>' + markup +
    '<template id="cyberguard-review">' + payload + '</template>' +
    (interactive ? '<script>'+REVIEW_ACTIONS+'</script>' : '') + '</body></html>';
  if (Buffer.byteLength(html)>8*1024*1024) throw new Error('size');
  writeFileSync(target, html, { flag: "wx", mode: 0o600 });
  console.log(summary);
}
try { run(process.argv.slice(2)); }
catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  console.error(error instanceof Error && error.message === "location" ? "Choose local files and a private output folder outside Git, OneDrive and web directories." :
    error instanceof Error && ["plan","case","focus","inventory"].includes(error.message) ? "Review stopped. Check the "+error.message+" against the selected report and its timestamp." :
    code === "EEXIST" ? "Output exists. Choose a new file." :
    code === "ENOENT" ? "Check the report path and destination folder." :
    "Review failed. Use a readable native schema 4 report up to 2 MiB, a valid time and a short device alias. " + usage);
  process.exitCode = 1;
}
