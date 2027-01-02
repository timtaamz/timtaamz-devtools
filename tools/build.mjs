import {cp,mkdir,readFile,stat} from "node:fs/promises";
import {join} from "node:path";
const ROOT=new URL("../",import.meta.url);
const DEST=new URL("../dist/",import.meta.url);
await mkdir(DEST,{recursive:true});
for(const entry of [["src/index.html","index.html"],"src/app.mjs","src/core.mjs","src/style.css","assets/favicon.png","assets/notebook.webp","src/qr.mjs","src/regex-worker.mjs","assets/css/sage.css","assets/css/type.css","assets/css/fonts.css","assets/css/folio.css","assets/js/folio.js","assets/fonts/Caveat_700Bold.ttf","assets/fonts/nunito600.woff2","assets/fonts/nunito900.woff2","assets/img/clear.png","assets/img/portrait-mask.png","assets/img/sage.webp","assets/img/timtamz.webp","assets/img/avatar.png","assets/img/apple.png","assets/img/slip.svg","assets/img/torn.svg","assets/img/og.png","assets/img/favicon.ico",["assets/seo/robots.txt","robots.txt"],["assets/seo/sitemap.xml","sitemap.xml"]]){
  const [path,dest]=Array.isArray(entry)?entry:[entry,entry];const from=new URL(path,ROOT),to=new URL(dest,DEST);
  await mkdir(new URL("./",to),{recursive:true});
  const file=await readFile(from);
  if(!file.length)throw new Error("Empty build input: "+path);
  await cp(from,to);
  console.log("Copied "+path+" ("+file.length+" bytes)");
}
const html=await readFile(new URL("index.html",DEST),"utf8");
const script=await readFile(new URL("src/app.mjs",DEST),"utf8");
for(const asset of ["./src/app.mjs","./src/style.css","assets/css/sage.css","assets/img/avatar.png"])
 if(!html.includes(asset))throw new Error("Missing HTML asset: "+asset);
if(!script.includes("core.mjs"))throw new Error("Core module not imported");
console.log("Build complete: dist/");

