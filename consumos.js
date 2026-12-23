/* ============================================================
   consumos.js — Consumos mensuales por material y almacén
   · Se sube el Excel de consumo (Hoja con anio, mes, idAlmacen, catalogo,
     claseMov, cantidad…). El sistema lo lee, lo ordena por mes y calcula
     el promedio mensual de cada material en cada almacén.
   · Se guarda en el repo como consumos_mensuales.json (mismo token que
     las correcciones de nombre genérico) y se carga solo al abrir la app.
   · OR usa consumoVentana(alm,cat,meses): suma de los últimos N meses.
   ============================================================ */
(function(){
"use strict";
const ARCHIVO = "consumos_mensuales.json";
const CLASES_DEF = ["201","202","221","222","281","282"];   // salidas de consumo y sus reversas
const CLASES_NOTA = {
  "201":"Salida (consumo)","202":"Reversa de 201",
  "221":"Salida (consumo)","222":"Reversa de 221",
  "251":"Salida (otro)","252":"Reversa de 251",
  "281":"Salida (consumo)","282":"Reversa de 281",
  "301":"Traspaso","302":"Reversa de 301",
  "957":"Ajuste +","958":"Ajuste −"
};
let CONS = null;      // {periodo:{meses:[AAAAMM…]}, clases, alm:{A:{cat:[cantidad×M, movimientos×M]}}}
let _tmp = null;      // resultado del Excel recién leído (antes de aplicar)

const $c=(s,r)=> (r||document).querySelector(s);
const esc=t=>String(t??"").replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const nf=n=>(typeof nfmt==="function"?nfmt(n):Math.round(n).toLocaleString("es-MX"));

/* ---------- API para el resto de módulos ---------- */
function nMeses(){ return CONS ? CONS.periodo.meses.length : 0; }
function almacenes(){ return CONS ? Object.keys(CONS.alm).sort() : []; }
// Suma neta (≥0) de los últimos N meses del periodo.
// Si N supera los meses cargados, se escala para que ÷N dé el promedio real.
function consumoVentana(alm,cat,N){
  if(!CONS) return null;
  const a=CONS.alm[alm]; if(!a) return null;
  const v=a[cat]; if(!v) return 0;
  const M=nMeses(), n=Math.max(1,Math.min(+N||M,M));
  let s=0; for(let i=M-n;i<M;i++) s+=v[i]||0;
  s=Math.max(0,s);
  return (N>M)? s*N/M : s;
}
function movimientosVentana(alm,cat,N){
  if(!CONS) return 0;
  const v=CONS.alm[alm]?.[cat]; if(!v) return 0;
  const M=nMeses(), n=Math.max(1,Math.min(+N||M,M));
  let s=0; for(let i=M-n;i<M;i++) s+=v[M+i]||0; return s;
}
function serieMensual(alm,cat){
  const v=CONS?.alm?.[alm]?.[cat]; if(!v) return [];
  const M=nMeses(); return v.slice(0,M);
}
const MES=["","ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function mesTxt(k){ const a=Math.floor(k/100), m=k%100; return MES[m]+(a?" "+a:""); }
function rangoTxt(ms){ if(!ms.length) return ""; return ms.length===1?mesTxt(ms[0]):mesTxt(ms[0])+" – "+mesTxt(ms[ms.length-1]); }
function periodoTxt(){ return CONS ? rangoTxt(CONS.periodo.meses)+" ("+CONS.periodo.meses.length+" meses)" : ""; }

/* ---------- procesamiento del Excel ---------- */
const NORM=s=>String(s??"").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
function leerFilas(wb){
  // lee TODAS las hojas que tengan las columnas requeridas (p. ej. una hoja por año)
  const hojas=[];
  for(const nombre of wb.SheetNames){
    const ws=wb.Sheets[nombre]; if(!ws) continue;
    const aoa=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:null});
    if(!aoa.length) continue;
    const h=aoa[0].map(NORM);
    const ix=k=>h.indexOf(k);
    const c={anio:ix("anio"),mes:ix("mes"),alm:ix("idalmacen"),cat:ix("catalogo"),cl:ix("clasemov"),q:ix("cantidad"),
             dist:ix("almacendistribuidor"),desc:ix("descripcioncatalogo")};
    if(c.mes<0||c.alm<0||c.cat<0||c.cl<0||c.q<0) continue;
    const ym=String(nombre).match(/(20\d\d)/);
    hojas.push({hoja:nombre,aoa,c,anioHoja:ym?+ym[1]:0});
  }
  if(hojas.length) return hojas;
  throw new Error("No encontré una hoja con las columnas: mes, idAlmacen, catalogo, claseMov, cantidad.");
}
function agregar(hojas){
  if(!Array.isArray(hojas)) hojas=[hojas];
  const filas=[], clases={}, meses={}, dists={}, porHoja=[], mesesHoja={};
  for(const h of hojas){
    const {aoa,c}=h; let n=0; const mh={};
    for(let i=1;i<aoa.length;i++){
      const r=aoa[i]; if(!r) continue;
      const mes=+r[c.mes], q=+r[c.q], alm=String(r[c.alm]??"").trim().toUpperCase();
      const cat=String(r[c.cat]??"").trim().replace(/\.0$/,"");
      const cl=String(r[c.cl]??"").trim().replace(/\.0$/,"");
      if(!alm||!cat||!(mes>=1&&mes<=12)||!isFinite(q)) continue;
      const d=c.dist>=0?String(r[c.dist]??"").trim().toUpperCase():"";
      let anio=c.anio>=0?+r[c.anio]:0;
      if(!(anio>2000)) anio=h.anioHoja||0;          // sin columna de año: se toma del nombre de la hoja
      const mk=(anio>0?anio*100:0)+mes;
      filas.push([mk,alm,cat,cl,q,d]); n++;
      meses[mk]=(meses[mk]||0)+1; mh[mk]=1;
      const k=clases[cl]||(clases[cl]={n:0,q:0}); k.n++; k.q+=q;
      if(d) dists[alm]=d;
    }
    porHoja.push({hoja:h.hoja,filas:n,meses:Object.keys(mh).map(Number).sort((x,y)=>x-y)});
    for(const k in mh) (mesesHoja[k]=mesesHoja[k]||[]).push(h.hoja);
  }
  if(!filas.length) throw new Error("El archivo no trae filas válidas.");
  const lista=Object.keys(meses).map(Number).sort((x,y)=>x-y);
  const repetidos=lista.filter(k=>mesesHoja[k].length>1);   // mismo mes en dos hojas
  return {filas,clases,meses:lista,filasPorMes:meses,dists,porHoja,repetidos};
}
function construir(base,opts){
  // opts.meses: claves AAAAMM elegidas (solo meses con datos). El promedio cuenta únicamente esos meses.
  const sel=(opts.meses&&opts.meses.length?opts.meses:base.meses).slice().sort((a,b)=>a-b);
  const idx={}; sel.forEach((k,i)=>idx[k]=i);
  const M=sel.length, cls=new Set(opts.clases), solo=opts.soloDist;
  const alm={}; let usadas=0;
  for(const [mk,al,cat,cl,q,d] of base.filas){
    const i=idx[mk]; if(i===undefined) continue;
    if(!cls.has(cl)) continue;
    if(solo && d!==solo && al!==solo) continue;
    const A=alm[al]||(alm[al]={});
    const v=A[cat]||(A[cat]=new Array(2*M).fill(0));
    v[i]+=q; v[M+i]+=1; usadas++;
  }
  for(const al in alm) for(const cat in alm[al]){ const v=alm[al][cat]; for(let i=0;i<M;i++) v[i]=Math.round(v[i]*1000)/1000; }
  return {version:2,periodo:{meses:sel},clases:[...cls].sort(),distribuidor:solo||"",
          actualizado:new Date().toISOString(),alm,filas_usadas:usadas};
}

/* ---------- aplicar a la app ---------- */
function aplicar(doc){
  CONS=doc;
  window.CONS_MENSUAL=doc;
  // El CPM siempre se propone con el máximo de meses cargados (11 si hay 11, 12 si hay 12…).
  const _Mx=(doc.periodo&&doc.periodo.meses)?doc.periodo.meses.length:0;
  if(_Mx && window.TX_PARAMS) TX_PARAMS.mCPM=_Mx;
  if(typeof DB!=="undefined" && DB){
    // compatibilidad: DB.consumos = suma de la ventana CPM actual
    const N=_Mx||(DB.meta&&DB.meta.meses_cpm)||6, out={};
    for(const al in doc.alm){ const o={}; for(const cat in doc.alm[al]){ const s=consumoVentana(al,cat,N); if(s>0) o[cat]=s; } out[al]=o; }
    DB.consumos=out;
  }
  try{ if(document.querySelector("#orTable") && typeof pintarOR==="function") pintarOR(); }catch(e){}
}

/* ---------- carga remota ---------- */
async function cargarRemoto(){
  try{
    const r=await fetch(ARCHIVO+"?_="+Date.now(),{cache:"no-store"});
    if(!r.ok) return false;
    const doc=await r.json(); if(!doc||!doc.alm||!doc.periodo||!doc.periodo.meses) return false;
    aplicar(doc); return true;
  }catch(e){ return false; }
}
async function guardarRepo(doc){
  const api=window.NGC_API; if(!api) throw new Error("Falta ngcorr.js actualizado.");
  const t=await api.obtenerToken(); if(!t) throw new Error("Conecta el token primero (OR → Nombres genéricos → Conectar token).");
  const ri=api.repoInfo();
  const url=`https://api.github.com/repos/${ri.owner}/${ri.repo}/contents/${ARCHIVO}`;
  const H={Authorization:"Bearer "+t,Accept:"application/vnd.github+json"};
  let ult=null;
  for(let i=0;i<4;i++){
    let sha=null;
    const g=await fetch(url+"?ref="+ri.rama+"&_="+Date.now(),{headers:H,cache:"no-store"});
    if(g.ok) sha=(await g.json()).sha;
    else if(g.status===401||g.status===403) throw new Error("Token sin permiso ("+g.status+")");
    else if(g.status!==404) throw new Error("GitHub "+g.status);
    const body={message:"Consumos mensuales "+periodoTxt(),branch:ri.rama,
      content:api.b64enc(api.utf8enc(JSON.stringify(doc)))};
    if(sha) body.sha=sha;
    const p=await fetch(url,{method:"PUT",headers:Object.assign({"Content-Type":"application/json"},H),body:JSON.stringify(body)});
    if(p.ok) return true;
    ult=p.status;
    if(p.status===409||p.status===422){ await new Promise(r=>setTimeout(r,600*(i+1))); continue; }
    throw new Error("GitHub "+p.status);
  }
  throw new Error("Conflicto al guardar ("+ult+")");
}

/* ---------- interfaz ---------- */
function estilos(){
  if($c("#cmStyle")) return;
  const s=document.createElement("style"); s.id="cmStyle";
  s.textContent=`
  #cmBack{position:fixed;inset:0;background:rgba(15,27,45,.45);z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;animation:cmF .16s ease-out}
  #cmBox{background:#fff;border-radius:10px;width:min(720px,100%);max-height:90vh;overflow:auto;box-shadow:0 0 0 1px rgba(15,27,45,.06),0 16px 40px rgba(15,27,45,.2);padding:20px 22px;animation:cmU .2s ease-out;font-size:13px}
  #cmBox h3{margin:0 0 4px;font-size:16px;color:var(--ink,#0f1b2d)}
  #cmBox .cm-sub{color:var(--muted,#5b6b82);margin:0 0 14px}
  #cmBox .cm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0}
  #cmBox table{width:100%;border-collapse:collapse;font-size:12px;margin:6px 0}
  #cmBox th{text-align:left;color:var(--muted,#5b6b82);font-weight:600;padding:4px 6px;border-bottom:1px solid #e3e8ef}
  #cmBox td{padding:4px 6px;border-bottom:1px solid #f0f3f7}
  #cmBox td.r,#cmBox th.r{text-align:right;font-variant-numeric:tabular-nums}
  #cmBox .cm-ok{background:#eaf1fb;color:#0a4ea3;border-radius:6px;padding:8px 10px;margin:10px 0}
  #cmBox .cm-err{background:#fdecec;color:#a12626;border-radius:6px;padding:8px 10px;margin:10px 0}
  #cmBox .cm-def{background:#f1f5fa;border-radius:6px;padding:8px 10px;margin:10px 0;color:#2a3a52}
  #cmBox button.cm-b{border:0;border-radius:6px;padding:7px 12px;font-size:13px;cursor:pointer;background:#0a4ea3;color:#fff}
  #cmBox button.cm-b.o{background:#fff;color:#0a4ea3;box-shadow:inset 0 0 0 1px #b8cbe6}
  #cmBox button:disabled{opacity:.5;cursor:default}
  #cmBox input[type=number]{width:60px}
  @keyframes cmF{from{opacity:0}to{opacity:1}} @keyframes cmU{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion:reduce){#cmBack,#cmBox{animation:none}}`;
  document.head.appendChild(s);
}
function cerrar(){ $c("#cmBack")?.remove(); _tmp=null; }
function abrir(){
  estilos(); cerrar();
  const b=document.createElement("div"); b.id="cmBack";
  b.innerHTML=`<div id="cmBox" role="dialog" aria-modal="true">
    <h3>Consumos mensuales</h3>
    <p class="cm-sub">${CONS?`Cargado: <b>${esc(periodoTxt())}</b> · ${nf(almacenes().length)} almacenes · actualizado ${esc((CONS.actualizado||"").slice(0,10))}`:"Aún no hay consumos cargados."}</p>
    <div class="cm-def"><b>Cómo se calcula:</b> por cada almacén y material se suma la cantidad de cada mes (las reversas restan). El sistema detecta qué meses trae el archivo (pueden ser distintos cada vez, incluso de dos años). El promedio mensual (CPM) es la suma de los últimos <i>N</i> meses del archivo ÷ <i>N</i>; si un material no se movió en un mes, ese mes cuenta como cero. En OR, <i>N</i> es el campo “CPM (meses)”; si el archivo trae menos meses que <i>N</i>, se promedia con los que hay.</div>
    <div class="cm-row"><input type="file" id="cmFile" accept=".xlsx,.xls,.csv"><span id="cmEst" style="color:var(--muted,#5b6b82)"></span></div>
    <div id="cmCfg"></div>
    <div class="cm-row" style="justify-content:flex-end"><button class="cm-b o" id="cmCerrar">Cerrar</button></div>
  </div>`;
  document.body.appendChild(b);
  b.addEventListener("mousedown",e=>{ if(e.target===b) cerrar(); });
  $c("#cmCerrar").onclick=cerrar;
  $c("#cmFile").onchange=e=>{ const f=e.target.files[0]; if(f) leerArchivo(f); };
}
function tokenHtml(){
  const api=window.NGC_API, ok=api&&api.conectado();
  return `<span style="font-size:12px;${ok?"color:#1b7a3a":"color:#a12626"}">${ok?"● Token conectado":"● Sin token"}</span>
    <button class="cm-b o" id="cmTok" style="padding:4px 9px;font-size:12px">${ok?"Cambiar token":"Conectar token"}</button>`;
}
function ligarToken(alConectar){
  const b=$c("#cmTok"); if(!b) return;
  b.onclick=()=>{ if(typeof ngcConectar==="function") ngcConectar(alConectar); else alert("Falta ngcorr.js actualizado."); };
}
function repintarToken(){ const e=$c("#cmTokBox"); if(e){ e.innerHTML=tokenHtml(); ligarToken(); } }
const tick=()=>new Promise(r=>setTimeout(r,30));
async function leerArchivo(f){
  const est=$c("#cmEst"), cfg=$c("#cmCfg"); cfg.innerHTML="";
  try{
    if(typeof XLSX==="undefined") throw new Error("SheetJS no cargó; revisa tu conexión.");
    est.textContent="Leyendo archivo…"; await tick();
    const buf=await f.arrayBuffer();
    const wb=XLSX.read(buf,{type:"array",dense:true});
    est.textContent="Ordenando movimientos…"; await tick();
    const base=agregar(leerFilas(wb));
    _tmp=base; est.textContent=nf(base.filas.length)+" filas leídas";
    pintarCfg(base);
  }catch(e){ est.textContent=""; cfg.innerHTML=`<div class="cm-err">${esc(e.message||e)}</div>`; }
}
function pintarCfg(base){
  const cfg=$c("#cmCfg");
  const ks=Object.keys(base.clases).sort();
  const dist=(typeof DIST==="function"?DIST():"D041");
  const nDist=new Set(base.filas.filter(r=>r[6]===dist||r[2]===dist).map(r=>r[2])).size;
  cfg.innerHTML=`
   <p><b>Hojas leídas:</b> ${base.porHoja.map(h=>`${esc(h.hoja)} (${esc(rangoTxt(h.meses))})`).join(" · ")}<br><b>Meses detectados:</b> ${esc(rangoTxt(base.meses))} · ${Object.keys(base.dists).length} almacenes</p>
   ${base.repetidos.length?`<div class="cm-err">El mismo mes aparece en más de una hoja (${esc(base.repetidos.map(mesTxt).join(", "))}). Si son los mismos datos repetidos, quita la hoja duplicada; si no, se sumarán.</div>`:""}
   <div class="cm-row" style="gap:14px">${base.meses.map(k=>`<label title="${nf(base.filasPorMes[k])} movimientos"><input type="checkbox" class="cmMes" value="${k}" checked> ${esc(mesTxt(k))} <span style="color:var(--muted,#5b6b82)">(${nf(base.filasPorMes[k])})</span></label>`).join("")}</div>
   <p style="color:var(--muted,#5b6b82);margin:0">Desmarca un mes si está incompleto (p. ej. el mes en curso): no se contará en el promedio.</p>
   <table><thead><tr><th></th><th>Clase de movimiento</th><th class="r">Movimientos</th><th class="r">Cantidad neta</th></tr></thead><tbody>
   ${ks.map(k=>`<tr><td><input type="checkbox" class="cmCl" value="${esc(k)}" ${CLASES_DEF.includes(k)?"checked":""}></td>
     <td><b>${esc(k)}</b> <span style="color:var(--muted,#5b6b82)">${esc(CLASES_NOTA[k]||"")}</span></td>
     <td class="r">${nf(base.clases[k].n)}</td><td class="r">${nf(base.clases[k].q)}</td></tr>`).join("")}
   </tbody></table>
   <div class="cm-row"><label><input type="checkbox" id="cmSolo" ${nDist?"checked":""}> Solo almacenes de ${esc(dist)} (${nDist})</label></div>
   <div class="cm-row"><button class="cm-b o" id="cmPrev">Calcular</button></div>
   <div id="cmRes"></div>`;
  $c("#cmPrev").onclick=calcular;
  cfg.querySelectorAll(".cmMes,.cmCl,#cmSolo").forEach(x=>x.onchange=calcular);
  calcular();
}
function opciones(){
  return {clases:[...document.querySelectorAll(".cmCl:checked")].map(x=>x.value),
          meses:[...document.querySelectorAll(".cmMes:checked")].map(x=>+x.value),
          soloDist:$c("#cmSolo")?.checked?(typeof DIST==="function"?DIST():"D041"):""};
}
let _doc=null;
function calcular(){
  const res=$c("#cmRes"); const o=opciones();
  if(!o.meses.length){ res.innerHTML=`<div class="cm-err">Elige al menos un mes.</div>`; return; }
  if(!o.clases.length){ res.innerHTML=`<div class="cm-err">Elige al menos una clase de movimiento.</div>`; return; }
  _doc=construir(_tmp,o);
  const al=Object.keys(_doc.alm).sort(); let pares=0; al.forEach(a=>pares+=Object.keys(_doc.alm[a]).length);
  const kb=Math.round(JSON.stringify(_doc).length/1024);
  const M=_doc.periodo.meses.length, N=M||1;
  const filas=al.map(a=>{ let t=0,np=0; for(const cat in _doc.alm[a]){ const v=_doc.alm[a][cat]; let s=0; for(let i=M-N;i<M;i++) s+=v[i]; if(s>0){t+=s;np++;} } return [a,np,t/N]; });
  res.innerHTML=`<div class="cm-ok"><b>${nf(al.length)}</b> almacenes · <b>${nf(pares)}</b> combinaciones almacén–material · ${nf(_doc.filas_usadas)} movimientos usados · ~${kb} KB</div>
   <table><thead><tr><th>Almacén</th><th class="r">Materiales con consumo (últimos ${N} m)</th><th class="r">Unidades/mes (suma de CPM)</th></tr></thead><tbody>
   ${filas.slice(0,12).map(r=>`<tr><td>${esc(r[0])}</td><td class="r">${nf(r[1])}</td><td class="r">${nf(r[2])}</td></tr>`).join("")}
   </tbody></table>${filas.length>12?`<p style="color:var(--muted,#5b6b82)">… y ${filas.length-12} almacenes más.</p>`:""}
   <div class="cm-row" style="justify-content:flex-end">
     <span id="cmTokBox" style="margin-right:auto;display:flex;gap:8px;align-items:center">${tokenHtml()}</span>
     <button class="cm-b o" id="cmDesc">Descargar JSON</button>
     <button class="cm-b o" id="cmApl">Usar solo en este equipo</button>
     <button class="cm-b" id="cmGuar">Guardar en el repo</button></div><div id="cmMsg"></div>`;
  $c("#cmDesc").onclick=()=>{ const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([JSON.stringify(_doc)],{type:"application/json"})); a.download=ARCHIVO; a.click(); };
  $c("#cmApl").onclick=()=>{ aplicar(_doc); $c("#cmMsg").innerHTML=`<div class="cm-ok">Aplicado en este equipo (se pierde al recargar si no se guarda en el repo).</div>`; };
  ligarToken(()=>{ repintarToken(); });
  const guardar=async()=>{
    const bt=$c("#cmGuar"), msg=$c("#cmMsg"); bt.disabled=true; msg.innerHTML="";
    if(!(window.NGC_API&&window.NGC_API.conectado())){ msg.innerHTML=`<div class="cm-def">Para guardar en el repo conecta primero el token; al verificarlo se guardará automáticamente.</div>`; bt.disabled=false; if(typeof ngcConectar==="function") ngcConectar(()=>{ repintarToken(); guardar(); }); return; }
    try{ await guardarRepo(_doc); aplicar(_doc); msg.innerHTML=`<div class="cm-ok">Guardado en el repo y aplicado. Los demás equipos lo verán al recargar (puede tardar ~1 min por el caché de GitHub Pages).</div>`; }
    catch(e){ msg.innerHTML=`<div class="cm-err">${esc(e.message||e)}</div>`; }
    bt.disabled=false;
  };
  $c("#cmGuar").onclick=guardar;
}

window.abrirConsumos=abrir;
window.consumoVentana=consumoVentana;
window.movimientosVentana=movimientosVentana;
window.consumosMensuales={nMeses,almacenes,serieMensual,periodoTxt,aplicar,construir,agregar,leerFilas,cargar:cargarRemoto,get doc(){return CONS;}};

/* arranque: espera a que DB exista y carga el archivo del repo */
(function esperar(n){
  if(typeof DB!=="undefined" && DB){ cargarRemoto(); return; }
  if(n>240) return; setTimeout(()=>esperar(n+1),500);
})(0);
})();

/* ===== Parámetros compartidos OR / Análisis: CPM (meses) nunca mayor a los meses cargados ===== */
(function(){
  window.TX_PARAMS = window.TX_PARAMS || {mCPM:null, mStk:null};
  window.txMesesCargados = function(){ try{ return (window.consumosMensuales&&consumosMensuales.doc)? consumosMensuales.doc.periodo.meses.length : 0; }catch(e){ return 0; } };
  // Devuelve el número de meses a usar: entero >=1 y, si hay consumos mensuales, <= meses cargados.
  window.txCpmMeses = function(n){
    let v=Math.round(+n); if(!isFinite(v)||v<1) v=1;
    const M=window.txMesesCargados(); return M? Math.min(v,M) : v;
  };
  // Umbral de excedente (meses de consumo): existencia por encima de este número de meses = excedente. Único valor para OR, Análisis y reportes.
  window.TX_UMBRAL_EXC = 3.5;
  window.txUmbralExc = function(){ return window.TX_UMBRAL_EXC; };
  // Stock objetivo en meses: entre 0.5 y 12.
  window.txStkMeses = function(n){ let v=parseFloat(n); if(!isFinite(v)||v<=0) v=1.5; return Math.min(12,Math.max(0.5,v)); };
})();

/* ---- Pacífico Golfo: definición oficial (jefa). Áreas del directorio + solo 4 almacenes de Oaxaca (+ Puerto Escondido, que viene en Acapulco). D041 siempre. ---- */
window.TX_GOLFO_AREAS=["chilpancingo","acapulco","morelos","puebla","tlaxcala","veracruz","cordoba","jalapa"];
window.TX_GOLFO_EXCL=["A0Y4","VM20"];   // CYCSA Puebla y Almacén Desmontaje: no cuentan para consumos
window.TX_GOLFO_OAX=["A09O","A09P","A09Q","A09R","A085"];   // Oaxaca I, Pinotepa, Oaxaca II, Huajuapan, Puerto Escondido
let _txGolfoC=null,_txGolfoK="";
function txGolfoSet(){
  const lst=(typeof almList==="function")?almList():[], k=lst.length+"|"+(lst[0]?.clave||"");
  if(_txGolfoC&&_txGolfoK===k) return _txGolfoC;
  const sn=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const st=new Set([(typeof DIST==="function")?DIST():"D041"]);
  for(const a of lst){ if(TX_GOLFO_EXCL.includes(a.clave)) continue; if(TX_GOLFO_AREAS.includes(sn(a.centro_desc||a.centro))||TX_GOLFO_OAX.includes(a.clave)) st.add(a.clave); }
  _txGolfoC=st; _txGolfoK=k; return st;
}
window.txGolfoSet=txGolfoSet;
window.txEsGolfo=a=>txGolfoSet().has(a);
// Almacenes distribuidores (fuera de Pacífico Golfo). No entran a los cálculos de excedente: se muestran como posible apoyo en Críticos.
const TX_DISTRIBUIDORES=["D007","D008","D011","D013","D021","D022","D032","D043"];   // La Perla, Viveros, Monterrey, Chihuahua, Guadalajara, Hermosillo, Celaya, Villahermosa
window.TX_DISTRIBUIDORES=TX_DISTRIBUIDORES;
window.txEsDistrib=a=>TX_DISTRIBUIDORES.includes(a);
