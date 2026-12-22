import { build } from "esbuild";
import { resolve, join } from "node:path";
import { readFile, mkdir, copyFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import postcss from "postcss";
import tailwindcss from "tailwindcss";
import loadConfig from "tailwindcss/loadConfig.js";

const source = postcss.parse(await readFile("src/index.css", "utf8"));
source.walkAtRules(rule => {
  if (["import", "font-face"].includes(rule.name)) rule.remove();
});
const config = loadConfig(resolve("tailwind.config.ts"));
config.content = ["./src/pages/{DeviceReview,WindowsAction,ReviewOverview,ReviewNavigation,ReviewEvidence,ReviewHome,AgentRequest,InstalledApps}.tsx","./src/components/ui/{card,badge}.tsx"];
const { css } = await postcss([tailwindcss(config)]).process(source, { from: undefined });
if (/url\s*\(|@import|<\/style/i.test(css)) throw new Error("Offline CSS contains an external resource or unsafe markup");
const actions = (await build({
  entryPoints:["src/utils/reviewActions.ts"],platform:"browser",target:"es2020",bundle:true,minify:true,write:false
})).outputFiles[0].text.replace(/\r\n/g,"\n");
if (/<\/script/i.test(actions)) throw new Error("Invalid action bundle");
await mkdir("agent-dist", { recursive: true });
const renderer = await build({
  entryPoints: ["tools/review.tsx"], outfile: "agent-dist/cyberguard.cjs",
  tsconfig: "tsconfig.app.json", platform: "node", format: "cjs", target: "node20",
  bundle: true, jsx: "automatic", legalComments: "external", metafile:true,
  define: { REVIEW_ACTIONS: JSON.stringify(actions), REVIEW_CSS: JSON.stringify(css.replace(/\r\n/g, "\n")), "process.env.NODE_ENV": '"production"' }
});
await copyFile("tools/windows/README.md","agent-dist/README.md");
await copyFile("tools/agent-guide.md","agent-dist/SKILL.md");

const viewer = await build({
  stdin:{contents:'import { createRoot } from "react-dom/client"; import ReviewHome from "@/pages/ReviewHome"; createRoot(document.getElementById("root")).render(<ReviewHome/>);',
    resolveDir:process.cwd(),loader:"tsx"},
  tsconfig:"tsconfig.app.json",bundle:true,jsx:"automatic",write:false,platform:"browser",
  target:"es2020",minify:true,legalComments:"inline",metafile:true,define:{"process.env.NODE_ENV":'"production"'}
});
// Include license texts for dependencies that contribute bytes to either bundle.
const packages = new Set(["node_modules/tailwindcss"]);
for (const result of [renderer,viewer]) {
  for (const output of Object.values(result.metafile.outputs)) {
    for (const [file,info] of Object.entries(output.inputs)) {
      if (!info.bytesInOutput || !file.includes("node_modules/")) continue;
      const root = file.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0];
      if (!root) throw new Error("Unresolved dependency: "+file);
      packages.add(root);
    }
  }
}
const notices = ["CyberGuard for Windows | Third-party notices"];
for (const root of [...packages].sort()) {
  const pkg=JSON.parse(await readFile(join(root,"package.json"),"utf8"));
  const names=(await readdir(root)).filter(name=>/^(license|licence|notice)(\.(txt|md))?$/i.test(name)).sort();
  if (!names.some(name=>/^licen[cs]e/i.test(name))) throw new Error("Missing license for "+pkg.name);
  notices.push(pkg.name+" "+pkg.version);
  for (const name of names) notices.push(await readFile(join(root,name),"utf8"));
}
await writeFile("agent-dist/THIRD-PARTY.txt",notices.join("\n\n"));
const js = viewer.outputFiles[0].text.replace(/\r\n/g,"\n");
if (/<\/script/i.test(js)) throw new Error("Unsafe offline viewer bundle");
const style = css.replace(/\r\n/g,"\n");
const digest = value=>createHash("sha256").update(value).digest("base64");
const policy = "default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-"+digest(js)+"'; style-src 'sha256-"+digest(style)+"'";
await writeFile("agent-dist/CyberGuard.html", '<!doctype html><html lang="en"><head><meta charset="utf-8">'+
  '<meta http-equiv="Content-Security-Policy" content="'+policy+'">'+
  '<meta name="viewport" content="width=device-width,initial-scale=1"><title>CyberGuard | Security Central</title>'+
  '<style>'+style+'</style></head><body><div id="root"></div><script>'+js+'</script></body></html>');
