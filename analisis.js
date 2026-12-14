// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO: ANÁLISIS — existencias por catálogo y por almacén, todos los centros
// Depende de helpers globales de index.html: $, DB, almList, almName, mat, DIST,
// almacenesConExistencia, stkClass, nfmt, descargarXLSX
// ═══════════════════════════════════════════════════════════════════════════
/* ============ ANÁLISIS (por catálogo / por almacén) ============ */
// Nombres canónicos de almacenes (sigla vieja → nombre)
const AN_NOMBRES={
  D041:'Distribuidor Puebla', A084:'Teziutlán',    A085:'Puerto Escondido',
  A08A:'San Pedro',           A08B:'Zaragoza',      A08C:'Orizaba',
  A08D:'Tlaxcala',            A08E:'Tehuacán',      A08F:'San Bruno',
  A08G:'Xalapa Cristal',      A08H:'Mocambo',       A08I:'Córdoba Dos Caminos',
  A08J:'Aquiles Serdán',      A08K:'Altamirano',    A08L:'Lerdo',
  A08M:'Peñuela',             A08X:'Atlixco',       A08Y:'Mayorazgo',
  A09O:'Oaxaca I Belisario',  A09P:'Pinotepa Nacional',
  A09Q:'Oaxaca II',           A09R:'Huajuapan',     A09T:'Cholula',
  A09U:'Amalucan',
};

/* ================= Estilos del módulo Análisis (prefijo an-) ================= */
const AN_ICON={
  cat:'<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  alm:'<svg viewBox="0 0 24 24"><path d="M3 21V9l9-5 9 5v12M3 21h18M9 21v-6h6v6"/></svg>',
  critico:'<svg viewBox="0 0 24 24"><path d="M12 3 2 20h20L12 3zM12 10v4M12 17.5v.01"/></svg>',
  buscar:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  sustitutos:'<svg viewBox="0 0 24 24"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
  pin:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M8 3h8l-1 6 3 4H6l3-4-1-6z"/></svg>',
  dl:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px"><path d="M12 4v11m-5-4 5 5 5-5M5 20h14"/></svg>'
};
const AN_CSS = `
.an{--an-ink:var(--ink,#0f1b2d);--an-mut:var(--muted,#5b6b80);--an-pri:var(--primary,#0a4ea3);--an-tint:#eaf1fb;--an-hover:#f1f5fa;--an-line:#e6ebf1;--low-bg:#fff6e6;
    color:var(--an-ink);animation:anIn .26s ease-out both}
.an *{box-sizing:border-box}
@keyframes anIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes anFade{from{opacity:0}to{opacity:1}}
.an-wrap{max-width:1100px;margin:0 auto}
.an-head{margin:0 0 16px}
.an-eyebrow{font-size:11.5px;font-weight:600;letter-spacing:.6px;text-transform:uppercase;color:var(--an-pri);margin-bottom:6px}
.an-head h1{margin:0 0 3px;font-size:21px;font-weight:650;letter-spacing:-.3px}
.an-head p{margin:0;color:var(--an-mut);font-size:13px}
/* hub */
.an-hub{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px;padding:0}
.an-hub-card{position:relative;display:grid;grid-template-columns:40px 1fr;column-gap:13px;align-items:center;padding:14px 15px;border-radius:11px;background:#fff;cursor:pointer;
    box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);transition:box-shadow .15s,background .15s,transform .15s;animation:anIn .3s ease-out both}
.an-hub-card:hover{background:var(--an-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.an-hub-card:active{transform:scale(.995)}
.an-hub-card:focus-visible{outline:2px solid var(--an-pri);outline-offset:2px}
.an-hub-card .ic{width:40px;height:40px;border-radius:9px;background:var(--an-tint);color:var(--an-pri);display:grid;place-items:center;transition:background .15s,color .15s}
.an-hub-card:hover .ic{background:var(--an-pri);color:#fff}
.an-hub-card .ic svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.an-hub-card h3{margin:0 0 2px;font-size:14.5px;font-weight:600}
.an-hub-card p{margin:0;font-size:12.3px;color:var(--an-mut);line-height:1.4}
.an-hub-card .dis{position:absolute;top:10px;right:11px;font-size:10.5px;font-weight:600;border-radius:99px;padding:1px 8px;background:#fff3d6;color:#8a5a00}
.an-note{margin-top:16px;padding:11px 14px;border-radius:10px;background:#fff;font-size:12.5px;color:var(--an-mut);box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06)}
.an-note b{color:var(--an-ink);font-weight:600}
/* barra superior */
.an-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 6px}
.an-crumb{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--an-mut);flex-wrap:wrap}
.an-crumb button{border:0;background:none;color:var(--an-mut);padding:4px 8px;border-radius:6px;font:inherit;font-weight:500;cursor:pointer;transition:background .15s,color .15s}
.an-crumb button:hover{background:var(--an-tint);color:var(--an-pri)}
.an-crumb b{color:var(--an-ink);font-weight:650;font-size:15px;padding:0 3px}
.an-crumb .sep{opacity:.5}
.an-params{margin-left:auto;display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap}
.an-f{display:flex;flex-direction:column;gap:3px}
.an-f>span{font-size:10.5px;font-weight:600;color:var(--an-mut);text-transform:uppercase;letter-spacing:.4px}
.an-f input{width:68px;height:32px;text-align:center}
.an-hint{font-size:11.8px;color:var(--an-mut);margin:0 0 12px;min-height:16px}
.an-hint.warn{color:#a12626}
/* controles */
.an .controls{gap:8px;margin:0 0 10px;align-items:center}
.an input[type=search],.an input[type=text],.an input[type=number],.an .an-cat-input{height:34px;padding:0 11px;border:1px solid var(--an-line);border-radius:9px;background:#fff;font:inherit;font-size:13px;color:inherit;transition:border-color .15s,box-shadow .15s}
.an input[type=search]:focus,.an input[type=text]:focus,.an input[type=number]:focus,.an .an-cat-input:focus{outline:0;border-color:var(--an-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
.an .an-cat-input{width:100%;border-width:1px}
.an .an-cat-sugs{border:0;border-radius:10px;box-shadow:0 0 0 1px rgba(15,27,45,.08),0 10px 26px rgba(15,27,45,.14);margin-top:4px;padding:4px;max-height:260px;animation:anFade .12s ease-out}
.an .an-cat-sug{padding:7px 10px;border:0;border-radius:7px;font-size:12.5px}
.an .an-cat-sug:hover{background:var(--an-tint)}
.an .chk{font-size:12.5px;font-weight:500;color:var(--an-mut);padding:5px 10px;border-radius:99px;background:#fff;box-shadow:0 0 0 1px var(--an-line);transition:background .15s,box-shadow .15s,color .15s}
.an .chk:hover{background:var(--an-hover)}
.an .chk:has(input:checked){background:var(--an-tint);color:var(--an-pri);box-shadow:0 0 0 1px rgba(10,78,163,.3)}
.an .btn{height:32px;padding:0 12px;border:0;border-radius:8px;background:#fff;color:var(--an-ink);font:inherit;font-weight:600;font-size:12.5px;box-shadow:0 0 0 1px rgba(15,27,45,.1);cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}
.an .btn:hover{background:var(--an-tint);color:var(--an-pri);box-shadow:0 0 0 1px rgba(10,78,163,.3)}
.an .linkish{border:0;background:none;color:var(--an-pri);font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;padding:4px 6px;border-radius:6px}
.an .linkish:hover{background:var(--an-tint)}
.an .an-desc{font-size:13px;color:var(--an-mut);padding:2px 2px 8px;min-height:22px}
.an .an-desc.ok{color:var(--an-ink);font-weight:600}
/* paneles y tablas */
.an .panel{border:0;border-radius:11px;background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);overflow:hidden;animation:anFade .22s ease-out both}
.an .panel-head{display:flex;align-items:center;gap:10px;padding:11px 14px;border-bottom:1px solid var(--an-line);background:#fff}
.an .panel-head h2{margin:0;font-size:13.5px;font-weight:650;letter-spacing:-.1px}
.an .pill{margin-left:auto;font-size:11px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--an-tint);color:var(--an-pri)}
.an .scroll{max-height:calc(100vh - 290px);min-height:120px;overflow:auto}
.an table{width:100%;border-collapse:separate;border-spacing:0;font-size:12.6px}
.an th{position:sticky;top:0;z-index:2;background:#f6f8fb;color:var(--an-mut);font-size:10.8px;font-weight:600;text-transform:uppercase;letter-spacing:.4px;text-align:left;padding:8px 8px;border-bottom:1px solid var(--an-line);white-space:nowrap;cursor:pointer;user-select:none}
.an th:hover{color:var(--an-pri)}
.an th.r,.an td.r{text-align:right}
.an td{padding:6px 8px;border-bottom:1px solid #f0f3f7;vertical-align:middle}
.an tbody tr{transition:background .12s}
.an tbody tr:hover{background:var(--an-hover)}
.an tbody tr:last-child td{border-bottom:0}
.an .an-d{max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.3px}
.an .scroll .scroll{max-height:none;min-height:0;overflow:visible}
.an td.num,.an .num{font-variant-numeric:tabular-nums}
.an .empty{padding:30px;text-align:center;color:var(--an-mut)}
.an .an-alm-code{font-weight:700;color:var(--an-ink);font-size:12.5px;font-family:ui-monospace,Consolas,monospace}
.an .an-alm-name{font-size:11.5px;color:var(--an-mut);display:inline;margin-left:8px}
.an .an-alm-code{display:inline}
.an .btn{display:inline-flex;align-items:center;gap:5px}
.an .linkish{text-decoration:none}
.an .an-badge{display:inline-block;padding:1px 8px;border-radius:99px;font-size:10.8px;font-weight:600;white-space:nowrap}
.an .an-badge.v{background:#e5f4ec;color:#166a3d}
.an .an-badge.a{background:#fff3d6;color:#8a5a00}
.an .an-badge.r{background:#fdecea;color:#a12626}
.an .an-badge.g{background:#eef1f5;color:var(--an-mut)}
.an .an-fijar,.an .an-fijar-alm,.an .an-fijar-crit,.an .an-fijar-sust{width:28px;height:26px;padding:0;display:inline-grid;place-items:center;border-radius:7px;color:var(--an-mut)}
.an .an-fijar.on,.an .an-pinon{background:var(--an-pri)!important;color:#fff!important}
/* fijadas */
.an .fijadas-bar{background:var(--an-tint);border:0;border-radius:10px;padding:9px 12px;margin:0 0 10px;box-shadow:0 0 0 1px rgba(10,78,163,.16)}
.an .fijadas-bar h4{margin:0 0 6px;font-size:12.5px;font-weight:650;color:var(--an-pri)}
.an .fijada-chip{background:#fff;border:0;border-radius:99px;padding:2px 10px;box-shadow:0 0 0 1px rgba(10,78,163,.2);font-size:11.8px}
/* selector de almacén (críticos) */
.an-pick{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:8px}
.an .an-alm-card{position:relative;display:flex;flex-direction:column;gap:2px;padding:11px 13px;border-radius:10px;background:#fff;cursor:pointer;
    box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);transition:box-shadow .15s,background .15s;animation:anIn .28s ease-out both}
.an .an-alm-card:hover{background:var(--an-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.an .an-alm-card .code{font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:14px}
.an .an-alm-card .name{font-size:12px;color:var(--an-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.an .an-alm-card.principal{background:var(--an-pri);box-shadow:0 2px 8px rgba(10,78,163,.28)}
.an .an-alm-card.principal:hover{background:#0b5fc4}
.an .an-alm-card.principal .code,.an .an-alm-card.principal .name{color:#fff}
.an .an-alm-card.principal .name{opacity:.85}
.an .an-alm-card .tag{position:absolute;top:9px;right:10px;font-size:10px;font-weight:600;background:rgba(255,255,255,.2);color:#fff;padding:1px 8px;border-radius:99px}
.an .an-sum{margin:6px 0 12px}
.an .an-frase{margin:0 0 10px;font-size:13.5px;line-height:1.5;color:var(--an-ink)}
.an .an-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.an .an-kpi{background:#fff;border:1px solid var(--an-line);border-radius:9px;padding:9px 12px;display:grid;gap:1px}
.an .an-kpi span{font-size:11px;font-weight:600;color:var(--an-mut);text-transform:uppercase;letter-spacing:.3px}
.an .an-kpi b{font-size:21px;font-weight:700;color:var(--an-ink);font-variant-numeric:tabular-nums;line-height:1.2}
.an .an-kpi i{font-style:normal;font-size:11.5px;color:var(--an-mut)}
.an .an-kpi.r{border-left:3px solid #c0392b}.an .an-kpi.r b{color:#a12626}
.an .an-kpi.a{border-left:3px solid #e0a526}.an .an-kpi.a b{color:#8a5a00}
.an .an-warn{margin-top:8px;padding:8px 12px;background:#fff8e6;border:1px solid #ecc766;border-left:4px solid #e0a526;border-radius:8px;font-size:12.5px;color:#6b4a00}
.an .an-meta{margin-top:8px;font-size:11.8px;color:var(--an-mut)}
.an .an-sub{display:block;font-size:10.8px;color:var(--an-mut);margin-top:2px}
.an .an-rojo{color:#a12626;font-weight:600}.an .an-ambar{color:#8a5a00;font-weight:600}
.an .an-how{margin-top:12px;font-size:12.5px;color:var(--an-mut)}
.an .an-how summary{cursor:pointer;font-weight:600;color:var(--an-pri)}
.an .an-how ul{margin:8px 0 0;padding-left:18px;display:grid;gap:4px;line-height:1.45}
#an-cat-est{height:34px;border:1px solid #c9d4e2;border-radius:8px;padding:0 8px;background:#fff;font:inherit;font-size:13px}
@media (max-width:700px){.an-params{margin-left:0;width:100%}.an .scroll{max-height:none}.an-hub{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.an,.an *{animation:none!important;transition:none!important}}
`;
function anEstilos(){
  let st=document.getElementById("anStyle");
  if(!st){ st=document.createElement("style"); st.id="anStyle"; document.head.appendChild(st); }
  if(st.textContent!==AN_CSS) st.textContent=AN_CSS;
}

function anNombre(alm){ return AN_NOMBRES[alm]||(DB.directorio?.almacenes?.[alm]?.desc)||alm; }

let anTab_="hub", anSortCatCol="dist", anSortCatDir=-1, anSortAlmCol="dist", anSortAlmDir=-1;
let anDatosCat=[], anDatosAlm=[], anCatSel=null;
let anDatosCrit=[], anSortCritCol="rest", anSortCritDir=1, anCriticoAlmSel=null;
let anBuscarCatSel=null;
let anDatosSust=[], anSustExpandido=null, anSortSustCol="restan", anSortSustDir=1;
let _anFijadas=[]; // filas fijadas para tabla custom

function modAnalisis(){
  const conCons=Object.keys(DB.consumos||{});
  const almsCons=conCons;
  const porCentro={}; const conEx=almacenesConExistencia();
  almList().filter(a=>conEx.has(a.clave)).forEach(a=> (porCentro[a.centro_desc||a.centro] ||= []).push(a));
  const optg=Object.keys(porCentro).sort().map(c=>`<optgroup label="${c}">${
    porCentro[c].sort((x,y)=>x.desc.localeCompare(y.desc)).map(a=>{
      const isCons=almsCons.includes(a.clave); const d=a.clave===DIST()?" — Distribuidor":"";
      return `<option value="${a.clave}" ${isCons?'style="font-weight:700"':''}>${a.clave} · ${a.desc}${d}${isCons?" ★":""}</option>`;}).join("")
  }</optgroup>`).join("");
  const mStk=(window.TX_PARAMS&&TX_PARAMS.mStk)||DB.meta?.meses_stock||1.5;
  const almsConsCombos=almsCons.map(a=>`<option value="${a}">${a} · ${anNombre(a)}</option>`).join("");
  const tieneConsumos=almsCons.length>0;

  anEstilos();
  const mesesDisp=anMesesDisp();
  const estadoCons = mesesDisp
    ? `Consumos: <b>${consumosMensuales.periodoTxt()}</b> · promedio de los últimos <b>${anVentana()}</b> meses`
    : (tieneConsumos?`Consumos: archivos por almacén (CPM de 6 meses; 12 en D041)`:`Aún no hay consumos cargados (Configuración → Consumos mensuales)`);

  // ---- HUB: menú con las vistas ----
  if(anTab_==="hub"){
    const T=[
      ["cat","Distribución por catálogo","Cómo se reparte un material entre todos los almacenes.",""],
      ["alm","Distribución por almacén","Qué necesita repartir D041 a un almacén específico.",tieneConsumos?"":"Sin consumos"],
      ["critico","Críticos","Materiales con menos de 1 mes de consumo propio; eliges el almacén.",tieneConsumos?"":"Sin consumos"],
      ["buscar","Encontrar material","Busca un catálogo y ve en qué almacenes hay existencia.",""],
      ["sustitutos","Por sustitutos","Cada nombre genérico como grupo: existencia y consumo combinados.",tieneConsumos?"":"Sin consumos"]];
    $("#moduleView").innerHTML=`<div class="an"><div class="an-wrap">
      <div class="an-head"><div class="an-eyebrow">Sistema auxiliar · TX41</div><h1>Análisis</h1>
        <p>Existencias y demanda por catálogo, almacén y nombre genérico</p></div>
      <div class="an-hub">${T.map((t,i)=>`
        <div class="an-hub-card" data-v="${t[0]}" tabindex="0" role="button" style="animation-delay:${(i*.04).toFixed(2)}s">
          <div class="ic">${AN_ICON[t[0]]}</div><div><h3>${t[1]}</h3><p>${t[2]}</p></div>${t[3]?`<span class="dis">${t[3]}</span>`:""}
        </div>`).join("")}</div>
      <div class="an-note">${estadoCons}</div></div></div>`;
    $("#moduleView").querySelectorAll(".an-hub-card").forEach(c=>{
      const go=()=>{
        anTab_=c.dataset.v;
        if(anTab_==="critico") anCriticoAlmSel=null;
        if(anTab_==="buscar") anBuscarCatSel=null;
        if(anTab_==="sustitutos") anSustExpandido=null;
        const tit={cat:"Distribución por catálogo",alm:"Distribución por almacén",critico:"Críticos",buscar:"Encontrar material",sustitutos:"Por sustitutos"}[anTab_];
        (window.conCarga||((f)=>f()))(modAnalisis, "Abriendo "+tit, "");
      };
      c.onclick=go; c.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } };
    });
    return;
  }


  const anTituloVista={cat:"Distribución por catálogo",alm:"Distribución por almacén",critico:"Críticos",buscar:"Encontrar material",sustitutos:"Por sustitutos"}[anTab_]||"";
  $("#moduleView").innerHTML=`<div class="an"><div class="an-wrap">
    <div class="an-top">
      <div class="an-crumb"><button id="anBtnHome" title="Volver al menú de Análisis">‹ Análisis</button><span class="sep">/</span><b>${anTituloVista}</b></div>
      <div class="an-params">
        <label class="an-f" id="anStkWrap" ${anTab_==="critico"?'style="display:none"':""}><span>Stock obj.</span><input type="number" id="anMStk" value="${mStk}" min="0.5" max="12" step="0.5"></label>
        <label class="an-f" id="anCpmWrap" ${mesesDisp?"":'style="display:none"'}><span>CPM (meses)</span><input type="number" id="anMCPM" value="${anVentana()}" min="1" max="${mesesDisp||24}" step="1"></label>
      </div>
    </div>
    <div class="an-hint" id="anHint"></div>
    <!-- Panel de filas fijadas -->
    <div class="fijadas-bar" id="an-fijadas-bar">
      <h4>${AN_ICON.pin} Tabla personalizada
        <button class="linkish" id="an-toggle-expand" style="margin-left:8px"></button>
        <button class="btn" id="an-exp-custom" style="margin-left:auto">${AN_ICON.dl} Exportar tabla</button>
        <button class="linkish" id="an-clear-custom" style="color:#c0392b">Limpiar todo</button>
      </h4>
      <div class="fijadas-chips" id="an-fijadas-chips"></div>
      <div id="an-fijadas-tabla" style="display:none;margin-top:8px"></div>
    </div>
    <!-- Panel POR CATÁLOGO -->
    <div id="an-panel-cat" ${anTab_!=="cat"?"hidden":""}>
      <div class="controls">
        <div class="an-cat-wrap" style="flex:1;min-width:200px">
          <input id="an-cat-input" class="an-cat-input" placeholder="Buscar catálogo por número o descripción…" autocomplete="off">
          <div id="an-cat-sugs" class="an-cat-sugs"></div>
        </div>
        <input type="search" id="an-cat-filtro" placeholder="Filtrar almacén…">
        <select id="an-cat-est" title="Qué almacenes mostrar">
          <option value="cons">Con consumo</option>
          <option value="surtir">Necesitan surtido</option>
          <option value="exc">Con excedente</option>
          <option value="ok">En rango</option>
          <option value="sc">Sin consumo</option>
          <option value="todos">Todos</option>
        </select>
        <label class="chk"><input type="checkbox" id="an-cat-rec"> Almacenes recurrentes</label>
        <button class="btn" id="an-btn-exp-cat" style="display:none">${AN_ICON.dl} Exportar</button>
      </div>
      <div id="an-cat-desc" class="an-desc" style="font-size:13px;color:var(--muted);padding:4px 2px"></div>
      <div id="an-cat-resumen"></div>
      <div class="panel"><div class="panel-head"><h2 id="an-cat-title">Distribución por almacén</h2><span class="pill" id="an-cat-count"></span></div>
        <div class="scroll"><table id="an-tabla-cat"></table></div></div>
      <details class="an-how" id="an-cat-how"><summary>¿Cómo se calcula este reporte?</summary><div id="an-cat-how-b"></div></details>
    </div>
    <!-- Panel POR ALMACÉN -->
    <div id="an-panel-alm" ${anTab_!=="alm"?"hidden":""}>
      ${!tieneConsumos?`<div class="panel"><div style="padding:16px;color:var(--muted)">
          Carga archivos de consumo en Configuración para ver el análisis por almacén.</div></div>`:`
      <div class="controls">
        <div class="an-cat-wrap" style="min-width:200px">
          <input id="an-alm-input" class="an-cat-input" placeholder="Buscar almacén…" autocomplete="off">
          <div id="an-alm-sugs" class="an-cat-sugs"></div>
          <input type="hidden" id="an-alm-sel">
        </div>
        <input type="search" id="an-alm-buscar" placeholder="Buscar catálogo o descripción…">
        <label class="chk"><input type="checkbox" id="an-solo-pos" checked> Solo con demanda</label>
        <button class="btn" id="an-btn-exp-alm" style="display:none">${AN_ICON.dl} Exportar</button>
      </div>
      <div class="panel"><div class="panel-head"><h2 id="an-alm-title">Selecciona un almacén</h2><span class="pill" id="an-alm-count"></span></div>
        <div class="scroll" id="an-tabla-alm"><div class="empty" style="padding:24px">Selecciona un almacén con consumos (★) para ver el análisis.</div></div></div>`}
    </div>
    <!-- Panel CRÍTICOS (por almacén) -->
    <div id="an-panel-critico" ${anTab_!=="critico"?"hidden":""}>
      ${!tieneConsumos?`<div class="panel"><div style="padding:16px;color:var(--muted)">
          Carga archivos de consumo en Configuración para ver esta vista.</div></div>`
      : !anCriticoAlmSel ? `
      <div class="an-hint" style="margin-bottom:10px">Elige el almacén para ver sus materiales críticos (existencia &lt; 1 mes de su propio consumo):</div>
      <div id="an-crit-picker" class="an-pick"></div>`
      : `
      <div class="controls">
        <button class="linkish" id="an-crit-cambiar">← Cambiar almacén</button>
        <span style="font-weight:700;padding:0 4px">${anCriticoAlmSel} · ${anNombre(anCriticoAlmSel)}${anCriticoAlmSel===DIST()?" — Distribuidor":""}</span>
        <input type="search" id="an-crit-buscar" placeholder="Buscar catálogo o descripción…">
        <label class="chk"><input type="checkbox" id="an-crit-solo"> Solo críticos</label>
        <label class="chk"><input type="checkbox" id="an-crit-solo-compra"> Solo requieren compra</label>
        <button class="btn" id="an-btn-exp-crit" style="display:none;margin-left:auto">${AN_ICON.dl} Exportar</button>
      </div>
      <div class="an-hint">Crítico = existencia menor a 1 mes de consumo propio (umbral fijo, no usa Stock obj.) · Cubierto por sustituto = crítico individual, pero el Nombre Genérico completo alcanza ≥1 mes · Requiere compra = sigue faltando aún sumando sustitutos</div>
      <div class="panel"><div class="panel-head"><h2>Materiales · Consumo propio</h2><span class="pill" id="an-crit-count"></span></div>
        <div class="scroll" id="an-tabla-crit"></div></div>`}
    </div>
    <!-- Panel ENCONTRAR MATERIAL -->
    <div id="an-panel-buscar" ${anTab_!=="buscar"?"hidden":""}>
      <div class="controls">
        <div class="an-cat-wrap" style="flex:1;min-width:220px">
          <input id="an-buscar-input" class="an-cat-input" placeholder="Buscar catálogo por número o descripción…" autocomplete="off">
          <div id="an-buscar-sugs" class="an-cat-sugs"></div>
        </div>
        <button class="btn" id="an-btn-exp-buscar" style="display:none">${AN_ICON.dl} Exportar</button>
      </div>
      <div id="an-buscar-desc" class="an-desc" style="font-size:13px;color:var(--muted);padding:4px 2px">Escribe un catálogo para ver en qué almacenes hay existencia.</div>
      <div class="panel"><div class="panel-head"><h2>Almacenes con existencia</h2><span class="pill" id="an-buscar-count"></span></div>
        <div class="scroll" id="an-tabla-buscar"></div></div>
    </div>
    <!-- Panel POR SUSTITUTOS -->
    <div id="an-panel-sustitutos" ${anTab_!=="sustitutos"?"hidden":""}>
      <div class="controls">
        <input type="search" id="an-sust-buscar" placeholder="Buscar Nombre Genérico…">
        <button class="btn" id="an-btn-exp-sust" style="margin-left:auto">${AN_ICON.dl} Exportar</button>
      </div>
      <div style="font-size:12px;color:var(--muted);padding:2px 2px 4px">Sin existencia = ningún catálogo del grupo tiene existencia en D041 · consumo y existencia son la suma de todos los sustitutos del grupo</div>
      <div class="panel"><div class="panel-head"><h2>Nombres genéricos (sustitutos)</h2><span class="pill" id="an-sust-count"></span></div>
        <div class="scroll" id="an-tabla-sust"></div></div>
    </div></div></div>`;

  // ---- Volver al menú ----
  $("#anBtnHome").onclick=()=>{ anTab_="hub"; modAnalisis(); };
  // Panel fijadas
  _renderFijadas();
  document.getElementById("an-clear-custom")?.addEventListener("click",()=>{ _anFijadas=[]; _renderFijadas(); });
  document.getElementById("an-exp-custom")?.addEventListener("click", _exportarCustom);
  document.getElementById("an-toggle-expand")?.addEventListener("click", _toggleFijadasExpandida);
  // ---- Params ----
  const repintarCat=()=>{ if(anCatSel) anRenderTablaCat(); };
  const repintarAlm=()=>{ if($("#an-alm-sel")?.value) anRenderAlm(); };
  const _anStkSync=()=>{ const st=$("#anMStk"); if(st.value!=="" && window.TX_PARAMS) TX_PARAMS.mStk=anMStk(); repintarCat(); repintarAlm(); };
  $("#anMStk").oninput=_anStkSync;
  $("#anMStk").onchange=()=>{ $("#anMStk").value=anMStk(); _anStkSync(); };
  anPintarHint();
  const mc=$("#anMCPM");
  if(mc) mc.oninput=()=>{
    const v=(typeof txCpmMeses==="function")?txCpmMeses(mc.value):Math.max(1,parseInt(mc.value)||1);
    if(mc.value!=="" && String(v)!==String(parseInt(mc.value))) mc.value=v;   // nunca más meses de los cargados
    anNCPM=v; if(window.TX_PARAMS) TX_PARAMS.mCPM=v; anPintarHint();
    repintarCat(); repintarAlm();
    if(anTab_==="critico"&&anCriticoAlmSel){ anRenderCriticos(anCriticoAlmSel); }
    if(anTab_==="sustitutos"){ anRenderSustitutos(); }
    _renderFijadas();
  };
  // ---- Picker de almacén para Críticos ----
  if(anTab_==="critico"){
    if(!anCriticoAlmSel){
      const rec=almsCons.filter(a=>almList().find(x=>x.clave===a)?.recurrente);
      const lista=rec.length?rec:almsCons; // si ninguno de los que tienen consumo está marcado recurrente, se muestran todos
      const picker=document.getElementById("an-crit-picker");
      const conD=lista.includes(DIST());
      const resto=lista.filter(a=>a!==DIST()).sort((a,b)=>anNombre(a).localeCompare(anNombre(b)));
      const ordenada=conD?[DIST(),...resto]:resto;
      if(picker) picker.innerHTML=`
        ${ordenada.map((a,i)=>`
          <div class="an-alm-card ${a===DIST()?"principal":""}" data-a="${a}" style="animation-delay:${(i*.03).toFixed(2)}s">
            ${a===DIST()?'<span class="tag">Principal</span>':""}
            <div class="code">${a}</div>
            <div class="name">${anNombre(a)}${a===DIST()?" — Distribuidor":""}</div>
          </div>`).join("")}`;
      picker?.querySelectorAll("[data-a]").forEach(el=>el.onclick=()=>{ anCriticoAlmSel=el.dataset.a; (window.conCarga||((f)=>f()))(modAnalisis, "Calculando críticos", anCriticoAlmSel+" · "+anNombre(anCriticoAlmSel)); });
    } else {
      anRenderCriticos(anCriticoAlmSel);
      $("#an-crit-cambiar")?.addEventListener("click",()=>{ anCriticoAlmSel=null; modAnalisis(); });
      $("#an-crit-buscar")?.addEventListener("input", ()=>_pintarTablaCriticos());
      $("#an-crit-solo")?.addEventListener("change", ()=>_pintarTablaCriticos());
      $("#an-crit-solo-compra")?.addEventListener("change", ()=>_pintarTablaCriticos());
      document.getElementById("an-btn-exp-crit")?.addEventListener("click", anExportarCriticos);
    }
  }
  // ---- Buscador catálogo ----
  const catInp=$("#an-cat-input"), catSugs=$("#an-cat-sugs"), catDesc=$("#an-cat-desc");
  catInp.oninput=()=>{
    const q=catInp.value.trim().toLowerCase(); anCatSel=null; $("#an-btn-exp-cat").style.display="none";
    if(!q||q.length<2){ catSugs.style.display="none"; catDesc.textContent="Escribe para buscar"; return; }
    const hits=Object.entries(DB.materiales).filter(([c,m])=>c.startsWith(q)||m.desc.toLowerCase().includes(q)).slice(0,14);
    catSugs.innerHTML=hits.map(([c,m])=>`<div class="an-cat-sug" data-c="${c}"><b>${c}</b> · ${m.desc} <span style="color:var(--muted)">${m.um||""}</span></div>`).join("");
    catSugs.style.display=hits.length?"block":"none";
  };
  catSugs.addEventListener("pointerdown", e=>{
    const t=e.target.closest("[data-c]"); if(!t) return;
    anCatSel=t.dataset.c; const m=mat(anCatSel);
    catInp.value=anCatSel+" — "+m.desc; catSugs.style.display="none";
    catDesc.textContent=m.desc+(m.um?" · "+m.um:""); catDesc.className="an-desc ok";
    $("#an-btn-exp-cat").style.display="inline-flex";
    anDatosCat=[]; anRenderTablaCat();
  });
  document.addEventListener("click", e=>{ if(!catSugs.contains(e.target)&&e.target!==catInp) catSugs.style.display="none"; },{once:false,capture:false});
  $("#an-cat-filtro")?.addEventListener("input",()=>anRenderTablaCat());
  $("#an-cat-est")?.addEventListener("change",()=>anRenderTablaCat());
  $("#an-cat-rec")?.addEventListener("change",()=>anRenderTablaCat());
  $("#an-btn-exp-cat")?.addEventListener("click",anExportarCat);
  // ---- Buscador "Encontrar material" ----
  if(anTab_==="buscar"){
    const bInp=$("#an-buscar-input"), bSugs=$("#an-buscar-sugs"), bDesc=$("#an-buscar-desc");
    bInp.oninput=()=>{
      const q=bInp.value.trim().toLowerCase(); anBuscarCatSel=null; $("#an-btn-exp-buscar").style.display="none";
      if(!q||q.length<2){ bSugs.style.display="none"; bDesc.textContent="Escribe un catálogo para ver en qué almacenes hay existencia."; return; }
      const hits=Object.entries(DB.materiales).filter(([c,m])=>c.startsWith(q)||m.desc.toLowerCase().includes(q)).slice(0,14);
      bSugs.innerHTML=hits.map(([c,m])=>`<div class="an-cat-sug" data-c="${c}"><b>${c}</b> · ${m.desc} <span style="color:var(--muted)">${m.um||""}</span></div>`).join("");
      bSugs.style.display=hits.length?"block":"none";
    };
    bSugs.addEventListener("pointerdown", e=>{
      const t=e.target.closest("[data-c]"); if(!t) return;
      anBuscarCatSel=t.dataset.c; const m=mat(anBuscarCatSel);
      bInp.value=anBuscarCatSel+" — "+m.desc; bSugs.style.display="none";
      bDesc.textContent=m.desc+(m.um?" · "+m.um:""); bDesc.className="an-desc ok";
      anRenderTablaBuscar();
    });
    document.addEventListener("click", e=>{ if(!bSugs.contains(e.target)&&e.target!==bInp) bSugs.style.display="none"; },{once:false,capture:false});
    document.getElementById("an-btn-exp-buscar")?.addEventListener("click", anExportarBuscar);
  }
  // ---- Por sustitutos ----
  if(anTab_==="sustitutos"){
    anRenderSustitutos();
    $("#an-sust-buscar")?.addEventListener("input", _pintarTablaSustitutos);
    document.getElementById("an-btn-exp-sust")?.addEventListener("click", anExportarSustitutos);
  }
  // ---- Buscador almacén ----
  if(tieneConsumos){
    const almInp=$("#an-alm-input"), almSugs=$("#an-alm-sugs"), almHid=$("#an-alm-sel");
    almInp.oninput=()=>{
      const q=almInp.value.trim().toLowerCase();
      const hits=almsCons.filter(a=> a.toLowerCase().includes(q)||anNombre(a).toLowerCase().includes(q));
      almSugs.innerHTML=hits.map(a=>`<div class="an-cat-sug" data-a="${a}"><b style="color:var(--primary)">${a}</b> · ${anNombre(a)}</div>`).join("");
      almSugs.style.display=hits.length?"block":"none";
    };
    almInp.addEventListener("focus",()=>{ almInp.oninput(); });
    almSugs.addEventListener("pointerdown",e=>{ const t=e.target.closest("[data-a]"); if(!t) return;
      almHid.value=t.dataset.a; almInp.value=t.dataset.a+" — "+anNombre(t.dataset.a); almSugs.style.display="none";
      (window.conCarga||((f)=>f()))(anRenderAlm, "Calculando distribución", t.dataset.a+" · "+anNombre(t.dataset.a), "#an-tabla-alm"); });
    $("#an-alm-buscar").oninput=()=>{ if(almHid.value) anRenderAlm(); };
    $("#an-solo-pos").onchange=()=>{ if(almHid.value) anRenderAlm(); };
    $("#an-btn-exp-alm").onclick=anExportarAlm;
  }
}

// CPM matemáticamente correcto y automático, sin depender de que alguien lo recuerde ajustar:
// el consumo total de cada archivo se divide entre el número real de meses que representa.
// Hoy en día: D041 = 12 meses (su archivo trae 12 columnas de mes), todos los demás = 6 meses.
let anNCPM=null, _anCC={};
const anMesesDisp=()=> (window.consumosMensuales&&consumosMensuales.doc) ? consumosMensuales.doc.periodo.meses.length : 0;
function anVentana(){ const n=anNCPM || (window.TX_PARAMS&&TX_PARAMS.mCPM) || DB.meta?.meses_cpm || 6; return (typeof txCpmMeses==="function")? txCpmMeses(n) : Math.max(1,Math.round(n)); }
const anTieneMensual=alm=>!!(window.consumosMensuales&&consumosMensuales.doc&&consumosMensuales.doc.alm[alm]);
// Con consumos mensuales, todos los almacenes usan la misma ventana (últimos N meses).
// Sin ellos, queda el comportamiento anterior (D041 = 12 meses, resto = 6).
// Igual que OR: el CPM siempre es consumo de la ventana ÷ meses de la ventana, para todos los almacenes.
function anPerAlm(alm){ return anVentana(); }
function anConsAlm(alm){
  if(!anTieneMensual(alm)) return DB.consumos?.[alm]||{};
  const doc=consumosMensuales.doc, N=anVentana(), k=alm+"|"+N+"|"+doc.actualizado;
  if(_anCC[k]) return _anCC[k];
  const o={}; for(const cat in doc.alm[alm]) o[cat]=consumoVentana(alm,cat,N);
  return (_anCC[k]=o);
}
const anCons=(alm,cat)=>anConsAlm(alm)[cat]||0;
function anCpmTxt(alm){
  if(alm? anTieneMensual(alm) : anMesesDisp()) return `CPM: últimos ${anVentana()} meses (${consumosMensuales.periodoTxt().replace(/ \(.*/,"")})`;
  return alm ? `CPM: ${anPerAlm(alm)} meses` : "CPM: 6 meses (12 para D041)";
}
function anPintarHint(){
  const h=$("#anHint"); if(!h) return;
  const M=anMesesDisp();
  if(M){
    const N=+$("#anMCPM")?.value||anVentana();
    if(N>M){ h.className="an-hint warn"; h.innerHTML=`Solo hay ${M} meses cargados (${consumosMensuales.periodoTxt().replace(/ \(.*/,"")}); se promedia con ${M}.`; }
    else { h.className="an-hint"; h.innerHTML=`Consumo promedio de los últimos ${N} meses · disponibles: ${M} (${consumosMensuales.periodoTxt().replace(/ \(.*/,"")})`; }
  } else { h.className="an-hint"; h.textContent="CPM: 6 meses (12 en D041), automático."; }
}
function anMStk(){ const v=$("#anMStk")?.value; return (typeof txStkMeses==="function")? txStkMeses(v||(window.TX_PARAMS&&TX_PARAMS.mStk)||1.5) : Math.max(0.1,parseFloat(v)||1.5); }

/* ---- Análisis por catálogo (distribución entre almacenes) ----
   Mismas reglas que OR: consumo = últimos N meses (consumoVentana), CPM = consumo ÷ N, N nunca mayor a los meses cargados,
   existencia del almacén = DB.existencias, surtir = round(stock obj × CPM − existencia) sin pasar de lo que hay en D041.
   Excedente = existencia mayor a max(3, stock obj) meses de CPM (OR usa 3 meses). */
function anModeloCat(cat){
  const obj=anMStk(), N=anVentana(), D=DIST();
  const umbralExc=Math.max(3,obj);
  const exD=(DB.existencias?.[cat]?.[D])||0;
  const conEx=almacenesConExistencia();
  const alms=almList().map(a=>a.clave).filter(a=>a!==D && conEx.has(a));
  return alms.map(alm=>{
    const cons=anCons(alm,cat), cpm=cons/N;
    const ex=(DB.existencias?.[cat]?.[alm])||0;
    const nec=obj*cpm, falta=Math.max(0,nec-ex);
    const surtir=Math.max(0,Math.min(Math.round(falta),exD));
    const mInv=cpm>0? ex/cpm : null;
    let est;
    if(cpm<=0) est="sc";
    else if(ex<nec-1e-9) est=(falta>=0.5?"def":"ok");
    else if(ex>umbralExc*cpm+1e-9) est="exc";
    else est="ok";
    const exceso= est==="exc" ? ex-umbralExc*cpm : 0;
    return {alm,cons,mens:cpm,cpm,ex,nec,falta,dist:surtir,surtir,mInv,est,exceso,exD};
  });
}
const AN_EST={def:["r","Necesita surtido"],ok:["v","En rango"],exc:["a","Excedente"],sc:["g","Sin consumo"]};
function anRenderTablaCat(col){
  if(!anCatSel) return;
  if(col!==undefined){ if(anSortCatCol===col) anSortCatDir=-anSortCatDir; else { anSortCatCol=col; anSortCatDir=col==="alm"?1:-1; } }
  const obj=anMStk(), N=anVentana(), cat=anCatSel, m=mat(cat), D=DIST();
  const all=anModeloCat(cat), exD=all.length?all[0].exD:((DB.existencias?.[cat]?.[D])||0);
  const qFilt=($("#an-cat-filtro")?.value||"").toLowerCase(), fEst=$("#an-cat-est")?.value||"cons", soloRec=$("#an-cat-rec")?.checked;
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const um=m.um||"";
  // --- resumen (siempre sobre TODOS los almacenes, sin importar el filtro de la tabla)
  const nDef=all.filter(r=>r.est==="def"), nExc=all.filter(r=>r.est==="exc"), nOk=all.filter(r=>r.est==="ok"), nSc=all.filter(r=>r.est==="sc");
  const totFalta=nDef.reduce((s,r)=>s+Math.round(r.falta),0), totSug=nDef.reduce((s,r)=>s+r.surtir,0), totExc=nExc.reduce((s,r)=>s+r.exceso,0);
  const consTot=all.reduce((s,r)=>s+r.cons,0), cpmTot=all.reduce((s,r)=>s+r.cpm,0), exAlmTot=all.reduce((s,r)=>s+r.ex,0);
  const alcanza=exD>=totFalta;
  const periodo=(window.consumosMensuales&&consumosMensuales.doc)? consumosMensuales.periodoTxt().replace(/ \(.*/,"") : "";
  const frase = !all.some(r=>r.cons>0)
    ? `<b>Ningún almacén tiene consumo registrado</b> de este catálogo en los últimos ${N} meses${periodo?` (${periodo})`:""}.`
    : nDef.length
      ? `<b>${nDef.length} almacén${nDef.length===1?"":"es"} necesita${nDef.length===1?"":"n"} surtido</b> para llegar a ${obj} mes${obj===1?"":"es"} de consumo: faltan <b>${anFmt(totFalta)} ${um}</b>. D041 tiene <b>${anFmt(exD)}</b> → ${alcanza?"<b style=\"color:var(--ok)\">alcanza para cubrirlo</b>":`<b style="color:var(--low)">no alcanza (faltan ${anFmt(totFalta-exD)})</b>`}.`
      : `<b>Ningún almacén necesita surtido</b> de este catálogo con un stock objetivo de ${obj} mes${obj===1?"":"es"}.`;
  $("#an-cat-resumen").innerHTML=`<div class="an-sum">
    <p class="an-frase">${frase}</p>
    <div class="an-kpis">
      <div class="an-kpi"><span>D041 disponible</span><b>${anFmt(exD)}</b><i>${um}</i></div>
      <div class="an-kpi ${nDef.length?"r":""}"><span>Necesitan surtido</span><b>${nDef.length}</b><i>${anFmt(totFalta)} ${um} por cubrir</i></div>
      <div class="an-kpi"><span>En rango</span><b>${nOk.length}</b><i>entre ${obj} y ${Math.max(3,obj)} meses</i></div>
      <div class="an-kpi ${nExc.length?"a":""}"><span>Con excedente</span><b>${nExc.length}</b><i>${anFmt(totExc)} ${um} de sobra</i></div>
      <div class="an-kpi"><span>Sin consumo</span><b>${nSc.length}</b><i>de ${all.length} almacenes</i></div>
    </div>
    ${(totSug>exD && exD>=0 && nDef.length)?`<div class="an-warn">Ojo: lo sugerido en la tabla suma ${anFmt(totSug)} y D041 solo tiene ${anFmt(exD)}. Cada fila respeta lo que hay en D041, pero no alcanza para todas a la vez: prioriza a los de menos meses de inventario.</div>`:""}
    <div class="an-meta">CPM = consumo de los últimos ${N} meses${periodo?` (${periodo})`:""} ÷ ${N} · Consumo total de los almacenes: ${anFmt(consTot)} ${um} (${anFmt(cpmTot,1)} al mes) · Existencia en almacenes: ${anFmt(exAlmTot)}</div>
  </div>`;
  // --- filas de la tabla
  anDatosCat=all.filter(r=>{
    if(qFilt && !(r.alm.toLowerCase().includes(qFilt)||anNombre(r.alm).toLowerCase().includes(qFilt))) return false;
    if(fEst==="cons" && r.est==="sc") return false;
    if(fEst==="surtir" && r.est!=="def") return false;
    if(fEst==="exc" && r.est!=="exc") return false;
    if(fEst==="ok" && r.est!=="ok") return false;
    if(fEst==="sc" && r.est!=="sc") return false;
    if(soloRec && !((DB.directorio?.almacenes?.[r.alm])?.recurrente)) return false;
    return true;
  });
  const val=(r,c)=> c==="mInv" ? (r.mInv==null? 1e12 : r.mInv) : (r[c]||0);
  anDatosCat.sort((a,b)=>{
    if(anSortCatCol==="alm") return a.alm.localeCompare(b.alm)*anSortCatDir;
    const d=(val(a,anSortCatCol)-val(b,anSortCatCol))*anSortCatDir;
    return d || (b.cons-a.cons) || a.alm.localeCompare(b.alm);
  });
  const ic=c=>c===anSortCatCol?(anSortCatDir===1?" ▲":" ▼"):" ⇅";
  $("#an-cat-title").innerHTML=`${cat} · ${m.desc} <span style="color:var(--muted);font-size:13px;font-weight:400">${um}</span>`;
  $("#an-cat-count").textContent=`${anDatosCat.length} de ${all.length} almacenes`;
  const tbl=$("#an-tabla-cat");
  tbl.innerHTML=`<thead><tr>
    <th onclick="_anSortCat('alm')" title="Almacén auxiliar">Almacén${ic("alm")}</th>
    <th class="r" onclick="_anSortCat('cons')" title="Lo que consumió en los últimos ${N} meses">Consumo ${N} m${ic("cons")}</th>
    <th class="r" onclick="_anSortCat('cpm')" title="Consumo promedio mensual = consumo ÷ ${N}">CPM${ic("cpm")}</th>
    <th class="r" onclick="_anSortCat('ex')" title="Existencia actual en el almacén">Existencia${ic("ex")}</th>
    <th class="r" onclick="_anSortCat('mInv')" title="Existencia ÷ CPM: para cuántos meses alcanza lo que tiene">Meses de inv.${ic("mInv")}</th>
    <th class="r" onclick="_anSortCat('nec')" title="CPM × ${obj} meses: lo que debería tener">Stock obj. (${obj}m)${ic("nec")}</th>
    <th class="r" onclick="_anSortCat('surtir')" title="Lo que se le debe mandar desde D041 (redondeado y sin pasar de la existencia de D041)">Surtir desde D041${ic("surtir")}</th>
    <th title="Situación del almacén">Estado</th><th></th>
  </tr></thead><tbody>${anDatosCat.length? anDatosCat.map(r=>{
    const {alm,cons,cpm,ex,nec,surtir,mInv,est,exceso}=r, sc=est==="sc";
    const [bc,bt]=AN_EST[est];
    const detalle= est==="exc" ? `<small class="an-sub">sobran ${anFmt(exceso)}</small>` : (est==="def" && surtir<Math.round(r.falta) ? `<small class="an-sub">faltan ${anFmt(Math.round(r.falta)-surtir)} en D041</small>` : "");
    const yaFijada=_anFijadas.some(f=>f.cat===cat&&f.alm===alm);
    const mi = mInv==null? "—" : anFmt(mInv,1);
    const miCls = mInv==null? "" : (est==="def"?"an-rojo":(est==="exc"?"an-ambar":""));
    return `<tr>
      <td><div class="an-alm-code">${alm}</div><div class="an-alm-name">${anNombre(alm)}</div></td>
      <td class="r num">${sc?"—":anFmt(cons)}</td>
      <td class="r num">${sc?"—":anFmt(cpm,1)}</td>
      <td class="r num">${anFmt(ex)}</td>
      <td class="r num ${miCls}">${mi}</td>
      <td class="r num">${sc?"—":anFmt(nec)}</td>
      <td class="r num" style="font-weight:700;color:${surtir>0?"var(--low)":"var(--muted)"}">${surtir>0?anFmt(surtir):"—"}</td>
      <td><span class="an-badge ${bc}">${bt}</span>${detalle}</td>
      <td><button class="btn an-fijar" data-cat="${cat}" data-alm="${alm}"
          data-desc="${(m.desc||"").replace(/"/g,"")}" data-um="${um}"
          data-cons="${cons}" data-ex="${ex}" data-dist="${surtir}"
          style="${yaFijada?"background:var(--primary);color:#fff":""}"
          title="${yaFijada?"Ya fijada":"Fijar en tabla custom"}">${AN_ICON.pin}</button></td>
    </tr>`;}).join(""):`<tr><td colspan="9" class="empty">Ningún almacén coincide con el filtro actual.</td></tr>`}</tbody>`;
  const how=$("#an-cat-how-b"); if(how) how.innerHTML=`
    <ul>
      <li><b>Consumo ${N} m</b>: lo que consumió el almacén en los últimos ${N} meses cargados${periodo?` (${periodo})`:""}. Es el mismo consumo que usa OR.</li>
      <li><b>CPM</b>: consumo promedio mensual = consumo ÷ ${N}. El número de meses nunca puede ser mayor a los meses cargados (${(window.txMesesCargados&&txMesesCargados())||"—"}).</li>
      <li><b>Meses de inv.</b>: existencia ÷ CPM. Cuántos meses le alcanza lo que tiene.</li>
      <li><b>Stock obj.</b>: CPM × ${obj} meses (el stock objetivo que eliges arriba).</li>
      <li><b>Surtir desde D041</b>: stock obj. − existencia, redondeado y sin pasar de lo que hay en D041. Es el mismo cálculo de OR.</li>
      <li><b>Estado</b>: <i>Necesita surtido</i> = tiene menos que el stock obj.; <i>En rango</i> = entre el stock obj. y ${Math.max(3,obj)} meses; <i>Excedente</i> = más de ${Math.max(3,obj)} meses de CPM; <i>Sin consumo</i> = no consumió en el periodo.</li>
      <li>D041 no aparece en la tabla porque es el almacén que surte. Solo se listan almacenes que están en el TOTAL cargado.</li>
    </ul>`;
  tbl.querySelectorAll(".an-fijar").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,cons,ex,dist}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:+cons,ex:+ex,dist:+dist});
    anRenderTablaCat();
  });
}
let _anFijadasExpandida=false;
function _fijarFila(fila){
  const idx=_anFijadas.findIndex(f=>f.cat===fila.cat&&f.alm===fila.alm);
  if(idx>=0) _anFijadas.splice(idx,1); // toggle: si ya existe, quitar
  else _anFijadas.push(fila);
  _renderFijadas();
}
function _renderFijadas(){
  const bar=document.getElementById("an-fijadas-bar");
  const chips=document.getElementById("an-fijadas-chips");
  const tablaWrap=document.getElementById("an-fijadas-tabla");
  const btnExpand=document.getElementById("an-toggle-expand");
  if(!bar||!chips) return;
  if(!_anFijadas.length){ bar.classList.remove("on"); _anFijadasExpandida=false; return; }
  bar.classList.add("on");
  chips.innerHTML=_anFijadas.map((f,i)=>`
    <div class="fijada-chip">
      <span><b>${f.cat}</b> · ${f.alm} <span style="color:var(--muted);font-size:11px">${(f.desc||"").substring(0,25)}</span></span>
      <button onclick="_quitarFijada(${i})" title="Quitar">×</button>
    </div>`).join("");
  if(btnExpand) btnExpand.textContent=_anFijadasExpandida?"▴ Colapsar":`▾ Expandir (${_anFijadas.length})`;
  if(tablaWrap){
    tablaWrap.style.display=_anFijadasExpandida?"block":"none";
    if(_anFijadasExpandida) tablaWrap.innerHTML=_tplTablaFijadas();
  }
}
function _toggleFijadasExpandida(){ _anFijadasExpandida=!_anFijadasExpandida; _renderFijadas(); }
// Misma cuenta que usa la exportación, pero renderizada en pantalla — así con varios
// catálogos fijados se ve la tabla real (existencia, consumo, meses restantes) sin
// tener que descargar el Excel nada más para revisarla.
function _tplTablaFijadas(){
  const obj=anMStk();
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const filas=_anFijadas.map(f=>{
    const m=mat(f.cat);
    const cons=anCons(f.alm,f.cat);
    const per=anPerAlm(f.alm);
    const mens=cons/per, nec=mens*obj;
    const ex=DB.existencias?.[f.cat]?.[f.alm]||0;
    const dist=Math.max(0,nec-ex);
    const exD=(DB.existencias?.[f.cat]?.[DIST()])||0;
    const restan=mens>0 ? ex/mens : null;
    const critico=restan!=null&&restan<1;
    return {...f,desc:m.desc||f.desc,um:m.um||f.um,cons,mens,ex,nec,dist,exD,restan,critico};
  });
  return `<div class="scroll" style="max-height:320px"><table>
    <thead><tr>
      <th>Catálogo</th><th>Descripción</th><th>Almacén</th><th class="r">UM</th>
      <th class="r">Cons. mensual</th><th class="r">Existencia</th><th class="r">Meses restantes</th><th></th>
    </tr></thead><tbody>${filas.map((f,i)=>`
      <tr ${f.critico?'style="background:var(--low-bg)"':""}>
        <td class="cat num">${f.cat}</td>
        <td><div class="an-d" title="${((f.desc)||"").replace(/"/g,"")}">${f.desc||""}</div></td>
        <td style="font-size:12px">${f.alm} · ${anNombre(f.alm)}</td>
        <td class="r" style="font-size:11px;color:var(--muted)">${f.um||""}</td>
        <td class="r num">${anFmt(f.mens,1)}</td>
        <td class="r num">${anFmt(f.ex)}</td>
        <td class="r num" style="${f.critico?"font-weight:700;color:var(--low)":""}">${f.restan==null?"—":anFmt(f.restan,2)}</td>
        <td><button class="linkish" onclick="_quitarFijada(${i})" style="color:#c0392b">Quitar</button></td>
      </tr>`).join("")}</tbody></table></div>`;
}
function _quitarFijada(i){ _anFijadas.splice(i,1); _renderFijadas(); }
function _exportarCustom(){
  if(!_anFijadas.length){ alert("No hay filas fijadas."); return; }
  const obj=anMStk();
  const aoa=[
    [`Tabla personalizada · Stock obj. ${obj}m · ${anCpmTxt()}`],
    [],
    ["Catálogo","Descripción","U.M.","Almacén","Nombre almacén","Consumo total",
     "Cons. mensual","Existencia",`Stock obj.(${obj}m)`,"Distribución","D041 disponible","Meses restantes","Crítico"],
    ..._anFijadas.map(f=>{
      const m=mat(f.cat);
      const cons=anCons(f.alm,f.cat);
      const per=anPerAlm(f.alm);
      const mens=cons/per, nec=mens*obj;
      const ex=DB.existencias?.[f.cat]?.[f.alm]||0;
      const dist=Math.max(0,nec-ex);
      const exD=(DB.existencias?.[f.cat]?.[DIST()])||0;
      const restan=mens>0 ? ex/mens : null;
      return [f.cat,m.desc||f.desc,m.um||f.um,f.alm,anNombre(f.alm),
              cons,+(mens.toFixed(2)),ex,
              +(nec.toFixed(2)),+(dist.toFixed(1)),exD,
              restan==null?"":+(restan.toFixed(2)), restan!=null&&restan<1?"Sí":"No"];
    })
  ];
  descargarXLSX(aoa,"Distribución",`Analisis_Custom_${fechaTag()}`);
}
function _anSortCat(col){ anRenderTablaCat(col); }

/* ---- Análisis por almacén ---- */
function anRenderAlm(){
  const alm=$("#an-alm-sel")?.value; if(!alm) return;
  const per=anPerAlm(alm), obj=anMStk();
  const cAlm=anConsAlm(alm), eAlm={};
  // existencias del almacén
  for(const [cat,e] of Object.entries(DB.existencias)) if(alm in e) eAlm[cat]=e[alm];
  const q=($("#an-alm-buscar")?.value||"").toLowerCase();
  const soloDem=$("#an-solo-pos")?.checked;
  const D=DIST(), eD={};
  for(const [cat,e] of Object.entries(DB.existencias)) if(D in e) eD[cat]=e[D];
  anDatosAlm=Object.keys(cAlm).filter(cat=>{
    const m=mat(cat);
    if(q && !(cat.includes(q)||(m.desc||"").toLowerCase().includes(q))) return false;
    const dist=Math.max(0,(cAlm[cat]/per)*obj-(eAlm[cat]||0));
    if(soloDem && dist<0.5) return false;
    return true;
  }).map(cat=>{
    const m=mat(cat), cons=cAlm[cat]||0, ex=eAlm[cat]||0;
    const mens=cons/per, nec=mens*obj, dist=Math.max(0,nec-ex), exD=eD[cat]||0;
    return {cat,desc:m.desc,um:m.um,area:m.area,cons,mens,ex,nec,dist,exD};
  }).sort((a,b)=>b.dist-a.dist);
  anSortAlmCol="dist"; anSortAlmDir=-1;
  $("#an-alm-title").innerHTML=`${alm} · ${anNombre(alm)}`;
  _pintarTablaAlm(obj);
}
function _pintarTablaAlm(obj){
  const col_=anSortAlmCol, dir_=anSortAlmDir;
  const ic=c=>c===col_?(dir_===1?" ▲":" ▼"):" ⇅";
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const o=obj||anMStk();
  const filas=[...anDatosAlm].sort((a,b)=>{
    if(["cat","desc","area"].includes(col_)) return String(a[col_]||"").localeCompare(String(b[col_]||""))*dir_;
    return ((a[col_]||0)-(b[col_]||0))*dir_;
  });
  const alm=$("#an-alm-sel")?.value||"";
  const wrap=document.getElementById("an-tabla-alm");
  const btnExp=document.getElementById("an-btn-exp-alm");
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">Sin coincidencias.</div>`; if(btnExp) btnExp.style.display="none"; return; }
  $("#an-alm-count").textContent=`${filas.length} catálogos`;
  wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr>
      <th onclick="_anSortAlm('cat')">Catálogo${ic("cat")}</th>
      <th onclick="_anSortAlm('desc')">Descripción${ic("desc")}</th>
      <th class="r">UM</th>
      <th class="r" onclick="_anSortAlm('mens')">Cons. mensual${ic("mens")}</th>
      <th class="r" onclick="_anSortAlm('ex')">Existencia ${alm}${ic("ex")}</th>
      <th class="r" onclick="_anSortAlm('nec')">Stock obj.(${o.toFixed(1)}m)${ic("nec")}</th>
      <th class="r" onclick="_anSortAlm('dist')">Distribución${ic("dist")}</th>
      <th class="r" onclick="_anSortAlm('exD')">D041 disponible${ic("exD")}</th>
      <th>D041</th><th></th>
    </tr></thead><tbody>${filas.map(({cat,desc,um,cons,mens,ex,nec,dist,exD})=>{
      const badge=dist<0.5?""
        :exD>=dist?`<span class="an-badge v">OK</span>`:`<span class="an-badge r">Insuf.</span>`;
      const yaFijada=_anFijadas.some(f=>f.cat===cat&&f.alm===alm);
      return `<tr>
        <td class="cat num">${cat}</td>
        <td><div class="an-d" title="${((desc)||"").replace(/"/g,"")}">${desc||""}</div></td>
        <td class="r" style="font-size:11px;color:var(--muted)">${um||""}</td>
        <td class="r num">${anFmt(mens,1)}</td>
        <td class="r num">${anFmt(ex)}</td>
        <td class="r num">${anFmt(nec,1)}</td>
        <td class="r num" style="font-weight:700;color:${dist>0.5?"var(--low)":"var(--ok)"}">${dist>0.5?anFmt(dist,1):"—"}</td>
        <td class="r num">${anFmt(exD)}</td>
        <td>${badge}</td>
        <td><button class="btn an-fijar-alm" data-cat="${cat}" data-alm="${alm}"
            data-desc="${(desc||"").replace(/"/g,"")}" data-um="${um||""}" data-cons="${cons}" data-ex="${ex}"
            style="${yaFijada?"background:var(--primary);color:#fff":""}"
            title="${yaFijada?"Ya fijada":"Fijar en tabla personalizada"}">${AN_ICON.pin}</button></td></tr>`;
    }).join("")}</tbody></table></div>`;
  if(btnExp) btnExp.style.display="inline-flex";
  wrap.querySelectorAll(".an-fijar-alm").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,cons,ex}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:+cons,ex:+ex,dist:0});
    _pintarTablaAlm(o);
  });
}
function _anSortAlm(col){
  if(col===anSortAlmCol) anSortAlmDir=-anSortAlmDir; else { anSortAlmCol=col; anSortAlmDir=["cat","desc","area"].includes(col)?1:-1; }
  _pintarTablaAlm(anMStk());
}
function anExportarAlm(){
  if(!anDatosAlm.length) return; const alm=$("#an-alm-sel")?.value, obj=anMStk();
  descargarXLSX([
    [`Almacén ${alm} · ${anNombre(alm)} — qué repartir desde ${DIST()}`,""],[`${anCpmTxt(alm)} | Stock obj: ${obj}m`,""],
    [],["Catálogo","Descripción","UM","Área","Consumo total","Cons. mensual","Existencia",`Stock obj.(${obj}m)`,"Distribución",`${DIST()} disponible`],
    ...anDatosAlm.map(r=>[r.cat,r.desc||"",r.um||"",r.area||"",r.cons,+(r.mens.toFixed(2)),r.ex,+(r.nec.toFixed(2)),+(r.dist.toFixed(1)),r.exD])
  ],"Distribución",`Dist_${alm}_${fechaTag()}`);
}
function anExportarCat(){
  if(!anCatSel) return; const cat=anCatSel, m=mat(cat), obj=anMStk(), N=anVentana();
  // Exactamente los datos y filtros de la tabla en pantalla
  const nom={def:"Necesita surtido",ok:"En rango",exc:"Excedente",sc:"Sin consumo"};
  const periodo=(window.consumosMensuales&&consumosMensuales.doc)? consumosMensuales.periodoTxt().replace(/ \(.*/,"") : "";
  const rows=anDatosCat.map(r=>[r.alm,anNombre(r.alm),r.cons,+(r.cpm.toFixed(2)),r.ex,r.mInv==null?"":+(r.mInv.toFixed(1)),+(r.nec.toFixed(2)),r.surtir,nom[r.est],r.est==="exc"?+(r.exceso.toFixed(1)):""]);
  const exD=(DB.existencias?.[cat]?.[DIST()])||0;
  descargarXLSX([
    [`Catálogo: ${cat} — ${m.desc||""} (${m.um||""})`],
    [`CPM: últimos ${N} meses${periodo?" ("+periodo+")":""} | Stock obj: ${obj} meses | D041 disponible: ${exD}`],
    [],["Almacén","Nombre",`Consumo ${N} m`,"CPM","Existencia","Meses de inv.",`Stock obj. (${obj}m)`,"Surtir desde D041","Estado","Excedente (pzas)"],
    ...rows
  ],"Distribución",`Dist_${cat}_${fechaTag()}`);
}
/* ---- Consumo propio por almacén: global de materiales, críticos marcados (<1 mes) ---- */
function anRenderCriticos(alm){
  const per=anPerAlm(alm);
  const cAlm=anConsAlm(alm);
  const eAlm={};
  for(const [cat,e] of Object.entries(DB.existencias)) if(alm in e) eAlm[cat]=e[alm];

  // Existencia total por Nombre Genérico (grupo de sustitutos) en este almacén, para poder
  // restarle la propia y saber cuánto hay disponible en sus sustitutos.
  const totalPorNG={};
  for(const c of Object.keys(DB.materiales)){
    const ngc=ngDe(c);
    if(!ngc) continue; // sin NG = no tiene sustitutos registrados
    totalPorNG[ngc]=(totalPorNG[ngc]||0)+(eAlm[c]||0);
  }

  // Base = TODO el maestro de materiales (no solo los que tienen consumo registrado para este almacén),
  // así se ve el global y se marca claramente "Sin consumo" donde no haya dato en vez de simplemente omitirlos.
  anDatosCrit=Object.keys(DB.materiales).map(cat=>{
    const m=mat(cat);
    const tieneCons=cAlm[cat]!==undefined;
    const cons=tieneCons?Math.max(0,cAlm[cat]||0):0; // consumos negativos (ajustes/errores del origen) se tratan como sin consumo, no como demanda
    const ex=eAlm[cat]||0;
    const mens=tieneCons ? cons/per : null; // null = sin archivo de consumo para este material en este almacén
    const restan=(mens!==null && mens>0) ? ex/mens : null; // null = sin consumo o consumo en 0, no aplica "crítico"
    const critico=restan!==null && restan<1; // umbral fijo: menos de 1 mes de consumo propio en existencia

    const ng=ngDe(cat)||"";
    const exGrupoTotal=ng ? (totalPorNG[ng]||0) : ex; // sin NG, su "grupo" es solo él mismo
    const exSustitutos=ng ? Math.max(0,exGrupoTotal-ex) : 0;
    const restanConSustituto=(mens!==null && mens>0) ? exGrupoTotal/mens : null;
    // Sigue siendo crítico DESPUÉS de contar sustitutos = de verdad hay que comprarlo.
    // Si es crítico solo (ex propia baja) pero el sustituto lo cubre, no urge comprar.
    const necesitaComprar=critico && (restanConSustituto===null || restanConSustituto<1);

    return {cat,desc:m.desc,um:m.um,area:m.area,tieneCons,cons,mens,ex,restan,critico,
            ng,exSustitutos,restanConSustituto,necesitaComprar};
  });
  anSortCritCol="rest"; anSortCritDir=1;
  _pintarTablaCriticos();
}
function _filasCriticos(){
  const col_=anSortCritCol, dir_=anSortCritDir;
  const q=($("#an-crit-buscar")?.value||"").toLowerCase();
  const soloCrit=$("#an-crit-solo")?.checked;
  const soloCompra=$("#an-crit-solo-compra")?.checked;
  return anDatosCrit.filter(r=>{
    if(q && !(r.cat.includes(q) || (r.desc||"").toLowerCase().includes(q))) return false;
    if(soloCrit && !r.critico) return false;
    if(soloCompra && !r.necesitaComprar) return false;
    return true;
  }).sort((a,b)=>{
    if(["cat","desc","area"].includes(col_)) return String(a[col_]||"").localeCompare(String(b[col_]||""))*dir_;
    const k=col_==="rest"?"restan":col_;
    const av=a[k]==null?Infinity:a[k], bv=b[k]==null?Infinity:b[k];
    return (av-bv)*dir_;
  });
}
function _pintarTablaCriticos(){
  const col_=anSortCritCol, dir_=anSortCritDir;
  const ic=c=>c===col_?(dir_===1?" ▲":" ▼"):" ⇅";
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const wrap=document.getElementById("an-tabla-crit");
  const btnExp=document.getElementById("an-btn-exp-crit");
  if(!wrap) return;

  const filas=_filasCriticos();
  const nCrit=anDatosCrit.filter(r=>r.critico).length;
  const nCompra=anDatosCrit.filter(r=>r.necesitaComprar).length;
  const alm=anCriticoAlmSel;

  if(!filas.length){
    wrap.innerHTML=`<div class="empty" style="padding:24px">Sin coincidencias.</div>`;
    if(btnExp) btnExp.style.display="none";
    return;
  }
  $("#an-crit-count").textContent=`${filas.length} mostrados · ${nCrit} críticos · ${nCompra} requieren compra · ${Object.keys(DB.materiales).length} en el maestro`;
  wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr>
      <th onclick="_anSortCrit('cat')">Catálogo${ic("cat")}</th>
      <th onclick="_anSortCrit('desc')">Descripción${ic("desc")}</th>
      <th class="r">UM</th>
      <th class="r" onclick="_anSortCrit('mens')">Cons. mensual ${alm}${ic("mens")}</th>
      <th class="r" onclick="_anSortCrit('ex')">Existencia ${alm}${ic("ex")}</th>
      <th class="r" onclick="_anSortCrit('rest')">Meses restantes${ic("rest")}</th>
      <th class="r">Sustitutos (exist.)</th>
      <th></th><th></th>
    </tr></thead><tbody>${filas.map(({cat,desc,um,cons,mens,ex,restan,critico,tieneCons,ng,exSustitutos,necesitaComprar})=>{
      const yaFijada=_anFijadas.some(f=>f.cat===cat&&f.alm===alm);
      let badge="";
      if(necesitaComprar) badge='<span class="an-badge r">Comprar</span>';
      else if(critico) badge='<span class="an-badge" style="background:var(--dist-bg,#fdf6e3);color:var(--dist,#b8860b)">Cubierto por sustituto</span>';
      return `<tr ${necesitaComprar?'style="background:var(--low-bg)"':""}>
        <td class="cat num">${cat}</td>
        <td><div class="an-d" title="${((desc)||"").replace(/"/g,"")}">${desc||""}</div></td>
        <td class="r" style="font-size:11px;color:var(--muted)">${um||""}</td>
        <td class="r num" style="${tieneCons?"":"color:var(--muted);font-style:italic"}">${tieneCons?anFmt(mens,1):"Sin consumo"}</td>
        <td class="r num">${anFmt(ex)}</td>
        <td class="r num" style="${necesitaComprar?"font-weight:700;color:var(--low)":(tieneCons?"":"color:var(--muted);font-style:italic")}">${!tieneCons?"Sin consumo":(restan==null?"—":anFmt(restan,2))}</td>
        <td class="r num" style="${!ng?"color:var(--muted);font-style:italic":""}">${!ng?"Sin sustituto":anFmt(exSustitutos)}</td>
        <td>${badge}</td>
        <td><button class="btn an-fijar-crit" data-cat="${cat}" data-alm="${alm}"
            data-desc="${(desc||"").replace(/"/g,"")}" data-um="${um||""}" data-cons="${cons}" data-ex="${ex}"
            style="${yaFijada?"background:var(--primary);color:#fff":""}"
            title="${yaFijada?"Ya fijada":"Fijar en tabla personalizada"}">${AN_ICON.pin}</button></td>
      </tr>`;}).join("")}</tbody></table></div>`;
  if(btnExp) btnExp.style.display="inline-flex";
  wrap.querySelectorAll(".an-fijar-crit").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,cons,ex}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:+cons,ex:+ex,dist:0});
    _pintarTablaCriticos();
  });
}
function _anSortCrit(col){
  if(col===anSortCritCol) anSortCritDir=-anSortCritDir; else { anSortCritCol=col; anSortCritDir=["cat","desc","area"].includes(col)?1:-1; }
  _pintarTablaCriticos();
}
function anExportarCriticos(){
  if(!anDatosCrit.length) return;
  const per=anPerAlm(anCriticoAlmSel), alm=anCriticoAlmSel;
  const soloCrit=$("#an-crit-solo")?.checked, soloCompra=$("#an-crit-solo-compra")?.checked;
  const filas=_filasCriticos();
  descargarXLSX([
    [`Materiales ${alm} · ${anNombre(alm)} — Consumo propio${soloCompra?" (solo requieren compra)":soloCrit?" (solo críticos)":" (global)"}`,""],
    [`${anCpmTxt(alm)} | Crítico = existencia < 1 mes de consumo propio | Requiere compra = sigue faltando aún sumando existencia de sustitutos (mismo Nombre Genérico)`,""],
    [],["Catálogo","Descripción","UM","Consumo mensual","Existencia","Meses restantes","Crítico","Existencia sustitutos","Requiere compra"],
    ...filas.map(r=>[r.cat,r.desc,r.um,
      r.tieneCons?+(r.mens.toFixed(2)):"Sin consumo",
      r.ex,
      !r.tieneCons?"Sin consumo":(r.restan==null?"":+(r.restan.toFixed(2))),
      r.critico?"Sí":"No",
      r.ng?r.exSustitutos:"Sin sustituto",
      r.necesitaComprar?"Sí":"No"])
  ],"Consumo propio",`Criticos_${alm}_${fechaTag()}`);
}

/* ---- Encontrar material: en qué almacenes hay existencia de un catálogo ---- */
let anDatosBuscar=[];
function anRenderTablaBuscar(){
  const cat=anBuscarCatSel; if(!cat) return;
  const eCat=DB.existencias?.[cat]||{};
  anDatosBuscar=Object.entries(eCat).filter(([alm,ex])=>ex>0)
    .map(([alm,ex])=>({alm,nombre:anNombre(alm),ex}))
    .sort((a,b)=>b.ex-a.ex);
  _pintarTablaBuscar();
}
function _pintarTablaBuscar(){
  const wrap=document.getElementById("an-tabla-buscar");
  const btnExp=document.getElementById("an-btn-exp-buscar");
  if(!wrap) return;
  if(!anDatosBuscar.length){
    wrap.innerHTML=`<div class="empty" style="padding:24px">Sin existencia registrada en ningún almacén para este catálogo.</div>`;
    if(btnExp) btnExp.style.display="none";
    return;
  }
  const total=anDatosBuscar.reduce((s,r)=>s+r.ex,0);
  const anFmt=(n)=>Number(n).toLocaleString("es-MX");
  $("#an-buscar-count").textContent=`${anDatosBuscar.length} almacenes · ${anFmt(total)} en total`;
  wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr><th>Almacén</th><th>Nombre</th><th class="r">Existencia</th></tr></thead>
    <tbody>${anDatosBuscar.map(({alm,nombre,ex})=>`
      <tr ${alm===DIST()?'style="background:var(--ok-bg,#e7f4ec)"':""}>
        <td class="cat num" style="font-weight:${alm===DIST()?700:400}">${alm}${alm===DIST()?" ★":""}</td>
        <td style="font-size:12.5px">${nombre}${alm===DIST()?" — Distribuidor":""}</td>
        <td class="r num" style="font-weight:700">${anFmt(ex)}</td>
      </tr>`).join("")}</tbody></table></div>`;
  if(btnExp) btnExp.style.display="inline-flex";
}
function anExportarBuscar(){
  if(!anDatosBuscar.length || !anBuscarCatSel) return;
  const m=mat(anBuscarCatSel);
  descargarXLSX([
    [`Catálogo: ${anBuscarCatSel} — ${m.desc||""}`,""],
    [],["Almacén","Nombre","Existencia"],
    ...anDatosBuscar.map(r=>[r.alm,r.nombre,r.ex])
  ],"Existencias",`Buscar_${anBuscarCatSel}_${fechaTag()}`);
}

/* ---- Por sustitutos: cada Nombre Genérico como grupo, existencia/consumo combinados en D041 ---- */
function anRenderSustitutos(){
  const D=DIST(), per=anPerAlm(D);
  const cD=anConsAlm(D);
  const eD={};
  for(const [cat,e] of Object.entries(DB.existencias)) if(D in e) eD[cat]=e[D];

  const grupos={};
  for(const cat of Object.keys(DB.materiales)){
    const ng=ngDe(cat);
    if(!ng) continue; // sin Nombre Genérico = no tiene sustitutos, no entra en este análisis
    if(!grupos[ng]) grupos[ng]={ng,cats:[],exTotal:0,consTotal:0};
    grupos[ng].cats.push(cat);
    grupos[ng].exTotal+=eD[cat]||0;
    grupos[ng].consTotal+=Math.max(0,cD[cat]||0); // consumos negativos (ajustes) no cuentan como demanda
  }
  anDatosSust=Object.values(grupos).map(g=>{
    const mens=g.consTotal/per;
    const restan=mens>0 ? g.exTotal/mens : null;
    return {...g,nCats:g.cats.length,mens,restan,critico:g.exTotal<=0};
  });
  anSortSustCol="restan"; anSortSustDir=1;
  anSustExpandido=null;
  _pintarTablaSustitutos();
}
function _filasSustitutos(){
  const q=($("#an-sust-buscar")?.value||"").toLowerCase();
  const col=anSortSustCol, dir=anSortSustDir;
  return anDatosSust.filter(g=>!q||g.ng.toLowerCase().includes(q))
    .sort((a,b)=>{
      if(col==="ng") return a.ng.localeCompare(b.ng)*dir;
      const av=a[col]==null?Infinity:a[col], bv=b[col]==null?Infinity:b[col];
      return (av-bv)*dir;
    });
}
function _pintarTablaSustitutos(){
  const ic=c=>c===anSortSustCol?(anSortSustDir===1?" ▲":" ▼"):" ⇅";
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const wrap=document.getElementById("an-tabla-sust");
  if(!wrap) return;
  const filas=_filasSustitutos();
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">${anDatosSust.length?"Sin coincidencias.":"No hay Nombres Genéricos con sustitutos definidos."}</div>`; return; }
  $("#an-sust-count").textContent=`${filas.length} grupos`;
  wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr>
      <th onclick="_anSortSust('ng')">Nombre genérico${ic("ng")}</th>
      <th class="r" onclick="_anSortSust('nCats')"># Catálogos${ic("nCats")}</th>
      <th class="r" onclick="_anSortSust('mens')">Cons. mensual D041${ic("mens")}</th>
      <th class="r" onclick="_anSortSust('exTotal')">Existencia D041 (grupo)${ic("exTotal")}</th>
      <th class="r" onclick="_anSortSust('restan')">Meses restantes${ic("restan")}</th>
      <th></th><th></th>
    </tr></thead><tbody>${filas.map(g=>`
      <tr ${g.critico?'style="background:var(--low-bg)"':""}>
        <td style="font-weight:700;font-size:12.5px">${g.ng}</td>
        <td class="r num">${g.nCats}</td>
        <td class="r num">${anFmt(g.mens,1)}</td>
        <td class="r num" style="${g.critico?"font-weight:700;color:var(--low)":""}">${anFmt(g.exTotal)}</td>
        <td class="r num">${g.restan==null?"—":anFmt(g.restan,2)}</td>
        <td>${g.critico?'<span class="an-badge r">Sin existencia</span>':""}</td>
        <td><button class="linkish" onclick="_anToggleSustGrupo('${g.ng.replace(/'/g,"\\'")}')">${anSustExpandido===g.ng?"▴ Ocultar":"▾ Ver catálogos"}</button></td>
      </tr>
      ${anSustExpandido===g.ng?`<tr><td colspan="7" style="padding:0">${_tplDetalleSustGrupo(g)}</td></tr>`:""}
    `).join("")}</tbody></table></div>`;
  wrap.querySelectorAll(".an-fijar-sust").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,ex}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:0,ex:+ex,dist:0});
    _pintarTablaSustitutos();
  });
}
function _anSortSust(col){
  if(col===anSortSustCol) anSortSustDir=-anSortSustDir; else { anSortSustCol=col; anSortSustDir=col==="ng"?1:-1; }
  _pintarTablaSustitutos();
}
function _anToggleSustGrupo(ng){
  anSustExpandido = anSustExpandido===ng ? null : ng;
  _pintarTablaSustitutos();
}
function _tplDetalleSustGrupo(g){
  const D=DIST();
  const anFmt=(n,d=0)=>n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const filas=g.cats.map(cat=>{
    const m=mat(cat);
    const ex=(DB.existencias?.[cat]?.[D])||0;
    const yaFijada=_anFijadas.some(f=>f.cat===cat&&f.alm===D);
    return {cat,desc:m.desc,um:m.um,ex,yaFijada};
  }).sort((a,b)=>b.ex-a.ex);
  return `<div style="padding:10px 14px 14px 30px;background:#fbfcfe;border-top:1px solid var(--line)">
    <table style="width:100%">
      <thead><tr style="font-size:10.5px;color:var(--muted);text-transform:uppercase">
        <th style="text-align:left">Catálogo</th><th style="text-align:left">Descripción</th>
        <th class="r">UM</th><th class="r">Existencia D041</th><th></th>
      </tr></thead>
      <tbody>${filas.map(f=>`
        <tr>
          <td class="cat num" style="font-size:12px">${f.cat}</td>
          <td><div class="an-d" title="${(f.desc||"").replace(/"/g,"")}">${f.desc||""}</div></td>
          <td class="r" style="font-size:11px;color:var(--muted)">${f.um||""}</td>
          <td class="r num" style="font-size:12px">${anFmt(f.ex)}</td>
          <td><button class="btn an-fijar-sust" data-cat="${f.cat}" data-alm="${D}"
              data-desc="${(f.desc||"").replace(/"/g,"")}" data-um="${f.um||""}" data-ex="${f.ex}"
              style="${f.yaFijada?"background:var(--primary);color:#fff":""}" title="${f.yaFijada?"Ya fijada":"Fijar"}">${AN_ICON.pin}</button></td>
        </tr>`).join("")}</tbody>
    </table></div>`;
}
function anExportarSustitutos(){
  if(!anDatosSust.length) return;
  const filas=_filasSustitutos();
  descargarXLSX([
    [`Análisis por sustitutos (Nombre Genérico) — Almacén Distribuidor D041`,""],
    [`Consumo y existencia son la suma de todos los catálogos de cada grupo`,""],
    [],["Nombre genérico","# Catálogos","Cons. mensual D041","Existencia D041 (grupo)","Meses restantes","Sin existencia"],
    ...filas.map(g=>[g.ng,g.nCats,+(g.mens.toFixed(2)),g.exTotal,g.restan==null?"":+(g.restan.toFixed(2)),g.critico?"Sí":"No"])
  ],"Por sustitutos",`Sustitutos_${fechaTag()}`);
}


