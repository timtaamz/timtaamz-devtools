import {cp,mkdir,readFile,stat} from "node:fs/promises";
import {join} from "node:path";
const ROOT=new URL("../",import.meta.url);
const DEST=new URL("../dist/",import.meta.url);
await mkdir(DEST,{recursive:true});
for(const path of ["index.html","src/app.mjs","src/core.mjs","src/style.css","assets/favicon.png","assets/notebook.webp","src/qr.mjs","sage.css","type.css","fonts.css","Caveat_700Bold.ttf","nunito600.woff2","nunito900.woff2","clear.png","portrait-mask.png","sage.webp","og.png","favicon.ico","robots.txt","sitemap.xml"]){
  const from=new URL(path,ROOT),to=new URL(path,DEST);
  await mkdir(new URL("./",to),{recursive:true});
  const file=await readFile(from);
  if(!file.length)throw new Error("Empty build input: "+path);
  await cp(from,to);
  console.log("Copied "+path+" ("+file.length+" bytes)");
}
const html=await readFile(new URL("index.html",DEST),"utf8");
const script=await readFile(new URL("src/app.mjs",DEST),"utf8");
for(const asset of ["./src/app.mjs","./src/style.css","sage.css","clear.png"])
 if(!html.includes(asset))throw new Error("Missing HTML asset: "+asset);
if(!script.includes("core.mjs"))throw new Error("Core module not imported");
console.log("Build complete: dist/");

