/* ============ INVENTARIO (D041 por área, con tarjetas) ============ */
const AREA_ICON={Herramientas:"🔧",Misceláneos:"🔩",Papelería:"📄",Cables:"🔌","Ropa y Calzado":"👔",Baja:"📦"};
const TODO="__TODO__";
let invSel=null, invSort={col:"exist",dir:-1};
let invAlmacenSel=null; // almacén elegido para consultar (null = aún no se ha elegido en esta sesión)

// existencia del distribuidor para un catálogo (null si no aparece)
function existDist(cat){ const e=DB.existencias[cat]; return e && DIST() in e ? e[DIST()] : null; }
// traslado del distribuidor (0 si no hay) — mismo centro
function trasDist(cat){ const t=DB.traslados&&DB.traslados[cat]; return t && DIST() in t ? t[DIST()] : 0; }
// tránsito PT del distribuidor (0 si no hay) — diferentes centros
function transitoPTDist(cat){ const t=DB.transitoPT&&DB.transitoPT[cat]; return t && DIST() in t ? t[DIST()] : 0; }
// lotes reales del distribuidor (lista, vacío si no hay) — usada por OR/Guías/Conteo, no tocar
function lotesDe(cat){ return (DB.lotes&&DB.lotes[cat])||[]; }
// lotes reales de CUALQUIER almacén (el TOTAL trae lote por almacén, no solo D041)
function lotesDeAlm(cat, alm){ return (DB.lotesTodos && DB.lotesTodos[cat] && DB.lotesTodos[cat][alm]) || []; }

// existencia/traslado en CUALQUIER almacén de la red (no solo el distribuidor)
function existEnAlm(cat, alm){ const e=DB.existencias[cat]; return e && alm in e ? e[alm] : null; }
// Traslados = mismo centro (Z03MMMTR_0004 · "Traspasos"; antes MB52 "TransyTras")
function trasEnAlm(cat, alm){ const t=DB.traslados&&DB.traslados[cat]; return t && alm in t ? t[alm] : 0; }
// Tránsito PT = diferentes centros (Z03MMMTR_0004 · "TransitoPT" — no existía en MB52)
function transitoPTEnAlm(cat, alm){ const t=DB.transitoPT&&DB.transitoPT[cat]; return t && alm in t ? t[alm] : 0; }

// Construye filas desde el MAESTRO para un área (o TODO), sobre el almacén seleccionado.
// Incluye materiales sin existencia (exist=null). Ubicación solo aplica al distribuidor D041; lotes aplican a cualquier almacén.
function matsArea(area){
  const alm = invAlmacenSel || DIST();
  const esDist = alm === DIST();
  const out=[];
  for(const [cat,m] of Object.entries(DB.materiales)){
    if(area!==TODO && (m.area||"")!==area) continue;
    out.push({cat,desc:m.desc||"",um:m.um||"",area:m.area||"Sin clasificar",ubic: esDist ? (m.ubic||"") : "",
              exist:existEnAlm(cat,alm),tras:trasEnAlm(cat,alm),transitoPt:transitoPTEnAlm(cat,alm),lotes: lotesDeAlm(cat,alm)});
  }
  return out;
}

function modInventario(){
  if(invAlmacenSel===null) return renderSelectorAlmacen();
  if(invSel===null) return renderAreasInv();
  return renderDetalleInv();
}

/* ---- Estilos del módulo (autocontenidos, prefijo ex-) ---- */
const EX_CSS = `
.ex{--ex-ink:var(--ink,#0f1b2d);--ex-mut:var(--muted,#5b6b80);--ex-pri:var(--primary,#0a4ea3);--ex-tint:#eaf1fb;--ex-hover:#f1f5fa;--ex-line:#e6ebf1;
    color:var(--ex-ink);animation:exIn .26s ease-out both}
.ex *{box-sizing:border-box}
@keyframes exIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes exFade{from{opacity:0}to{opacity:1}}
.ex-crumb{display:flex;align-items:center;gap:6px;margin:0 0 12px;font-size:12.5px;color:var(--ex-mut);flex-wrap:wrap}
.ex-crumb button{border:0;background:none;color:var(--ex-mut);padding:3px 7px;border-radius:6px;font-weight:500;transition:background .15s,color .15s}
.ex-crumb button:hover{background:var(--ex-tint);color:var(--ex-pri)}
.ex-crumb b{color:var(--ex-ink);font-weight:600;padding:3px 4px}
.ex-crumb .sep{opacity:.5}
.ex-head{margin:0 0 16px}
.ex-head h1{margin:0 0 3px;font-size:21px;font-weight:650;letter-spacing:-.3px}
.ex-head p{margin:0;color:var(--ex-mut);font-size:13px}
.ex-search{position:relative;margin-bottom:18px}
.ex-search svg{position:absolute;left:12px;top:50%;width:15px;height:15px;transform:translateY(-50%);stroke:var(--ex-mut);fill:none;stroke-width:2;stroke-linecap:round;pointer-events:none}
.ex-search input,.ex-input{width:100%;height:38px;padding:0 12px 0 35px;border:1px solid var(--ex-line);border-radius:9px;background:#fff;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s}
.ex-search input:focus,.ex-input:focus,.ex-sel:focus{outline:0;border-color:var(--ex-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
/* selector de almacén */
.ex-grp{margin:0 0 18px;animation:exFade .3s ease-out both}
.ex-grp-h{display:flex;align-items:center;gap:8px;font-size:11.5px;font-weight:600;color:var(--ex-mut);text-transform:uppercase;letter-spacing:.4px;margin:0 2px 8px}
.ex-grp-h i{font-style:normal;font-weight:500;letter-spacing:0;text-transform:none;opacity:.8}
.ex-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.ex-tile{position:relative;display:flex;flex-direction:column;gap:2px;text-align:left;padding:11px 13px;border:0;border-radius:10px;background:#fff;
    box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);transition:box-shadow .15s,background .15s,transform .15s;animation:exIn .28s ease-out both}
.ex-tile:hover:not(.off){background:var(--ex-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.ex-tile:active:not(.off){transform:scale(.99)}
.ex-tile:focus-visible{outline:2px solid var(--ex-pri);outline-offset:2px}
.ex-tile .k{font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:14px;color:var(--ex-ink)}
.ex-tile .n{font-size:12.5px;color:var(--ex-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ex-tile .b{position:absolute;top:10px;right:11px;font-size:10.5px;font-weight:600;border-radius:99px;padding:1px 8px;background:#eef1f5;color:var(--ex-mut)}
.ex-tile.dist{background:var(--ex-pri);box-shadow:0 2px 8px rgba(10,78,163,.28)}
.ex-tile.dist .k,.ex-tile.dist .n{color:#fff}.ex-tile.dist .n{opacity:.85}
.ex-tile.dist .b{background:rgba(255,255,255,.18);color:#fff}
.ex-tile.dist:hover{background:#0b5fc4}
.ex-tile.off{cursor:not-allowed;opacity:.6;background:#fafbfd}
.ex-tile .fav{position:absolute;top:6px;right:7px;width:24px;height:24px;display:grid;place-items:center;border-radius:6px;font-size:16px;line-height:1;
  color:#a9b4c3;cursor:pointer;transition:color .12s,background .12s,transform .12s}
.ex-tile .fav:hover{color:#e0a526;background:rgba(224,165,38,.14)}
.ex-tile .fav.on{color:#e0a526}
.ex-tile .fav:active{transform:scale(.85)}
.ex-tile.dist .fav{color:rgba(255,255,255,.65)}.ex-tile.dist .fav.on,.ex-tile.dist .fav:hover{color:#ffd45e}
.ex-tile:has(.fav) .b{right:36px}
.ex-tile:has(.fav) .n{padding-right:22px}
.ex-grp-h .ex-sub{font-weight:500;text-transform:none;letter-spacing:0;opacity:.75}
.ex-grp.fav-grp .ex-grp-h{color:#9a6b00}

.ex-tile.off .b{background:#fdf1de;color:#8a5200}
.ex-empty{padding:36px 10px;text-align:center;color:var(--ex-mut)}
.ex-note{margin:6px 0 0;padding:9px 13px;border-radius:9px;background:#fbf4e6;color:#6b4400;font-size:12.5px;box-shadow:inset 0 0 0 1px rgba(180,83,9,.2)}
/* áreas */
.ex-areas{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.ex-area{position:relative;display:grid;grid-template-columns:38px 1fr;column-gap:12px;row-gap:2px;align-content:start;text-align:left;padding:14px;border:0;border-radius:11px;
    background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);cursor:pointer;transition:box-shadow .15s,background .15s;animation:exIn .3s ease-out both}
.ex-area:hover{background:var(--ex-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.ex-area:focus-visible{outline:2px solid var(--ex-pri);outline-offset:2px}
.ex-area .ic{grid-row:1 / span 3;width:38px;height:38px;border-radius:9px;background:var(--ex-tint);color:var(--ex-pri);display:grid;place-items:center;transition:background .15s,color .15s}
.ex-area:hover .ic{background:var(--ex-pri);color:#fff}
.ex-area .ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.ex-area .an{font-weight:600;font-size:14px}
.ex-area .big{font-size:20px;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:-.3px;line-height:1.2}
.ex-area .big small{font-size:11.5px;font-weight:500;color:var(--ex-mut);letter-spacing:0;margin-left:5px}
.ex-area .bar{grid-column:2;height:3px;border-radius:3px;background:#e9eef4;overflow:hidden;margin-top:6px}
.ex-area .bar i{display:block;height:100%;background:var(--ex-pri);border-radius:3px;width:0;animation:exBar .7s .15s ease-out forwards}
@keyframes exBar{to{width:var(--w)}}
.ex-area .ae{grid-column:2;font-size:11.5px;color:var(--ex-mut)}
.ex-area .xl{position:absolute;top:10px;right:10px;border:0;border-radius:6px;background:transparent;color:var(--ex-mut);font-size:11.5px;font-weight:600;padding:3px 8px;opacity:0;transition:opacity .15s,background .15s,color .15s}
.ex-area:hover .xl,.ex-area:focus-within .xl{opacity:1}
.ex-area .xl:hover{background:var(--ex-tint);color:var(--ex-pri)}
@media (hover:none){.ex-area .xl{opacity:1}}
.ex-area.all{grid-column:1 / -1}
/* detalle */
.ex-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
.ex-bar .ex-search{flex:1 1 240px;margin:0;min-width:200px}
.ex-sel{height:38px;padding:0 10px;border:1px solid var(--ex-line);border-radius:9px;background:#fff;font:inherit;color:inherit}
.ex-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}
.ex-chip{position:relative;cursor:pointer;user-select:none}
.ex-chip input{position:absolute;opacity:0;pointer-events:none}
.ex-chip span{display:inline-block;padding:5px 11px;border-radius:99px;background:#fff;color:var(--ex-mut);font-size:12.5px;font-weight:500;
    box-shadow:0 0 0 1px rgba(15,27,45,.09);transition:background .15s,color .15s,box-shadow .15s}
.ex-chip:hover span{color:var(--ex-ink)}
.ex-chip input:checked+span{background:var(--ex-tint);color:var(--ex-pri);box-shadow:0 0 0 1px rgba(10,78,163,.35);font-weight:600}
.ex-chip input:focus-visible+span{outline:2px solid var(--ex-pri);outline-offset:2px}
.ex-act{display:flex;gap:6px;margin-left:auto}
.ex-btn{height:34px;padding:0 12px;border:0;border-radius:8px;background:#fff;color:var(--ex-ink);font-weight:600;font-size:12.5px;box-shadow:0 0 0 1px rgba(15,27,45,.1);transition:background .15s,color .15s,box-shadow .15s}
.ex-btn:hover{background:var(--ex-tint);color:var(--ex-pri);box-shadow:0 0 0 1px rgba(10,78,163,.3)}
.ex-btn.pri{background:var(--ex-pri);color:#fff;box-shadow:none}.ex-btn.pri:hover{background:#073a7a;color:#fff}
.ex-card{background:#fff;border-radius:12px;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);overflow:hidden}
.ex-card-h{display:flex;align-items:center;gap:10px;padding:11px 16px}
.ex-card-h h2{margin:0;font-size:14.5px;font-weight:600}
.ex-tag{font-size:11px;font-weight:600;border-radius:99px;padding:2px 9px;background:var(--ex-tint);color:var(--ex-pri)}
.ex-cnt{margin-left:auto;font-size:12px;color:var(--ex-mut);font-variant-numeric:tabular-nums}
.ex-scroll{max-height:calc(100vh - 330px);min-height:180px;overflow:auto}
#invTable{border-collapse:separate;border-spacing:0}
#invTable th{background:#f8fafc;font-size:11px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;color:var(--ex-mut);padding:8px 14px;border-bottom:1px solid #edf1f6;cursor:pointer;position:sticky;top:0;z-index:1;transition:color .15s}
#invTable th:hover{color:var(--ex-pri)}
#invTable th.sorted::after{content:attr(data-d);margin-left:5px;color:var(--ex-pri)}
#invTable td{padding:8px 14px;border-bottom:1px solid #f1f4f8;font-size:13px}
#invTable tbody tr.row{transition:background .12s}
#invTable tbody tr.row:hover{background:var(--ex-hover)}
#invTable tbody.fade tr.row{animation:exFade .22s ease-out both}
#invTable td.cat{font-weight:600;color:var(--ex-pri);font-variant-numeric:tabular-nums}
#invTable .stk{font-weight:650}
.lote-badge{border:0;background:#fdf1de;color:#8a5200;font-weight:600;border-radius:99px;padding:1px 9px;margin-left:8px;font-size:11px;transition:background .15s}
.lote-badge:hover{background:#fae3bd}
.lote-badge i{display:inline-block;font-style:normal;transition:transform .2s;margin-left:3px}
.lote-badge.open i{transform:rotate(180deg)}
#invTable tr.lotes-row > td{padding:0;border-bottom:1px solid #f1f4f8;background:#fffaf3}
.lotes-in{overflow:hidden;animation:exOpen .22s ease-out both}
.lotes-in.closing{animation:exClose .16s ease-in both}
@keyframes exOpen{from{opacity:0;max-height:0}to{opacity:1;max-height:600px}}
@keyframes exClose{from{opacity:1;max-height:600px}to{opacity:0;max-height:0}}
.lotes-sub{width:100%;border-collapse:collapse;table-layout:fixed}
#invTable .lotes-sub th{position:static;background:transparent;color:#8a5200;font-size:10.5px;padding:7px 14px 4px;border-bottom:0;cursor:default;text-align:left}
#invTable .lotes-sub td{padding:4px 14px;border-bottom:0;font-size:12.5px}
#invTable .lotes-sub th:first-child,#invTable .lotes-sub td:first-child{padding-left:34px;width:auto}
#invTable .lotes-sub th:not(:first-child),#invTable .lotes-sub td:not(:first-child){width:130px;text-align:right}
#invTable .lotes-sub tbody tr:last-child td{padding-bottom:9px}
@media (prefers-reduced-motion:reduce){.ex,.ex *{animation:none !important;transition:none !important}.ex-area .bar i{width:var(--w)}}
@media (max-width:640px){.ex-act{margin-left:0;width:100%}.ex-area{grid-column:auto}}
`;
const EX_ICON={
  Herramientas:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.1-.6-.6-2.1z"/>',
  "Misceláneos":'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  "Papelería":'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h5M9.5 16h5"/>',
  Cables:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
  "Ropa y Calzado":'<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  Baja:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  [TODO]:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'
};
// Almacenes que Iván pidió tener visibles en el selector aunque el TOTAL aún no traiga sus existencias.
// Apenas el TOTAL incluya datos de alguno, se habilita solo.
const EX_ALMACENES_EXTRA=["A08N","A08P","A08W","A08U","A08Q","A0TA","A0AL","A0CD","A08O","A08S","A08R"];
function _exCss(){ if(document.getElementById("exStyle")) return; const s=document.createElement("style"); s.id="exStyle"; s.textContent=EX_CSS; document.head.appendChild(s); }
const _exEsc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const _exSearchSvg='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

/* ---- Favoritos y usados recientemente (solo en este equipo) ---- */
const EX_FAV_KEY="ex_alm_fav_v1", EX_USO_KEY="ex_alm_uso_v1";
function _exFavGet(){ try{ const a=JSON.parse(localStorage.getItem(EX_FAV_KEY)||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function _exFavToggle(c){ const a=_exFavGet(), i=a.indexOf(c); if(i>=0) a.splice(i,1); else a.push(c); try{ localStorage.setItem(EX_FAV_KEY,JSON.stringify(a)); }catch(e){} }
function _exUsoGet(){ try{ return JSON.parse(localStorage.getItem(EX_USO_KEY)||"{}")||{}; }catch(e){ return {}; } }
function _exUsoReg(c){ const u=_exUsoGet(); u[c]={n:((u[c]&&u[c].n)||0)+1,t:Date.now()}; try{ localStorage.setItem(EX_USO_KEY,JSON.stringify(u)); }catch(e){} }
function _exRecientes(valid,max){ const u=_exUsoGet(); return Object.keys(u).filter(c=>valid.has(c)).sort((a,b)=>u[b].t-u[a].t).slice(0,max); }

/* ---- Pantalla de selección de almacén ---- */
function renderSelectorAlmacen(qPrev){
  _exCss();
  $("#backBtn").onclick=mostrarMenu;
  const conData=almacenesConExistencia();
  const dir=DB.directorio.almacenes||{};
  const vis=new Set(Object.keys(dir).filter(c=>c===DIST()||conData.has(c)));
  const extras=EX_ALMACENES_EXTRA.filter(c=>dir[c]);
  const todos=[...new Set([...vis,...extras])];
  const nData=[...vis].length, sinData=extras.filter(c=>!vis.has(c));
  // agrupar por centro; el distribuidor va solo, primero
  const grupos={};
  todos.filter(c=>c!==DIST()).forEach(c=>{ const i=dir[c]; const g=i.centro_desc||i.centro||"Otros"; (grupos[g]||=[]).push(c); });
  const nombresG=Object.keys(grupos).sort((a,b)=>a.localeCompare(b,"es"));
  const favs=_exFavGet().filter(c=>vis.has(c));
  const recs=_exRecientes(vis,6).filter(c=>!favs.includes(c)).slice(0,5);
  const tile=(c,delay)=>{
    const i=dir[c]||{}, esD=c===DIST(), off=!vis.has(c), esFav=favs.includes(c);
    return `<button class="ex-tile ${esD?'dist':''} ${off?'off':''}" data-alm="${c}" ${off?'aria-disabled="true" title="Aún no hay existencias de este almacén en el TOTAL cargado"':''} style="animation-delay:${delay}ms">
      ${off?'':`<span class="fav ${esFav?'on':''}" role="button" tabindex="0" data-fav="${c}" title="${esFav?'Quitar de favoritos':'Marcar como favorito'}" aria-label="${esFav?'Quitar de favoritos':'Marcar como favorito'}">${esFav?'★':'☆'}</span>`}
      ${esD?'<span class="b">Distribuidor</span>':(off?'<span class="b">Sin datos</span>':'')}
      <span class="k">${_exEsc(c)}</span><span class="n">${_exEsc(i.desc||c)}</span></button>`;
  };
  let d=0, html="";
  const sec=(cls,tit,sub,lista)=> lista.length? `<div class="ex-grp ${cls}"><div class="ex-grp-h">${tit} <i>${lista.length}</i>${sub?` <span class="ex-sub">· ${sub}</span>`:""}</div><div class="ex-tiles">${lista.map((c,k)=>tile(c,k*14)).join("")}</div></div>` : "";
  html+=sec("fav-grp","★ Favoritos","toca la estrella de un almacén para quitarlo",favs);
  html+=sec("rec-grp","Usados recientemente","",recs);
  if(vis.has(DIST())) html+=`<div class="ex-grp" data-g="Distribuidor"><div class="ex-grp-h">Distribuidor</div><div class="ex-tiles">${tile(DIST(),0)}</div></div>`;
  nombresG.forEach(g=>{
    const items=grupos[g].sort();
    html+=`<div class="ex-grp"><div class="ex-grp-h">${_exEsc(g)} <i>${items.length}</i></div><div class="ex-tiles">${items.map(c=>tile(c,Math.min(d++,24)*14)).join("")}</div></div>`;
  });
  $("#moduleView").innerHTML=`<div class="ex">
    <div class="ex-head"><h1>Existencias</h1>
      <p>¿Qué almacén quieres consultar? · ${nData} con datos en el TOTAL cargado${sinData.length?` · ${sinData.length} sin datos todavía`:""}${favs.length?"":" · marca ☆ para tener tus favoritos arriba"}</p></div>
    <div class="ex-search">${_exSearchSvg}<input type="search" id="almSearch" placeholder="Buscar almacén por clave, nombre o centro" autocomplete="off"></div>
    <div id="almGrid">${html}</div>
    ${sinData.length?`<div class="ex-note">Los almacenes marcados «Sin datos» están en el directorio, pero el TOTAL cargado no trae sus existencias. Se habilitan solos en cuanto el TOTAL los incluya.</div>`:""}
  </div>`;
  const grid=$("#almGrid");
  $("#almSearch").oninput=()=>{
    const q=($("#almSearch").value||"").trim().toLowerCase();
    grid.querySelectorAll(".ex-tile").forEach(el=>{
      const c=el.dataset.alm, i=dir[c]||{};
      const m=!q||c.toLowerCase().includes(q)||(i.desc||"").toLowerCase().includes(q)||(i.centro_desc||"").toLowerCase().includes(q)||(i.centro||"").toLowerCase().includes(q);
      el.style.display=m?"":"none";
    });
    grid.querySelectorAll(".ex-grp").forEach(g=>{ g.style.display=[...g.querySelectorAll(".ex-tile")].some(t=>t.style.display!=="none")?"":"none"; });
  };
  const _favClick=(ev,star)=>{ ev.preventDefault(); ev.stopPropagation(); _exFavToggle(star.dataset.fav); renderSelectorAlmacen(($("#almSearch")||{}).value||""); };
  grid.querySelectorAll(".fav").forEach(st=>{ st.onclick=ev=>_favClick(ev,st); st.onkeydown=ev=>{ if(ev.key==="Enter"||ev.key===" ") _favClick(ev,st); }; });
  grid.querySelectorAll(".ex-tile").forEach(el=>{
    el.onclick=()=>{ if(el.classList.contains("off")) return; _exUsoReg(el.dataset.alm); invAlmacenSel=el.dataset.alm; invSel=null; invSort={col:"exist",dir:-1}; (window.conCarga||((f)=>f()))(modInventario,"Cargando áreas",el.dataset.alm); window.scrollTo(0,0); };
  });
  if(qPrev){ $("#almSearch").value=qPrev; $("#almSearch").oninput(); }
  if(!qPrev && !/Mobi|Android/i.test(navigator.userAgent||"")) $("#almSearch").focus();
}

/* ---- Pantalla de tarjetas de área ---- */
function renderAreasInv(){
  _exCss();
  $("#backBtn").onclick=mostrarMenu; // "Módulos" siempre regresa directo al menú; para un paso atrás está "‹ Cambiar almacén"
  const alm=invAlmacenSel||DIST();
  const esDist=alm===DIST();
  const almInfo=DB.directorio.almacenes[alm]||{};
  const tot={}, conx={};
  for(const [cat,m] of Object.entries(DB.materiales)){
    const a=m.area||"Sin clasificar"; tot[a]=(tot[a]||0)+1;
    if(existEnAlm(cat,alm)!==null) conx[a]=(conx[a]||0)+1;
  }
  const totalConx=Object.values(conx).reduce((s,n)=>s+n,0);
  const totalMaestro=Object.keys(DB.materiales).length;
  const card=(a,i,todo)=>{
    const n=todo?totalConx:(conx[a]||0), t=todo?totalMaestro:(tot[a]||0), pct=t?Math.max(n?2:0,Math.round(n/t*100)):0;
    return `<div class="ex-area ${todo?'all':''}" data-a="${_exEsc(a)}" role="button" tabindex="0" style="animation-delay:${i*35}ms">
      <div class="ic"><svg viewBox="0 0 24 24">${EX_ICON[a]||EX_ICON.Baja}</svg></div>
      <div class="an">${todo?"Todo el inventario":_exEsc(a)}</div>
      <div class="big">${nfmt(n)}<small>con existencia</small></div>
      <div class="bar"><i style="--w:${pct}%"></i></div>
      <div class="ae">de ${nfmt(t)} catálogo${t===1?"":"s"} en total</div>
      <button class="xl" data-exp="${_exEsc(a)}">⬇ ${todo?"Exportar…":"Excel"}</button></div>`;
  };
  $("#moduleView").innerHTML=`<div class="ex">
    <div class="ex-crumb"><button id="invCambiarAlm">‹ Almacenes</button><span class="sep">/</span><b>${_exEsc(alm)}${esDist?" · Distribuidor":""}</b></div>
    <div class="ex-head"><h1>${_exEsc(almInfo.desc||alm)}</h1>
      <p>${_exEsc(alm)}${almInfo.centro_desc?" · "+_exEsc(almInfo.centro_desc):""} · Elige un área para consultar, contar o exportar.</p></div>
    <div class="ex-areas">${AREAS.map((a,i)=>card(a,i,false)).join("")}${card(TODO,AREAS.length,true)}</div></div>`;
  $("#invCambiarAlm").onclick=()=>{ invAlmacenSel=null; modInventario(); window.scrollTo(0,0); };
  const abrir=c=>{ invSel=c.dataset.a; invSort={col:"exist",dir:-1}; (window.conCarga||((f)=>f()))(renderDetalleInv,"Cargando existencias",(typeof invAlmacenSel==="string"?invAlmacenSel+" · ":"")+c.dataset.a); window.scrollTo(0,0); };
  $("#moduleView").querySelectorAll(".ex-area").forEach(c=>{
    c.onclick=()=>abrir(c);
    c.onkeydown=e=>{ if(e.target===c&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); abrir(c); } };
  });
  $("#moduleView").querySelectorAll(".xl").forEach(b=> b.onclick=(ev)=>{ ev.stopPropagation();
    const a=b.dataset.exp; if(a===TODO) abrirModalExp(); else exportarArea(a,false); });
}

/* ---- Detalle de un área ---- */
function renderDetalleInv(){
  _exCss();
  const esTodo=invSel===TODO, label=esTodo?"Todo el inventario":invSel;
  $("#backBtn").onclick=mostrarMenu;
  const alm=invAlmacenSel||DIST(), almInfo=DB.directorio.almacenes[alm]||{};
  const base=matsArea(invSel);
  const ubis=[...new Set(base.map(m=>m.ubic).filter(Boolean))].sort();
  const areasEnTodo=esTodo?[...new Set(base.map(m=>m.area).filter(Boolean))].sort():[];
  const chip=(id,txt,chk,title)=>`<label class="ex-chip" ${title?`title="${title}"`:""}><input type="checkbox" id="${id}" ${chk?"checked":""}><span>${txt}</span></label>`;
  $("#moduleView").innerHTML=`<div class="ex">
    <div class="ex-crumb"><button id="invCambiarAlm2">‹ Almacenes</button><span class="sep">/</span><button id="invVolver">${_exEsc(alm)}</button><span class="sep">/</span><b>${_exEsc(label)}</b></div>
    <div class="ex-bar">
      <div class="ex-search">${_exSearchSvg}<input type="search" id="invSearch" placeholder="Buscar catálogo o descripción" autocomplete="off"></div>
      ${esTodo
        ? `<select class="ex-sel" id="invArea"><option value="">Todas las áreas</option>${areasEnTodo.map(a=>`<option>${_exEsc(a)}</option>`).join("")}</select>`
        : `<select class="ex-sel" id="invUbi"><option value="">Todas las ubicaciones</option>${ubis.map(u=>`<option>${_exEsc(u)}</option>`).join("")}</select>`}
      <div class="ex-act"><button class="ex-btn" id="invConteo">🖨 Lista de conteo</button><button class="ex-btn pri" id="invExport">⬇ Exportar Excel</button></div>
    </div>
    <div class="ex-chips">
      ${chip("invCeros","Ocultar sin existencia",true)}
      ${chip("invTras","Con traslado",false,"Marca los dos para ver los que tengan cualquiera de los dos")}
      ${chip("invTransito","Con tránsito PT",false,"Marca los dos para ver los que tengan cualquiera de los dos")}
      ${chip("invLotes","Con lotes",false)}
      ${chip("invLotesCeros","Ocultar lotes en 0",true)}
    </div>
    <div class="ex-card"><div class="ex-card-h">
      <h2>${_exEsc(label)}</h2><span class="ex-tag">${_exEsc(alm)}</span><span class="ex-cnt" id="invCount"></span></div>
      <div class="ex-scroll"><table id="invTable"></table></div></div></div>`;
  $("#invCambiarAlm2").onclick=()=>{ invAlmacenSel=null; invSel=null; modInventario(); window.scrollTo(0,0); };
  $("#invVolver").onclick=()=>{ invSel=null; modInventario(); window.scrollTo(0,0); };
  let _invT; $("#invSearch").oninput=()=>{ clearTimeout(_invT); _invT=setTimeout(()=>pintarInv(false),220); };
  if(esTodo) $("#invArea").onchange=()=>pintarInv(true); else $("#invUbi").onchange=()=>pintarInv(true);
  ["invCeros","invTras","invTransito","invLotes","invLotesCeros"].forEach(id=>$("#"+id).onchange=()=>pintarInv(true));
  $("#invExport").onclick=()=> exportarFiltrado();
  $("#invConteo").onclick=()=> imprimirConteo();
  pintarInv(true);
}

// aplica los filtros del detalle a las filas del área actual
function filasInv(){
  const q=($("#invSearch")?.value||"").trim().toLowerCase();
  const ceros=$("#invCeros")?.checked;
  const soloTras=$("#invTras")?.checked;
  const soloTransito=$("#invTransito")?.checked;
  const ubiSel=$("#invUbi")?.value||"";
  const areaSel=$("#invArea")?.value||"";
  let rows=matsArea(invSel).filter(m=>{
    if(q && !(m.cat.toLowerCase().includes(q)||m.desc.toLowerCase().includes(q))) return false;
    if(ubiSel && m.ubic!==ubiSel) return false;
    if(areaSel && m.area!==areaSel) return false;
    if(ceros && !(m.exist!==null && m.exist>0)) return false;
    // Traslado y Tránsito PT se combinan con OR: si marcas los dos, ves lo que tenga cualquiera de los dos
    // (no exige que un mismo catálogo tenga ambos a la vez).
    if(soloTras || soloTransito){
      const pasaTras = soloTras && m.tras>0;
      const pasaTransito = soloTransito && m.transitoPt>0;
      if(!(pasaTras || pasaTransito)) return false;
    }
    if($("#invLotes")?.checked && !(m.lotes&&m.lotes.length>0)) return false;
    return true;
  });
  rows.sort((a,b)=>{const c=invSort.col,k=invSort.dir;
    if(c==="exist") return ((a.exist??-1)-(b.exist??-1))*k;
    if(c==="tras") return ((a.tras||0)-(b.tras||0))*k;
    if(c==="transitoPt") return ((a.transitoPt||0)-(b.transitoPt||0))*k;
    return String(a[c]||"").localeCompare(String(b[c]||""))*k;});
  return rows;
}
function pintarInv(animar){
  const esTodo=invSel===TODO, rows=filasInv();
  const esDist=(invAlmacenSel||DIST())===DIST();
  const conx=rows.filter(r=>r.exist!==null&&r.exist>0).length;
  $("#invCount").textContent=`${nfmt(rows.length)} materiales · ${nfmt(conx)} con existencia`;
  const colUbic = esDist ? `<th data-c="ubic">Ubicación</th>` : "";
  const cols=esTodo
    ? `<th data-c="cat">Catálogo</th><th data-c="desc">Descripción</th><th data-c="area">Área</th>${colUbic}<th data-c="exist" class="r">Existencia</th><th data-c="tras" class="r">Traslado</th><th data-c="transitoPt" class="r">Tránsito PT</th>`
    : `<th data-c="cat">Catálogo</th><th data-c="desc">Descripción</th><th data-c="um">U.M.</th>${colUbic}<th data-c="exist" class="r">Existencia</th><th data-c="tras" class="r">Traslado</th><th data-c="transitoPt" class="r">Tránsito PT</th>`;
  const ncols = (esDist?6:5)+1;
  // Render por tandas: miles de filas de golpe tumban el navegador del celular. Se pintan 120 y el resto al hacer scroll.
  const ocultarLotesCeros = $("#invLotesCeros")?.checked;
  const filaHtml = r=>{
      const ex = r.exist===null ? `<span style="color:var(--zero);font-style:italic">—</span>`
                : `<span class="stk ${stkClass(r.exist)}">${nfmt(r.exist)}</span>`;
      const tr = r.tras>0 ? `<span class="stk tras">${nfmt(r.tras)}</span>` : `<span style="color:var(--zero)">—</span>`;
      const tp = r.transitoPt>0 ? `<span class="stk tras">${nfmt(r.transitoPt)}</span>` : `<span style="color:var(--zero)">—</span>`;
      const lotesVisibles = ocultarLotesCeros
        ? (r.lotes||[]).filter(l=> (l.lib>0) || (l.tras>0) || (l.transitoPt>0))
        : (r.lotes||[]);
      const tieneLotes = lotesVisibles.length>0;
      const badge = tieneLotes ? ` <button type="button" class="lote-badge" data-lt="${r.cat}">${lotesVisibles.length} lote${lotesVisibles.length>1?'s':''}<i>▾</i></button>` : "";
      const tdUbic = esDist ? `<td>${r.ubic||"—"}</td>` : "";
      const main = esTodo
        ? `<tr class="row"><td class="cat num">${r.cat}</td><td class="desc">${r.desc||"—"}${badge}</td>
             <td><span class="area-tag">${r.area||"—"}</span></td>${tdUbic}
             <td class="r">${ex} <small style="color:var(--muted)">${r.um}</small></td><td class="r">${tr}</td><td class="r">${tp}</td></tr>`
        : `<tr class="row"><td class="cat num">${r.cat}</td><td class="desc">${r.desc||"—"}${badge}</td>
             <td>${r.um||"—"}</td>${tdUbic}
             <td class="r">${ex} <small style="color:var(--muted)">${r.um}</small></td><td class="r">${tr}</td><td class="r">${tp}</td></tr>`;
      const filaLotes = tieneLotes
        ? `<tr class="lotes-row" id="lt-${r.cat}" hidden><td colspan="${ncols}"><div class="lotes-in">
             <table class="lotes-sub"><thead><tr><th>Lote</th><th class="r">Libre</th><th class="r">Traslado</th><th class="r">Tránsito PT</th></tr></thead>
             <tbody>${lotesVisibles.map(l=>`<tr><td class="num">${l.lote}</td><td class="r num">${nfmt(l.lib)}</td>
               <td class="r num" style="color:var(--low)">${nfmt(l.tras||0)}</td>
               <td class="r num" style="color:var(--low)">${nfmt(l.transitoPt||0)}</td></tr>`).join("")}</tbody></table></div></td></tr>`
        : "";
      return main+filaLotes;
  };
  const LOTE=120; let pintadas=0;
  if(window._invObs){ try{window._invObs.disconnect();}catch(e){} window._invObs=null; }
  $("#invTable").innerHTML=`<thead><tr>${cols}</tr></thead><tbody class="${animar?"fade":""}"></tbody>`;
  const tb=$("#invTable").querySelector("tbody");
  if(!rows.length){ tb.innerHTML=`<tr><td colspan="${ncols}" class="empty">Sin coincidencias.</td></tr>`; }
  const pintarMas=()=>{
    const ant=tb.querySelector(".inv-mas"); if(ant) ant.remove();
    const fin=Math.min(rows.length,pintadas+LOTE);
    let h=""; for(let i=pintadas;i<fin;i++) h+=filaHtml(rows[i]);
    pintadas=fin; tb.insertAdjacentHTML("beforeend",h);
    if(pintadas<rows.length){
      tb.insertAdjacentHTML("beforeend",`<tr class="inv-mas"><td colspan="${ncols}" style="text-align:center;padding:14px"><button type="button" class="btn" id="invMasBtn">Mostrar más · quedan ${nfmt(rows.length-pintadas)}</button></td></tr>`);
      const btn=$("#invMasBtn"); btn.onclick=pintarMas;
      if("IntersectionObserver" in window){
        window._invObs=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ window._invObs.disconnect(); pintarMas(); } },{rootMargin:"600px"});
        window._invObs.observe(btn);
      }
    }
  };
  if(rows.length) pintarMas();
  $("#invTable").querySelectorAll("th[data-c]").forEach(th=>{ if(th.dataset.c===invSort.col){ th.classList.add("sorted"); th.dataset.d=invSort.dir>0?"↑":"↓"; } });
  $("#invTable").querySelectorAll("th[data-c]").forEach(th=> th.onclick=()=>{
    const c=th.dataset.c; invSort={col:c,dir:invSort.col===c?-invSort.dir:(c==="exist"||c==="tras"||c==="transitoPt"?-1:1)}; pintarInv(true); });
  $("#invTable").onclick=(ev)=>{
    const b=ev.target.closest(".lote-badge"); if(!b) return;
    const row=document.getElementById("lt-"+b.dataset.lt); if(!row) return;
    const inn=row.querySelector(".lotes-in");
    if(row.hidden){ row.hidden=false; inn.classList.remove("closing"); b.classList.add("open"); }
    else { inn.classList.add("closing"); b.classList.remove("open"); setTimeout(()=>{ if(inn.classList.contains("closing")) row.hidden=true; },160); } };
}

/* ---- Exportaciones de Inventario ---- */
function fechaTag(){ return new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'2-digit',year:'numeric'}).replace(/\//g,'-'); }
function expFilas(mats){
  const aoa=[["Área","Catálogo","Descripción","U.M.","Ubicación","Existencia "+(invAlmacenSel||DIST()),"Traslado","Tránsito PT","Lote"]];
  mats.forEach(m=>{
    aoa.push([m.area,m.cat,m.desc,m.um,m.ubic, m.exist===null?"":m.exist, m.tras||0, m.transitoPt||0, ""]);
    if(m.lotes && m.lotes.length){
      m.lotes.forEach(l=> aoa.push(["","  ↳ lote","","","", l.lib, l.tras||0, l.transitoPt||0, l.lote]));
    }
  });
  return aoa;
}

// export directo de un área (desde la tarjeta)
function exportarArea(area,soloExist){
  let mats=matsArea(area); if(soloExist) mats=mats.filter(m=>m.exist!==null&&m.exist>0);
  if(!mats.length){ alert("No hay materiales para exportar en "+area); return; }
  mats.sort((a,b)=>(b.exist??-1)-(a.exist??-1));
  descargarXLSX(expFilas(mats), (area===TODO?"Todo":area).substring(0,28), `Inventario_${invAlmacenSel||DIST()}_${area===TODO?"Todo":area.replace(/ /g,"_")}_${fechaTag()}`);
}
// export del detalle respetando filtros actuales
function exportarFiltrado(){
  const mats=filasInv(); if(!mats.length){ alert("No hay materiales con los filtros actuales."); return; }
  const nom=invSel===TODO?"Todo":invSel.replace(/ /g,"_");
  descargarXLSX(expFilas(mats), (invSel===TODO?"Todo":invSel).substring(0,28), `Inventario_${invAlmacenSel||DIST()}_${nom}_${fechaTag()}`);
}

/* ---- Modal de exportación multi-área ---- */
function abrirModalExp(){
  $("#expAreas").innerHTML=AREAS.map(a=>`<label><input type="checkbox" data-a="${a}" checked> ${a}</label>`).join("");
  $("#expSoloExist").checked=true;
  $("#expModal").classList.add("on");
}
function cerrarModalExp(){ $("#expModal").classList.remove("on"); }
$("#expCancel").onclick=cerrarModalExp;
$("#expAll").onclick=()=>{ const cbs=$("#expAreas").querySelectorAll("input"); const any=[...cbs].some(c=>!c.checked); cbs.forEach(c=>c.checked=any); };
$("#expGo").onclick=()=>{
  const sel=[...$("#expAreas").querySelectorAll("input:checked")].map(c=>c.dataset.a);
  if(!sel.length){ alert("Selecciona al menos un área."); return; }
  const soloExist=$("#expSoloExist").checked;
  let mats=[]; sel.forEach(a=>{ mats=mats.concat(matsArea(a)); });
  if(soloExist) mats=mats.filter(m=>m.exist!==null&&m.exist>0);
  if(!mats.length){ alert("No hay materiales con esos criterios."); return; }
  mats.sort((a,b)=> a.area===b.area ? (b.exist??-1)-(a.exist??-1) : a.area.localeCompare(b.area));
  const nom=sel.length===AREAS.length?"Todo":sel.join("_").substring(0,28);
  descargarXLSX(expFilas(mats), "Inventario", `Inventario_${invAlmacenSel||DIST()}_${nom}_${fechaTag()}`);
  cerrarModalExp();
};

/* ---- Modal de ubicaciones para conteo ---- */
function imprimirConteo(){
  const mats=filasInv();
  if(!mats.length){ alert("No hay materiales con los filtros actuales."); return; }
  // agrupar por ubicación
  const grupos={};
  mats.forEach(m=>{ const u=m.ubic||"Sin asignar"; (grupos[u] ||= []).push(m); });
  const ubis=Object.keys(grupos).sort();
  if(ubis.length===1){
    // si solo hay una ubicación, imprimir directo
    _generarImpresion(grupos, ubis);
    return;
  }
  // modal de selección
  const modal=document.createElement("div"); modal.className="modal on"; modal.id="conteoModal";
  modal.innerHTML=`<div class="modal-box">
    <h3>🖨 Lista de conteo — Elegir ubicaciones</h3>
    <div class="modal-body">
      <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:7px;text-transform:uppercase;letter-spacing:.4px">
        Ubicaciones disponibles
        <button class="linkish" id="cntAll" style="float:right;text-transform:none;letter-spacing:0">Todas / ninguna</button>
      </div>
      <div style="display:grid;gap:5px;max-height:240px;overflow-y:auto" id="cntChecks">
        ${ubis.map(u=>`<label style="display:flex;align-items:center;gap:7px;font-size:13px;padding:5px 8px;border-radius:7px;background:#f7f9fc;border:1px solid var(--line);cursor:pointer">
          <input type="checkbox" data-u="${u}" checked>
          <span><b>${u}</b> <span style="color:var(--muted)">(${grupos[u].length} materiales)</span></span>
        </label>`).join("")}
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" id="cntCancel">Cancelar</button>
      <button class="btn-prim" id="cntOk">🖨 Imprimir selección</button>
    </div>
  </div>`;
  document.body.appendChild(modal);
  $("#cntAll").onclick=()=>{ const cbs=modal.querySelectorAll("input"); const any=[...cbs].some(c=>!c.checked); cbs.forEach(c=>c.checked=any); };
  $("#cntCancel").onclick=()=> modal.remove();
  $("#cntOk").onclick=()=>{
    const sel=[...modal.querySelectorAll("input:checked")].map(c=>c.dataset.u);
    if(!sel.length){ alert("Selecciona al menos una ubicación."); return; }
    modal.remove();
    _generarImpresion(grupos, sel);
  };
}
function _generarImpresion(grupos, ubis){
  const ocultarLotesCeros = $("#invLotesCeros")?.checked;
  const hoy=new Date().toLocaleDateString('es-MX',{day:'2-digit',month:'long',year:'numeric'});
  const label=invSel===TODO?"TODO EL INVENTARIO":invSel.toUpperCase();
  // Encabezado con el almacén que se está consultando (no siempre es el distribuidor)
  const _alm=invAlmacenSel||DIST(), _inf=(DB.directorio.almacenes||{})[_alm]||{};
  const _tit=_alm===DIST()?"ALMACÉN DISTRIBUIDOR "+_alm+" "+String(_inf.desc||"PUEBLA").toUpperCase():String(_alm+" "+(_inf.desc||"")).trim().toUpperCase();
  const _esc=t=>String(t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
  const pa=$("#printArea"); pa.innerHTML="";
  ubis.forEach(u=>{
    const lista=(grupos[u]||[]).slice().sort((a,b)=>+a.cat - +b.cat); if(!lista.length) return;
    const div=document.createElement("div"); div.className="pg";
    div.innerHTML=`
      <div class="ph">
        <div class="ph-top">TELMEX — ${_esc(_tit)} · ÁREA: ${label}</div>
        <div class="ph-sub">Inventario físico · Lista de conteo</div>
        <div class="ph-ubi">Ubicación: ${u}</div>
        <div class="ph-meta">Fecha: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>&nbsp;&nbsp;&nbsp;Responsable: <u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u></div>
      </div>
      <table class="pt"><thead><tr>
        <th style="width:70px">Catálogo</th><th>Descripción</th>
        <th style="width:30px;text-align:center">U.M.</th>
        <th style="width:52px;text-align:center">Existencia</th>
        <th style="width:46px;text-align:center">Traslado</th>
        <th style="width:52px;text-align:center">Tránsito PT</th>
        <th style="width:50px;text-align:center">Físico</th>
      </tr></thead><tbody>
        ${lista.map(m=>{
          const lotesVisibles = ocultarLotesCeros
            ? (m.lotes||[]).filter(l=> (l.lib>0) || (l.tras>0) || (l.transitoPt>0))
            : (m.lotes||[]);
          const base=`<tr>
            <td style="font-family:monospace">${m.cat}</td>
            <td>${m.desc||"—"}${lotesVisibles.length?` <span style="font-size:7.5pt;color:#9a5a00">[${lotesVisibles.length} lote${lotesVisibles.length>1?'s':''}]</span>`:""}</td>
            <td style="text-align:center">${m.um||"—"}</td>
            <td style="text-align:center">${m.exist===null?"—":nfmt(m.exist)}</td>
            <td style="text-align:center">${m.tras>0?nfmt(m.tras):"—"}</td>
            <td style="text-align:center">${m.transitoPt>0?nfmt(m.transitoPt):"—"}</td>
            <td class="col-fis">&nbsp;</td></tr>`;
          const subs=lotesVisibles.length? lotesVisibles.map(l=>`<tr style="background:#fffaf2">
            <td style="font-family:monospace;font-size:7.5pt;padding-left:16px;color:#9a5a00">↳ ${l.lote}</td>
            <td style="font-size:7.5pt;color:#777;font-style:italic">Lote</td><td></td>
            <td style="text-align:center;font-size:7.5pt">${nfmt(l.lib)}</td>
            <td style="text-align:center;font-size:7.5pt">${nfmt(l.tras||0)}</td>
            <td style="text-align:center;font-size:7.5pt">${nfmt(l.transitoPt||0)}</td>
            <td class="col-fis">&nbsp;</td></tr>`).join(""):"";
          return base+subs;
        }).join("")}
      </tbody></table>
      <div class="pf"><span>${_alm} · ${invSel===TODO?"Todo":invSel} · ${u} · ${lista.length} materiales</span><span>Generado: ${hoy}</span></div>`;
    pa.appendChild(div);
  });
  setTimeout(()=>{ window.print(); setTimeout(()=>{ pa.innerHTML=""; },800); },250);
}
