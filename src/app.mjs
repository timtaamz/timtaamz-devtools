import {formatJSON,hashText,decodeABI,convertUnit,inspectAddress,encodeBase64,decodeBase64,regexMatches,timestampInfo,colorDetails,markdownToHTML} from "./core.mjs";
const tools=[
{id:"json",title:"JSON Studio",symbol:"{}",category:"DEVELOPER",description:"Validate, format and inspect JSON without sending it anywhere.",fields:[{key:"source",label:"JSON INPUT",kind:"textarea",value:'{"project":"TIMTAAMZ","status":"experimental","tools":10}'},{key:"indent",label:"INDENTATION",kind:"select",value:"2",options:["2","4"]}],button:"FORMAT JSON",run:f=>formatJSON(f.source,Number(f.indent))},
{id:"hash",title:"Hash Generator",symbol:"#",category:"SECURITY",description:"Generate SHA-256 or Ethereum-compatible Keccak-256 hashes locally.",fields:[{key:"source",label:"TEXT TO HASH",kind:"textarea",value:"Build. Break. Explore."},{key:"algorithm",label:"ALGORITHM",kind:"select",value:"SHA-256",options:["SHA-256","Keccak-256"]}],button:"GENERATE HASH",run:async f=>await hashText(f.source,f.algorithm)},
{id:"abi",title:"ABI Decoder",symbol:"0x",category:"WEB3",description:"Decode a supported subset of Ethereum ABI parameters. Optional 4-byte selector is detected.",fields:[{key:"data",label:"HEX-ENCODED ABI DATA",kind:"textarea",value:"0x"+(42).toString(16).padStart(64,"0")},{key:"types",label:"PARAMETER TYPES (COMMA SEPARATED)",value:"uint256"}],button:"DECODE PARAMETERS",run:f=>JSON.stringify(decodeABI(f.data,f.types),null,2)},
{id:"units",title:"Unit Converter",symbol:"Ξ",category:"WEB3",description:"Lossless ETH, Gwei and Wei conversion using BigInt.",fields:[{key:"amount",label:"AMOUNT",value:"1.25"},{key:"from",label:"FROM",kind:"select",value:"eth",options:["eth","gwei","wei"]},{key:"to",label:"TO",kind:"select",value:"gwei",options:["wei","gwei","eth"]}],button:"CONVERT UNITS",run:f=>convertUnit(f.amount,f.from,f.to)+" "+f.to.toUpperCase()},
{id:"address",title:"Address Checker",symbol:"@​​",category:"WEB3",description:"Check EVM address structure and EIP-55 mixed-case checksums.",fields:[{key:"address",label:"EVM WALLET ADDRESS",value:"0x52908400098527886E0F7030069857D2E4169EE7"}],button:"CHECK ADDRESS",run:f=>JSON.stringify(inspectAddress(f.address.trim()),null,2)},
{id:"base64",title:"Base64 Studio",symbol:"64",category:"DEVELOPER",description:"Encode or decode UTF-8 text in Base64 format.",fields:[{key:"source",label:"INPUT",kind:"textarea",value:"Hello from TIMTAAMZ ✦"},{key:"mode",label:"OPERATION",kind:"select",value:"Encode",options:["Encode","Decode"]}],button:"PROCESS BASE64",run:f=>f.mode==="Encode"?encodeBase64(f.source):decodeBase64(f.source)},
{id:"regex",title:"Regex Playground",symbol:".*",category:"DEVELOPER",description:"Inspect matches and capture groups. Results are limited to 200 matches.",fields:[{key:"source",label:"TEST CONTENT",kind:"textarea",value:"hello@timtaamz.dev\nsupport@example.org"},{key:"pattern",label:"REGULAR EXPRESSION",value:"[\\w.+-]+@[\\w.-]+\\.[A-Za-z]{2,}"},{key:"flags",label:"FLAGS",value:"gi"}],button:"FIND MATCHES",run:f=>JSON.stringify(regexMatches(f.source,f.pattern,f.flags),null,2)},
{id:"timestamp",title:"Timestamp Converter",symbol:"⌚",category:"DEVELOPER",description:"Convert ISO dates, Unix seconds and Unix milliseconds.",fields:[{key:"value",label:"ISO DATE OR UNIX TIMESTAMP",value:"2027-01-01T00:00:00Z"}],button:"CONVERT TIMESTAMP",run:f=>JSON.stringify(timestampInfo(f.value),null,2)},
{id:"color",title:"Color Studio",symbol:"◈",category:"DESIGN",description:"Inspect HEX, RGB, HSL and contrast ratios against white and black.",fields:[{key:"hex",label:"HEX COLOR",value:"#D9AE74",placeholder:"#D9AE74"}],button:"ANALYZE COLOR",run:f=>JSON.stringify(colorDetails(f.hex),null,2)},
{id:"markdown",title:"Markdown Studio",symbol:"MD",category:"DESIGN",description:"Preview basic Markdown in a sanitized, offline-friendly renderer. Raw HTML is escaped.",fields:[{key:"source",label:"MARKDOWN SOURCE",kind:"textarea",value:"# Hello, builders\n\n**TIMTAAMZ** is an open-source digital lab.\n\n- Explore new tools\n- Stay curious\n\n[Visit GitHub](https://github.com/timtaamz)"}],button:"RENDER MARKDOWN",run:f=>markdownToHTML(f.source),preview:true}
];
import QRCode from "./qr.mjs";
const $ = selector => document.querySelector(selector);
function el(tag, text = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
const zones = ["UTC","WIB","WITA","WIT"];
function mint({time,zone}) {
  const date = new Date(time + "Z");
  if (!time || !Number.isFinite(+date)) throw Error("Isi tanggal dan jam mint.");
  const offsets = [0,7,8,9];
  return zones.map((name,i) => {
    const local = new Date(+date + (offsets[i]-offsets[zones.indexOf(zone)])*3600000);
    return name+"  "+local.toLocaleString("id-ID",{
      timeZone:"UTC", dateStyle:"medium", timeStyle:"short"
    });
  }).join("\n");
}
function gas({units,price}) {
  if (!/^\d+$/.test(units) || !/^\d+(\.\d{1,9})?$/.test(price))
    throw Error("Isi jumlah gas bulat dan harga Gwei dengan titik desimal.");
  const total = BigInt(units)*BigInt(convertUnit(price,"gwei","wei"));
  if (!total) throw Error("Jumlah dan harga gas harus di atas nol.");
  return convertUnit(String(total),"wei","eth")+" ETH\n"+units+" gas × "+price+" Gwei";
}
function palette({base}) {
  const {r,g,b} = colorDetails(base);
  return [-.6,-.3,0,.35,.7].map(t => "#"+[r,g,b].map(c =>
    Math.round(c*(1-Math.abs(t))+255*Math.max(0,t)).toString(16).padStart(2,"0")
  ).join("").toUpperCase()).join("\n");
}
function qr({source}, panel) {
  const bytes = new TextEncoder().encode(source);
  if (!source.trim() || bytes.length>500) throw Error("Masukkan teks atau link hingga 500 byte.");
  const code = new QRCode(0,0);
  code.addData(String.fromCharCode(...bytes));
  code.make();
  const canvas = el("canvas");
  canvas.width = canvas.height = (code.moduleCount+8)*8;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle = "black";
  code.modules.forEach((row,y)=>row.forEach((dark,x)=>{
    if (dark) ctx.fillRect((x+4)*8,(y+4)*8,8,8);
  }));
  const link = el("a","Unduh QR (.png)");
  link.download = "timtamz-qr.png";
  link.href = canvas.toDataURL();
  panel.append(canvas,link);
  return source;
}
const featured = [
  {id:"qr",title:"Bikin QR Code",category:"Everyday",description:"Ubah link atau teks jadi QR yang bisa dipindai dan diunduh.",fields:[{key:"source",label:"Link atau teks",value:"https://timtamz.vercel.app/"}],button:"Buat QR",run:qr},
  {id:"gas",title:"Kalkulator Gas",category:"Web3",description:"Perkirakan biaya transaksi Ethereum dari jumlah gas dan harga per gas. Harga diisi manual.",fields:[{key:"units",label:"Perkiraan gas terpakai",value:"21000"},{key:"price",label:"Harga per gas (Gwei)",value:"12.5"}],button:"Hitung biaya",run:gas},
  {id:"mint",title:"Waktu Mint",category:"Web3",description:"Cek jadwal mint dalam UTC, WIB, WITA, dan WIT, termasuk kalau ganti hari.",fields:[{key:"time",kind:"datetime-local",label:"Tanggal dan jam",value:"2027-01-01T18:00"},{key:"zone",label:"Zona waktu asal",kind:"select",options:zones,value:"UTC"}],button:"Ubah waktu",run:mint},
  {id:"palette",title:"Palet Warna",category:"Design",description:"Pilih satu warna untuk dapat lima nuansa dari gelap ke terang beserta kode HEX.",fields:[{key:"base",kind:"color",label:"Warna dasar",value:"#3875cb"}],button:"Buat palet",run:palette}
];
const hints = {
 json:"Rapikan data JSON yang berantakan dan cek apakah formatnya valid.",
 hash:"Buat sidik jari digital dari teks untuk membandingkan dua versi.",
 abi:"Baca nilai dari data kontrak Ethereum dengan memasukkan tipe parameternya.",
 units:"Ubah nominal ETH ke Gwei atau Wei dan sebaliknya.",
 address:"Cek format alamat wallet Ethereum. Hasil ini tidak menjamin pemiliknya tepercaya.",
 base64:"Ubah teks ke Base64 atau baca kembali teks aslinya.",
 regex:"Cari pola dalam teks, misalnya semua alamat email.",
 timestamp:"Baca waktu Unix sebagai tanggal atau ubah tanggal ISO ke angka Unix.",
 color:"Cek nilai RGB, HSL dan kontras warna dengan hitam atau putih.",
 markdown:"Lihat tampilan tulisan Markdown sebelum dipasang di README."
};
for (const t of tools) {
  t.description = hints[t.id];
  t.category = ({WEB3:"Web3",DESIGN:"Design"})[t.category] || "Coding";
}
const all = [...featured,...tools];
let category = "Semua";
function render() {
  const query = $("#search").value.toLowerCase().trim();
  function list(node, items) {
    node.replaceChildren();
    for (const t of items) {
      if (category!=="Semua" && category!==t.category) continue;
      if (![t.id,t.title,t.description,t.category].join(" ").toLowerCase().includes(query)) continue;
      const card = el("button");
      card.dataset.tool = t.id;
      card.append(el("small",t.category),el("strong",t.title),el("span",t.description),el("b","Buka ↗"));
      card.onclick = ()=>location.hash=t.id;
      node.append(card);
    }
  }
  list($("#cards"),featured);
  list($("#advanced"),tools);
  const count = $("#advanced").childElementCount;
  $("details").hidden = !count;
  $("summary").textContent = "Alat lanjutan ("+count+")";
  $("details").open = !!query || category!=="Semua";
  $("#empty").hidden = !!(count+$("#cards").childElementCount);
}
for (const name of ["Semua","Everyday","Web3","Design","Coding"]) {
  const btn = el("button",name);
  btn.setAttribute("aria-pressed",name===category);
  btn.onclick = ()=>{
    category = name;
    for (const b of $("nav").children) b.setAttribute("aria-pressed",b===btn);
    render();
  };
  $("nav").append(btn);
}
$("#search").oninput = render;
const dialog = $("dialog");
function openTool() {
  const t = all.find(item=>item.id===location.hash.slice(1));
  if (!t) return dialog.close();
  $("#title").textContent = t.title;
  $("#category").textContent = t.category;
  $("#hint").textContent = t.description;
  $("#status").textContent = "";
  const form = el("form"), result = el("section"), actions = el("div");
  for (const def of t.fields) {
    const label = el("label",def.label);
    const field = el(def.options?"select":def.kind==="textarea"?"textarea":"input");
    if (field.tagName==="INPUT") field.type = def.kind || "text";
    for (const option of def.options||[]) field.append(el("option",option));
    field.name = def.key;
    field.value = def.value;
    field.required = def.key!=="flags";
    label.append(field);
    form.append(label);
  }
  const run = el("button",t.button), example = el("button","Coba contoh");
  example.type = "button";
  example.onclick = ()=>{
    for (const def of t.fields) form.elements.namedItem(def.key).value = def.value;
    form.requestSubmit();
  };
  actions.append(run,example);
  form.append(actions);
  $("#workbench").replaceChildren(form,result);
  let version = 0;
  form.oninput = ()=>{version++;result.replaceChildren();$("#status").textContent="";};
  form.onsubmit = async e=>{
    e.preventDefault();
    const ticket = ++version;
    result.replaceChildren();
    $("#status").textContent = "";
    try {
      const text = await t.run(Object.fromEntries(new FormData(form)),result);
      if (ticket!==version) return;
      if (t.preview) {
        const preview = el("article");
        preview.innerHTML = text;
        result.append(preview);
      } else if (t.id==="palette") {
        for (const hex of text.split("\n")) {
          const line = el("div",hex);
          line.style.borderLeft = "70px solid "+hex;
          result.append(line);
        }
      } else if (t.id!=="qr") result.append(el("pre",text));
      if (t.id!=="qr") {
        const copy = el("button",t.preview?"Salin HTML":"Salin hasil");
        copy.onclick = async ()=>{
          try { await navigator.clipboard.writeText(text); copy.textContent="Tersalin ✓"; }
          catch { $("#status").textContent="Browser memblokir akses clipboard."; }
        };
        result.append(copy);
      }
    } catch (err) {
      if (ticket===version) result.replaceChildren(el("p",err.message));
    }
    result.scrollIntoView({block:"nearest"});
  };
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
$("#close").onclick = ()=>dialog.close();
dialog.onclose = ()=>history.replaceState(null,"",location.pathname+location.search);
window.onhashchange = openTool;
window.onkeydown = e=>{
  if (!dialog.open && (e.ctrlKey||e.metaKey) && e.key.toLowerCase()==="k") {
    e.preventDefault();
    $("#search").select();
  }
};
render();
openTool();
