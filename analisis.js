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
  regreso:'<svg viewBox="0 0 24 24"><path d="M3 12h13M10 5l-7 7 7 7M21 4v16"/></svg>',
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
.an .an-seg{display:inline-flex;border:1px solid var(--an-line);border-radius:9px;overflow:hidden;background:#fff}.an .an-seg button{border:0;background:transparent;padding:7px 14px;font:inherit;font-size:13px;font-weight:600;color:var(--an-mut);cursor:pointer}.an .an-seg button.on{background:#0a4ea3;color:#fff}.an .an-seg button+button{border-left:1px solid var(--an-line)}
.an .anm-bk{position:fixed;inset:0;background:rgba(15,27,45,.48);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px}
.an .anm{background:#fff;color:var(--an-ink);border-radius:14px;width:min(900px,100%);max-height:94vh;display:flex;flex-direction:column;box-shadow:0 24px 70px rgba(0,0,0,.35)}
.an .anm-h{padding:16px 20px 12px;border-bottom:1px solid var(--an-line);display:flex;gap:12px;align-items:flex-start}
.an .anm-h h3{margin:0 0 2px;font-size:16px;font-weight:700}.an .anm-h p{margin:0;font-size:12.5px;color:var(--an-mut)}
.an .anm-x{margin-left:auto;border:0;background:none;font-size:22px;line-height:1;color:var(--an-mut);cursor:pointer;padding:0 4px}
.an .anm-top{padding:10px 20px;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;background:#f7f9fc;border-bottom:1px solid var(--an-line);font-size:13px}
.an .anm-top input{width:96px;text-align:right;height:30px;border:1px solid var(--an-line);border-radius:7px;padding:0 8px;font:inherit;font-weight:700}
.an .anm-body{overflow:auto;padding:4px 20px 8px}
.an .anm-body table{width:100%;border-collapse:collapse;font-size:13px}
.an .anm-body th{position:sticky;top:0;background:#fff;text-align:right;font-size:11px;text-transform:uppercase;letter-spacing:.3px;color:var(--an-mut);padding:8px 8px;border-bottom:1px solid var(--an-line);white-space:normal;line-height:1.2}
.an .anm-body th:first-child,.an .anm-body td:first-child{text-align:left}
.an .anm-body td{padding:7px 8px;border-bottom:1px solid #f0f3f7;text-align:right;font-variant-numeric:tabular-nums;white-space:normal}
.an .anm-body tr.sel td{background:#f2f7ff}
.an .anm-body input.anm-q{width:88px;text-align:right;height:30px;border:1px solid var(--an-line);border-radius:7px;padding:0 8px;font:inherit;font-weight:700}
.an .anm-body input.anm-q:focus,.an .anm-top input:focus{outline:2px solid #9dc0ee;border-color:#0a4ea3}
.an .an-ngchips{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}.an .an-ngchips-t{font-size:12px;color:var(--an-mut)}.an .an-ngchip{display:inline-flex;align-items:center;gap:6px;background:#e8f0fe;color:#0a4ea3;border:1px solid #c5d6f5;border-radius:999px;padding:3px 4px 3px 10px;font-size:12px;font-weight:600;max-width:340px;white-space:nowrap}.an .an-ngchip i{font-style:normal;font-weight:400;color:#475569}.an .an-ngchip button{border:0;background:#c5d6f5;color:#0a4ea3;border-radius:50%;width:18px;height:18px;line-height:16px;cursor:pointer;font-size:13px;padding:0}
.an .anm-sep td{background:#eef6ee;color:#166534;font-weight:700;font-size:12px;padding:6px 10px}.an .anm-sep td span{font-weight:400;color:#475569;margin-left:10px}
.an .anm-warn{display:block;font-size:11px;color:#8a5a00;font-weight:600;margin-top:2px}
.an .anm-f{padding:12px 20px;border-top:1px solid var(--an-line);display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center}
.an .anm-chip{padding:5px 11px;border-radius:99px;font-size:12.5px;font-weight:700;background:#eef1f5}
.an .anm-chip.ok{background:#e5f4ec;color:#166a3d}.an .anm-chip.mal{background:#fdecea;color:#a12626}
.an .btn.pri{background:#0a4ea3;color:#fff;box-shadow:none}.an .btn.pri:hover{background:#083f85;color:#fff}
.an .an-crit-plan-t{font-size:11.5px;font-weight:700;color:#166a3d;margin-top:4px}
.an .an-plan-bar{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:0 0 10px;padding:9px 14px;background:#f2f7ff;border:1px solid #cfe0f7;border-radius:10px;font-size:13px}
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

let anTab_="hub", anSortCatCol="dist", anSortCatDir=-1, anSortAlmCol="surtir", anSortAlmDir=-1;
let anDatosCat=[], anDatosAlm=[], anCatSel=null;
let anBuscarCatSel=null;
let anDatosSust=[], anSustExpandido=null, anSortSustCol="cob", anSortSustDir=1;
let _anFijadas=[]; // filas fijadas para tabla custom

// Un solo listener global para cerrar las listas de sugerencias (antes se acumulaba uno por cada vez que se abría el módulo)
if(!window._anDocClk){ window._anDocClk=true; document.addEventListener("click",e=>{
  document.querySelectorAll(".an-cat-sugs").forEach(sg=>{ if(sg.style.display!=="none" && !sg.parentElement.contains(e.target)) sg.style.display="none"; });
}); }
function modAnalisis(){
  // Al entrar al módulo desde el menú, el CPM vuelve a proponerse con el máximo de meses cargados.
  if(!document.querySelector("#moduleView .an")){ anNCPM=null; try{ const _M=window.txMesesCargados?txMesesCargados():0; if(_M&&window.TX_PARAMS) TX_PARAMS.mCPM=_M; }catch(e){} }
  const conCons=Object.keys(DB.consumos||{});
  const almsCons=conCons.filter(a=>anGolfoSet().has(a));
  const porCentro={}; const conEx=almacenesConExistencia();
  almList().filter(a=>conEx.has(a.clave)&&anGolfoSet().has(a.clave)).forEach(a=> (porCentro[a.centro_desc||a.centro] ||= []).push(a));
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
      ["critico","Críticos","Panorama de lo que está crítico en Pacífico Golfo o en D041, con la cantidad a reponer.",tieneConsumos?"":"Sin consumos"],
      ["buscar","Encontrar material","Busca un catálogo y ve en qué almacenes hay existencia.",""],
      ["sustitutos","Por sustitutos","Cada nombre genérico como grupo: existencia y consumo combinados.",tieneConsumos?"":"Sin consumos"],
      ["regreso","Regreso a D041","Pega o sube una lista de materiales y ve de qué almacenes se pueden recuperar.",tieneConsumos?"":"Sin consumos"]];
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
        if(anTab_==="buscar") anBuscarCatSel=null;
        if(anTab_==="sustitutos") anSustExpandido=null;
        const tit={cat:"Distribución por catálogo",alm:"Distribución por almacén",critico:"Críticos",buscar:"Encontrar material",sustitutos:"Por sustitutos",regreso:"Regreso a D041"}[anTab_];
        (window.conCarga||((f)=>f()))(modAnalisis, "Abriendo "+tit, "");
      };
      c.onclick=go; c.onkeydown=e=>{ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); go(); } };
    });
    return;
  }


  const anTituloVista={cat:"Distribución por catálogo",alm:"Distribución por almacén",critico:"Críticos",buscar:"Encontrar material",sustitutos:"Por sustitutos",regreso:"Regreso a D041"}[anTab_]||"";
  $("#moduleView").innerHTML=`<div class="an"><div class="an-wrap">
    <div class="an-top">
      <div class="an-crumb"><button id="anBtnHome" title="Volver al menú de Análisis">‹ Análisis</button><span class="sep">/</span><b>${anTituloVista}</b></div>
      <div class="an-params">
        <label class="an-f" id="anStkWrap"><span>Stock obj.</span><input type="number" id="anMStk" value="${mStk}" min="0.5" max="12" step="0.5"></label>
        <label class="an-f" id="anAlcWrap" title="Pacífico Golfo = áreas Chilpancingo, Acapulco, Morelos, Puebla, Tlaxcala, Veracruz, Córdoba, Jalapa y 5 almacenes de Oaxaca"><span>Alcance</span><select id="anAlc"><option value="golfo" ${anAlcance==="golfo"?"selected":""}>★ Pacífico Golfo</option><option value="todos" ${anAlcance==="todos"?"selected":""}>Todos los almacenes</option></select></label>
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
          Carga los consumos mensuales en Configuración → Consumos mensuales para ver el análisis por almacén.</div></div>`:`
      <div class="controls">
        <div class="an-cat-wrap" style="min-width:200px">
          <input id="an-alm-input" class="an-cat-input" placeholder="Elegir almacén…" autocomplete="off">
          <div id="an-alm-sugs" class="an-cat-sugs"></div>
          <input type="hidden" id="an-alm-sel">
        </div>
        <input type="search" id="an-alm-buscar" placeholder="Buscar catálogo o descripción…">
        <select id="an-alm-est" title="Qué catálogos mostrar">
          <option value="surtir">Necesitan surtido</option>
          <option value="exc">Con excedente</option>
          <option value="ok">En rango</option>
          <option value="cons">Con consumo</option>
          <option value="sc">Sin consumo (con existencia)</option>
          <option value="todos">Todos</option>
        </select>
        <button class="btn" id="an-btn-exp-alm" style="display:none">${AN_ICON.dl} Exportar</button>
      </div>
      <div id="an-alm-resumen"></div>
      <div class="panel"><div class="panel-head"><h2 id="an-alm-title">Selecciona un almacén</h2><span class="pill" id="an-alm-count"></span></div>
        <div class="scroll" id="an-tabla-alm"><div class="empty" style="padding:24px">Elige un almacén para ver qué debe surtirle D041.</div></div></div>
      <details class="an-how"><summary>¿Cómo se calcula este reporte?</summary><ul>
        <li><b>CPM</b> = consumo de los últimos N meses ÷ N (los mismos meses que OR; nunca más de los cargados).</li>
        <li><b>Stock objetivo</b> = CPM × meses de stock objetivo: lo que el almacén debería tener.</li>
        <li><b>Surtir desde D041</b> = stock objetivo − existencia, redondeado y sin pasar de lo que hay en D041. Es la misma cuenta que usa OR.</li>
        <li><b>Estado:</b> «Necesita surtido» (existencia menor al objetivo), «Surtido parcial» (D041 no alcanza para todo), «Sin existencia en D041», «En rango», «Excedente» (más de ${anUmb()} meses o el objetivo, lo que sea mayor) y «Sin consumo».</li>
      </ul></details>`}
    </div>
    <!-- Panel CRÍTICOS (panorama Pacífico Golfo / D041) -->
    <div id="an-panel-critico" ${anTab_!=="critico"?"hidden":""}>
      ${!tieneConsumos?`<div class="panel"><div style="padding:16px;color:var(--muted)">
          Carga los consumos mensuales en Configuración → Consumos mensuales para ver esta vista.</div></div>`
      : `
      <div class="controls">
        <div class="an-seg" id="an-crit-alc" role="group" aria-label="Dónde buscar los críticos">
          <button type="button" data-v="golfo" class="${anCritAlc==="golfo"?"on":""}" title="Todo Pacífico Golfo (D041 + almacenes) tiene poco inventario">Críticos en Pacífico Golfo</button>
          <button type="button" data-v="d041" class="${anCritAlc==="d041"?"on":""}" title="D041 tiene poco inventario frente a la demanda de todo Pacífico Golfo">Críticos en D041</button>
        </div>
        <div class="an-seg" id="an-crit-vista" role="group" aria-label="Cómo ver los materiales" title="Agrupar junta los catálogos sustitutos (mismo nombre genérico) en un solo renglón">
          <button type="button" data-v="cat" class="${anCritVista==="cat"?"on":""}">Por catálogo</button>
          <button type="button" data-v="ng" class="${anCritVista==="ng"?"on":""}" title="Un renglón por nombre genérico; se abre para ver sus catálogos">Agrupar por nombre genérico</button>
        </div>
        <label class="an-f"><span>Crítico si hay menos de (meses)</span><input type="number" id="an-crit-umb" value="${anCritUmb}" min="0.1" max="12" step="0.5"></label>
        <button class="btn" id="an-btn-copia-crit" style="margin-left:auto" title="Copia la tabla tal como está filtrada (todas las filas, no solo las visibles) para pegarla en Excel, correo o calendario">Copiar como tabla</button>
        <button class="btn" id="an-btn-exp-crit" title="Excel con fórmulas, notas en los títulos y una hoja de resumen">${AN_ICON.dl} Exportar Excel</button>
      </div>
      <div class="controls">
        <input type="search" id="an-crit-buscar" placeholder="Buscar catálogo, descripción o nombre genérico…">
        <label class="an-f"><span>Mostrar</span><select id="an-crit-niv" title="Qué materiales mostrar">
          <option value="crit">Todos los críticos</option><option value="ag">Solo agotados</option><option value="mc">Solo muy críticos</option><option value="cr">Solo críticos</option>
          <option value="sus">Cubiertos por sustituto</option><option value="rep">Los que hay que reponer</option><option value="todo">Todos (críticos o no, con o sin consumo)</option></select></label>
        <label class="an-f"><span>Área</span><select id="an-crit-area"><option value="">Todas</option>${AREAS.concat(["Sin clasificar"]).map(a=>`<option>${a}</option>`).join("")}</select></label>
        <label class="an-f"><span>Nombre genérico</span><input type="search" id="an-crit-ng" list="an-crit-nglist" placeholder="Elige de la lista o escribe…" autocomplete="off" style="min-width:250px"><datalist id="an-crit-nglist"></datalist></label>
        <label class="an-f"><span>&nbsp;</span><button type="button" class="btn" id="an-crit-ngadd" title="Agrega a la selección todos los nombres genéricos que coinciden con lo escrito (por ejemplo «CABLE» para ver todos los cables)" disabled>Agregar coincidentes</button></label>
        <label class="an-f"><span>Catálogos por grupo</span><select id="an-crit-multi" title="Los grupos con 2 o más catálogos son los que se pueden agrupar como sustitutos"><option value="">Todos</option><option value="2">2 o más (se pueden agrupar)</option><option value="1">Solo 1 catálogo</option></select></label>
        <label class="an-f"><span>Ordenar por</span><select id="an-crit-ord"><option value="meses">Más críticos primero</option><option value="demanda">Mayor consumo</option><option value="cantidad">Más piezas por reponer</option><option value="cat">Catálogo</option></select></label>
      </div>
      <div class="an-meta" id="an-crit-ng-info" style="margin:-4px 0 8px"></div>
      <div id="an-crit-ngchips" class="an-ngchips"></div>
      <div id="an-crit-plan"></div>
      <div id="an-crit-resumen"></div>
      <div class="panel"><div class="panel-head"><h2>Panorama de materiales críticos</h2><span class="pill" id="an-crit-count"></span></div>
        <div class="scroll" id="an-tabla-crit"></div></div>
      <details class="an-how"><summary>¿Cómo se calcula este reporte?</summary><ul>
        <li><b>Crítico</b> = menos de N meses de inventario (por omisión 1). Los meses se miden contra el consumo mensual (CPM) de <b>todo Pacífico Golfo</b>, D041 incluido. <span id="an-crit-golfo"></span></li>
        <li><b>Críticos en Pacífico Golfo</b>: (existencia de D041 + almacenes) ÷ CPM Pacífico Golfo. Falta material en toda el área.</li>
        <li><b>Críticos en D041</b>: existencia de D041 ÷ CPM Pacífico Golfo. D041 no tiene para surtir al área aunque haya en los almacenes; incluye siempre a los críticos de Pacífico Golfo.</li>
        <li><b>Nombre genérico</b> (filtro): lista todos los nombres genéricos con cuántos catálogos tienen y si están críticos. Al elegir uno se ven todos sus catálogos. «Catálogos por grupo» deja ver solo los de 2 o más catálogos, que son los que se pueden agrupar como sustitutos.</li>
        <li><b>Agrupar por nombre genérico</b>: un renglón por grupo de sustitutos, sumando el consumo y la existencia de todos sus catálogos. El nivel, la cantidad sugerida y lo que se puede recuperar se calculan con los totales del grupo. Haz clic en un grupo para ver sus catálogos. Un catálogo sin nombre genérico es su propio grupo.</li>
        <li><b>Agotado</b> = sin existencia. <b>Muy crítico</b> = menos de la mitad del umbral. <b>Crítico</b> = menos del umbral.</li>
        <li><b>Cubierto por sustituto</b> = es crítico, pero sumando los catálogos de su mismo Nombre Genérico sí se alcanza el umbral; no hace falta reponerlo.</li>
        <li><b>Cantidad sugerida</b> = stock obj. × CPM Pacífico Golfo − existencia (de Pacífico Golfo o de D041, según lo que elijas).</li>
        <li><b>Se puede recuperar</b> = lo que los almacenes tienen por encima de sus meses de excedente, hasta la cantidad sugerida. <b>Falta reponer</b> = lo que no cubre ese excedente: hay que comprarlo o conseguirlo fuera de Pacífico Golfo.</li>
        <li><b>Elegir de dónde</b>: en cada material crítico, el botón abre una ventana con los almacenes que tienen existencia y cuánto. Escribes cuánto tomar de cada uno (o usas «Sugerir reparto», que respeta el excedente) y la ventana te dice cuánto falta. Lo elegido forma el <b>plan de traslado</b>, que se puede exportar y viaja dentro de los Excel de Críticos.</li>
        <li>Un consumo negativo (ajustes del origen) se trata como «sin consumo» y esos materiales no aparecen.</li>
      </ul></details>`}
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
      <div id="an-buscar-sust"></div>
      <div class="panel"><div class="panel-head"><h2>Existencia y consumo por almacén</h2><span class="pill" id="an-buscar-count"></span></div>
        <div class="scroll" id="an-tabla-buscar"></div></div>
    </div>
    <!-- Panel REGRESO A D041 -->
    <div id="an-panel-regreso" ${anTab_!=="regreso"?"hidden":""}>
      <div class="panel" id="an-reg-ws" style="margin-bottom:10px">
        <div class="panel-head" style="gap:8px;flex-wrap:wrap"><h2 style="margin:0">Área de trabajo · lista de materiales</h2><span class="pill" id="an-reg-ws-n"></span>
          <span style="margin-left:auto;display:flex;gap:6px"><button class="btn" id="an-reg-ws-big" title="Hacer más grande el cuadro donde se pega la lista">Ampliar</button><button class="btn" id="an-reg-ws-tog" title="Ocultar o mostrar esta área para ver mejor los resultados">Ocultar</button></span></div>
        <div id="an-reg-ws-body" style="padding:8px 10px">
      <div class="controls" style="align-items:flex-start;flex-wrap:wrap">
        <textarea id="an-reg-txt" rows="4" style="flex:1;min-width:260px;resize:vertical;font-family:inherit;font-size:13px;padding:8px;border:1px solid var(--line);border-radius:8px" placeholder="Pega aquí los catálogos (uno por renglón). Si al lado traen la cantidad, también se toma: 1000310  500"></textarea>
        <div style="display:grid;gap:6px">
          <button class="btn" id="an-reg-analizar">Analizar lista pegada</button>
          <label class="btn" style="cursor:pointer;text-align:center">Subir Excel o CSV<input type="file" id="an-reg-file" accept=".xlsx,.xls,.csv" style="display:none"></label>
        </div>
      </div>
        </div>
      </div>
      <div class="controls" id="an-reg-det" style="align-items:flex-end;flex-wrap:wrap;gap:10px">
        <button class="linkish" id="an-reg-limpiar" style="color:#c0392b;align-self:center" title="Borra la lista de materiales y las cantidades editadas">Limpiar lista</button>
        <b style="font-size:13px;align-self:center">O detectar automáticamente:</b>
        <label class="an-f"><span>Meses inv. de Pacífico Golfo ≥</span><input type="number" id="an-reg-minred" value="3" min="0.5" step="0.5"></label>
        <label class="an-f"><span>Meses inv. en D041 &lt;</span><input type="number" id="an-reg-maxd" value="2" min="0" step="0.5"></label>
        <label class="an-f"><span>Área</span><select id="an-reg-area"><option value="">Todas</option>${AREAS.concat(["Sin clasificar"]).map(a=>`<option>${a}</option>`).join("")}</select></label>
        <button class="btn" id="an-reg-detectar">Detectar materiales</button>
        <button class="btn" id="an-reg-panorama" title="Analiza TODOS los catálogos con consumo o existencia en Pacífico Golfo y dice qué hacer con cada uno">Panorama general (todos los catálogos)</button>
        <small style="color:var(--muted);flex-basis:100%">Busca los catálogos con consumo donde todo Pacífico Golfo tiene meses de inventario suficientes pero D041 casi no tiene. Es la lista que se arma a mano con las columnas «mdinv Golfo Pacífico» y «mdinv Dist Pue».</small>
      </div>
      <div class="controls">
        <input type="search" id="an-reg-buscar" placeholder="Filtrar por catálogo, descripción o nombre genérico…">
        <select id="an-reg-est" title="Qué materiales mostrar">
          <option value="todos">Todos</option><option value="ok">Se puede completar</option><option value="parcial">Solo parcial</option>
          <option value="sin">Sin excedente</option><option value="nec0">D041 ya cubre</option><option value="noex">No existen</option>
        </select>
        <select id="an-reg-sit" title="Situación general del material en Pacífico Golfo">
          <option value="">Toda situación</option><option value="redis">Redistribuir</option><option value="directo">Enviar directo entre almacenes</option>
          <option value="exceso">Exceso sin demanda</option><option value="estanc">Estancado (sin consumo)</option><option value="falt">Faltante: reponer</option><option value="equi">Equilibrado</option>
        </select>
        <select id="an-reg-copia-alm" title="Almacén cuya tabla de devoluciones quieres copiar"><option value="">Todos los almacenes</option></select>
        <button class="btn" id="an-btn-copia" title="Copia la tabla de materiales a devolver (del almacén elegido) para pegarla en Excel, correo o calendario">Copiar como tabla</button>
        <button class="btn" id="an-btn-exp-xl" style="margin-left:auto" title="Excel con fórmulas vivas: al cambiar datos, cantidades o parámetros todo se recalcula">${AN_ICON.dl} Excel con fórmulas</button>
        <button class="btn" id="an-btn-exp-reg" title="Excel con los valores tal como se ven en pantalla">${AN_ICON.dl} Exportar valores</button>
      </div>
      <div id="an-reg-resumen"></div>
      <div class="panel"><div class="panel-head"><h2>De dónde recuperar cada material</h2><span class="pill" id="an-reg-count"></span></div>
        <div class="scroll" id="an-tabla-reg"></div></div>
      <details class="an-how"><summary>¿Cómo se calcula este reporte?</summary><ul>
        <li><b>CPM Pacífico Golfo</b> = consumo mensual de los almacenes de Pacífico Golfo (incluido D041) en los últimos N meses. <span id="an-golfo-info"></span></li>
        <li><b>Detección automática</b>: se listan los catálogos con consumo en los que (existencia de todo Pacífico Golfo ÷ CPM Pacífico Golfo) ≥ el primer valor y (existencia de D041 ÷ CPM Pacífico Golfo) &lt; el segundo. Con los valores por omisión (3 y 2) coincide con la tabla que se arma a mano a partir de «mdinv Golfo Pacífico» y «mdinv Dist Pue».</li>
        <li><b>Acción sugerida</b>: los almacenes que necesitan el material son los que tienen menos que stock obj. × su CPM. D041 tiene prioridad: primero se recupera lo que D041 necesita. Solo lo que sobra del excedente se sugiere enviar directo, y únicamente a almacenes de la misma área (Oaxaca va dividido como está en el directorio).</li>
        <li><b>Necesidad</b> = la cantidad de la lista, si la trae; si no, stock obj. × CPM Pacífico Golfo − existencia de D041. Se puede escribir otra cantidad en cada renglón.</li>
        <li><b>Excedente</b> de un almacén = existencia − (umbral de excedente × su CPM). Si no tiene consumo, toda su existencia se considera recuperable. El umbral es el mismo de la OR (hoy ${anUmb()} meses) y nunca es menor al stock obj.</li>
        <li>La necesidad se reparte de mayor a menor excedente y, en el reparto automático, de ningún almacén se toma más que su excedente.</li>
        <li><b>Meses de stock hoy → después</b>: existencia ÷ CPM del almacén, antes y después de devolver. En rojo si el almacén queda por debajo del umbral de excedente.</li>
        <li>Puedes escribir la cantidad que devuelve cada almacén (para cerrar empaques, por ejemplo). Esa cantidad manda: puede ser mayor o menor al excedente, y el stock «después» se recalcula. El resto de la necesidad se sigue repartiendo solo entre los demás almacenes.</li>
      </ul></details>
    </div>
    <!-- Panel POR SUSTITUTOS -->
    <div id="an-panel-sustitutos" ${anTab_!=="sustitutos"?"hidden":""}>
      <div class="controls">
        <input type="search" id="an-sust-buscar" placeholder="Buscar Nombre Genérico…">
        <select id="an-sust-est" title="Qué grupos mostrar">
          <option value="dem">Con demanda</option>
          <option value="crit">Críticos (sin existencia o &lt; 1 mes)</option>
          <option value="sd">Sin demanda</option>
          <option value="todos">Todos</option>
        </select>
        <button class="btn" id="an-btn-exp-sust" style="margin-left:auto">${AN_ICON.dl} Exportar</button>
      </div>
      <div id="an-sust-resumen"></div>
      <div class="panel"><div class="panel-head"><h2>Nombres genéricos (sustitutos)</h2><span class="pill" id="an-sust-count"></span></div>
        <div class="scroll" id="an-tabla-sust"></div></div>
      <details class="an-how"><summary>¿Cómo se calcula este reporte?</summary><ul>
        <li>Cada Nombre Genérico es un grupo: se suman la existencia y el consumo de todos sus catálogos.</li>
        <li><b>Demanda</b> = CPM de D041 + CPM de los demás almacenes (últimos N meses).</li>
        <li><b>Meses que cubre D041</b> = existencia de D041 ÷ demanda. Menos de 1 mes = estado crítico.</li>
        <li>Un grupo sin consumo en los últimos N meses aparece como «Sin demanda» y no se marca en rojo aunque no tenga existencia.</li>
      </ul></details>
    </div></div></div>`;

  // ---- Volver al menú ----
  $("#anBtnHome").onclick=()=>{ anTab_="hub"; modAnalisis(); };
  // Panel fijadas
  _renderFijadas();
  document.getElementById("an-clear-custom")?.addEventListener("click",()=>{ _anFijadas=[]; _renderFijadas(); });
  document.getElementById("an-exp-custom")?.addEventListener("click", _exportarCustom);
  document.getElementById("an-toggle-expand")?.addEventListener("click", _toggleFijadasExpandida);
  // ---- Params ----
  const repintarCat=()=>{ if(anCatSel) anRenderTablaCat(); if(anTab_==="regreso") anRegPintar(); if(anTab_==="critico") anCritPintar(true); };
  const repintarAlm=()=>{ if($("#an-alm-sel")?.value) anRenderAlm(); };
  const _anStkSync=()=>{ const st=$("#anMStk"); if(st.value!=="" && window.TX_PARAMS) TX_PARAMS.mStk=anMStk(); repintarCat(); repintarAlm(); };
  $("#anMStk").oninput=_anStkSync;
  $("#anMStk").onchange=()=>{ $("#anMStk").value=anMStk(); _anStkSync(); };
  $("#anAlc").onchange=()=>{ anAlcance=$("#anAlc").value==="todos"?"todos":"golfo"; try{ localStorage.setItem("tx_alcance",anAlcance); }catch(e){}
    modAnalisis(); };
  anPintarHint();
  const mc=$("#anMCPM");
  if(mc) mc.oninput=()=>{
    const v=(typeof txCpmMeses==="function")?txCpmMeses(mc.value):Math.max(1,parseInt(mc.value)||1);
    if(mc.value!=="" && String(v)!==String(parseInt(mc.value))) mc.value=v;   // nunca más meses de los cargados
    anNCPM=v; if(window.TX_PARAMS) TX_PARAMS.mCPM=v; anPintarHint();
    repintarCat(); repintarAlm();
    if(anTab_==="critico") anCritPintar(true);
    if(anTab_==="sustitutos"){ anRenderSustitutos(); }
    _renderFijadas();
  };
  // ---- Críticos: panorama ----
  if(anTab_==="critico" && tieneConsumos){
    const gi=$("#an-crit-golfo"); if(gi){ const L=anGolfoAlms(); gi.innerHTML=`<details style="display:inline"><summary style="cursor:pointer;color:var(--accent,#0a5)">Ver los ${L.length} almacenes considerados</summary><div style="margin-top:4px">${L.map(a=>a+" "+anNombre(a)).join(" · ")}</div></details>`; }
    anCritLim=AN_LOTE; anCritPintar(true);
    const redib=()=>{ anCritLim=AN_LOTE; anCritPintar(false); };
    $("#an-crit-alc")?.querySelectorAll("button").forEach(b=>b.onclick=()=>{ anCritAlc=b.dataset.v; $("#an-crit-alc").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b)); anCritLim=AN_LOTE; anCritPintar(true); });
    $("#an-crit-vista")?.querySelectorAll("button").forEach(b=>b.onclick=()=>{ anCritVista=b.dataset.v; $("#an-crit-vista").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
      const so=$("#an-crit-niv option[value=sus]"); if(so){ so.disabled=anCritVista==="ng"; if(anCritVista==="ng"&&$("#an-crit-niv").value==="sus") $("#an-crit-niv").value="crit"; }
      anCritLim=AN_LOTE; anCritPintar(false); });
    { const so=$("#an-crit-niv option[value=sus]"); if(so) so.disabled=anCritVista==="ng"; }
    $("#an-crit-umb")?.addEventListener("change",()=>{ const v=parseFloat($("#an-crit-umb").value); anCritUmb=isFinite(v)&&v>0?Math.min(12,v):1; $("#an-crit-umb").value=anCritUmb; anCritLim=AN_LOTE; anCritPintar(true); });
    $("#an-crit-buscar")?.addEventListener("input",redib);
    ["#an-crit-niv","#an-crit-area","#an-crit-ord","#an-crit-multi"].forEach(q=>$(q)?.addEventListener("change",redib));
    // Selección múltiple de nombres genéricos: se eligen de la lista (o con «Agregar coincidentes») y quedan como etiquetas.
    $("#an-crit-ng")?.addEventListener("input",()=>{ anCritNgAddBtn(); redib(); });
    $("#an-crit-ng")?.addEventListener("change",()=>{ const v=$("#an-crit-ng").value.trim().toLowerCase(), g=anCritGrupos.find(x=>!x.solo&&x.ng.toLowerCase()===v);
      if(g){ anCritNGSel.add(g.ng); $("#an-crit-ng").value=""; if(anCritNGSel.size===1){ $("#an-crit-niv").value="todo"; anCritAbierto.add(g.key); } anCritPintarChips(); anCritNgAddBtn(); redib(); } });
    $("#an-crit-ngadd")?.addEventListener("click",()=>{ const m=anCritNgCoinc(); if(!m.length) return; m.forEach(g=>anCritNGSel.add(g.ng)); $("#an-crit-ng").value=""; anCritPintarChips(); anCritNgAddBtn(); redib(); });
    anCritPintarChips(); anCritNgAddBtn();
    $("#an-btn-exp-crit")?.addEventListener("click",anCritExportarExcel);
    $("#an-btn-copia-crit")?.addEventListener("click",anCritCopiarTabla);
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
  catInp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const f=catSugs.querySelector("[data-c]"); if(f && catSugs.style.display!=="none"){ e.preventDefault(); f.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})); } } });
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
    bInp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const f=bSugs.querySelector("[data-c]"); if(f && bSugs.style.display!=="none"){ e.preventDefault(); f.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})); } } });
    document.getElementById("an-btn-exp-buscar")?.addEventListener("click", anExportarBuscar);
  }
  // ---- Por sustitutos ----
  if(anTab_==="sustitutos"){
    anRenderSustitutos();
    $("#an-sust-buscar")?.addEventListener("input", _pintarTablaSustitutos);
    $("#an-sust-est")?.addEventListener("change", _pintarTablaSustitutos);
    document.getElementById("an-btn-exp-sust")?.addEventListener("click", anExportarSustitutos);
  }
  // ---- Regreso a D041 ----
  if(anTab_==="regreso"){
    anRegPintar();
    $("#an-reg-analizar").onclick=()=>anRegCargar(anRegParseTexto($("#an-reg-txt").value),"lista pegada");
    $("#an-reg-detectar").onclick=()=>{ const b=$("#an-reg-detectar"); b.textContent="Calculando…"; setTimeout(()=>{ try{
        const mr=parseFloat($("#an-reg-minred").value), md=parseFloat($("#an-reg-maxd").value), ar=$("#an-reg-area").value;
        anRegCargar(anRegDetectar(isFinite(mr)?mr:3,isFinite(md)?md:2,ar),`detección automática: Pacífico Golfo ≥ ${isFinite(mr)?mr:3} meses y D041 < ${isFinite(md)?md:2}${ar?" · "+ar:""}`); }finally{ b.textContent="Detectar materiales"; } },30); };
    { const gi=$("#an-golfo-info"); if(gi){ const L=anGolfoAlms(); gi.innerHTML=`<details style="display:inline"><summary style="cursor:pointer;color:var(--accent,#0a5)">Ver los ${L.length} almacenes considerados</summary><div style="margin-top:4px">${L.map(a=>a+" "+anNombre(a)).join(" · ")}</div></details>`; } }
    $("#an-reg-panorama").onclick=()=>{ const b=$("#an-reg-panorama"); b.textContent="Calculando todos los catálogos…"; setTimeout(()=>{ try{ const ar=$("#an-reg-area").value; anRegCargar(anRegPanorama(ar),"panorama general de Pacífico Golfo"+(ar?" · "+ar:"")); }finally{ b.textContent="Panorama general (todos los catálogos)"; } },30); };
    $("#an-reg-file").onchange=async e=>{ const f=e.target.files[0]; if(!f) return; try{ anRegCargar(await anRegParseArchivo(f),f.name); }catch(err){ alert("No pude leer el archivo: "+err.message); } e.target.value=""; };
    $("#an-reg-limpiar").onclick=()=>{ anRegLista=[]; anRegCant={}; anRegTomaMan={}; anRegFuente=""; anRegGuardar(); $("#an-reg-txt").value=""; anRegPintar(); };
    $("#an-reg-buscar").oninput=()=>{ anRegLim=150; anRegPintar(false); }; $("#an-reg-est").onchange=()=>{ anRegLim=150; anRegPintar(false); }; $("#an-reg-sit").onchange=()=>{ anRegLim=150; anRegPintar(false); };
    document.getElementById("an-btn-exp-reg").onclick=anExportarReg;
    document.getElementById("an-btn-exp-xl").onclick=anRegExportarExcel;
    { const body=$("#an-reg-ws-body"), tog=$("#an-reg-ws-tog"), big=$("#an-reg-ws-big"), ta=$("#an-reg-txt");
      let st={}; try{ st=JSON.parse(localStorage.getItem("an_reg_ws")||"{}"); }catch(e){}
      const aplicar=()=>{ body.hidden=!!st.oculto; tog.textContent=st.oculto?"Mostrar":"Ocultar"; big.style.display=st.oculto?"none":""; ta.rows=st.grande?18:4; big.textContent=st.grande?"Reducir":"Ampliar"; ta.style.height=""; try{ localStorage.setItem("an_reg_ws",JSON.stringify(st)); }catch(e){} };
      tog.onclick=()=>{ st.oculto=!st.oculto; aplicar(); }; big.onclick=()=>{ st.grande=!st.grande; aplicar(); }; aplicar(); }
    { const sel=document.getElementById("an-reg-copia-alm"), llenar=()=>{ const v=sel.value, f=anRegDevFilas(""), m=new Map(); f.forEach(r=>m.set(r.alm,r.nombre));
        sel.innerHTML='<option value="">Todos los almacenes</option>'+[...m].sort((a,b)=>a[1].localeCompare(b[1],"es")).map(([a,n])=>`<option value="${a}">${anEsc(n)} (${a})</option>`).join(""); sel.value=m.has(v)?v:""; };
      sel.onmousedown=llenar; sel.onfocus=llenar; llenar();
      document.getElementById("an-btn-copia").onclick=()=>anRegCopiarTabla(sel.value); }
  }
  // ---- Buscador almacén ----
  if(tieneConsumos){
    const almInp=$("#an-alm-input"), almSugs=$("#an-alm-sugs"), almHid=$("#an-alm-sel");
    almInp.oninput=()=>{
      const q=almInp.value.trim().toLowerCase();
      const hits=almsCons.filter(a=> a!==DIST() && (a.toLowerCase().includes(q)||anNombre(a).toLowerCase().includes(q)));
      almSugs.innerHTML=hits.map(a=>`<div class="an-cat-sug" data-a="${a}"><b style="color:var(--primary)">${a}</b> · ${anNombre(a)}</div>`).join("");
      almSugs.style.display=hits.length?"block":"none";
    };
    almInp.addEventListener("focus",()=>{ almInp.oninput(); });
    almSugs.addEventListener("pointerdown",e=>{ const t=e.target.closest("[data-a]"); if(!t) return;
      almHid.value=t.dataset.a; almInp.value=t.dataset.a+" — "+anNombre(t.dataset.a); almSugs.style.display="none"; anSortAlmCol="surtir"; anSortAlmDir=-1; anAlmLim=AN_LOTE;
      (window.conCarga||((f)=>f()))(anRenderAlm, "Calculando distribución", t.dataset.a+" · "+anNombre(t.dataset.a), "#an-tabla-alm"); });
    almInp.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const f=almSugs.querySelector("[data-a]"); if(f && almSugs.style.display!=="none"){ e.preventDefault(); f.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true})); } } });
    $("#an-alm-buscar").oninput=()=>{ anAlmLim=AN_LOTE; if(almHid.value) _pintarTablaAlm(); };
    $("#an-alm-est").onchange=()=>{ anAlmLim=AN_LOTE; if(almHid.value) _pintarTablaAlm(); };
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

/* ---- Alcance del análisis: "Pacífico Golfo" (definición en consumos.js) o todos los almacenes ---- */
let anAlcance=(()=>{ try{ return localStorage.getItem("tx_alcance")==="todos"?"todos":"golfo"; }catch(e){ return "golfo"; } })();
let _anAlcC=null,_anAlcK="";
function anGolfoSet(){
  if(anAlcance==="todos"){
    const k="t|"+almList().length; if(_anAlcC&&_anAlcK===k) return _anAlcC;
    _anAlcC=new Set(almList().map(a=>a.clave).filter(a=>!anEsDist(a))); _anAlcC.add(DIST());   // los distribuidores nunca entran a los cálculos _anAlcK=k; return _anAlcC;
  }
  return (typeof txGolfoSet==="function")?txGolfoSet():new Set([DIST()]);
}
const anAlcanceTxt=()=>anAlcance==="todos"?"Todos los almacenes":"Pacífico Golfo";
const anDistList=()=>window.TX_DISTRIBUIDORES||[];
const anEsDist=a=>anDistList().includes(a);
// Existencia de un catálogo en los almacenes distribuidores (se muestra como apoyo; no entra a los cálculos de excedente)
function anDistDe(eCat){ const d=[]; for(const a of anDistList()){ const e=Math.floor(Math.max(0,(eCat&&eCat[a])||0)); if(e>0) d.push({alm:a,ex:e}); } return d.sort((x,y)=>y.ex-x.ex); }
function anGolfoAlms(){ const g=anGolfoSet(), conEx=almacenesConExistencia(); return almList().map(a=>a.clave).filter(a=>g.has(a)&&conEx.has(a)&&!anEsDist(a)); }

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
   Excedente = existencia mayor a max(umbral de excedente, stock obj) meses de CPM (el umbral es el mismo de la OR). */
// Una fila del modelo (catálogo × almacén). Es la misma cuenta que OR: surtir = round(stock obj × CPM − existencia), sin pasar de la existencia de D041.
function anUmb(){ return (typeof txUmbralExc==="function")? txUmbralExc() : 3.5; }
function anCalcFila(cat,alm,exD,obj,N,umbralExc){
  const cons=Math.max(0,anCons(alm,cat)), cpm=cons/N;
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
  return {cat,alm,cons,mens:cpm,cpm,ex,nec,falta,dist:surtir,surtir,mInv,est,exceso,exD};
}
function anModeloCat(cat){
  const obj=anMStk(), N=anVentana(), D=DIST(), umb=Math.max(anUmb(),obj);
  const exD=(DB.existencias?.[cat]?.[D])||0;
  return anGolfoAlms().filter(a=>a!==D).map(alm=>anCalcFila(cat,alm,exD,obj,N,umb));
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
      <div class="an-kpi"><span>En rango</span><b>${nOk.length}</b><i>entre ${obj} y ${Math.max(anUmb(),obj)} meses</i></div>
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
      <li><b>Estado</b>: <i>Necesita surtido</i> = tiene menos que el stock obj.; <i>En rango</i> = entre el stock obj. y ${Math.max(anUmb(),obj)} meses; <i>Excedente</i> = más de ${Math.max(anUmb(),obj)} meses de CPM; <i>Sin consumo</i> = no consumió en el periodo.</li>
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
    const exD=(DB.existencias?.[f.cat]?.[DIST()])||0;
    const dist=f.alm===DIST()?0:anCalcFila(f.cat,f.alm,exD,obj,per,Math.max(anUmb(),obj)).surtir;
    const restan=mens>0 ? ex/mens : null;
    const critico=restan!=null&&restan<1;
    return {...f,desc:m.desc||f.desc,um:m.um||f.um,cons,mens,ex,nec,dist,exD,restan,critico};
  });
  return `<div class="scroll" style="max-height:320px"><table>
    <thead><tr>
      <th>Catálogo</th><th>Descripción</th><th>Almacén</th><th class="r">UM</th>
      <th class="r">CPM</th><th class="r">Existencia</th><th class="r">Meses restantes</th><th class="r" title="Lo que se surte desde D041 (igual que OR)">Surtir D041</th><th></th>
    </tr></thead><tbody>${filas.map((f,i)=>`
      <tr ${f.critico?'style="background:var(--low-bg)"':""}>
        <td class="cat num">${f.cat}</td>
        <td><div class="an-d" title="${((f.desc)||"").replace(/"/g,"")}">${f.desc||""}</div></td>
        <td style="font-size:12px">${f.alm} · ${anNombre(f.alm)}</td>
        <td class="r" style="font-size:11px;color:var(--muted)">${f.um||""}</td>
        <td class="r num">${anFmt(f.mens,1)}</td>
        <td class="r num">${anFmt(f.ex)}</td>
        <td class="r num" style="${f.critico?"font-weight:700;color:var(--low)":""}">${f.restan==null?"—":anFmt(f.restan,2)}</td>
        <td class="r num" style="font-weight:700">${f.dist>0?anFmt(f.dist):"—"}</td>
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
     "CPM","Existencia",`Stock obj.(${obj}m)`,"Surtir desde D041","D041 disponible","Meses restantes","Crítico"],
    ..._anFijadas.map(f=>{
      const m=mat(f.cat);
      const cons=anCons(f.alm,f.cat);
      const per=anPerAlm(f.alm);
      const mens=cons/per, nec=mens*obj;
      const ex=DB.existencias?.[f.cat]?.[f.alm]||0;
      const exD=(DB.existencias?.[f.cat]?.[DIST()])||0;
      const dist=f.alm===DIST()?0:anCalcFila(f.cat,f.alm,exD,obj,per,Math.max(anUmb(),obj)).surtir;
      const restan=mens>0 ? ex/mens : null;
      return [f.cat,m.desc||f.desc,m.um||f.um,f.alm,anNombre(f.alm),
              cons,+(mens.toFixed(2)),ex,
              +(nec.toFixed(2)),dist,exD,
              restan==null?"":+(restan.toFixed(2)), restan!=null&&restan<1?"Sí":"No"];
    })
  ];
  descargarXLSX(aoa,"Distribución",`Analisis_Custom_${fechaTag()}`);
}
function _anSortCat(col){ anRenderTablaCat(col); }

/* ---- Utilidades compartidas de las vistas de Análisis ---- */
function anF(n,d=0){ return n==null||isNaN(n)?"-":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d}); }
// Comparación numérica que deja SIEMPRE los vacíos (null) al final, sin importar el sentido del orden
function anCmpN(a,b,dir){ const an=a==null||isNaN(a), bn=b==null||isNaN(b); if(an&&bn) return 0; if(an) return 1; if(bn) return -1; return (a-b)*dir; }
function anEsc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"); }
function anTopeScroll(wrap,fn){ const sc=wrap.querySelector(".scroll"), t=sc?sc.scrollTop:0; fn(); const s2=wrap.querySelector(".scroll"); if(s2) s2.scrollTop=t; }
const AN_LOTE=150;

/* ---- Distribución por almacén: qué debe mandar D041 a un almacén ----
   Mismas reglas que OR y que "por catálogo" (anCalcFila): CPM = consumo de los últimos N meses ÷ N,
   surtir = round(stock obj × CPM − existencia), sin pasar de lo que hay en D041. */
let anAlmLim=AN_LOTE, anAlmModelo=[];
function anModeloAlm(alm){
  const obj=anMStk(), N=anVentana(), D=DIST(), umb=Math.max(anUmb(),obj);
  const cAlm=anConsAlm(alm), cats=new Set(Object.keys(cAlm).filter(c=>cAlm[c]>0));
  for(const [cat,e] of Object.entries(DB.existencias||{})) if((e[alm]||0)>0) cats.add(cat);
  return [...cats].map(cat=>{
    const m=mat(cat), r=anCalcFila(cat,alm,(DB.existencias?.[cat]?.[D])||0,obj,N,umb);
    r.desc=m.desc; r.um=m.um; r.area=m.area; return r;
  });
}
// Estado combinado con lo que D041 puede surtir: [clase, etiqueta, nota]
function anEstAlm(r){
  if(r.est==="def"){
    const falta=Math.round(r.falta);
    if(r.surtir>=falta) return ["r","Necesita surtido",""];
    if(r.surtir>0) return ["a","Surtido parcial",`D041 solo tiene ${anF(r.exD)}`];
    return ["r","Sin existencia en D041",`faltan ${anF(falta)}`];
  }
  return AN_EST[r.est]?[AN_EST[r.est][0],AN_EST[r.est][1],r.est==="exc"?`sobran ${anF(r.exceso)}`:""]:["g","",""];
}
function anFiltrarAlm(){
  const q=($("#an-alm-buscar")?.value||"").toLowerCase(), f=$("#an-alm-est")?.value||"surtir";
  return anAlmModelo.filter(r=>{
    if(q && !(r.cat.includes(q)||(r.desc||"").toLowerCase().includes(q))) return false;
    if(f==="surtir") return r.est==="def";
    if(f==="exc") return r.est==="exc";
    if(f==="ok") return r.est==="ok";
    if(f==="sc") return r.est==="sc";
    if(f==="cons") return r.est!=="sc";
    return true;
  }).sort((a,b)=>{
    const k=anSortAlmCol;
    if(["cat","desc"].includes(k)) return String(a[k]||"").localeCompare(String(b[k]||""))*anSortAlmDir;
    return anCmpN(k==="mInv"?a.mInv:(a[k]||0), k==="mInv"?b.mInv:(b[k]||0), anSortAlmDir) || a.cat.localeCompare(b.cat);
  });
}
function anRenderAlm(){
  const alm=$("#an-alm-sel")?.value; if(!alm) return;
  anAlmModelo=anModeloAlm(alm);
  _pintarTablaAlm();
}
function _pintarTablaAlm(){
  const alm=$("#an-alm-sel")?.value||""; if(!alm) return;
  const obj=anMStk(), N=anVentana(), D=DIST();
  const wrap=document.getElementById("an-tabla-alm"), btnExp=document.getElementById("an-btn-exp-alm");
  const all=anAlmModelo, filas=anDatosAlm=anFiltrarAlm();
  // --- resumen sobre TODOS los catálogos del almacén (no depende del filtro)
  const def=all.filter(r=>r.est==="def"), comp=def.filter(r=>r.surtir>=Math.round(r.falta)), parc=def.filter(r=>r.surtir>0&&r.surtir<Math.round(r.falta)), sinD=def.filter(r=>r.surtir<=0);
  const exc=all.filter(r=>r.est==="exc"), ok=all.filter(r=>r.est==="ok"), sc=all.filter(r=>r.est==="sc");
  const nCons=all.length-sc.length;
  const periodo=(window.consumosMensuales&&consumosMensuales.doc)? consumosMensuales.periodoTxt().replace(/ \(.*/,"") : "";
  const frase = alm===D
    ? `<b>${alm} es el almacén que surte</b>: no tiene sentido pedirle surtido a sí mismo. Elige otro almacén.`
    : !nCons ? `<b>${alm} · ${anNombre(alm)}</b> no tiene consumo registrado en los últimos ${N} meses${periodo?` (${periodo})`:""}.`
    : def.length
      ? `<b>${def.length} catálogo${def.length===1?"":"s"} de ${alm} necesita${def.length===1?"":"n"} surtido</b> para llegar a ${obj} mes${obj===1?"":"es"} de consumo. D041 puede surtir <b>${comp.length}</b> completo${comp.length===1?"":"s"}${parc.length?`, <b>${parc.length}</b> parcial${parc.length===1?"":"es"}`:""}${sinD.length?` y no tiene existencia de <b>${sinD.length}</b>`:""}.`
      : `<b>${alm} no necesita surtido</b> con un stock objetivo de ${obj} mes${obj===1?"":"es"}.`;
  const rs=document.getElementById("an-alm-resumen");
  if(rs) rs.innerHTML=`<div class="an-sum"><p class="an-frase">${frase}</p>
    <div class="an-kpis">
      <div class="an-kpi ${def.length?"r":""}"><span>Necesitan surtido</span><b>${def.length}</b><i>catálogos por debajo de ${obj} m</i></div>
      <div class="an-kpi"><span>D041 surte completo</span><b>${comp.length}</b><i>alcanza lo que hay en D041</i></div>
      <div class="an-kpi ${(parc.length+sinD.length)?"a":""}"><span>Parcial o sin D041</span><b>${parc.length+sinD.length}</b><i>${parc.length} parcial · ${sinD.length} sin existencia</i></div>
      <div class="an-kpi ${exc.length?"a":""}"><span>Con excedente</span><b>${exc.length}</b><i>más de ${Math.max(anUmb(),obj)} meses</i></div>
      <div class="an-kpi"><span>En rango</span><b>${ok.length}</b><i>entre ${obj} y ${Math.max(anUmb(),obj)} meses</i></div>
    </div>
    <div class="an-meta">CPM = consumo de los últimos ${N} meses${periodo?` (${periodo})`:""} ÷ ${N} · ${nCons} catálogos con consumo · ${sc.length} con existencia pero sin consumo</div></div>`;
  $("#an-alm-title").innerHTML=`${alm} · ${anNombre(alm)}`;
  $("#an-alm-count").textContent=`${filas.length} de ${all.length} catálogos`;
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">${all.length?"Ningún catálogo cumple el filtro. Prueba con «Todos» en el selector.":"Este almacén no tiene consumo ni existencia registrados."}</div>`; if(btnExp) btnExp.style.display="none"; return; }
  const ic=c=>c===anSortAlmCol?(anSortAlmDir===1?" ▲":" ▼"):" ⇅";
  const vis=filas.slice(0,anAlmLim);
  anTopeScroll(wrap,()=>{ wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr>
      <th onclick="_anSortAlm('cat')">Catálogo${ic("cat")}</th>
      <th onclick="_anSortAlm('desc')">Descripción${ic("desc")}</th>
      <th class="r">UM</th>
      <th class="r" onclick="_anSortAlm('cons')" title="Consumo de los últimos ${N} meses">Consumo ${N} m${ic("cons")}</th>
      <th class="r" onclick="_anSortAlm('cpm')" title="Consumo promedio mensual = consumo ÷ ${N}">CPM${ic("cpm")}</th>
      <th class="r" onclick="_anSortAlm('ex')">Existencia ${alm}${ic("ex")}</th>
      <th class="r" onclick="_anSortAlm('mInv')" title="Existencia ÷ CPM">Meses de inv.${ic("mInv")}</th>
      <th class="r" onclick="_anSortAlm('nec')" title="CPM × ${obj} meses">Stock obj. (${obj}m)${ic("nec")}</th>
      <th class="r" onclick="_anSortAlm('exD')">D041 disponible${ic("exD")}</th>
      <th class="r" onclick="_anSortAlm('surtir')" title="Lo que se manda desde D041: redondeado y sin pasar de su existencia">Surtir desde D041${ic("surtir")}</th>
      <th>Estado</th><th></th>
    </tr></thead><tbody>${vis.map(r=>{
      const [cls,lab,nota]=anEstAlm(r), yaFijada=_anFijadas.some(f=>f.cat===r.cat&&f.alm===alm);
      const miCls=r.mInv==null?"":(r.est==="def"?"an-rojo":(r.est==="exc"?"an-ambar":""));
      return `<tr>
        <td class="cat num">${r.cat}</td>
        <td><div class="an-d" title="${anEsc(r.desc)}">${anEsc(r.desc)}</div></td>
        <td class="r" style="font-size:11px;color:var(--muted)">${anEsc(r.um)}</td>
        <td class="r num">${anF(r.cons)}</td>
        <td class="r num">${anF(r.cpm,1)}</td>
        <td class="r num">${anF(r.ex)}</td>
        <td class="r num ${miCls}">${r.mInv==null?"—":anF(r.mInv,1)}</td>
        <td class="r num">${r.cpm>0?anF(r.nec,1):"—"}</td>
        <td class="r num">${anF(r.exD)}</td>
        <td class="r num" style="font-weight:700;color:${r.surtir>0?"var(--low)":"var(--muted)"}">${r.surtir>0?anF(r.surtir):"—"}</td>
        <td><span class="an-badge ${cls}">${lab}</span>${nota?`<small class="an-sub">${nota}</small>`:""}</td>
        <td><button class="btn an-fijar-alm" data-cat="${r.cat}" data-alm="${alm}" data-desc="${anEsc(r.desc)}" data-um="${anEsc(r.um)}" data-cons="${r.cons}" data-ex="${r.ex}"
            style="${yaFijada?"background:var(--primary);color:#fff":""}" title="${yaFijada?"Ya fijada":"Fijar en tabla personalizada"}">${AN_ICON.pin}</button></td></tr>`;
    }).join("")}</tbody></table></div>${filas.length>vis.length?`<div style="padding:10px;text-align:center"><button class="btn" onclick="_anAlmMas()">Mostrar más · quedan ${filas.length-vis.length}</button></div>`:""}`; });
  if(btnExp) btnExp.style.display="inline-flex";
  wrap.querySelectorAll(".an-fijar-alm").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,cons,ex}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:+cons,ex:+ex,dist:0});
    _pintarTablaAlm();
  });
}
function _anAlmMas(){ anAlmLim+=AN_LOTE; _pintarTablaAlm(); }
function _anSortAlm(col){
  if(col===anSortAlmCol) anSortAlmDir=-anSortAlmDir; else { anSortAlmCol=col; anSortAlmDir=["cat","desc"].includes(col)?1:-1; }
  anAlmLim=AN_LOTE; _pintarTablaAlm();
}
function anExportarAlm(){
  const alm=$("#an-alm-sel")?.value; if(!alm||!anDatosAlm.length) return;
  const obj=anMStk(), N=anVentana(), nomF={"surtir":"Necesitan surtido","exc":"Con excedente","ok":"En rango","sc":"Sin consumo","cons":"Con consumo","todos":"Todos"}[$("#an-alm-est")?.value||"surtir"];
  descargarXLSX([
    [`Almacén ${alm} · ${anNombre(alm)} — qué debe surtir ${DIST()} (${nomF})`],
    [`${anCpmTxt(alm)} | Stock obj: ${obj} meses | Surtir = round(stock obj × CPM − existencia), sin pasar de la existencia de ${DIST()}`],
    [],["Catálogo","Descripción","UM","Área",`Consumo ${N} m`,"CPM","Existencia","Meses de inv.",`Stock obj. (${obj}m)`,`${DIST()} disponible`,`Surtir desde ${DIST()}`,"Estado","Excedente (pzas)"],
    ...anDatosAlm.map(r=>[r.cat,r.desc||"",r.um||"",r.area||"",r.cons,+(r.cpm.toFixed(2)),r.ex,r.mInv==null?"":+(r.mInv.toFixed(1)),+(r.nec.toFixed(2)),r.exD,r.surtir,anEstAlm(r)[1],r.est==="exc"?+(r.exceso.toFixed(1)):""])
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
/* ====================================================================================
   Críticos · panorama de Pacífico Golfo (o de D041)
   Crítico = menos de N meses de inventario (por omisión 1). Los meses se miden contra el CPM de TODO Pacífico Golfo:
     · «Pacífico Golfo»: existencia de D041 + almacenes ÷ CPM Pacífico Golfo
     · «D041»:           existencia de D041 ÷ CPM Pacífico Golfo
   ==================================================================================== */
let anCritAlc="golfo", anCritUmb=1, anCritDatos=[], anCritGrupos=[], anCritVista="cat", anCritAbierto=new Set(), anCritLim=AN_LOTE, anCritInfo={};
const AN_CRIT_NIV={ag:["r","Agotado"],mc:["r","Muy crítico"],cr:["a","Crítico"],sus:["g","Cubierto por sustituto"],ok:["v","No crítico"],sc:["g","Sin consumo"]};
let anCritNgN={};   // nombre genérico → cuántos catálogos tiene
const anCritBtn=(cat,need)=>{ const sel=anCritSel[cat]; if(sel){ const t=Object.values(sel.tomas).reduce((a,b)=>a+b,0), n=Object.keys(sel.tomas).length; return `<div class="an-crit-plan-t">✓ Elegido: ${anCritF(t)} de ${n} almacén${n===1?"":"es"}${t<sel.need?" (falta "+anCritF(sel.need-t)+")":""} <button type="button" class="linkish an-crit-ori" data-c="${cat}" data-n="${need}">Editar</button></div>`; }
  return `<div style="margin-top:5px"><button type="button" class="btn an-crit-ori" data-c="${cat}" data-n="${need}">Elegir de dónde</button></div>`; };
const anCritDistTxt=(d,n)=>d.slice(0,n||4).map(x=>x.alm+" "+Math.round(x.ex).toLocaleString("es-MX")).join(" · ")+(d.length>(n||4)?" · +"+(d.length-(n||4))+" más":"");
// Los distribuidores solo se consultan cuando el material está crítico (y no lo cubre un sustituto): es para saber a quién pedirle apoyo.
const anCritDistVis=r=>r.critico&&!r.cubierto&&r.distTot>0;
const anCritDistTd=r=>{ if(!anCritDistVis(r)) return '<td class="r num">—</td>';
  return `<td class="r num" style="white-space:normal;min-width:120px"><b>${anCritF(r.distTot)}</b><small class="an-sub">${anEsc(anCritDistTxt(r.dist))}</small></td>`; };
const anCritF=n=>n==null||isNaN(n)?"—":Math.round(n).toLocaleString("es-MX");
const anCritM=n=>n==null?"S/C":(Math.round(n*10)/10).toLocaleString("es-MX",{minimumFractionDigits:1,maximumFractionDigits:1});
function anCritCalc(){
  const N=anVentana(), obj=anMStk(), D=DIST(), umb=Math.max(anUmb(),obj), U=anCritUmb, esD=anCritAlc==="d041";
  const alms=anGolfoAlms().filter(a=>a!==D);
  const filas=[], grp={}, GR={};
  for(const cat in DB.materiales){
    const eCat=DB.existencias?.[cat]||{};
    const cpmD=Math.max(0,anCons(D,cat))/N; let cpmO=0, exO=0, exc=0; const orig=[];
    for(const a of alms){
      const cpm=Math.max(0,anCons(a,cat))/N; cpmO+=cpm;
      const ex=Math.max(0,eCat[a]||0); exO+=ex;
      if(ex>0){ const e=Math.floor((cpm>0?Math.max(0,ex-umb*cpm):ex)+1e-9); exc+=e; if(e>0) orig.push({alm:a,ex,cpm,exceso:e,mInv:cpm>0?ex/cpm:null}); }
    }
    const exD=Math.max(0,eCat[D]||0), cpm=cpmD+cpmO, ng=ngDe(cat), dist=anDistDe(eCat);
    if(ng&&ng!=="SIN SUSTITUTO"){ const g=(grp[ng] ||= {cpm:0,ex:0,exD:0}); g.cpm+=cpm; g.ex+=exD+exO; g.exD+=exD; }
    orig.sort((x,y)=>y.exceso-x.exceso);
    const gk=(ng&&ng!=="SIN SUSTITUTO")?ng:"§"+cat;
    { const solo=gk[0]==="§"; if(!solo||cpm>0||exD+exO>0){ const G=(GR[gk] ||= {ng:solo?"":ng,solo,mi:[]}); G.mi.push({cat,cpmD,cpmO,cpm,exD,exO,exc,orig,dist}); } }
    if(cpm<=0) continue;
    filas.push({cat,ng,cpmD,cpmO,cpm,exD,exO,exc,orig,dist,distTot:dist.reduce((s,x)=>s+x.ex,0)});
  }
  const R1=x=>Math.round(x*10)/10;
  const fin=(r)=>{   // cálculos comunes a catálogo y grupo
    r.ex=esD?r.exD:r.exD+r.exO;
    r.mG=(r.exD+r.exO)/r.cpm; r.mD=r.exD/r.cpm; r.m=esD?r.mD:r.mG;
    r.sug=Math.max(0,Math.round(obj*r.cpm-r.ex));
    r.traer=Math.min(r.sug,r.exc); r.falta=r.sug-r.traer;
    r.critico=r.m<U-1e-9;
  };
  const textoAccion=r=>r.sug<=0?"Revisar: sin cantidad sugerida"
      : r.traer>0?"Recuperar "+r.traer+" de almacenes con excedente"+(r.falta>0?" y reponer "+r.falta+" más":"")
      : "Reponer "+r.sug+" (no hay excedente en almacenes)";
  for(const r of filas){
    const m=mat(r.cat); r.desc=m.desc||""; r.um=m.um||""; r.area=m.area||"Sin clasificar";
    fin(r);
    const g=grp[r.ng]; r.mGrupo=(g&&g.cpm>0)?(esD?g.exD:g.ex)/g.cpm:null;
    r.cubierto=r.critico && r.mGrupo!=null && r.mGrupo>=U-1e-9;
    r.niv=!r.critico?"ok":r.cubierto?"sus":r.ex<=0?"ag":r.m<U/2-1e-9?"mc":"cr";
    r.accion=!r.critico?"" : r.cubierto?"Cubierto por sustituto: el grupo tiene "+R1(r.mGrupo)+" meses" : textoAccion(r);
  }
  // ---- grupos por Nombre Genérico (un catálogo sin sustitutos es su propio grupo) ----
  const grupos=[];
  for(const k in GR){
    const G=GR[k]; let cpmD=0,cpmO=0,exD=0,exO=0,exc=0; const om={}, areas=new Set(), dm={};
    for(const mi of G.mi){ cpmD+=mi.cpmD; cpmO+=mi.cpmO; exD+=mi.exD; exO+=mi.exO; exc+=mi.exc;
      for(const o of mi.orig) om[o.alm]=(om[o.alm]||0)+o.exceso;
      for(const d of mi.dist) dm[d.alm]=(dm[d.alm]||0)+d.ex;
      const mm=mat(mi.cat); mi.desc=mm.desc||""; mi.um=mm.um||""; mi.area=mm.area||"Sin clasificar"; areas.add(mi.area); }
    const cpm=cpmD+cpmO;
    if(cpm<=0 && (G.solo||exD+exO<=0)) continue;   // un catálogo suelto sin consumo no es un grupo; un nombre genérico sin existencia ni consumo tampoco
    G.mi.sort((a,b)=>a.cat.localeCompare(b.cat));
    const r={key:k,ng:G.ng,solo:G.solo,mi:G.mi,nCat:G.mi.length,nCons:G.mi.filter(x=>x.cpm>0).length,areas:[...areas].sort(),cpmD,cpmO,cpm,exD,exO,exc,
      dist:Object.entries(dm).map(([alm,ex])=>({alm,ex})).sort((a,b)=>b.ex-a.ex), distTot:Object.values(dm).reduce((a,b)=>a+b,0),
      orig:Object.entries(om).map(([alm,exceso])=>({alm,exceso})).sort((a,b)=>b.exceso-a.exceso)};
    if(cpm>0){ fin(r); r.cubierto=false; r.niv=!r.critico?"ok":r.ex<=0?"ag":r.m<U/2-1e-9?"mc":"cr"; r.accion=!r.critico?"":textoAccion(r); }
    else { r.ex=esD?exD:exD+exO; r.mG=null; r.mD=null; r.m=null; r.sug=0; r.traer=0; r.falta=0; r.critico=false; r.cubierto=false; r.niv="sc"; r.accion=""; }
    if(G.solo){ r.cat=G.mi[0].cat; r.desc=G.mi[0].desc; r.um=G.mi[0].um; }
    grupos.push(r);
  }
  anCritGrupos=grupos; anCritNgN={}; for(const g of grupos) if(!g.solo) anCritNgN[g.ng]=g.nCat;
  anCritDatos=filas; anCritInfo={N,obj,U,esD,nAlm:alms.length+1,umb};
}
const AN_CRIT_ORD={niv:{ag:0,mc:1,cr:2,sus:3,ok:4,sc:5}};
function anCritFiltradas(){
  const q=(document.getElementById("an-crit-buscar")?.value||"").toLowerCase().trim(), niv=document.getElementById("an-crit-niv")?.value||"crit",
        area=document.getElementById("an-crit-area")?.value||"", ord=document.getElementById("an-crit-ord")?.value||"meses";
  let f=anCritDatos.filter(r=>{
    if(niv==="crit"&&!r.critico) return false;
    if(niv==="rep"&&!(r.critico&&!r.cubierto&&r.falta>0)) return false;
    if(["ag","mc","cr","sus"].includes(niv)&&r.niv!==niv) return false;
    if(area&&r.area!==area) return false;
    if(!anCritFiltroNG(r.ng)) return false;
    if(q&&!(r.cat.toLowerCase().includes(q)||r.desc.toLowerCase().includes(q)||String(r.ng||"").toLowerCase().includes(q))) return false;
    return true; });
  const O=AN_CRIT_ORD.niv;
  f.sort(ord==="demanda"?(a,b)=>b.cpm-a.cpm : ord==="cantidad"?(a,b)=>b.falta-a.falta||b.sug-a.sug : ord==="cat"?(a,b)=>a.cat.localeCompare(b.cat)
        : (a,b)=>O[a.niv]-O[b.niv] || (a.m??1e9)-(b.m??1e9) || b.cpm-a.cpm);
  return f;
}
let anCritNGSel=new Set();   // nombres genéricos elegidos (varios a la vez)
function anCritNgCoinc(){ const v=(document.getElementById("an-crit-ng")?.value||"").trim().toLowerCase(); if(v.length<2) return [];
  return anCritGrupos.filter(g=>!g.solo&&g.ng.toLowerCase().includes(v)&&!anCritNGSel.has(g.ng)); }
function anCritNgAddBtn(){ const b=document.getElementById("an-crit-ngadd"); if(!b) return; const n=anCritNgCoinc().length; b.disabled=!n; b.textContent=n?`Agregar los ${n} que coinciden`:"Agregar coincidentes"; }
function anCritPintarChips(){
  const el=document.getElementById("an-crit-ngchips"); if(!el) return;
  const sel=[...anCritNGSel].filter(n=>anCritGrupos.some(g=>!g.solo&&g.ng===n)).sort((a,b)=>a.localeCompare(b,"es"));
  anCritNGSel=new Set(sel);
  if(!sel.length){ el.innerHTML=""; return; }
  el.innerHTML=`<span class="an-ngchips-t">Nombres genéricos elegidos (${sel.length}):</span>`+sel.map(n=>`<span class="an-ngchip" title="${anEsc(n)}">${anEsc(n)} <i>${anCritNgN[n]||1}</i><button type="button" data-q="${anEsc(n)}" aria-label="Quitar ${anEsc(n)}">×</button></span>`).join("")+`<button type="button" class="linkish" id="an-ngchips-clr">Quitar todos</button>`;
  el.querySelectorAll(".an-ngchip button").forEach(b=>b.onclick=()=>{ anCritNGSel.delete(b.dataset.q); anCritPintarChips(); anCritNgAddBtn(); anCritPintar(false); });
  el.querySelector("#an-ngchips-clr").onclick=()=>{ anCritNGSel.clear(); anCritPintarChips(); anCritNgAddBtn(); anCritPintar(false); };
}
function anCritFiltroNG(ng){
  if(anCritNGSel.size&&!anCritNGSel.has(ng)) return false;
  const v=(document.getElementById("an-crit-ng")?.value||"").trim().toLowerCase(), mu=document.getElementById("an-crit-multi")?.value||"";
  if(v){ const n=String(ng||"").toLowerCase(), exacto=Object.keys(anCritNgN).some(k=>k.toLowerCase()===v); if(!n||(exacto?n!==v:!n.includes(v))) return false; }
  if(mu){ const c=ng?anCritNgN[ng]||1:1; if(mu==="2"&&c<2) return false; if(mu==="1"&&c>1) return false; }
  return true;
}
function anCritFiltradasG(){
  const q=(document.getElementById("an-crit-buscar")?.value||"").toLowerCase().trim(), niv=document.getElementById("an-crit-niv")?.value||"crit",
        area=document.getElementById("an-crit-area")?.value||"", ord=document.getElementById("an-crit-ord")?.value||"meses";
  const f=anCritGrupos.filter(r=>{
    if(niv==="crit"&&!r.critico) return false;
    if(niv==="rep"&&!(r.critico&&r.falta>0)) return false;
    if(niv==="sus") return false;
    if(["ag","mc","cr"].includes(niv)&&r.niv!==niv) return false;
    if(area&&!r.areas.includes(area)) return false;
    if(!anCritFiltroNG(r.ng)) return false;
    if(q&&!(String(r.ng||"").toLowerCase().includes(q)||r.mi.some(m=>m.cat.toLowerCase().includes(q)||m.desc.toLowerCase().includes(q)))) return false;
    return true; });
  const O=AN_CRIT_ORD.niv, nom=x=>String(x.ng||x.desc||"");
  f.sort(ord==="demanda"?(a,b)=>b.cpm-a.cpm : ord==="cantidad"?(a,b)=>b.falta-a.falta||b.sug-a.sug : ord==="cat"?(a,b)=>nom(a).localeCompare(nom(b))
        : (a,b)=>O[a.niv]-O[b.niv] || (a.m??1e9)-(b.m??1e9) || b.cpm-a.cpm);
  return f;
}
function anCritLlenarNG(){
  const dl=document.getElementById("an-crit-nglist"); if(!dl) return;
  dl.innerHTML=anCritGrupos.filter(g=>!g.solo).sort((a,b)=>a.ng.localeCompare(b.ng)).map(g=>`<option value="${anEsc(g.ng)}" label="${g.nCat} catálogo${g.nCat===1?"":"s"} · ${AN_CRIT_NIV[g.niv][1]}"></option>`).join("");
  const n=anCritGrupos.filter(g=>!g.solo).length, m=anCritGrupos.filter(g=>!g.solo&&g.nCat>1).length, el=document.getElementById("an-crit-ng-info");
  if(el) el.textContent=`${n} nombres genéricos · ${m} con 2 o más catálogos (se pueden agrupar) · puedes elegir varios a la vez`;
}
function anCritEnlazar(wrap){ wrap.querySelectorAll(".an-crit-ori").forEach(b=>b.onclick=e=>{ e.stopPropagation(); anCritAbrir(b.dataset.c,+b.dataset.n); }); anCritPlanBar(); }
function anCritPintar(recalc){
  const wrap=document.getElementById("an-tabla-crit"), rs=document.getElementById("an-crit-resumen"); if(!wrap) return;
  if(recalc!==false){ anCritCalc(); anCritLlenarNG(); }
  if(anCritVista==="ng"){ anCritPintarG(wrap,rs); return; }
  const {N,obj,U,esD,nAlm}=anCritInfo, D=DIST(), esc=anEsc;
  const cr=anCritDatos.filter(r=>r.critico), c=k=>cr.filter(r=>r.niv===k).length;
  const nRep=cr.filter(r=>!r.cubierto&&r.falta>0).length;
  const alc=esD?D:"Pacífico Golfo";
  rs.innerHTML=`<div class="an-sum"><p class="an-frase"><b>${cr.length} materiales críticos en ${alc}</b> de ${anCritDatos.length} con consumo: ${esD
    ? `${D} tiene menos de <b>${anCritM(U)}</b> mes${U===1?"":"es"} de lo que consume todo Pacífico Golfo (${nAlm-1} almacenes más ${D}).`
    : `todo Pacífico Golfo (${D} + ${nAlm-1} almacenes) tiene menos de <b>${anCritM(U)}</b> mes${U===1?"":"es"} de inventario.`}</p>
    <div class="an-kpis">
      <div class="an-kpi ${c("ag")?"r":""}"><span>Agotados</span><b>${c("ag")}</b><i>sin existencia en ${alc}</i></div>
      <div class="an-kpi ${c("mc")?"r":""}"><span>Muy críticos</span><b>${c("mc")}</b><i>menos de ${anCritM(U/2)} mes${U/2===1?"":"es"}</i></div>
      <div class="an-kpi ${c("cr")?"a":""}"><span>Críticos</span><b>${c("cr")}</b><i>menos de ${anCritM(U)} mes${U===1?"":"es"}</i></div>
      <div class="an-kpi"><span>Cubiertos por sustituto</span><b>${c("sus")}</b><i>el grupo sí alcanza</i></div>
      <div class="an-kpi ${nRep?"r":""}"><span>Hay que reponer</span><b>${nRep}</b><i>el excedente de almacenes no alcanza</i></div>
    </div></div>`;
  const filas=anCritFiltradas();
  document.getElementById("an-crit-count").textContent=`${filas.length} de ${anCritDatos.length}`;
  const bx=document.getElementById("an-btn-exp-crit"); if(bx) bx.disabled=!filas.length;
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">${anCritDatos.length?"Ningún material cumple los filtros.":"No hay materiales con consumo."}</div>`; return; }
  const vis=filas.slice(0,anCritLim), hl=(m,solo)=>`class="r num" style="${solo&&m!=null&&m<U-1e-9?"color:#a12626;font-weight:700":solo?"font-weight:700":""}"`;
  wrap.innerHTML=`<table><thead><tr>
    <th>Nivel</th><th>Catálogo</th><th>Descripción</th><th>Qué hacer</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Consumo mensual de TODOS los almacenes de Pacífico Golfo (incluido ${D}), últimos ${N} meses">CPM Pacífico Golfo</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Existencia de ${D} + almacenes de Pacífico Golfo">Exist. Pacífico Golfo</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Existencia de Pacífico Golfo ÷ CPM Pacífico Golfo">Meses inv. Pacífico Golfo</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2">Exist. ${D}</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Existencia de ${D} ÷ CPM Pacífico Golfo">Meses inv. ${D}</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Piezas para llegar al stock objetivo (${obj} meses × CPM Pacífico Golfo − existencia de ${alc})">Cantidad sugerida</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Excedente de los almacenes (por encima de ${anCritInfo.umb} meses de su consumo) que se puede recuperar">Se puede recuperar</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Lo que no cubre el excedente: hay que comprar o conseguirlo fuera de Pacífico Golfo">Falta reponer</th><th class="r" style="white-space:normal;min-width:100px;line-height:1.2" title="Solo para materiales críticos: cuánto tiene cada almacén distribuidor, para pedirles apoyo. No entra en ningún cálculo.">En distribuidores</th>
    </tr></thead><tbody>${vis.map(r=>{ const [cl,lab]=AN_CRIT_NIV[r.niv];
      const who=r.traer>0?`<small class="an-sub">${r.orig.slice(0,4).map(o=>o.alm+" "+anCritF(o.exceso)).join(" · ")}${r.orig.length>4?" …":""}</small>`:"";
      return `<tr><td><span class="an-badge ${cl}">${lab}</span></td><td class="num">${r.cat}</td>
      <td style="font-size:12.5px;min-width:190px;max-width:250px;white-space:normal">${esc(r.desc)}<small class="an-sub">${esc(r.ng&&r.ng!=="SIN SUSTITUTO"?r.ng:"")}${r.area?" · "+esc(r.area):""} · UM: ${esc(r.um)}</small></td>
      <td style="font-size:12px;min-width:210px;max-width:260px;white-space:normal">${esc(r.accion)||"—"}${who}${r.critico?anCritBtn(r.cat,r.sug):""}</td>
      <td class="r num">${anCritM(r.cpm)}</td><td class="r num">${anCritF(r.exD+r.exO)}</td>
      <td ${hl(r.mG,!esD)}>${anCritM(r.mG)}</td><td class="r num">${anCritF(r.exD)}</td><td ${hl(r.mD,esD)}>${anCritM(r.mD)}</td>
      <td class="r num"><b>${r.critico?anCritF(r.sug):"—"}</b></td><td class="r num">${r.critico&&r.traer>0?anCritF(r.traer):"—"}</td>
      <td class="r num" style="${r.critico&&!r.cubierto&&r.falta>0?"color:#a12626;font-weight:700":""}">${r.critico&&!r.cubierto&&r.falta>0?anCritF(r.falta):"—"}</td>${anCritDistTd(r)}</tr>`; }).join("")}</tbody></table>${filas.length>vis.length?`<div style="padding:10px;text-align:center"><button class="btn" id="an-crit-mas">Mostrar ${AN_LOTE} más (${(filas.length-vis.length).toLocaleString("es-MX")} restantes)</button></div>`:""}`;
  document.getElementById("an-crit-mas")?.addEventListener("click",()=>{ anCritLim+=AN_LOTE; anCritPintar(false); });
  anCritEnlazar(wrap);
}

/* ---- Vista agrupada por Nombre Genérico ---- */
function anCritPintarG(wrap,rs){
  const {N,obj,U,esD,nAlm}=anCritInfo, D=DIST(), esc=anEsc, alc=esD?D:"Pacífico Golfo";
  const cr=anCritGrupos.filter(r=>r.critico), c=k=>cr.filter(r=>r.niv===k).length;
  const nRep=cr.filter(r=>r.falta>0).length, nCatCr=cr.reduce((s,r)=>s+r.nCat,0);
  rs.innerHTML=`<div class="an-sum"><p class="an-frase"><b>${cr.length} grupos críticos en ${alc}</b> de ${anCritGrupos.length} con consumo. Cada nombre genérico junta la existencia y el consumo de todos sus catálogos (los sustitutos se cubren entre sí); un catálogo sin sustitutos es su propio grupo.</p>
    <div class="an-kpis">
      <div class="an-kpi ${c("ag")?"r":""}"><span>Agotados</span><b>${c("ag")}</b><i>sin existencia en ${alc}</i></div>
      <div class="an-kpi ${c("mc")?"r":""}"><span>Muy críticos</span><b>${c("mc")}</b><i>menos de ${anCritM(U/2)} mes${U/2===1?"":"es"}</i></div>
      <div class="an-kpi ${c("cr")?"a":""}"><span>Críticos</span><b>${c("cr")}</b><i>menos de ${anCritM(U)} mes${U===1?"":"es"}</i></div>
      <div class="an-kpi"><span>Catálogos en esos grupos</span><b>${nCatCr}</b><i>se ven al abrir cada grupo</i></div>
      <div class="an-kpi ${nRep?"r":""}"><span>Hay que reponer</span><b>${nRep}</b><i>el excedente de almacenes no alcanza</i></div>
    </div></div>`;
  const filas=anCritFiltradasG();
  document.getElementById("an-crit-count").textContent=`${filas.length} de ${anCritGrupos.length} grupos`;
  const bx=document.getElementById("an-btn-exp-crit"); if(bx) bx.disabled=!filas.length;
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">${anCritGrupos.length?"Ningún grupo cumple los filtros.":"No hay materiales con consumo."}</div>`; return; }
  const vis=filas.slice(0,anCritLim), TH='<th class="r" style="white-space:normal;min-width:72px;line-height:1.2"';
  const celM=(m,solo)=>`<td class="r num" style="${solo&&m!=null&&m<U-1e-9?"color:#a12626;font-weight:700":solo?"font-weight:700":""}">${anCritM(m)}</td>`;
  const filaHTML=r=>{ const [cl,lab]=AN_CRIT_NIV[r.niv], abierto=anCritAbierto.has(r.key), exp=!r.solo&&r.nCat>1;
    const who=r.traer>0?`<small class="an-sub">${r.orig.slice(0,4).map(o=>o.alm+" "+anCritF(o.exceso)).join(" · ")}${r.orig.length>4?" …":""}</small>`:"";
    const nombre=r.solo?`${esc(r.desc)}<small class="an-sub">Catálogo ${r.cat} · sin nombre genérico · UM: ${esc(r.um)}</small>`
      :`<b>${esc(r.ng)}</b><small class="an-sub">${r.nCat} catálogo${r.nCat===1?"":"s"}${r.nCons<r.nCat?` (${r.nCons} con consumo)`:""} · ${esc(r.areas.join(", "))}</small>`;
    let h=`<tr ${exp?`class="an-crit-g" data-k="${esc(r.key)}" style="cursor:pointer"`:""}><td><span class="an-badge ${cl}">${lab}</span></td>
      <td style="font-size:12.5px;min-width:200px;max-width:260px;white-space:normal">${exp?`<span style="color:var(--an-mut);margin-right:5px">${abierto?"▾":"▸"}</span>`:""}${nombre}</td>
      <td style="font-size:12px;min-width:210px;max-width:260px;white-space:normal">${esc(r.accion)||"—"}${who}${!r.critico?"":(r.mi.length===1?anCritBtn(r.mi[0].cat,r.sug):`<small class="an-sub">Abre el grupo ▸ y elige de dónde conseguir cada catálogo</small>`)}</td>
      <td class="r num">${anCritM(r.cpm)}</td><td class="r num">${anCritF(r.exD+r.exO)}</td>${celM(r.mG,!esD)}<td class="r num">${anCritF(r.exD)}</td>${celM(r.mD,esD)}
      <td class="r num"><b>${r.critico?anCritF(r.sug):"—"}</b></td><td class="r num">${r.critico&&r.traer>0?anCritF(r.traer):"—"}</td>
      <td class="r num" style="${r.critico&&r.falta>0?"color:#a12626;font-weight:700":""}">${r.critico&&r.falta>0?anCritF(r.falta):"—"}</td>${anCritDistTd(r)}</tr>`;
    if(exp&&abierto) h+=`<tr class="an-crit-det"><td></td><td colspan="11" style="padding:6px 10px 12px 26px;background:#fbfcfe"><table style="width:100%;font-size:12px"><thead><tr><th>Catálogo</th><th>Descripción</th><th>UM</th><th class="r">CPM Pacífico Golfo</th><th class="r">Exist. Pacífico Golfo</th><th class="r">Meses inv. Pacífico Golfo</th><th class="r">Exist. ${D}</th><th class="r">Meses inv. ${D}</th><th class="r">Excedente en almacenes</th><th class="r">En distribuidores</th><th></th></tr></thead><tbody>${
      r.mi.map(m=>`<tr><td class="num">${m.cat}</td><td style="white-space:normal">${esc(m.desc)}</td><td>${esc(m.um)}</td><td class="r num">${m.cpm>0?anCritM(m.cpm):"Sin consumo"}</td><td class="r num">${anCritF(m.exD+m.exO)}</td><td class="r num">${m.cpm>0?anCritM((m.exD+m.exO)/m.cpm):"S/C"}</td><td class="r num">${anCritF(m.exD)}</td><td class="r num">${m.cpm>0?anCritM(m.exD/m.cpm):"S/C"}</td><td class="r num">${m.exc>0?anCritF(m.exc):"—"}</td><td class="r num" style="white-space:normal">${m.dist.length&&r.critico?anEsc(anCritDistTxt(m.dist,3)):"—"}</td><td style="white-space:normal;min-width:130px">${r.critico?anCritBtn(m.cat,r.sug):""}</td></tr>`).join("")}</tbody></table></td></tr>`;
    return h; };
  wrap.innerHTML=`<table><thead><tr><th>Nivel</th><th>Nombre genérico</th><th>Qué hacer</th>
    ${TH} title="Consumo mensual de TODOS los catálogos del grupo en todo Pacífico Golfo, últimos ${N} meses">CPM Pacífico Golfo</th>
    ${TH} title="Existencia del grupo en ${D} + almacenes">Exist. Pacífico Golfo</th>
    ${TH} title="Existencia del grupo en Pacífico Golfo ÷ CPM del grupo">Meses inv. Pacífico Golfo</th>
    ${TH}>Exist. ${D}</th>${TH} title="Existencia del grupo en ${D} ÷ CPM del grupo en Pacífico Golfo">Meses inv. ${D}</th>
    ${TH} title="Piezas para llegar al stock objetivo (${obj} meses × CPM del grupo − existencia de ${alc}). Los catálogos de un mismo grupo se pueden sustituir.">Cantidad sugerida</th>
    ${TH} title="Excedente de los almacenes (por encima de ${anCritInfo.umb} meses de su consumo) que se puede recuperar">Se puede recuperar</th>
    ${TH} title="Lo que no cubre el excedente: hay que comprar o conseguirlo fuera de Pacífico Golfo">Falta reponer</th><th class="r" style="white-space:normal;min-width:100px;line-height:1.2" title="Solo para materiales críticos: cuánto tiene cada almacén distribuidor, para pedirles apoyo. No entra en ningún cálculo.">En distribuidores</th>
    </tr></thead><tbody>${vis.map(filaHTML).join("")}</tbody></table>${filas.length>vis.length?`<div style="padding:10px;text-align:center"><button class="btn" id="an-crit-mas">Mostrar ${AN_LOTE} más (${(filas.length-vis.length).toLocaleString("es-MX")} restantes)</button></div>`:""}`;
  document.getElementById("an-crit-mas")?.addEventListener("click",()=>{ anCritLim+=AN_LOTE; anCritPintar(false); });
  anCritEnlazar(wrap);
  wrap.querySelectorAll("tr.an-crit-g").forEach(tr=>tr.onclick=()=>{ const k=tr.dataset.k; anCritAbierto.has(k)?anCritAbierto.delete(k):anCritAbierto.add(k); anCritPintar(false); });
}


/* ---- Excel agrupado por Nombre Genérico: hoja de grupos + hoja con los catálogos de cada grupo ---- */
function anCritConstruirXLSXG(EJ,opts){
  opts=opts||{};
  const filas=opts.filas||anCritFiltradasG(), {N,obj,U,esD,umb}=anCritInfo, D=DIST(), F="Calibri", alc=esD?D:"Pacífico Golfo";
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
  const thin={style:"thin",color:{argb:"FFD5DBE5"}}, bord={top:thin,left:thin,bottom:thin,right:thin};
  const AZUL="0A4EA3", AZULD="1F4FBF", AMAR="FFF8D6", GRIS="F1F5F9";
  const fx=(f,r)=>opts.sinCache?{formula:f}:{formula:f,result:r};
  const wb=new EJ.Workbook(); wb.creator="TX41"; wb.calcProperties={fullCalcOnLoad:true};
  const sM=wb.addWorksheet("Críticos por nombre genérico",{properties:{tabColor:{argb:"FFB91C1C"}},views:[{showGridLines:false}]});
  const sC=wb.addWorksheet("Catálogos del grupo",{properties:{tabColor:{argb:"FFB45309"}},views:[{showGridLines:false}]});
  anCritHojaPlan(wb);
  const sR=wb.addWorksheet("Resumen",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const Q="'Críticos por nombre genérico'!", HM=8, M0=9, MN=M0+filas.length-1, NC=18;
  const colMes=esD?"L":"K", colEx=esD?"H":"J";
  sM.mergeCells(1,1,1,NC); sM.getCell("A1").value=`Materiales críticos en ${alc} · agrupados por nombre genérico`; sM.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sM.getRow(1).height=28;
  sM.mergeCells(2,1,2,NC); sM.getCell("A2").value=`Cada renglón es un nombre genérico: junta el consumo y la existencia de todos sus catálogos (los sustitutos se cubren entre sí). Los catálogos de cada grupo están en la hoja «Catálogos del grupo». Crítico = ${esD?D+" tiene":"todo Pacífico Golfo tiene"} menos de ${U} mes(es) de inventario contra el CPM de todo Pacífico Golfo. Amarillo = editable. Datos de la app al ${new Date().toLocaleDateString("es-MX")}.`;
  sM.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sM.getCell("A2").alignment={wrapText:true,vertical:"top"}; sM.getRow(2).height=40;
  const par=[["Stock objetivo (meses)",obj,"Nombre: MesesStock. Meses de consumo de todo Pacífico Golfo que se quiere tener; sirve para la cantidad sugerida."],["Crítico si tiene menos de (meses)",U,"Nombre: UmbralCritico. Menos que esto = crítico; menos de la mitad = «Muy crítico»."],["Se mide en",alc,"No se cambia aquí: para ver el otro alcance exporta de nuevo desde la app."],["Meses de consumo del CPM",N,"Solo informativo: el CPM ya viene calculado con estos meses."]];
  par.forEach((pp,i)=>{ const r=3+i; sM.getCell(r,1).value=pp[0]; sM.getCell(r,1).font={name:F,size:10,bold:true}; sM.mergeCells(r,1,r,2);
    const c=sM.getCell(r,3); c.value=pp[1]; const ed=i<2; c.font={name:F,size:11,bold:true,color:{argb:"FF"+(ed?AZULD:"1E293B")}}; c.fill=fill(ed?AMAR:GRIS); c.border=bord; c.alignment={horizontal:"center"}; if(typeof pp[1]==="number") c.numFmt="0.0";
    sM.getCell(r,4).value=pp[2]; sM.getCell(r,4).font={name:F,size:9,italic:true,color:{argb:"FF64748B"}}; });
  wb.definedNames.add("'Críticos por nombre genérico'!$C$3","MesesStock"); wb.definedNames.add("'Críticos por nombre genérico'!$C$4","UmbralCritico");
  sM.getCell("C3").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Stock objetivo",error:"Entre 0.5 y 12 meses."};
  sM.getCell("C4").dataValidation={type:"decimal",operator:"between",formula1:0.1,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Umbral crítico",error:"Entre 0.1 y 12 meses."};
  const enc=["Nivel","Nombre genérico","Catálogos en el grupo","Área(s)","CPM "+D,"CPM otros almacenes","CPM Pacífico Golfo","Exist. "+D,"Exist. otros almacenes","Exist. Pacífico Golfo","Meses inv. Pacífico Golfo","Meses inv. "+D,"Cantidad sugerida","Excedente en almacenes","Se puede recuperar","Falta reponer","Qué hacer","De dónde recuperar (almacén y excedente)"];
  const w=[17,40,11,22,10,11,11,10,11,11,12,11,12,12,12,11,52,52];
  enc.forEach((t,k)=>{ const c=sM.getCell(HM,k+1); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill([1,17].includes(k+1)?"B91C1C":"1E293B"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; sM.getColumn(k+1).width=w[k]; });
  sM.getRow(HM).height=46;
  const NOTAS={1:"Qué tan crítico es el grupo: Agotado (sin existencia), Muy crítico (menos de la mitad del umbral), Crítico (menos del umbral) o No crítico.",
    2:"Nombre genérico: agrupa catálogos que se pueden sustituir entre sí. Un catálogo sin sustitutos aparece solo, con su descripción.",3:"Cuántos catálogos tiene el grupo (con o sin consumo). Se listan en la hoja «Catálogos del grupo».",4:"Áreas de los catálogos del grupo.",
    5:"Consumo mensual de "+D+" sumando todos los catálogos del grupo.",6:"Consumo mensual de los demás almacenes de Pacífico Golfo, sumando todos los catálogos del grupo.",7:"Demanda del grupo en todo Pacífico Golfo = CPM "+D+" + CPM otros.",
    8:"Existencia del grupo en "+D+".",9:"Existencia del grupo en los otros almacenes de Pacífico Golfo.",10:"Existencia total del grupo en Pacífico Golfo.",
    11:"Meses que dura la existencia del grupo en Pacífico Golfo con su consumo = Exist. Pacífico Golfo ÷ CPM Pacífico Golfo. S/C = sin consumo.",12:"Meses que le dura al grupo la existencia de "+D+" si surtiera a todo Pacífico Golfo = Exist. "+D+" ÷ CPM Pacífico Golfo.",
    13:"Piezas para llegar al stock objetivo: stock objetivo × CPM Pacífico Golfo − existencia de "+alc+". No baja de 0. Se puede cubrir con cualquier catálogo del grupo.",14:"Lo que los almacenes tienen por encima de "+umb+" meses de su consumo, sumando los catálogos del grupo. Dato calculado al exportar.",
    15:"Lo que se puede traer de ese excedente: el menor entre la cantidad sugerida y el excedente.",16:"Lo que no cubre el excedente: hay que comprarlo o conseguirlo fuera de Pacífico Golfo.",17:"Qué conviene hacer con este grupo.",18:"Almacenes con excedente del grupo y cuánto puede soltar cada uno (mayor excedente primero)."};
  for(const k in NOTAS){ try{ sM.getCell(HM,+k).note={texts:[{text:NOTAS[k],font:{name:F,size:10}}]}; }catch(e){} }
  const nivTxt={ag:"Agotado",mc:"Muy crítico",cr:"Crítico",ok:"No crítico",sc:"Sin consumo"};
  filas.forEach((r,i)=>{ const row=M0+i, g=c=>sM.getCell(row,c);
    g(2).value=r.solo?`${r.desc} (cat. ${r.cat})`:r.ng; g(3).value=r.nCat; g(4).value=r.areas.join(", ");
    g(5).value=r.cpmD; g(6).value=r.cpmO; g(7).value=fx(`E${row}+F${row}`,r.cpm);
    g(8).value=r.exD; g(9).value=r.exO; g(10).value=fx(`H${row}+I${row}`,r.exD+r.exO);
    g(11).value=fx(`IF(G${row}>0,J${row}/G${row},"S/C")`,r.mG==null?"S/C":r.mG); g(12).value=fx(`IF(G${row}>0,H${row}/G${row},"S/C")`,r.mD==null?"S/C":r.mD);
    g(13).value=fx(`MAX(0,ROUND(MesesStock*G${row}-${colEx}${row},0))`,r.sug);
    g(14).value=r.exc; g(15).value=fx(`MIN(M${row},N${row})`,r.traer); g(16).value=fx(`M${row}-O${row}`,r.falta);
    g(1).value=fx(`IF(G${row}<=0,"Sin consumo",IF(${colMes}${row}>=UmbralCritico,"No crítico",IF(${colEx}${row}<=0,"Agotado",IF(${colMes}${row}<UmbralCritico/2,"Muy crítico","Crítico"))))`,nivTxt[r.niv]);
    g(17).value=fx(`IF(OR(A${row}="No crítico",A${row}="Sin consumo"),"",IF(M${row}<=0,"Revisar: sin cantidad sugerida",IF(O${row}>0,"Recuperar "&O${row}&" de almacenes con excedente"&IF(P${row}>0," y reponer "&P${row}&" más",""),"Reponer "&M${row}&" (no hay excedente en almacenes)")))`,r.critico?r.accion:"");
    g(18).value=r.orig.slice(0,8).map(o=>o.alm+" "+o.exceso).join(" · ")+(r.orig.length>8?" · +"+(r.orig.length-8)+" más":"");
    for(let k=1;k<=NC;k++){ const c=g(k); c.font={name:F,size:10,color:{argb:"FF"+([5,6,8,9,14].includes(k)?AZULD:"1E293B")}}; c.border=bord; if([7,10,11,12,15,16].includes(k)) c.fill=fill(GRIS); }
    g(1).font={name:F,size:10,bold:true}; g(1).alignment={horizontal:"center"}; g(2).font={name:F,size:10,bold:true}; g(13).font={name:F,size:10,bold:true}; g(3).alignment={horizontal:"center"};
    [5,6,7].forEach(k=>g(k).numFmt="#,##0.0"); [8,9,10,13,14,15,16].forEach(k=>g(k).numFmt="#,##0"); [11,12].forEach(k=>{ g(k).numFmt="0.0"; g(k).alignment={horizontal:"right"}; });
    [2,4,17,18].forEach(k=>g(k).alignment={wrapText:true,vertical:"top"});
  });
  anCritXlDist(sM,HM,M0,filas,NC,F,fill,bord);
  const bg=(c,fc,b)=>({font:{color:{argb:"FF"+fc},bold:!!b},fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+c},fgColor:{argb:"FF"+c}}});
  const eq=t=>[`"${t}"`];
  sM.addConditionalFormatting({ref:`A${M0}:A${MN}`,rules:[
    {type:"cellIs",operator:"equal",formulae:eq("Agotado"),style:bg("FBD5D5","991B1B",true),priority:1},
    {type:"cellIs",operator:"equal",formulae:eq("Muy crítico"),style:bg("FDE2E2","B91C1C",true),priority:2},
    {type:"cellIs",operator:"equal",formulae:eq("Crítico"),style:bg("FDEBC8","8A5A00",true),priority:3},
    {type:"cellIs",operator:"equal",formulae:eq("No crítico"),style:bg("DDF3E4","166534"),priority:4}]});
  sM.addConditionalFormatting({ref:`${colMes}${M0}:${colMes}${MN}`,rules:[{type:"expression",formulae:[`AND(ISNUMBER(${colMes}${M0}),${colMes}${M0}<UmbralCritico)`],style:{font:{color:{argb:"FFA12626"},bold:true}},priority:5}]});
  sM.addConditionalFormatting({ref:`P${M0}:P${MN}`,rules:[{type:"expression",formulae:[`AND(P${M0}>0,A${M0}<>"No crítico")`],style:{font:{color:{argb:"FFA12626"},bold:true}},priority:6}]});
  sM.views=[{showGridLines:false,state:"frozen",xSplit:2,ySplit:HM}];
  if(filas.length) sM.autoFilter={from:{row:HM,column:1},to:{row:HM,column:NC+2}};
  // ---------- CATÁLOGOS DEL GRUPO ----------
  sC.mergeCells("A1:L1"); sC.getCell("A1").value="Catálogos de cada nombre genérico"; sC.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sC.getRow(1).height=28;
  sC.mergeCells("A2:L2"); sC.getCell("A2").value="Aquí está el detalle por catálogo de los grupos de la primera hoja, en el mismo orden. Sirve para saber qué catálogo concreto tiene la existencia o el consumo."; sC.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sC.getRow(2).height=22;
  const encC=["Nombre genérico","Catálogo","Descripción","UM","Área","CPM Pacífico Golfo","Exist. "+D,"Exist. otros almacenes","Exist. Pacífico Golfo","Meses inv. Pacífico Golfo","Meses inv. "+D,"Excedente en almacenes"], wC=[34,10,40,6,16,12,10,11,11,12,11,12], HC=4;
  encC.forEach((t,k)=>{ const c=sC.getCell(HC,k+1); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; sC.getColumn(k+1).width=wC[k]; });
  sC.getRow(HC).height=40;
  let rc=HC+1;
  filas.forEach(r=>{ r.mi.forEach(m=>{ const row=rc++, g=c=>sC.getCell(row,c);
    g(1).value=r.solo?"(sin nombre genérico)":r.ng; g(2).value=String(m.cat); g(3).value=m.desc; g(4).value=m.um; g(5).value=m.area; g(6).value=m.cpm; g(7).value=m.exD; g(8).value=m.exO;
    g(9).value=fx(`G${row}+H${row}`,m.exD+m.exO); g(10).value=fx(`IF(F${row}>0,I${row}/F${row},"S/C")`,m.cpm>0?(m.exD+m.exO)/m.cpm:"S/C"); g(11).value=fx(`IF(F${row}>0,G${row}/F${row},"S/C")`,m.cpm>0?m.exD/m.cpm:"S/C"); g(12).value=m.exc;
    for(let k=1;k<=12;k++){ const c=g(k); c.font={name:F,size:10,color:{argb:"FF"+([6,7,8,12].includes(k)?AZULD:"1E293B")}}; c.border=bord; if([9,10,11].includes(k)) c.fill=fill(GRIS); }
    g(6).numFmt="#,##0.0"; [7,8,9,12].forEach(k=>g(k).numFmt="#,##0"); [10,11].forEach(k=>{ g(k).numFmt="0.0"; g(k).alignment={horizontal:"right"}; }); g(4).alignment={horizontal:"center"}; });
  });
  sC.views=[{showGridLines:false,state:"frozen",xSplit:3,ySplit:HC}];
  if(rc>HC+1) sC.autoFilter={from:{row:HC,column:1},to:{row:HC,column:12}};
  // ---------- RESUMEN ----------
  sR.getColumn(1).width=36; sR.getColumn(2).width=12; sR.getColumn(3).width=100;
  sR.mergeCells("A1:C1"); sR.getCell("A1").value="Resumen y cómo leer este Excel"; sR.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sR.getRow(1).height=28;
  const H=a=>{ const c=sR.getCell(a); c.font={name:F,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.border=bord; c.alignment={horizontal:"center"}; };
  const rng=c=>`${Q}$${c}$${M0}:$${c}$${MN}`;
  sR.getCell("A3").value="Nivel del grupo"; sR.getCell("B3").value="Grupos"; H("A3"); H("B3");
  const nivs=["Agotado","Muy crítico","Crítico","No crítico"], ks=["ag","mc","cr","ok"];
  nivs.forEach((n,i)=>{ const row=4+i; sR.getCell(row,1).value=n; sR.getCell(row,2).value=fx(`COUNTIF(${rng("A")},A${row})`,filas.filter(r=>r.niv===ks[i]).length); [1,2].forEach(k=>{ const c=sR.getCell(row,k); c.border=bord; c.font={name:F,size:10}; }); });
  sR.getCell("A8").value="Hay que reponer (grupos)"; sR.getCell("B8").value=fx(`COUNTIFS(${rng("P")},">0",${rng("A")},"<>No crítico",${rng("A")},"<>Sin consumo")`,filas.filter(r=>r.critico&&r.falta>0).length); [1,2].forEach(k=>{ const c=sR.getCell(8,k); c.border=bord; c.font={name:F,size:10,bold:true}; });
  const lin=[["CÓMO LEERLO",""],
   ["Qué es un grupo","Todos los catálogos con el mismo nombre genérico (se pueden sustituir entre sí). Su consumo y su existencia se suman. Un catálogo sin sustitutos es su propio grupo."],
   ["Qué es un crítico",`Un grupo con menos de ${U} mes(es) de inventario. Los meses se miden contra el consumo mensual (CPM) de TODO Pacífico Golfo: ${esD?"existencia de "+D+" ÷ CPM Pacífico Golfo":"(existencia de "+D+" + almacenes) ÷ CPM Pacífico Golfo"}.`],
   ["Agotado / Muy crítico / Crítico","Sin existencia en "+alc+" / menos de la mitad del umbral / menos del umbral."],
   ["Qué hacer","«Recuperar X…»: hay excedente en almacenes (ver «De dónde recuperar»). «Reponer X…»: no alcanza con el excedente y hay que comprar o conseguirlo fuera de Pacífico Golfo."],
   ["",""],["CÓMO USARLO",""],
   ["1. Parámetros","Cambia las celdas amarillas C3 (stock objetivo) y C4 (umbral crítico) en la primera hoja: niveles, cantidades y acciones se recalculan solos."],
   ["2. Ver los catálogos","En la hoja «Catálogos del grupo», filtra por «Nombre genérico» para ver qué catálogos lo forman y dónde está la existencia."],
   ["3. Filtrar","Usa las flechas de los títulos. Para ver solo lo urgente, filtra «Nivel» por Agotado y Muy crítico."],
   ["",""],["FÓRMULAS",""],
   ["Meses inv. Pacífico Golfo","= Exist. Pacífico Golfo ÷ CPM Pacífico Golfo (del grupo)"],["Meses inv. "+D,"= Exist. "+D+" ÷ CPM Pacífico Golfo (del grupo)"],
   ["Cantidad sugerida","= MAX(0; REDONDEAR(MesesStock × CPM Pacífico Golfo − Existencia de "+alc+"))"],["Se puede recuperar","= MENOR(Cantidad sugerida; Excedente en almacenes)"],["Falta reponer","= Cantidad sugerida − Se puede recuperar"]];
  lin.forEach((l,i)=>{ const row=11+i; sR.getCell(row,1).value=l[0]; sR.getCell(row,3).value=l[1];
    sR.getCell(row,1).font={name:F,size:10,bold:true,color:{argb:"FF"+(l[1]===""&&l[0]?AZUL:"1E293B")}}; sR.getCell(row,3).font={name:F,size:10}; sR.getCell(row,3).alignment={wrapText:true,vertical:"top"}; sR.getCell(row,1).alignment={vertical:"top",wrapText:true};
    if(l[1].length>95) sR.getRow(row).height=30; });
  return {wb,info:{filas:filas.length,catalogos:rc-HC-1}};
}


/* ===== Elegir de dónde conseguir un material crítico (ventana emergente) ===== */
let anCritSel=(()=>{ try{ return JSON.parse(localStorage.getItem("an_crit_sel")||"{}")||{}; }catch(e){ return {}; } })();
const anCritSelGuardar=()=>{ try{ localStorage.setItem("an_crit_sel",JSON.stringify(anCritSel)); }catch(e){} };
const anCritHayPlan=()=>Object.keys(anCritSel).length>0;
// Almacenes con existencia del catálogo (sin D041), con su excedente disponible
function anCritOrigenes(cat,fuera){
  const N=anVentana(), obj=anMStk(), umb=Math.max(anUmb(),obj), D=DIST(), eCat=DB.existencias?.[cat]||{}, g=anGolfoSet();
  const lista=[];
  for(const a in eCat){ if(a===D) continue; const ex=Math.floor(Math.max(0,eCat[a]||0)); if(ex<=0) continue;
    const dist=anEsDist(a), dentro=g.has(a)&&!dist; if(!dentro&&!fuera&&!dist) continue;
    if(dist){ lista.push({alm:a,nombre:anNombre(a),ex,cpm:0,mInv:null,exceso:0,dentro:false,dist:true}); continue; }   // distribuidor: solo apoyo, sin excedente
    const cpm=Math.max(0,anCons(a,cat))/N, exceso=Math.min(ex,Math.floor((cpm>0?Math.max(0,ex-umb*cpm):ex)+1e-9));
    lista.push({alm:a,nombre:anNombre(a),ex,cpm,mInv:cpm>0?ex/cpm:null,exceso,dentro,dist:false}); }
  lista.sort((x,y)=>(x.dist?1:0)-(y.dist?1:0)||y.exceso-x.exceso||y.ex-x.ex);
  return {lista,umb,hayFuera:Object.keys(eCat).some(a=>a!==D&&(eCat[a]||0)>0&&!g.has(a)&&!anEsDist(a)),exD:Math.floor(Math.max(0,eCat[D]||0))};
}
function anCritAbrir(cat,need0){
  document.getElementById("anm-root")?.remove();
  const root=document.createElement("div"); root.id="anm-root"; root.className="an"; root.style.animation="none"; document.body.appendChild(root);
  const m=mat(cat), D=DIST(), N=anVentana(), esc=anEsc, F=anCritF;
  const guard=anCritSel[cat];
  let fuera=!!(guard&&guard.fuera);
  const tomas={}; if(guard) for(const a in guard.tomas) tomas[a]=guard.tomas[a];
  let need=guard?guard.need:Math.max(0,Math.round(need0||0));
  const bk=document.createElement("div"); bk.id="anm-bk"; bk.className="anm-bk";
  bk.innerHTML=`<div class="anm" role="dialog" aria-modal="true" aria-labelledby="anm-t">
    <div class="anm-h"><div><h3 id="anm-t">¿De dónde conseguir este material?</h3><p><b>${esc(String(cat))}</b> · ${esc(m.desc||"")} · UM: ${esc(m.um||"")}</p></div><button type="button" class="anm-x" id="anm-cerrar" aria-label="Cerrar">×</button></div>
    <div class="anm-top" id="anm-top"></div>
    <div class="anm-body" id="anm-body"></div>
    <div class="anm-f" id="anm-f"></div></div>`;
  root.appendChild(bk);
  const cerrar=()=>{ root.remove(); document.removeEventListener("keydown",onKey); };
  const onKey=e=>{ if(e.key==="Escape") cerrar(); };
  document.addEventListener("keydown",onKey);
  bk.addEventListener("mousedown",e=>{ if(e.target===bk) cerrar(); });
  bk.querySelector("#anm-cerrar").onclick=cerrar;
  const total=()=>Object.values(tomas).reduce((a,b)=>a+b,0);
  const pintarResumen=()=>{
    const S=total(), falta=Math.max(0,need-S), sobra=Math.max(0,S-need), Sd=Object.keys(tomas).filter(anEsDist).reduce((a,k)=>a+tomas[k],0);
    bk.querySelector("#anm-f").innerHTML=`<span class="anm-chip">Necesito: ${F(need)}</span><span class="anm-chip ${S>0?"ok":""}">Elegido: ${F(S)}</span>${Sd>0?`<span class="anm-chip">De distribuidores: ${F(Sd)}</span>`:""}
      ${need>0?(falta>0?`<span class="anm-chip mal">Todavía falta: ${F(falta)}</span>`:`<span class="anm-chip ok">${sobra>0?"Cubierto (sobran "+F(sobra)+")":"Cubierto"}</span>`):""}
      <span style="margin-left:auto;display:flex;gap:8px"><button type="button" class="btn" id="anm-borrar" ${guard?"":"style='display:none'"}>Quitar elección</button><button type="button" class="btn" id="anm-cancel">Cancelar</button><button type="button" class="btn pri" id="anm-ok" ${S>0?"":"disabled"}>Guardar elección</button></span>`;
    bk.querySelector("#anm-cancel").onclick=cerrar;
    bk.querySelector("#anm-borrar").onclick=()=>{ delete anCritSel[cat]; anCritSelGuardar(); cerrar(); anCritPintar(false); };
    bk.querySelector("#anm-ok").onclick=()=>{ const t={}; for(const a in tomas) if(tomas[a]>0) t[a]=tomas[a];
      if(!Object.keys(t).length){ delete anCritSel[cat]; } else anCritSel[cat]={need,tomas:t,fuera}; anCritSelGuardar(); cerrar(); anCritPintar(false); };
  };
  const pintar=()=>{
    const o=anCritOrigenes(cat,fuera);
    bk.querySelector("#anm-top").innerHTML=`<span>Existencia hoy en <b>${D}</b>: <b>${F(o.exD)}</b></span>
      <label>Cantidad que necesito: <input type="number" min="0" step="1" id="anm-need" value="${need}"></label>
      <button type="button" class="btn" id="anm-auto" title="Reparte lo que necesitas entre los almacenes que más excedente tienen, sin dejarlos cortos">Sugerir reparto</button>
      <button type="button" class="linkish" id="anm-limpia">Limpiar</button>
      ${o.hayFuera?`<label style="margin-left:auto;font-size:12px"><input type="checkbox" id="anm-fuera" ${fuera?"checked":""}> Incluir almacenes fuera de Pacífico Golfo</label>`:""}`;
    const body=bk.querySelector("#anm-body");
    bk.querySelector("#anm-top").insertAdjacentHTML("beforeend",`<span style="flex-basis:100%;font-size:12px;color:var(--an-mut)">«Disponible» es lo que cada almacén puede ceder sin quedar por debajo de ${o.umb} meses de su propio consumo. Puedes tomar más, pero el almacén se queda corto: la columna «Le quedan» te avisa.</span>`);
    if(!o.lista.length){ body.innerHTML=`<div style="padding:26px;text-align:center;color:var(--an-mut)">Ningún almacén de ${fuera?"la base":"Pacífico Golfo"} tiene existencia de este catálogo (aparte de ${D}).<br>Habría que reponerlo (compra) o conseguirlo fuera.</div>`; }
    else body.innerHTML=`<table><thead><tr><th>Almacén</th><th>Existencia</th><th title="Consumo promedio mensual del almacén (últimos ${N} meses)">Consumo mensual</th><th title="Existencia ÷ consumo mensual">Meses de stock hoy</th><th title="Lo que tiene por encima de ${o.umb} meses de su consumo; se puede sacar sin dejarlo corto">Disponible (excedente)</th><th>Cuánto tomar</th><th title="Meses de stock que le quedan al almacén">Le quedan (meses)</th></tr></thead><tbody>${
      o.lista.map((x,ix)=>{ const t=tomas[x.alm]||0; const md=x.cpm>0?(x.ex-t)/x.cpm:null;
        const sep=(x.dist&&(ix===0||!o.lista[ix-1].dist))?`<tr class="anm-sep"><td colspan="7">Almacenes distribuidores · pedir apoyo<span>No se calcula excedente ni se reparte solo: tú decides cuánto pedir.</span></td></tr>`:"";
        if(x.dist) return sep+`<tr class="${t>0?"sel":""}" data-a="${x.alm}"><td><b>${x.alm}</b> · ${esc(x.nombre)}<span class="anm-warn">Distribuidor</span></td><td>${F(x.ex)}</td><td>—</td><td>—</td><td>—</td>
        <td><input type="number" class="anm-q" min="0" max="${x.ex}" step="1" data-a="${x.alm}" value="${t||""}" placeholder="0">${t>0?`<span class="anm-warn">Pedir apoyo</span>`:""}</td><td>—</td></tr>`;
        return `<tr class="${t>0?"sel":""}" data-a="${x.alm}"><td><b>${x.alm}</b> · ${esc(x.nombre)}${x.dentro?"":'<span class="anm-warn">Fuera de Pacífico Golfo</span>'}</td><td>${F(x.ex)}</td><td>${x.cpm>0?anCritM(x.cpm):"Sin consumo"}</td><td>${x.mInv==null?"S/C":anCritM(x.mInv)}</td>
        <td><b>${F(x.exceso)}</b>${x.exceso>0?` <button type="button" class="linkish anm-todo" data-a="${x.alm}" data-v="${x.exceso}" title="Tomar todo el excedente">usar</button>`:""}</td>
        <td><input type="number" class="anm-q" min="0" max="${x.ex}" step="1" data-a="${x.alm}" value="${t||""}" placeholder="0">${t>x.exceso?`<span class="anm-warn">Toma más de su excedente</span>`:""}</td>
        <td style="${t>0&&md!=null&&md<o.umb?"color:#a12626;font-weight:700":""}">${md==null?(t>0?"S/C":"—"):anCritM(md)}</td></tr>`; }).join("")}</tbody></table>`;
    const tope=a=>o.lista.find(x=>x.alm===a).ex;
    const set=(a,v)=>{ v=Math.max(0,Math.min(tope(a),Math.round(v)||0)); if(v>0) tomas[a]=v; else delete tomas[a]; };
    body.querySelectorAll(".anm-q").forEach(i=>i.onchange=()=>{ set(i.dataset.a,parseFloat(i.value)); setTimeout(pintar,0); });
    body.querySelectorAll(".anm-todo").forEach(b=>b.onclick=()=>{ set(b.dataset.a,+b.dataset.v); setTimeout(pintar,0); });
    bk.querySelector("#anm-need").onchange=e=>{ need=Math.max(0,Math.round(parseFloat(e.target.value)||0)); setTimeout(pintarResumen,0); };
    bk.querySelector("#anm-auto").onclick=()=>{ for(const a in tomas) delete tomas[a]; let resto=need; for(const x of o.lista){ if(resto<=0) break; const t=Math.min(x.exceso,resto); if(t>0){ tomas[x.alm]=t; resto-=t; } } pintar(); };
    bk.querySelector("#anm-limpia").onclick=()=>{ for(const a in tomas) delete tomas[a]; pintar(); };
    bk.querySelector("#anm-fuera")?.addEventListener("change",e=>{ fuera=e.target.checked; if(!fuera) for(const a of Object.keys(tomas)) if(!anGolfoSet().has(a)&&!anEsDist(a)) delete tomas[a]; pintar(); });
    pintarResumen();
  };
  pintar();
  setTimeout(()=>bk.querySelector(".anm-q")?.focus(),30);
}
// Filas del plan (con la existencia actual): una por almacén de origen
function anCritPlanFilas(){
  const out=[], N=anVentana(), D=DIST();
  for(const cat of Object.keys(anCritSel).sort()){
    const sel=anCritSel[cat], m=mat(cat)||{}, o=anCritOrigenes(cat,true), por=Object.fromEntries(o.lista.map(x=>[x.alm,x]));
    const alms=Object.keys(sel.tomas).filter(a=>por[a]&&sel.tomas[a]>0);
    const total=alms.reduce((s,a)=>s+Math.min(sel.tomas[a],por[a].ex),0);
    alms.forEach((a,i)=>{ const x=por[a], t=Math.min(sel.tomas[a],x.ex), md=x.cpm>0?(x.ex-t)/x.cpm:null;
      out.push({cat,desc:m.desc||"",um:m.um||"",need:sel.need,total,falta:Math.max(0,sel.need-total),primera:i===0,alm:a,nombre:x.nombre+(x.dist?" (distribuidor · pedir apoyo)":""),ex:x.ex,exceso:x.exceso,t,mAntes:x.mInv,mDesp:md,aviso:x.dist?"Apoyo de distribuidor: pedir autorización":t>x.exceso?"Toma más de su excedente":(md!=null&&md<o.umb?"Lo deja con pocos meses":""),fuera:!x.dentro&&!x.dist}); });
  }
  return out;
}
function anCritPlanBar(){
  const el=document.getElementById("an-crit-plan"); if(!el) return;
  if(!anCritHayPlan()){ el.innerHTML=""; return; }
  const f=anCritPlanFilas(), nMat=new Set(f.map(r=>r.cat)).size, nSin=new Set(f.filter(r=>r.falta>0).map(r=>r.cat)).size;
  el.innerHTML=`<div class="an-plan-bar"><b>Plan de traslado:</b> ${nMat} material${nMat===1?"":"es"} · ${f.length} movimiento${f.length===1?"":"s"} desde almacenes hacia ${DIST()}${nSin?` · <span style="color:#a12626;font-weight:700">${nSin} sin cubrir completo</span>`:""}
    <span style="margin-left:auto;display:flex;gap:8px"><button class="btn" id="an-plan-exp">${AN_ICON.dl} Exportar plan</button><button class="linkish" id="an-plan-borrar">Borrar plan</button></span></div>`;
  document.getElementById("an-plan-exp").onclick=anCritExportarPlan;
  document.getElementById("an-plan-borrar").onclick=()=>{ if(confirm("¿Borrar todo el plan de traslado? No se puede deshacer.")){ anCritSel={}; anCritSelGuardar(); anCritPintar(false); } };
}
function anCritCopiarTabla(){
  const D=DIST(), g=anCritVista==="ng", filas=g?anCritFiltradasG():anCritFiltradas();
  if(!filas.length){ alert("No hay filas con los filtros actuales."); return; }
  const nv=r=>AN_CRIT_NIV[r.niv][1], m=x=>x==null?"S/C":Math.round(x*10)/10, q=x=>Math.round(x), c2=x=>Math.round(x*100)/100;
  const H=g?["Nivel","Nombre genérico","Catálogos","Qué hacer"]:["Nivel","Catálogo","Descripción","Qué hacer"];
  H.push("CPM Pacífico Golfo","Exist. Pacífico Golfo","Meses inv. Pacífico Golfo","Exist. "+D,"Meses inv. "+D,"Cantidad sugerida","Se puede recuperar","Falta reponer","Total en distribuidores","Existencia por distribuidor");
  const rows=filas.map(r=>{
    const ini=g?[nv(r),r.solo?r.desc:r.ng,r.solo?String(r.cat):r.mi.map(x=>x.cat).join(", "),r.accion||""]:[nv(r),String(r.cat),r.desc,r.accion||""];
    return ini.concat([c2(r.cpm),q(r.exD+r.exO),m(r.mG),q(r.exD),m(r.mD),r.critico?q(r.sug):"",r.critico&&r.traer>0?q(r.traer):"",r.critico&&(g||!r.cubierto)&&r.falta>0?q(r.falta):"",anCritDistVis(r)?q(r.distTot):"",anCritDistVis(r)?anCritDistTxt(r.dist,20):""]);
  });
  anCopiarTablaGen(H,rows,document.getElementById("an-btn-copia-crit"),"Copiar como tabla",[4,5,6,7,8,9,10,11,12]);
}
// Copia una tabla al portapapeles como tabla (HTML) y como texto separado por tabuladores (para pegar en Excel, correo o Word).
async function anCopiarTablaGen(H,rows,btn,t0,numCols){
  const lim=v=>String(v).replace(/[\t\r\n]+/g," ");
  const tsv=[H,...rows].map(r=>r.map(lim).join("\t")).join("\r\n");
  const th='style="border:1px solid #999;padding:3px 6px;background:#1e293b;color:#fff;font-weight:bold"', td='style="border:1px solid #999;padding:3px 6px"';
  const html='<table style="border-collapse:collapse;font-family:Calibri,Arial;font-size:11pt"><thead><tr>'+H.map(h=>`<th ${th}>${anEsc(h)}</th>`).join("")+'</tr></thead><tbody>'+
    rows.map(r=>"<tr>"+r.map((v,i)=>`<td ${td}${numCols.includes(i)?' align="right"':""}>${anEsc(v)}</td>`).join("")+"</tr>").join("")+'</tbody></table>';
  let ok=false;
  try{ if(navigator.clipboard&&window.ClipboardItem){ await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([tsv],{type:"text/plain"})})]); ok=true; } }catch(e){}
  if(!ok){ try{ const d=document.createElement("div"); d.contentEditable="true"; d.style.cssText="position:fixed;left:-9999px;top:0;white-space:pre"; d.innerHTML=html; document.body.appendChild(d);
      const rg=document.createRange(); rg.selectNodeContents(d); const sl=getSelection(); sl.removeAllRanges(); sl.addRange(rg); ok=document.execCommand("copy"); sl.removeAllRanges(); d.remove(); }catch(e){} }
  if(!ok){ try{ await navigator.clipboard.writeText(tsv); ok=true; }catch(e){} }
  if(btn){ btn.textContent= ok? "¡Copiado! "+rows.length+" renglones" : "No se pudo copiar"; setTimeout(()=>{ btn.textContent=t0; },2200); }
}
function anCritExportarPlan(){
  const f=anCritPlanFilas(); if(!f.length){ alert("El plan está vacío."); return; }
  const D=DIST();
  descargarXLSX([[`Plan de traslado hacia ${D} · materiales críticos`],[`Generado el ${new Date().toLocaleDateString("es-MX")}. «Cantidad a tomar» es lo que se pedirá a cada almacén; los meses de stock son los que le quedan después.`],[],
    ["Catálogo","Descripción","UM","Cantidad necesaria","Almacén origen","Nombre del almacén","Existencia en origen","Excedente disponible","Cantidad a tomar","Meses de stock hoy","Meses de stock después","Total elegido del material","Falta por cubrir","Aviso"],
    ...f.map(r=>[r.cat,r.desc,r.um,r.need,r.alm,r.nombre+(r.fuera?" (fuera de Pacífico Golfo)":""),r.ex,r.exceso,r.t,r.mAntes==null?"Sin consumo":+r.mAntes.toFixed(1),r.mDesp==null?"Sin consumo":+r.mDesp.toFixed(1),r.primera?r.total:"",r.primera?r.falta:"",r.aviso])
  ],"Plan de traslado",`Plan_de_traslado_${fechaTag()}`);
}
// Hoja «Plan de traslado» para los Excel de Críticos (solo si hay plan)
function anCritHojaPlan(wb){
  const f=anCritPlanFilas(); if(!f.length) return;
  const F="Calibri", fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}}), thin={style:"thin",color:{argb:"FFD5DBE5"}}, bord={top:thin,left:thin,bottom:thin,right:thin};
  const ws=wb.addWorksheet("Plan de traslado",{properties:{tabColor:{argb:"FF0A4EA3"}},views:[{showGridLines:false,state:"frozen",ySplit:4}]});
  ws.mergeCells("A1:N1"); ws.getCell("A1").value=`Plan de traslado hacia ${DIST()}`; ws.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF0A4EA3"}}; ws.getRow(1).height=28;
  ws.mergeCells("A2:N2"); ws.getCell("A2").value="Lo que se eligió en la app: de qué almacén se tomará cada material y cuánto. Son datos fijos de ese momento; no se recalculan."; ws.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}};
  const enc=["Catálogo","Descripción","UM","Cantidad necesaria","Almacén origen","Nombre del almacén","Existencia en origen","Excedente disponible","Cantidad a tomar","Meses de stock hoy","Meses de stock después","Total elegido del material","Falta por cubrir","Aviso"], w=[10,38,6,12,10,26,12,12,12,11,12,12,12,26];
  enc.forEach((t,k)=>{ const c=ws.getCell(4,k+1); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; ws.getColumn(k+1).width=w[k]; });
  ws.getRow(4).height=40;
  f.forEach((r,i)=>{ const row=5+i, v=[String(r.cat),r.desc,r.um,r.need,r.alm,r.nombre+(r.fuera?" (fuera de Pacífico Golfo)":""),r.ex,r.exceso,r.t,r.mAntes==null?"Sin consumo":r.mAntes,r.mDesp==null?"Sin consumo":r.mDesp,r.primera?r.total:"",r.primera?r.falta:"",r.aviso];
    v.forEach((x,k)=>{ const c=ws.getCell(row,k+1); c.value=x; c.font={name:F,size:10,bold:[8].includes(k)}; c.border=bord; if([3,6,7,8,11,12].includes(k)) c.numFmt="#,##0"; if([9,10].includes(k)){ c.numFmt="0.0"; c.alignment={horizontal:"right"}; } });
    if(r.falta>0&&r.primera) ws.getCell(row,13).font={name:F,size:10,bold:true,color:{argb:"FFA12626"}}; });
  ws.autoFilter={from:{row:4,column:1},to:{row:4,column:14}};
}

// Dos columnas fijas al final de los Excel de Críticos: lo que hay en distribuidores (apoyo)
function anCritXlDist(sM,HM,M0,filas,NC,F,fill,bord){
  const H=["Total en distribuidores","Existencia por distribuidor (apoyo)"], W=[14,42];
  const notas=["Solo para materiales críticos: existencia total del material en los almacenes distribuidores (La Perla, Viveros, Monterrey, Chihuahua, Guadalajara, Hermosillo, Celaya, Villahermosa). No entra en ningún cálculo.","Cuánto tiene cada distribuidor (de mayor a menor). Sirve para pedir apoyo en los críticos que el excedente de los almacenes no alcanza a cubrir. Dato fijo al exportar."];
  H.forEach((t,k)=>{ const c=sM.getCell(HM,NC+1+k); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("15803D"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; sM.getColumn(NC+1+k).width=W[k];
    try{ c.note={texts:[{text:notas[k],font:{name:F,size:10}}]}; }catch(e){} });
  filas.forEach((r,i)=>{ const row=M0+i, a=sM.getCell(row,NC+1), b=sM.getCell(row,NC+2);
    a.value=anCritDistVis(r)?r.distTot:0; a.numFmt='#,##0;-#,##0;"—"'; a.font={name:F,size:10,bold:true}; a.border=bord; a.alignment={horizontal:"right",vertical:"top"};
    b.value=anCritDistVis(r)?anCritDistTxt(r.dist,20):""; b.font={name:F,size:10}; b.border=bord; b.alignment={wrapText:true,vertical:"top"}; });
}
let _anCritOcupado=false;
async function anCritExportarExcel(){
  if(_anCritOcupado) return;
  const filas=anCritVista==="ng"?anCritFiltradasG():anCritFiltradas(); if(!filas.length){ alert("No hay materiales para exportar con los filtros actuales."); return; }
  _anCritOcupado=true; const btn=document.getElementById("an-btn-exp-crit"), txt0=btn?btn.innerHTML:"";
  try{
    if(btn) btn.textContent="Generando…";
    const EJ=await anRegCargarExcelJS();
    const {wb}=anCritVista==="ng"?anCritConstruirXLSXG(EJ,{filas:anCritFiltradasG()}):anCritConstruirXLSX(EJ,{filas});
    const buf=await wb.xlsx.writeBuffer();
    const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`Criticos_${anCritAlc==="d041"?"D041":"Pacifico_Golfo"}${anCritVista==="ng"?"_por_nombre_generico":""}_${fechaTag()}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  }catch(e){ console.error(e); alert("No se pudo generar el Excel: "+(e.message||e)+"\nRevisa tu conexión a internet e inténtalo de nuevo."); }
  finally{ _anCritOcupado=false; if(btn) btn.innerHTML=txt0; }
}
function anCritConstruirXLSX(EJ,opts){
  opts=opts||{};
  const filas=opts.filas||anCritFiltradas(), {N,obj,U,esD,nAlm,umb}=anCritInfo, D=DIST(), F="Calibri", alc=esD?D:"Pacífico Golfo";
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
  const thin={style:"thin",color:{argb:"FFD5DBE5"}}, bord={top:thin,left:thin,bottom:thin,right:thin};
  const AZUL="0A4EA3", AZULD="1F4FBF", AMAR="FFF8D6", GRIS="F1F5F9";
  const fx=(f,r)=>opts.sinCache?{formula:f}:{formula:f,result:r};
  const R1=x=>Math.round(x*10)/10;
  const wb=new EJ.Workbook(); wb.creator="TX41"; wb.calcProperties={fullCalcOnLoad:true};
  const sM=wb.addWorksheet("Críticos",{properties:{tabColor:{argb:"FFB91C1C"}},views:[{showGridLines:false}]});
  anCritHojaPlan(wb);
  const sR=wb.addWorksheet("Resumen",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const Q="'Críticos'!", HM=8, M0=9, MN=M0+filas.length-1, NC=21;
  const colMes=esD?"N":"M", colEx=esD?"J":"L";
  sM.mergeCells(1,1,1,NC); sM.getCell("A1").value=`Materiales críticos en ${alc}`; sM.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sM.getRow(1).height=28;
  sM.mergeCells(2,1,2,NC); sM.getCell("A2").value=`Crítico = ${esD?D+" tiene":"todo Pacífico Golfo tiene"} menos de ${U} mes(es) de inventario, medido contra el consumo mensual (CPM) de todo Pacífico Golfo. Las celdas amarillas se pueden cambiar y todo se recalcula. Existencias y CPM salen de la app al ${new Date().toLocaleDateString("es-MX")}. Pasa el cursor sobre cada título para ver qué significa la columna.`;
  sM.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sM.getCell("A2").alignment={wrapText:true,vertical:"top"}; sM.getRow(2).height=40;
  const par=[["Stock objetivo (meses)",obj,"Nombre: MesesStock. Meses de consumo de todo Pacífico Golfo que se quiere tener; sirve para la cantidad sugerida."],["Crítico si tiene menos de (meses)",U,"Nombre: UmbralCritico. Menos que esto = crítico; menos de la mitad = «Muy crítico»."],["Se mide en",alc,"No se cambia aquí: para ver el otro alcance exporta de nuevo desde la app."],["Meses de consumo del CPM",N,"Solo informativo: el CPM ya viene calculado con estos meses."]];
  par.forEach((p,i)=>{ const r=3+i; sM.getCell(r,1).value=p[0]; sM.getCell(r,1).font={name:F,size:10,bold:true}; sM.mergeCells(r,1,r,2);
    const c=sM.getCell(r,3); c.value=p[1]; const ed=i<2; c.font={name:F,size:11,bold:true,color:{argb:"FF"+(ed?AZULD:"1E293B")}}; c.fill=fill(ed?AMAR:GRIS); c.border=bord; c.alignment={horizontal:"center"}; if(typeof p[1]==="number") c.numFmt="0.0";
    sM.getCell(r,4).value=p[2]; sM.getCell(r,4).font={name:F,size:9,italic:true,color:{argb:"FF64748B"}}; });
  wb.definedNames.add("'Críticos'!$C$3","MesesStock"); wb.definedNames.add("'Críticos'!$C$4","UmbralCritico");
  sM.getCell("C3").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Stock objetivo",error:"Entre 0.5 y 12 meses."};
  sM.getCell("C4").dataValidation={type:"decimal",operator:"between",formula1:0.1,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Umbral crítico",error:"Entre 0.1 y 12 meses."};
  const enc=["Nivel","Catálogo","Descripción","UM","Nombre genérico","Área","CPM "+D,"CPM otros almacenes","CPM Pacífico Golfo","Exist. "+D,"Exist. otros almacenes","Exist. Pacífico Golfo","Meses inv. Pacífico Golfo","Meses inv. "+D,"Cantidad sugerida","Excedente en almacenes","Se puede recuperar","Falta reponer","Meses inv. del grupo de sustitutos","Qué hacer","De dónde recuperar (almacén y excedente)"];
  const w=[17,10,38,6,22,14,10,11,11,10,11,11,12,11,12,12,12,11,13,52,52];
  enc.forEach((t,k)=>{ const c=sM.getCell(HM,k+1); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill([1,20].includes(k+1)?"B91C1C":"1E293B"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; sM.getColumn(k+1).width=w[k]; });
  sM.getRow(HM).height=46;
  const NOTAS={1:"Qué tan crítico es: Agotado (sin existencia), Muy crítico (menos de la mitad del umbral), Crítico (menos del umbral), Cubierto por sustituto (el grupo del nombre genérico sí alcanza) o No crítico.",
    2:"Clave del material (catálogo).",3:"Descripción en la base maestra.",4:"Unidad de medida.",5:"Nombre genérico: agrupa catálogos que se pueden sustituir.",6:"Área del material.",
    7:"Consumo promedio mensual de "+D+".",8:"Consumo promedio mensual de los demás almacenes de Pacífico Golfo, sumados.",9:"Consumo mensual de todo Pacífico Golfo = CPM "+D+" + CPM otros. Es la demanda del área.",
    10:"Existencia actual en "+D+".",11:"Existencia sumada de los otros almacenes de Pacífico Golfo.",12:"Existencia de "+D+" + otros almacenes.",
    13:"Meses que dura la existencia de todo Pacífico Golfo con su consumo = Exist. Pacífico Golfo ÷ CPM Pacífico Golfo. S/C = sin consumo.",14:"Meses que le dura a "+D+" su existencia si surtiera a todo Pacífico Golfo = Exist. "+D+" ÷ CPM Pacífico Golfo.",
    15:"Piezas para llegar al stock objetivo: stock objetivo × CPM Pacífico Golfo − existencia de "+alc+". No baja de 0.",16:"Lo que los almacenes tienen por encima de "+umb+" meses de su propio consumo (si no consumen, toda su existencia). Dato calculado al exportar.",
    17:"Lo que se puede traer de ese excedente: el menor entre la cantidad sugerida y el excedente.",18:"Lo que no cubre el excedente: hay que comprarlo o conseguirlo fuera de Pacífico Golfo.",
    19:"Meses que dura la existencia de todos los catálogos del mismo nombre genérico contra su consumo conjunto. Si alcanza el umbral, el material está cubierto por un sustituto.",
    20:"Qué conviene hacer con este material.",21:"Almacenes con excedente y cuánto puede soltar cada uno (los de mayor excedente primero)."};
  for(const k in NOTAS){ try{ sM.getCell(HM,+k).note={texts:[{text:NOTAS[k],font:{name:F,size:10}}]}; }catch(e){} }
  const nivTxt={ag:"Agotado",mc:"Muy crítico",cr:"Crítico",sus:"Cubierto por sustituto",ok:"No crítico"};
  filas.forEach((r,i)=>{ const row=M0+i, g=c=>sM.getCell(row,c);
    g(2).value=String(r.cat); g(3).value=r.desc; g(4).value=r.um; g(5).value=r.ng==="SIN SUSTITUTO"?"":r.ng; g(6).value=r.area;
    g(7).value=r.cpmD; g(8).value=r.cpmO; g(9).value=fx(`G${row}+H${row}`,r.cpm);
    g(10).value=r.exD; g(11).value=r.exO; g(12).value=fx(`J${row}+K${row}`,r.exD+r.exO);
    g(13).value=fx(`IF(I${row}>0,L${row}/I${row},"S/C")`,r.mG); g(14).value=fx(`IF(I${row}>0,J${row}/I${row},"S/C")`,r.mD);
    g(15).value=fx(`MAX(0,ROUND(MesesStock*I${row}-${colEx}${row},0))`,r.sug);
    g(16).value=r.exc; g(17).value=fx(`MIN(O${row},P${row})`,r.traer); g(18).value=fx(`O${row}-Q${row}`,r.falta);
    if(r.mGrupo!=null) g(19).value=r.mGrupo;
    g(1).value=fx(`IF(I${row}<=0,"Sin consumo",IF(${colMes}${row}>=UmbralCritico,"No crítico",IF(AND(ISNUMBER(S${row}),S${row}>=UmbralCritico),"Cubierto por sustituto",IF(${colEx}${row}<=0,"Agotado",IF(${colMes}${row}<UmbralCritico/2,"Muy crítico","Crítico")))))`,nivTxt[r.niv]);
    g(20).value=fx(`IF(OR(A${row}="No crítico",A${row}="Sin consumo"),"",IF(A${row}="Cubierto por sustituto","Cubierto por sustituto: el grupo tiene "&ROUND(S${row},1)&" meses",IF(O${row}<=0,"Revisar: sin cantidad sugerida",IF(Q${row}>0,"Recuperar "&Q${row}&" de almacenes con excedente"&IF(R${row}>0," y reponer "&R${row}&" más",""),"Reponer "&O${row}&" (no hay excedente en almacenes)"))))`,
      r.critico?r.accion:"");
    g(21).value=r.orig.slice(0,8).map(o=>o.alm+" "+o.exceso).join(" · ")+(r.orig.length>8?" · +"+(r.orig.length-8)+" más":"");
    for(let k=1;k<=NC;k++){ const c=g(k); c.font={name:F,size:10,color:{argb:"FF"+([7,8,10,11,16,19].includes(k)?AZULD:"1E293B")}}; c.border=bord; if([9,12,13,14,17,18].includes(k)) c.fill=fill(GRIS); }
    g(1).font={name:F,size:10,bold:true}; g(1).alignment={horizontal:"center"}; g(15).font={name:F,size:10,bold:true}; g(4).alignment={horizontal:"center"};
    [7,8,9].forEach(k=>g(k).numFmt="#,##0.0"); [10,11,12,15,16,17,18].forEach(k=>g(k).numFmt="#,##0"); [13,14,19].forEach(k=>{ g(k).numFmt="0.0"; g(k).alignment={horizontal:"right"}; });
    g(20).alignment={wrapText:true,vertical:"top"}; g(21).alignment={wrapText:true,vertical:"top"};
  });
  anCritXlDist(sM,HM,M0,filas,NC,F,fill,bord);
  const bg=(c,fc,b)=>({font:{color:{argb:"FF"+fc},bold:!!b},fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+c},fgColor:{argb:"FF"+c}}});
  const rngA=`A${M0}:A${MN}`, eq=t=>[`"${t}"`];
  sM.addConditionalFormatting({ref:rngA,rules:[
    {type:"cellIs",operator:"equal",formulae:eq("Agotado"),style:bg("FBD5D5","991B1B",true),priority:1},
    {type:"cellIs",operator:"equal",formulae:eq("Muy crítico"),style:bg("FDE2E2","B91C1C",true),priority:2},
    {type:"cellIs",operator:"equal",formulae:eq("Crítico"),style:bg("FDEBC8","8A5A00",true),priority:3},
    {type:"cellIs",operator:"equal",formulae:eq("Cubierto por sustituto"),style:bg("E5E7EB","475569"),priority:4},
    {type:"cellIs",operator:"equal",formulae:eq("No crítico"),style:bg("DDF3E4","166534"),priority:5}]});
  sM.addConditionalFormatting({ref:`${colMes}${M0}:${colMes}${MN}`,rules:[{type:"expression",formulae:[`AND(ISNUMBER(${colMes}${M0}),${colMes}${M0}<UmbralCritico)`],style:{font:{color:{argb:"FFA12626"},bold:true}},priority:6}]});
  sM.addConditionalFormatting({ref:`R${M0}:R${MN}`,rules:[{type:"expression",formulae:[`AND(R${M0}>0,A${M0}<>"Cubierto por sustituto",A${M0}<>"No crítico")`],style:{font:{color:{argb:"FFA12626"},bold:true}},priority:7}]});
  sM.views=[{showGridLines:false,state:"frozen",xSplit:3,ySplit:HM}];
  if(filas.length) sM.autoFilter={from:{row:HM,column:1},to:{row:HM,column:NC+2}};
  // ---------- RESUMEN ----------
  sR.getColumn(1).width=34; sR.getColumn(2).width=12; sR.getColumn(3).width=12; sR.getColumn(4).width=12; sR.getColumn(5).width=12; sR.getColumn(6).width=12; sR.getColumn(7).width=70;
  sR.mergeCells("A1:G1"); sR.getCell("A1").value="Resumen y cómo leer este Excel"; sR.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sR.getRow(1).height=28;
  const H=(a,b)=>{ [a,b].forEach(x=>{ const c=sR.getCell(x); c.font={name:F,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.border=bord; c.alignment={horizontal:"center"}; }); };
  const rng=c=>`${Q}$${c}$${M0}:$${c}$${MN}`;
  sR.getCell("A3").value="Nivel"; sR.getCell("B3").value="Materiales"; H("A3","B3");
  const nivs=["Agotado","Muy crítico","Crítico","Cubierto por sustituto","No crítico"], ks=["ag","mc","cr","sus","ok"];
  nivs.forEach((n,i)=>{ const row=4+i; sR.getCell(row,1).value=n; sR.getCell(row,2).value=fx(`COUNTIF(${rng("A")},A${row})`,filas.filter(r=>r.niv===ks[i]).length); [1,2].forEach(k=>{ const c=sR.getCell(row,k); c.border=bord; c.font={name:F,size:10}; }); });
  sR.getCell("A9").value="Hay que reponer (catálogos)"; sR.getCell("B9").value=fx(`COUNTIFS(${rng("R")},">0",${rng("A")},"<>Cubierto por sustituto",${rng("A")},"<>No crítico",${rng("A")},"<>Sin consumo")`,filas.filter(r=>r.critico&&!r.cubierto&&r.falta>0).length);
  sR.getCell("B9").numFmt="#,##0"; [1,2].forEach(k=>{ const c=sR.getCell(9,k); c.border=bord; c.font={name:F,size:10,bold:true}; });
  sR.getCell("A11").value="Por área"; ["Agotado","Muy crítico","Crítico","Cubierto"].forEach((t,i)=>sR.getCell(11,2+i).value=t); H("A11","B11"); ["C11","D11","E11"].forEach(a=>H(a,a));
  const areas=[...new Set(filas.map(r=>r.area))].sort();
  areas.forEach((a,i)=>{ const row=12+i; sR.getCell(row,1).value=a; nivs.slice(0,4).forEach((n,j)=>{ sR.getCell(row,2+j).value=fx(`COUNTIFS(${rng("F")},$A${row},${rng("A")},"${n}")`,filas.filter(r=>r.area===a&&r.niv===ks[j]).length); });
    for(let k=1;k<=5;k++){ const c=sR.getCell(row,k); c.border=bord; c.font={name:F,size:10}; } });
  const L0=12+areas.length+2;
  const lin=[["CÓMO LEERLO",""],
   ["Qué es un crítico",`Un material con menos de ${U} mes(es) de inventario. Los meses se miden contra el consumo mensual (CPM) de TODO Pacífico Golfo: ${esD?"existencia de "+D+" ÷ CPM Pacífico Golfo":"(existencia de "+D+" + almacenes) ÷ CPM Pacífico Golfo"}.`],
   ["Agotado","No hay existencia en "+alc+"."],["Muy crítico","Menos de la mitad del umbral crítico."],["Crítico","Menos del umbral crítico."],
   ["Cubierto por sustituto","El material es crítico, pero sumando todos los catálogos de su nombre genérico sí alcanza el umbral."],
   ["Qué hacer","«Recuperar X…»: hay excedente en almacenes (ver «De dónde recuperar»). «Reponer X…»: no alcanza con el excedente y hay que comprar o conseguirlo fuera de Pacífico Golfo."],
   ["",""],["CÓMO USARLO",""],
   ["1. Parámetros","Cambia las celdas amarillas C3 (stock objetivo) y C4 (umbral crítico) en la hoja «Críticos»: niveles, cantidades y acciones se recalculan solos."],
   ["2. Filtrar y ordenar","Usa las flechas de los títulos. Para ver solo lo urgente, filtra «Nivel» por Agotado y Muy crítico."],
   ["3. Corregir datos","Las existencias, el CPM y el excedente (letra azul) son datos de la app; si necesitas corregir uno, escríbelo y todo se recalcula."],
   ["",""],["FÓRMULAS",""],
   ["CPM Pacífico Golfo","= CPM "+D+" + CPM otros almacenes"],["Meses inv. Pacífico Golfo","= (Exist. "+D+" + Exist. otros) ÷ CPM Pacífico Golfo"],["Meses inv. "+D,"= Exist. "+D+" ÷ CPM Pacífico Golfo"],
   ["Cantidad sugerida","= MAX(0; REDONDEAR(MesesStock × CPM Pacífico Golfo − Existencia de "+alc+"))"],["Se puede recuperar","= MENOR(Cantidad sugerida; Excedente en almacenes)"],["Falta reponer","= Cantidad sugerida − Se puede recuperar"],
   ["Excedente en almacenes","Dato: por almacén, existencia − "+umb+" meses de su consumo (todo si no consume); se suma entre almacenes."]];
  lin.forEach((l,i)=>{ const row=L0+i; sR.getCell(row,1).value=l[0]; sR.getCell(row,2).value=l[1]; sR.mergeCells(row,2,row,7);
    sR.getCell(row,1).font={name:F,size:10,bold:true,color:{argb:"FF"+(l[1]===""&&l[0]?AZUL:"1E293B")}}; sR.getCell(row,2).font={name:F,size:10}; sR.getCell(row,2).alignment={wrapText:true,vertical:"top"}; sR.getCell(row,1).alignment={vertical:"top",wrapText:true};
    if(l[1].length>95) sR.getRow(row).height=30; });
  return {wb,info:{filas:filas.length}};
}

/* ---- Encontrar material: dónde hay existencia de un catálogo y quién lo consume ---- */
let anDatosBuscar=[];
function anRenderTablaBuscar(){
  const cat=anBuscarCatSel; if(!cat) return;
  const N=anVentana(), D=DIST(), eCat=DB.existencias?.[cat]||{};
  const alms=new Set(Object.keys(eCat).filter(a=>eCat[a]>0&&anGolfoSet().has(a)));
  for(const a of Object.keys(DB.consumos||{})) if(anGolfoSet().has(a)&&anCons(a,cat)>0) alms.add(a);
  anDatosBuscar=[...alms].map(alm=>{
    const ex=eCat[alm]||0, cons=Math.max(0,anCons(alm,cat)), cpm=cons/N;
    return {alm,nombre:anNombre(alm),ex,cons,cpm,mInv:cpm>0?ex/cpm:null};
  }).sort((a,b)=> (a.alm===D?-1:b.alm===D?1:0) || b.ex-a.ex || b.cpm-a.cpm);
  _pintarTablaBuscar();
}
function _pintarTablaBuscar(){
  const wrap=document.getElementById("an-tabla-buscar"), btnExp=document.getElementById("an-btn-exp-buscar"), cat=anBuscarCatSel;
  if(!wrap||!cat) return;
  const N=anVentana(), D=DIST(), m=mat(cat), um=m.um||"";
  const sust=document.getElementById("an-buscar-sust");
  const total=anDatosBuscar.reduce((s,r)=>s+r.ex,0), exD=(anDatosBuscar.find(r=>r.alm===D)||{ex:0}).ex;
  const nConEx=anDatosBuscar.filter(r=>r.ex>0).length, sinEx=anDatosBuscar.filter(r=>r.ex<=0&&r.cpm>0&&r.alm!==D);
  // sustitutos con existencia (mismo Nombre Genérico)
  const ng=ngDe(cat); let sustTxt="";
  if(ng){
    const otros=Object.keys(DB.materiales).filter(c=>c!==cat&&ngDe(c)===ng).map(c=>({c,ex:Object.values(DB.existencias?.[c]||{}).reduce((s,v)=>s+(v>0?v:0),0)})).filter(x=>x.ex>0).sort((a,b)=>b.ex-a.ex).slice(0,6);
    sustTxt=otros.length?`Sustitutos con existencia (${anEsc(ng)}): ${otros.map(x=>`<b>${x.c}</b> (${anF(x.ex)})`).join(" · ")}`:`Nombre genérico ${anEsc(ng)}: ningún sustituto tiene existencia.`;
  }
  if(sust) sust.innerHTML=sustTxt?`<div class="an-meta" style="margin:0 0 8px">${sustTxt}</div>`:"";
  if(!anDatosBuscar.length){
    wrap.innerHTML=`<div class="empty" style="padding:24px">Este catálogo no tiene existencia ni consumo en ningún almacén.</div>`;
    $("#an-buscar-count").textContent="0 almacenes"; if(btnExp) btnExp.style.display="none"; return;
  }
  $("#an-buscar-count").textContent=`${nConEx} con existencia · ${anF(total)} ${um} en total`;
  wrap.innerHTML=`<div class="an-sum" style="padding:10px 12px 0"><div class="an-kpis">
      <div class="an-kpi"><span>En D041</span><b>${anF(exD)}</b><i>${um}</i></div>
      <div class="an-kpi"><span>Total en Pacífico Golfo</span><b>${anF(total)}</b><i>${nConEx} almacén${nConEx===1?"":"es"} con existencia</i></div>
      <div class="an-kpi ${sinEx.length?"r":""}"><span>Consumen y no tienen</span><b>${sinEx.length}</b><i>almacenes con CPM y existencia 0</i></div></div></div>
    <div class="scroll"><table>
    <thead><tr><th>Almacén</th><th>Nombre</th><th class="r">Existencia</th><th class="r" title="Consumo promedio mensual, últimos ${N} meses">CPM</th><th class="r" title="Existencia ÷ CPM">Meses de inv.</th><th>Estado</th></tr></thead>
    <tbody>${anDatosBuscar.map(r=>{
      const est=r.cpm>0?(r.ex<=0?'<span class="an-badge r">Sin existencia</span>':(r.mInv<1?'<span class="an-badge a">Menos de 1 mes</span>':'<span class="an-badge v">Con cobertura</span>')):'<span class="an-badge g">Sin consumo</span>';
      return `<tr ${r.alm===D?'style="background:var(--ok-bg,#e7f4ec)"':""}>
        <td class="cat num" style="font-weight:${r.alm===D?700:400}">${r.alm}${r.alm===D?" ★":""}</td>
        <td style="font-size:12.5px">${anEsc(r.nombre)}${r.alm===D?" — Distribuidor":""}</td>
        <td class="r num" style="font-weight:700">${anF(r.ex)}</td>
        <td class="r num">${r.cpm>0?anF(r.cpm,1):"—"}</td>
        <td class="r num">${r.mInv==null?"—":anF(r.mInv,1)}</td>
        <td>${est}</td></tr>`;}).join("")}</tbody></table></div>`;
  if(btnExp) btnExp.style.display="inline-flex";
}
function anExportarBuscar(){
  if(!anDatosBuscar.length || !anBuscarCatSel) return;
  const m=mat(anBuscarCatSel), N=anVentana();
  descargarXLSX([
    [`Catálogo: ${anBuscarCatSel} — ${m.desc||""} (${m.um||""})`],
    [anCpmTxt()],
    [],["Almacén","Nombre","Existencia","CPM","Meses de inv."],
    ...anDatosBuscar.map(r=>[r.alm,r.nombre,r.ex,+(r.cpm.toFixed(2)),r.mInv==null?"":+(r.mInv.toFixed(1))])
  ],"Existencias",`Buscar_${anBuscarCatSel}_${fechaTag()}`);
}

/* ---- Por sustitutos: cada Nombre Genérico como grupo. Existencia de D041 contra la demanda de TODA la red ---- */
function anRenderSustitutos(){
  const D=DIST(), N=anVentana();
  const cD=anConsAlm(D), cR=Object.keys(DB.consumos||{}).filter(a=>a!==D&&anGolfoSet().has(a)).map(a=>anConsAlm(a));
  const grupos={};
  for(const cat of Object.keys(DB.materiales)){
    const ng=ngDe(cat); if(!ng) continue;
    const g=(grupos[ng] ||= {ng,cats:[],exD:0,exRed:0,consD:0,consRed:0});
    g.cats.push(cat);
    const e=DB.existencias?.[cat]||{};
    for(const a in e){ if(a===D) g.exD+=e[a]||0; else if(anGolfoSet().has(a)) g.exRed+=e[a]||0; }
    g.consD+=Math.max(0,cD[cat]||0);
    for(const c of cR) g.consRed+=Math.max(0,c[cat]||0);
  }
  anDatosSust=Object.values(grupos).map(g=>{
    const mensD=g.consD/N, mensRed=g.consRed/N, dem=mensD+mensRed, cob=dem>0?g.exD/dem:null;
    const est= dem<=0?"sd" : g.exD<=0?"sx" : cob<1?"bajo":"ok";
    return {...g,nCats:g.cats.length,mensD,mensRed,dem,cob,est};
  });
  anSortSustCol="cob"; anSortSustDir=1; anSustExpandido=null;
  _pintarTablaSustitutos();
}
const AN_EST_SUST={sx:["r","Sin existencia"],bajo:["a","Menos de 1 mes"],ok:["v","Cubierto"],sd:["g","Sin demanda"]};
function _filasSustitutos(){
  const q=($("#an-sust-buscar")?.value||"").toLowerCase(), f=$("#an-sust-est")?.value||"dem", col=anSortSustCol, dir=anSortSustDir;
  return anDatosSust.filter(g=>{
    if(q && !g.ng.toLowerCase().includes(q)) return false;
    if(f==="dem") return g.est!=="sd";
    if(f==="crit") return g.est==="sx"||g.est==="bajo";
    if(f==="sd") return g.est==="sd";
    return true;
  }).sort((a,b)=> col==="ng" ? a.ng.localeCompare(b.ng)*dir : (anCmpN(a[col],b[col],dir) || a.ng.localeCompare(b.ng)));
}
function _pintarTablaSustitutos(){
  const wrap=document.getElementById("an-tabla-sust"); if(!wrap) return;
  const N=anVentana(), all=anDatosSust, filas=_filasSustitutos();
  const c=e=>all.filter(g=>g.est===e).length, nDem=all.length-c("sd");
  const rs=document.getElementById("an-sust-resumen");
  if(rs) rs.innerHTML=`<div class="an-sum"><p class="an-frase">${!nDem?`Ningún grupo de sustitutos tiene consumo registrado en los últimos ${N} meses.`
      :`<b>${nDem} de ${all.length} grupos</b> tienen demanda. En <b>${c("sx")}</b> D041 no tiene existencia y en <b>${c("bajo")}</b> le alcanza para menos de 1 mes.`}</p>
    <div class="an-kpis">
      <div class="an-kpi ${c("sx")?"r":""}"><span>Sin existencia en D041</span><b>${c("sx")}</b><i>con demanda en Pacífico Golfo</i></div>
      <div class="an-kpi ${c("bajo")?"a":""}"><span>Menos de 1 mes</span><b>${c("bajo")}</b><i>D041 cubre &lt; 1 mes</i></div>
      <div class="an-kpi"><span>Cubiertos</span><b>${c("ok")}</b><i>1 mes o más</i></div>
      <div class="an-kpi"><span>Sin demanda</span><b>${c("sd")}</b><i>sin consumo en ${N} meses</i></div>
    </div></div>`;
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">${all.length?"Ningún grupo cumple el filtro.":"No hay Nombres Genéricos con sustitutos definidos."}</div>`; $("#an-sust-count").textContent="0 grupos"; return; }
  $("#an-sust-count").textContent=`${filas.length} de ${all.length} grupos`;
  const ic=k=>k===anSortSustCol?(anSortSustDir===1?" ▲":" ▼"):" ⇅";
  wrap.innerHTML=`<div class="scroll"><table>
    <thead><tr>
      <th onclick="_anSortSust('ng')">Nombre genérico${ic("ng")}</th>
      <th class="r" onclick="_anSortSust('nCats')"># Cat.${ic("nCats")}</th>
      <th class="r" onclick="_anSortSust('mensD')" title="Consumo mensual propio de D041 (últimos ${N} meses)">CPM D041${ic("mensD")}</th>
      <th class="r" onclick="_anSortSust('mensRed')" title="Suma del CPM de los demás almacenes">CPM otros alm.${ic("mensRed")}</th>
      <th class="r" onclick="_anSortSust('exD')" title="Existencia de todos los catálogos del grupo en D041">Exist. D041${ic("exD")}</th>
      <th class="r" onclick="_anSortSust('exRed')">Exist. otros alm.${ic("exRed")}</th>
      <th class="r" onclick="_anSortSust('cob')" title="Existencia D041 ÷ (CPM D041 + CPM otros almacenes)">Meses que cubre${ic("cob")}</th>
      <th>Estado</th><th></th>
    </tr></thead><tbody>${filas.map(g=>{ const [cls,lab]=AN_EST_SUST[g.est]; return `
      <tr ${g.est==="sx"?'style="background:var(--low-bg)"':""}>
        <td style="font-weight:700;font-size:12.5px">${anEsc(g.ng)}</td>
        <td class="r num">${g.nCats}</td>
        <td class="r num">${g.mensD>0?anF(g.mensD,1):"—"}</td>
        <td class="r num">${g.mensRed>0?anF(g.mensRed,1):"—"}</td>
        <td class="r num" style="${g.est==="sx"?"font-weight:700;color:var(--low)":""}">${anF(g.exD)}</td>
        <td class="r num">${anF(g.exRed)}</td>
        <td class="r num ${g.est==="sx"?"an-rojo":(g.est==="bajo"?"an-ambar":"")}">${g.cob==null?"—":anF(g.cob,1)}</td>
        <td><span class="an-badge ${cls}">${lab}</span></td>
        <td><button class="linkish" data-ng="${anEsc(g.ng)}" onclick="_anToggleSustGrupo(this.dataset.ng)">${anSustExpandido===g.ng?"▴ Ocultar":"▾ Ver catálogos"}</button></td>
      </tr>
      ${anSustExpandido===g.ng?`<tr><td colspan="9" style="padding:0">${_tplDetalleSustGrupo(g)}</td></tr>`:""}`;}).join("")}</tbody></table></div>`;
  wrap.querySelectorAll(".an-fijar-sust").forEach(btn=>btn.onclick=()=>{
    const {cat,alm,desc,um,ex}=btn.dataset;
    _fijarFila({cat,alm,desc,um,cons:0,ex:+ex,dist:0});
    _pintarTablaSustitutos();
  });
}
function _anSortSust(col){
  if(col===anSortSustCol) anSortSustDir=-anSortSustDir; else { anSortSustCol=col; anSortSustDir=(col==="ng"||col==="cob")?1:-1; }
  _pintarTablaSustitutos();
}
function _anToggleSustGrupo(ng){ anSustExpandido = anSustExpandido===ng ? null : ng; _pintarTablaSustitutos(); }
function _tplDetalleSustGrupo(g){
  const D=DIST(), N=anVentana(), cR=Object.keys(DB.consumos||{}).filter(a=>a!==D&&anGolfoSet().has(a));
  const filas=g.cats.map(cat=>{
    const m=mat(cat), e=DB.existencias?.[cat]||{}, ex=e[D]||0;
    let exRed=0; for(const a in e) if(a!==D&&anGolfoSet().has(a)) exRed+=e[a]||0;
    let cons=Math.max(0,anCons(D,cat)); for(const a of cR) cons+=Math.max(0,anCons(a,cat));
    return {cat,desc:m.desc,um:m.um,ex,exRed,mens:cons/N,yaFijada:_anFijadas.some(f=>f.cat===cat&&f.alm===D)};
  }).sort((a,b)=>b.ex-a.ex || b.mens-a.mens);
  return `<div style="padding:10px 14px 14px 30px;background:#fbfcfe;border-top:1px solid var(--line)">
    <table style="width:100%">
      <thead><tr style="font-size:10.5px;color:var(--muted);text-transform:uppercase">
        <th style="text-align:left">Catálogo</th><th style="text-align:left">Descripción</th>
        <th class="r">UM</th><th class="r">CPM Pacífico Golfo</th><th class="r">Existencia D041</th><th class="r">Existencia otros</th><th></th>
      </tr></thead>
      <tbody>${filas.map(f=>`
        <tr>
          <td class="cat num" style="font-size:12px">${f.cat}</td>
          <td><div class="an-d" title="${anEsc(f.desc)}">${anEsc(f.desc)}</div></td>
          <td class="r" style="font-size:11px;color:var(--muted)">${anEsc(f.um)}</td>
          <td class="r num" style="font-size:12px">${f.mens>0?anF(f.mens,1):"—"}</td>
          <td class="r num" style="font-size:12px">${anF(f.ex)}</td>
          <td class="r num" style="font-size:12px">${anF(f.exRed)}</td>
          <td><button class="btn an-fijar-sust" data-cat="${f.cat}" data-alm="${D}" data-desc="${anEsc(f.desc)}" data-um="${anEsc(f.um)}" data-ex="${f.ex}"
              style="${f.yaFijada?"background:var(--primary);color:#fff":""}" title="${f.yaFijada?"Ya fijada":"Fijar"}">${AN_ICON.pin}</button></td>
        </tr>`).join("")}</tbody>
    </table></div>`;
}
function anExportarSustitutos(){
  if(!anDatosSust.length) return;
  const filas=_filasSustitutos(), N=anVentana();
  descargarXLSX([
    [`Análisis por sustitutos (Nombre Genérico) — ${DIST()} contra la demanda de todo Pacífico Golfo`],
    [`${anCpmTxt()} | Meses que cubre D041 = existencia D041 ÷ (CPM D041 + CPM otros almacenes). Todo es la suma de los catálogos del grupo`],
    [],["Nombre genérico","# Catálogos","CPM D041","CPM otros almacenes","Existencia D041","Existencia otros almacenes","Meses que cubre D041","Estado"],
    ...filas.map(g=>[g.ng,g.nCats,+(g.mensD.toFixed(2)),+(g.mensRed.toFixed(2)),g.exD,g.exRed,g.cob==null?"":+(g.cob.toFixed(2)),AN_EST_SUST[g.est][1]])
  ],"Por sustitutos",`Sustitutos_${fechaTag()}`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   REGRESO A D041 — de dónde se pueden recuperar los materiales de una lista.
   Entrada: catálogos (y, si la lista la trae, cantidad) pegados o subidos desde Excel/CSV.
   Para cada catálogo: necesidad (cantidad de la lista, o la sugerida: stock obj × CPM de todo Pacífico Golfo − existencia D041)
   y los almacenes con excedente (existencia por encima del umbral × CPM; sin consumo, toda la existencia),
   repartiendo de mayor a menor excedente hasta cubrir la necesidad. Nunca se toma de un almacén más de su excedente.
   ═══════════════════════════════════════════════════════════════════════════ */
let anRegLista=[], anRegCant={}, anRegTomaMan={}, anRegDatos=[], anRegFuente="";
try{ const g=JSON.parse(localStorage.getItem("an_reg_lista")||"null"); if(g&&Array.isArray(g.lista)){ anRegLista=g.lista; anRegCant=g.cant||{}; anRegTomaMan=g.toma||{}; anRegFuente=g.fuente||""; } }catch(e){}
function anRegGuardar(){ try{ localStorage.setItem("an_reg_lista",JSON.stringify({lista:anRegLista,cant:anRegCant,toma:anRegTomaMan,fuente:anRegFuente})); }catch(e){} }

// Texto pegado → [{cat, qty|null}]. Primer número = catálogo; si hay un segundo número, es la cantidad.
function anRegParseTexto(txt){
  const out=[], vistos=new Set();
  for(const ln of String(txt||"").split(/\r?\n/)){
    const t=ln.trim(); if(!t) continue;
    const nums=t.split(/[\t;,\s]+/).filter(x=>/^[\d.]+$/.test(x.replace(/,/g,"")));
    if(!nums.length) continue;
    const cat=nums[0].replace(/\.0+$/,""); if(!/^\d{5,}$/.test(cat)||vistos.has(cat)) continue;
    vistos.add(cat);
    const q=nums.length>1? parseFloat(nums[1].replace(/,/g,"")) : NaN;
    out.push({cat, qty:(isFinite(q)&&q>0)?q:null});
  }
  return out;
}
// Excel/CSV → igual. Busca el encabezado «sku/catálogo» y, si existe, una columna «cantidad» con números.
async function anRegParseArchivo(file){
  const buf=await file.arrayBuffer(), wb=XLSX.read(buf,{type:"array"});
  const ws=wb.Sheets[wb.SheetNames[0]], filas=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:""});
  let h=filas.findIndex(r=>r.some(c=>/^(sku|cat[aá]logo|material)/i.test(String(c).trim())));
  let iC=0, iQ=-1;
  if(h>=0){ iC=filas[h].findIndex(c=>/^(sku|cat[aá]logo|material)/i.test(String(c).trim())); iQ=filas[h].findIndex(c=>/^cantidad/i.test(String(c).trim())); } else h=-1;
  const out=[], vistos=new Set();
  for(let i=h+1;i<filas.length;i++){
    const cat=String(filas[i][iC]).trim().replace(/\.0+$/,""); if(!/^\d{5,}$/.test(cat)||vistos.has(cat)) continue; vistos.add(cat);
    const q=iQ>=0? parseFloat(String(filas[i][iQ]).replace(/,/g,"")) : NaN;
    out.push({cat, qty:(isFinite(q)&&q>0)?q:null});
  }
  return out;
}

function anRegCtx(){
  const obj=anMStk(), N=anVentana(), D=DIST(), umb=Math.max(anUmb(),obj);
  return {obj,N,D,umb,conEx:almacenesConExistencia(),alms:anGolfoAlms().filter(a=>a!==D)};
}
function anRegCalc(){ const ctx=anRegCtx(); anRegDatos=anRegLista.map(it=>anRegCalcItem(it,ctx)); }
function anRegRecalcUno(cat){ const i=anRegLista.findIndex(x=>x.cat===cat); if(i>=0&&anRegDatos[i]) anRegDatos[i]=anRegCalcItem(anRegLista[i],anRegCtx()); }
function anRegSituacion(r,obj){
  if(!(r.cpmRed>0)) return ["estanc","Estancado: sin consumo en Pacífico Golfo"];
  if(r.mRed<obj) return ["falt","Faltante en Pacífico Golfo: reponer"];
  if(r.mD<obj && r.excTot>0) return ["redis","Redistribuir: D041 bajo y hay excedente en almacenes"];
  if(r.dirTot>0) return ["directo","Enviar directo entre almacenes de la misma área"];
  if(r.excTot>0) return ["exceso","Exceso en almacenes sin demanda"];
  return ["equi","Equilibrado"];
}
function anRegCalcItem(it,ctx){
  const {obj,N,D,umb,conEx,alms}=ctx;
  { {
    const cat=it.cat, m=DB.materiales?.[cat], exD=(DB.existencias?.[cat]?.[D])||0;
    if(!m) return {cat,existe:false,qtyLista:it.qty};
    const ng=(typeof ngDe==="function")?ngDe(cat):"";
    const cpmD=Math.max(0,anCons(D,cat))/N;
    let cpmRed=cpmD; const orig=[], def=[];
    for(const a of alms){
      if(!conEx.has(a)) continue;
      const cpm=Math.max(0,anCons(a,cat))/N; cpmRed+=cpm;
      const ex=(DB.existencias?.[cat]?.[a])||0;
      if(cpm>0 && ex<obj*cpm-1e-9){ const fa=Math.round(obj*cpm-ex); if(fa>=1) def.push({alm:a,falta:fa,ex,mInv:ex/cpm}); }   // almacén que necesita este material
      if(ex<=0) continue;
      const exceso= cpm>0? Math.max(0,ex-umb*cpm) : ex;   // sin consumo: toda la existencia se puede recuperar
      orig.push({alm:a,ex,cpm,mInv:cpm>0?ex/cpm:null,exceso:Math.floor(exceso+1e-9)});
    }
    orig.sort((x,y)=>y.exceso-x.exceso || y.ex-x.ex);
    const sug=Math.max(0,Math.round(obj*cpmRed-exD));
    const manual=anRegCant[cat];
    const necesidad= manual!=null? manual : (it.qty!=null? it.qty : sug);
    // Lo que el usuario fijó a mano para un almacén (por ejemplo para cerrar empaques) manda; el resto de la necesidad se reparte de forma automática.
    const mm=anRegTomaMan[cat]||{}, tm={};
    for(const o of orig){ if(mm[o.alm]!=null) tm[o.alm]=Math.max(0,Math.min(o.ex,mm[o.alm])); }
    let resto=necesidad-Object.values(tm).reduce((a,b)=>a+b,0);
    for(const o of orig){ if(tm[o.alm]!=null) continue; if(resto<=0||o.exceso<=0) continue; const t=Math.min(o.exceso,resto); tm[o.alm]=t; resto-=t; }
    for(const o of orig){ o.toma=tm[o.alm]||0; o.manual=mm[o.alm]!=null; o.mDesp=o.cpm>0?(o.ex-o.toma)/o.cpm:null; }
    const toma=orig.filter(o=>o.toma>0).map(o=>({alm:o.alm,cant:o.toma,mInv:o.mInv,mDesp:o.mDesp,manual:o.manual}));
    const excTot=orig.reduce((s,o)=>s+o.exceso,0), exRed=orig.reduce((s,o)=>s+o.ex,0);
    const recup=toma.reduce((s,t)=>s+t.cant,0), sobra=Math.max(0,recup-necesidad);
    const est= necesidad<=0&&recup<=0?"nec0" : recup>=necesidad?"ok" : recup>0?"parcial" : "sin";
    def.sort((x,y)=>y.falta-x.falta); const defTot=def.reduce((s,d)=>s+d.falta,0);
    const mRed=cpmRed>0?(exD+exRed)/cpmRed:null, mD=cpmRed>0?exD/cpmRed:null;
    // D041 tiene prioridad: lo que sobra después de cubrir su necesidad solo puede enviarse directo a almacenes de la MISMA área.
    const envios=anRegEnvios(orig,def);
    const dirTot=envios.reduce((s,e)=>s+e.cant,0);
    const accion=anRegAccion(recup,dirTot,envios,D);
    const _r={cpmRed,mRed,mD,excTot,defTot,dirTot}, sit=anRegSituacion(_r,obj);
    return {envios,dirTot,sit:sit[0],sitTxt:sit[1],cat,existe:true,desc:m.desc||"",um:m.um||"",ng,exD,cpmD,cpmRed,exRed,mRed,mD,def,defTot,accion,sug,qtyLista:it.qty,necesidad,excTot,toma,recup,sobra,resto:Math.max(0,necesidad-recup),orig,est,esManual:manual!=null,umb};
  }}
}
function anRegArea(a){ const d=DB.directorio?.almacenes?.[a]||{}; return String(d.centro_desc||d.centro||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase(); }
// Reparte lo que le queda de excedente a cada almacén (después de lo que va a D041) entre los almacenes con déficit de SU MISMA área.
function anRegEnvios(orig,def){
  const rest={}; orig.forEach(o=>{ const r=Math.floor(o.exceso-(o.toma||0)+1e-9); if(r>0) rest[o.alm]=r; });
  const out=[];
  for(const d of def){
    let falta=d.falta; const ad=anRegArea(d.alm);
    const fuentes=Object.keys(rest).filter(a=>a!==d.alm&&rest[a]>0&&anRegArea(a)===ad).sort((x,y)=>rest[y]-rest[x]);
    for(const a of fuentes){ if(falta<=0) break; const c=Math.min(rest[a],falta); if(c<=0) continue; out.push({de:a,a:d.alm,cant:c}); rest[a]-=c; falta-=c; }
  }
  return out;
}
// Tabla simple de lo que cada almacén devuelve a D041 (mismos datos y orden que la hoja «Devolver por almacén»).
function anRegDevFilas(alm){
  const out=[]; anRegCalc();
  (anRegDatos||[]).forEach(r=>{ if(!r.existe) return; (r.orig||[]).forEach(o=>{ if(!(o.toma>0)) return; if(alm&&o.alm!==alm) return;
    out.push({alm:o.alm,nombre:anNombre(o.alm),area:DB.directorio?.almacenes?.[o.alm]?.centro_desc||"",cat:String(r.cat),desc:r.desc||"",um:r.um||"",cant:o.toma}); }); });
  out.sort((x,y)=>String(x.nombre).localeCompare(String(y.nombre),"es")||x.cat.localeCompare(y.cat)); return out;
}
async function anRegCopiarTabla(alm){
  const btn=document.getElementById("an-btn-copia"), t0="Copiar como tabla";
  const f=anRegDevFilas(alm), D=DIST();
  if(!f.length){ alert(anRegLista.length?"No hay materiales por devolver con los datos actuales.":"Primero carga la lista de materiales."); return; }
  const H=["Almacén","Nombre del almacén","Área","Catálogo","Descripción","UM","Cantidad a devolver a "+D];
  const lim=v=>String(v).replace(/[\t\r\n]+/g," ");
  const tsv=[H,...f.map(r=>[r.alm,r.nombre,r.area,r.cat,r.desc,r.um,r.cant])].map(r=>r.map(lim).join("\t")).join("\r\n");
  const th='style="border:1px solid #999;padding:3px 6px;background:#1e293b;color:#fff;font-weight:bold"', td='style="border:1px solid #999;padding:3px 6px"';
  const html='<table style="border-collapse:collapse;font-family:Calibri,Arial;font-size:11pt"><thead><tr>'+H.map(h=>`<th ${th}>${anEsc(h)}</th>`).join("")+'</tr></thead><tbody>'+
    f.map(r=>`<tr><td ${td}>${anEsc(r.alm)}</td><td ${td}>${anEsc(r.nombre)}</td><td ${td}>${anEsc(r.area)}</td><td ${td} x:str>${anEsc(r.cat)}</td><td ${td}>${anEsc(r.desc)}</td><td ${td}>${anEsc(r.um)}</td><td ${td} align="right">${r.cant}</td></tr>`).join("")+'</tbody></table>';
  let ok=false;
  try{ if(navigator.clipboard&&window.ClipboardItem){ await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([tsv],{type:"text/plain"})})]); ok=true; } }catch(e){}
  if(!ok){ try{ const d=document.createElement("div"); d.contentEditable="true"; d.style.cssText="position:fixed;left:-9999px;top:0;white-space:pre"; d.innerHTML=html; document.body.appendChild(d);
      const rg=document.createRange(); rg.selectNodeContents(d); const sl=getSelection(); sl.removeAllRanges(); sl.addRange(rg); ok=document.execCommand("copy"); sl.removeAllRanges(); d.remove(); }catch(e){} }
  if(!ok){ try{ await navigator.clipboard.writeText(tsv); ok=true; }catch(e){} }
  if(btn){ btn.textContent= ok? "¡Copiado! "+f.length+" renglones" : "No se pudo copiar"; setTimeout(()=>{ btn.textContent=t0; },2200); }
}
function anRegAccion(recup,dirTot,envios,D){
  const lista=()=>{ const a=[]; envios.slice(0,3).forEach(e=>a.push(e.de+"→"+e.a+" "+e.cant.toLocaleString("es-MX"))); return a.join(", ")+(envios.length>3?"…":""); };
  if(recup<=0&&dirTot<=0) return "Sin excedente: revisar compra o reposición";
  if(dirTot<=0) return "Centralizar en "+D;
  const dir="enviar directo "+dirTot.toLocaleString("es-MX")+" entre almacenes de la misma área ("+lista()+")";
  return recup>0? "Centralizar "+recup.toLocaleString("es-MX")+" en "+D+" y "+dir : dir.charAt(0).toUpperCase()+dir.slice(1);
}
// Detecta solo los materiales a revisar: Pacífico Golfo tiene meses de inventario suficientes pero D041 (el distribuidor) no.
function anRegDetectar(minRed,maxD,area){
  const N=anVentana(), D=DIST(), alms=anGolfoAlms();
  const out=[];
  for(const cat in DB.materiales){
    if(area && (DB.materiales[cat].area||"Sin clasificar")!==area) continue;
    let cpm=0, ex=0;
    for(const a of alms){ cpm+=Math.max(0,anCons(a,cat))/N; ex+=Math.max(0,(DB.existencias?.[cat]?.[a])||0); }
    if(cpm<=0) continue;
    const exD=(DB.existencias?.[cat]?.[D])||0, mRed=ex/cpm, mD=exD/cpm;
    if(mRed>=minRed-1e-9 && mD<maxD-1e-9) out.push({cat,qty:null});
  }
  return out.sort((a,b)=>a.cat.localeCompare(b.cat));
}
// Panorama general: TODOS los catálogos con consumo o existencia en Pacífico Golfo (D041 + almacenes).
function anRegPanorama(area){
  const N=anVentana(), alms=anGolfoAlms();
  const out=[];
  for(const cat in DB.materiales){
    if(area && (DB.materiales[cat].area||"Sin clasificar")!==area) continue;
    let tiene=false;
    for(const a of alms){ if(Math.max(0,anCons(a,cat))>0 || ((DB.existencias?.[cat]?.[a])||0)>0){ tiene=true; break; } }
    if(tiene) out.push({cat,qty:null});
  }
  return out.sort((a,b)=>a.cat.localeCompare(b.cat));
}
const AN_REG_EST={ok:["v","Se puede completar"],parcial:["a","Solo parcial"],sin:["r","Sin excedente"],nec0:["g","D041 ya cubre"],noex:["r","No existe en la base"]};
const anRegMes=m=>m==null?"S/C":(Math.round(m*10)/10).toLocaleString("es-MX",{minimumFractionDigits:1,maximumFractionDigits:1});
function anRegTxtToma(r){ return r.toma.map(t=>t.alm+" "+Math.round(t.cant).toLocaleString("es-MX")+" ("+anRegMes(t.mInv)+"→"+anRegMes(t.mDesp)+" m)").join(" · "); }
function anRegFiltradas(){
  const f=document.getElementById("an-reg-est")?.value||"todos", q=(document.getElementById("an-reg-buscar")?.value||"").toLowerCase();
  return anRegDatos.filter(r=>{
    const e=r.existe?r.est:"noex", fs=document.getElementById("an-reg-sit")?.value||"";
    if(f!=="todos" && e!==f) return false;
    if(fs && r.sit!==fs) return false;
    if(q && !(r.cat.includes(q)||(r.desc||"").toLowerCase().includes(q)||(r.ng||"").toLowerCase().includes(q))) return false;
    return true;
  });
}
// Almacenes de origen de un material: cantidad que devuelve (editable) y meses de stock antes → después.
function anRegCeldaOrigenes(r,F){
  const mostrar=r.orig.filter(o=>o.toma>0||o.exceso>0||o.manual).slice(0,6);
  if(!mostrar.length) return "—";
  const hayMan=r.orig.some(o=>o.manual);
  return mostrar.map(o=>{
    const bajo=o.mDesp!=null && o.mDesp<r.umb-1e-9;
    const col= o.manual?";background:#fff8d6":"";
    return `<div style="display:flex;align-items:center;gap:6px;margin:2px 0"><b style="width:42px">${o.alm}</b>
      <input type="number" class="an-reg-t" data-c="${r.cat}" data-a="${o.alm}" min="0" max="${Math.round(o.ex)}" step="1" value="${Math.round(o.toma)}" title="Existencia ${F(o.ex)} · excedente ${F(o.exceso)}. Escribe la cantidad que devolverá (por ejemplo, para cerrar empaques)." style="width:66px;text-align:right${col}">
      <span style="white-space:nowrap;color:${bajo?"#a12626":"var(--muted)"}" title="Meses de stock del almacén: hoy → después de devolver${bajo?" (queda por debajo de "+r.umb+" meses)":""}">${anRegMes(o.mInv)} → <b>${anRegMes(o.mDesp)}</b> m</span></div>`; }).join("")
    + (r.orig.filter(o=>o.toma>0||o.exceso>0||o.manual).length>6?`<small class="an-sub">+${r.orig.filter(o=>o.toma>0||o.exceso>0||o.manual).length-6} almacenes más con excedente</small>`:"")
    + (hayMan?`<button class="linkish an-reg-auto" data-c="${r.cat}" style="font-size:11px">Volver al reparto automático</button>`:"")
    + (r.sobra>0?`<small class="an-sub">Se recuperan ${F(r.sobra)} más de lo necesario</small>`:"");
}
let anRegLim=150;
function anRegPintar(recalc){
  const wrap=document.getElementById("an-tabla-reg"), rs=document.getElementById("an-reg-resumen"); if(!wrap) return;
  { const pn=document.getElementById("an-reg-ws-n"); if(pn) pn.textContent=anRegLista.length? anRegLista.length.toLocaleString("es-MX")+" materiales en la lista":"Sin lista"; }
  if(!anRegLista.length){ if(rs) rs.innerHTML=""; wrap.innerHTML=`<div class="empty" style="padding:24px">Pega o sube la lista de materiales para ver de qué almacenes se pueden recuperar.</div>`; document.getElementById("an-reg-count").textContent=""; return; }
  if(recalc!==false) anRegCalc();
  const N=anVentana(), obj=anMStk(), U=Math.max(anUmb(),obj);
  const c=e=>anRegDatos.filter(r=>(r.existe?r.est:"noex")===e).length;
  rs.innerHTML=`<div class="an-sum"><p class="an-frase"><b>${anRegDatos.length} materiales</b> en la lista${anRegFuente?` (${anEsc(anRegFuente)})`:""}. Se pueden completar <b>${c("ok")}</b>, solo parcial <b>${c("parcial")}</b> y sin excedente en ningún almacén <b>${c("sin")}</b>.</p>
    <div class="an-kpis">
      <div class="an-kpi"><span>Se puede completar</span><b>${c("ok")}</b><i>excedente alcanza</i></div>
      <div class="an-kpi ${c("parcial")?"a":""}"><span>Solo parcial</span><b>${c("parcial")}</b><i>falta una parte</i></div>
      <div class="an-kpi ${c("sin")?"r":""}"><span>Sin excedente</span><b>${c("sin")}</b><i>ningún almacén puede soltar</i></div>
      <div class="an-kpi"><span>D041 ya cubre</span><b>${c("nec0")}</b><i>sin necesidad</i></div>
      ${c("noex")?`<div class="an-kpi r"><span>No existen</span><b>${c("noex")}</b><i>catálogo fuera de la base</i></div>`:""}
    </div>
    <div class="an-kpis" style="margin-top:8px">${[["redis","Redistribuir","D041 bajo y hay excedente"],["directo","Enviar directo","entre almacenes"],["exceso","Exceso sin demanda","en almacenes"],["estanc","Estancado","sin consumo en Pacífico Golfo"],["falt","Faltante","reponer"],["equi","Equilibrado","sin acción"]].map(([k,t,i])=>`<div class="an-kpi"><span>${t}</span><b>${anRegDatos.filter(r=>r.existe&&r.sit===k).length}</b><i>${i}</i></div>`).join("")}</div></div>`;
  const filas=anRegFiltradas();
  document.getElementById("an-reg-count").textContent=`${filas.length} de ${anRegDatos.length}`;
  if(!filas.length){ wrap.innerHTML=`<div class="empty" style="padding:24px">Ningún material cumple el filtro.</div>`; return; }
  const F=(n,d=0)=>n==null||isNaN(n)?"—":Number(n).toLocaleString("es-MX",{minimumFractionDigits:d,maximumFractionDigits:d});
  const totFilas=filas.length, filasV=filas.slice(0,anRegLim);
  wrap.innerHTML=`<table><thead><tr>
    <th>Catálogo</th><th>Descripción</th><th>UM</th>
    <th class="r" style="white-space:normal;min-width:72px;line-height:1.2" title="Consumo mensual de TODOS los almacenes (incluido D041), últimos ${N} meses">CPM Pacífico Golfo</th>
    <th class="r" title="Existencia de todo Pacífico Golfo (D041 + almacenes) ÷ CPM Pacífico Golfo">Meses inv. Pacífico Golfo</th>
    <th class="r" title="Existencia de D041 ÷ CPM Pacífico Golfo">Meses inv. D041</th>
    <th class="r">Exist. D041</th><th class="r">Exist. otros alm.</th>
    <th class="r" title="Piezas que se quieren regresar a D041. Si la lista trae cantidad se usa esa; si no, el stock obj. (${obj} meses) × CPM de Pacífico Golfo − existencia D041. Puedes escribir otra.">Necesidad</th>
    <th class="r" title="Suma del excedente (existencia por encima de ${U} meses de CPM) de los almacenes con existencia">Excedente disponible</th>
    <th class="r">Se recupera</th><th class="r">Falta</th><th title="Almacenes que devuelven: cantidad editable y meses de stock hoy → después de devolver">De dónde (devuelve · meses de stock hoy → después)</th><th>Estado</th><th title="Dónde está el material frente a la demanda de todo Pacífico Golfo">Situación en Pacífico Golfo</th><th title="Sugerencia: enviar directo a los almacenes que necesitan el material (existencia menor al stock obj. × su CPM) y centralizar en D041 el resto">Acción sugerida</th></tr></thead><tbody>${filasV.map(r=>{
    if(!r.existe) return `<tr><td class="num">${r.cat}</td><td colspan="12" style="color:var(--muted)">Este catálogo no está en la base.</td><td><span class="an-badge r">No existe</span></td><td></td><td></td></tr>`;
    const [cls,lab]=AN_REG_EST[r.est];
    return `<tr><td class="num">${r.cat}</td><td style="font-size:12.5px">${anEsc(r.desc)}<small class="an-sub">${anEsc(r.ng&&r.ng!=="SIN SUSTITUTO"?r.ng:"")}</small></td><td>${anEsc(r.um)}</td>
      <td class="r num">${r.cpmRed>0?F(r.cpmRed,1):"—"}</td><td class="r num">${r.mRed==null?"S/C":F(r.mRed,1)}</td><td class="r num" style="${r.mD!=null&&r.mD<obj?"color:#a12626;font-weight:700":""}">${r.mD==null?"S/C":F(r.mD,1)}</td><td class="r num">${F(r.exD)}</td><td class="r num">${F(r.exRed)}</td>
      <td class="r"><input type="number" min="0" step="1" class="an-reg-q" data-c="${r.cat}" value="${Math.round(r.necesidad)}" title="${r.qtyLista!=null?"Cantidad de la lista":"Sugerida"}: ${F(r.qtyLista!=null?r.qtyLista:r.sug)}" style="width:76px;text-align:right${r.esManual?";background:#fff8d6":""}"></td>
      <td class="r num">${F(r.excTot)}</td><td class="r num"><b>${F(r.recup)}</b></td><td class="r num">${r.resto>0?F(r.resto):"—"}</td>
      <td style="font-size:12px;min-width:330px">${anRegCeldaOrigenes(r,F)}</td>
      <td><span class="an-badge ${cls}">${lab}</span></td><td style="font-size:12px;min-width:170px">${anEsc(r.sitTxt)}</td><td style="font-size:12px;min-width:190px">${anEsc(r.accion)}${r.defTot>0?`<small class="an-sub">Necesitan ${F(r.defTot)} en ${r.def.length} almacén(es)${r.dirTot>0?" · cubierto de su misma área: "+F(r.dirTot):(r.excTot-r.recup>0?" · sin excedente en su misma área":"")}</small>`:""}</td></tr>`; }).join("")}</tbody></table>${totFilas>anRegLim?`<div style="text-align:center;padding:12px"><button class="btn" id="an-reg-mas">Mostrar ${Math.min(150,totFilas-anRegLim)} más (${anRegLim} de ${totFilas})</button></div>`:""}`;
  document.getElementById("an-reg-mas")?.addEventListener("click",()=>{ anRegLim+=150; anRegPintar(false); });
  wrap.querySelectorAll(".an-reg-t").forEach(inp=>{ inp.onchange=()=>{ const c=inp.dataset.c, a=inp.dataset.a, v=parseFloat(inp.value);
    anRegTomaMan[c]=anRegTomaMan[c]||{};
    if(inp.value.trim()===""||!isFinite(v)||v<0) delete anRegTomaMan[c][a]; else anRegTomaMan[c][a]=Math.round(v);
    if(!Object.keys(anRegTomaMan[c]).length) delete anRegTomaMan[c];
    anRegGuardar(); setTimeout(()=>{ anRegRecalcUno(c); anRegPintar(false); },0); }; });
  wrap.querySelectorAll(".an-reg-auto").forEach(b=>{ b.onclick=()=>{ delete anRegTomaMan[b.dataset.c]; anRegGuardar(); setTimeout(()=>{ anRegRecalcUno(b.dataset.c); anRegPintar(false); },0); }; });
  wrap.querySelectorAll(".an-reg-q").forEach(inp=>{ inp.onchange=()=>{ const v=parseFloat(inp.value); if(isFinite(v)&&v>=0) anRegCant[inp.dataset.c]=Math.round(v); else delete anRegCant[inp.dataset.c]; anRegGuardar(); setTimeout(()=>{ anRegRecalcUno(inp.dataset.c); anRegPintar(false); },0); }; });
}
function anRegCargar(lista,fuente){
  if(!lista.length){ alert("No encontré catálogos en la lista. Pega una columna de catálogos (y, opcional, la cantidad al lado) o sube el Excel."); return; }
  anRegLista=lista; anRegCant={}; anRegTomaMan={}; anRegFuente=fuente||""; anRegLim=150; anRegGuardar(); anRegPintar();
}
function anExportarReg(){
  if(!anRegDatos.length) return;
  const N=anVentana(), obj=anMStk(), U=Math.max(anUmb(),obj), D=DIST(), filas=anRegFiltradas().filter(r=>r.existe);
  const enc=["Catálogo","Descripción","UM","Nombre genérico","CPM Pacífico Golfo","Exist. "+D,"Exist. otros almacenes","Necesidad","Excedente disponible","Se recupera","Falta","Exist. "+D+" después","De dónde (almacén cantidad (meses de stock hoy→después))","Estado","Meses inv. Pacífico Golfo","Meses inv. "+D,"Déficit en almacenes","Acción sugerida","Situación en Pacífico Golfo"];
  const a1=[[`Regreso a ${D} — de dónde se pueden recuperar los materiales`],
    [`${anCpmTxt()} | Stock obj. ${obj} meses | Excedente = existencia por encima de ${U} meses de CPM (sin consumo: toda la existencia). Necesidad = cantidad de la lista, o stock obj. × CPM de Pacífico Golfo − existencia ${D}.`],
    [],enc,
    ...filas.map(r=>[r.cat,r.desc,r.um,r.ng==="SIN SUSTITUTO"?"":r.ng,+r.cpmRed.toFixed(2),r.exD,Math.round(r.exRed),Math.round(r.necesidad),r.excTot,Math.round(r.recup),Math.round(r.resto),Math.round(r.exD+r.recup),anRegTxtToma(r),AN_REG_EST[r.est][1],r.mRed==null?"S/C":+r.mRed.toFixed(1),r.mD==null?"S/C":+r.mD.toFixed(1),r.defTot,r.accion,r.sitTxt])];
  const a3=[["Catálogo","Descripción","Almacén que envía","Nombre","Área","Almacén que recibe","Nombre","Área","Cantidad"]];
  filas.forEach(r=>(r.envios||[]).forEach(e=>a3.push([r.cat,r.desc,e.de,anNombre(e.de),DB.directorio?.almacenes?.[e.de]?.centro_desc||"",e.a,anNombre(e.a),DB.directorio?.almacenes?.[e.a]?.centro_desc||"",e.cant])));
  const a2=[["Catálogo","Descripción","Almacén","Nombre del almacén","Existencia hoy","CPM","Meses de stock hoy","Excedente","Devuelve","Existencia después","Meses de stock después","Cantidad fijada a mano"]];
  filas.forEach(r=>r.orig.forEach(o=>a2.push([r.cat,r.desc,o.alm,anNombre(o.alm),o.ex,+o.cpm.toFixed(2),o.mInv==null?"S/C":+o.mInv.toFixed(1),o.exceso,o.toma,o.ex-o.toma,o.mDesp==null?"S/C":+o.mDesp.toFixed(1),o.manual?"Sí":""])));
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a1),"Regreso a D041");
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a2),"Detalle por almacén");
  if(a3.length>1) XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a3),"Envíos entre almacenes");
  XLSX.writeFile(wb,`Regreso_a_D041_${fechaTag()}.xlsx`);
}

/* ═══════════════════════════════════════════════════════════════════════════
   EXCEL INTERACTIVO de «Regreso a D041» (ExcelJS): todo es fórmula viva.
   Se editan los datos (existencias, CPM, cantidad de la lista, necesidad, cantidad fijada a mano por almacén)
   y los resultados se recalculan solos. Parámetros con nombre: MesesStock, UmbralBase, UmbralExcedente.
   ═══════════════════════════════════════════════════════════════════════════ */
function anRegCargarExcelJS(){
  if(typeof _orRepCargarExcelJS==="function") return _orRepCargarExcelJS();
  if(window.ExcelJS) return Promise.resolve(window.ExcelJS);
  return new Promise((ok,ko)=>{ const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";
    s.onload=()=>window.ExcelJS?ok(window.ExcelJS):ko(new Error("generador no disponible")); s.onerror=()=>ko(new Error("no hay conexión con el generador de Excel")); document.head.appendChild(s); });
}
function anRegConstruirXLSX(EJ,opts){
  opts=opts||{};
  anRegCalc();
  const D=DIST(), obj=anMStk(), N=anVentana(), base=anUmb(), U=Math.max(base,obj);
  const datos=anRegDatos, F="Calibri";
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
  const thin={style:"thin",color:{argb:"FFD5DBE5"}}, bord={top:thin,left:thin,bottom:thin,right:thin};
  const AZUL="0A4EA3", AZULD="1F4FBF", AMAR="FFF8D6", GRIS="F1F5F9";
  const fx=(f,r)=>opts.sinCache?{formula:f}:{formula:f,result:r};
  const r1=x=>String(Math.round(x*10)/10);
  const wb=new EJ.Workbook(); wb.creator="TX41"; wb.calcProperties={fullCalcOnLoad:true};
  const sM=wb.addWorksheet("Regreso a D041",{properties:{tabColor:{argb:"FF0A4EA3"}},views:[{showGridLines:false}]});
  const sV=wb.addWorksheet("Devolver por almacén",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const sD=wb.addWorksheet("Detalle por almacén",{properties:{tabColor:{argb:"FFB45309"}},views:[{showGridLines:false}]});
  const sR=wb.addWorksheet("Resumen",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const devRows=[];
  const MQ="'Regreso a D041'!", DQ="'Detalle por almacén'!";
  const HM=8, M0=9, MN=M0+datos.length-1;           // hoja principal: encabezado fila 8, datos desde 9
  const HD=4, D0=5;                                  // detalle: encabezado fila 4, datos desde 5
  const hdr=(ws,row,txt,colsInput,w)=>{ txt.forEach((t,k)=>{ const c=ws.getCell(row,k+1); c.value=t; c.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill(colsInput.includes(k+1)?"A16207":"1E293B"); c.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; c.border=bord; ws.getColumn(k+1).width=w[k]; }); ws.getRow(row).height=46; };
  // ---------- DETALLE ----------
  sD.mergeCells("A1:P1"); sD.getCell("A1").value="Detalle por almacén · quién devuelve y con cuánto se queda"; sD.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sD.getRow(1).height=28;
  sD.mergeCells("A2:P2"); sD.getCell("A2").value="Amarillo = se puede editar. Escribe en «Cantidad fijada a mano» lo que devolverá un almacén (por ejemplo, para cerrar empaques): esa cantidad manda y el resto de la necesidad se reparte solo en el orden de esta tabla (mayor excedente primero). No ordenes esta hoja: el reparto depende del orden de los renglones.";
  sD.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sD.getCell("A2").alignment={wrapText:true,vertical:"top"}; sD.getRow(2).height=42;
  hdr(sD,HD,["Catálogo","Descripción","Almacén","Nombre del almacén","Existencia hoy","CPM del almacén","Meses de stock hoy","Excedente","Cantidad fijada a mano","Fijado válido (≤ existencia)","Resto por cubrir","Devuelve automático","DEVUELVE","Existencia después","Meses de stock después","Aviso"],[9],[10,34,9,22,12,11,11,11,13,12,11,12,12,12,12,36]);
  const NOTAS_D={1:"Clave del material.",2:"Descripción del material.",3:"Clave del almacén que podría devolver.",4:"Nombre del almacén.",5:"Existencia actual de ese almacén.",
    6:"Consumo promedio mensual de ese almacén.",7:"Meses que le dura hoy la existencia (existencia ÷ CPM). S/C = sin consumo.",8:"Lo que tiene por encima de 3.5 meses de consumo: lo máximo que puede devolver. Sin consumo = toda su existencia.",
    9:"Para que TÚ escribas cuánto devuelve (por ejemplo para cerrar empaques). Déjala vacía para que se calcule sola.",10:"Lo fijado a mano, sin pasar de la existencia del almacén.",
    11:"Lo que todavía falta por cubrir de la necesidad después de lo fijado y de lo que devuelven los renglones de arriba.",12:"Lo que se asigna solo, de mayor a menor excedente, hasta cubrir lo que falta.",
    13:"Cantidad final que devuelve este almacén (lo fijado a mano o, si no hay, la automática).",14:"Existencia del almacén después de devolver.",15:"Meses de stock que le quedan después de devolver.",16:"Alerta: «Queda por debajo de 3.5 meses» si devolver lo deja con poco stock, o «Devuelve más que su excedente» si se fijó más de lo que le sobra."};
  for(const k in NOTAS_D){ try{ sD.getCell(HD,+k).note={texts:[{text:NOTAS_D[k],font:{name:"Calibri",size:10}}]}; }catch(e){} }
  let rd=D0; const rango=[], piezas={};
  sD.getCell(HD,17).value="Texto para «De dónde»"; sD.getCell(HD,17).font={name:F,size:8,color:{argb:"FF94A3B8"}}; sD.getColumn(17).hidden=true;   // por catálogo: [primera,última] fila en Detalle
  const bgGris=c=>{ c.fill=fill(GRIS); };
  datos.forEach(r=>{
    if(!r.existe||!r.orig.length){ rango.push(null); return; }
    const a=rd, mm=anRegTomaMan[r.cat]||{};
    const mr=M0+rango.length;  // fila del catálogo en la hoja principal
    let resto=r.necesidad-r.orig.reduce((s,o)=>s+(mm[o.alm]!=null?Math.max(0,Math.min(o.ex,mm[o.alm])):0),0), prevResto=0, prevAuto=0;
    r.orig.forEach((o,i)=>{
      const row=rd, fijado=mm[o.alm]!=null?Math.max(0,Math.min(o.ex,mm[o.alm])):0;
      const restoI= i===0? resto : prevResto-prevAuto;
      const auto= mm[o.alm]!=null?0:Math.max(0,Math.min(o.exceso,restoI));
      const dev=fijado+auto, desp=o.ex-dev, mDesp=o.cpm>0?desp/o.cpm:"S/C", mHoy=o.cpm>0?o.ex/o.cpm:"S/C";
      sD.getCell(row,1).value=String(r.cat); sD.getCell(row,2).value=r.desc; sD.getCell(row,3).value=o.alm; sD.getCell(row,4).value=anNombre(o.alm);
      sD.getCell(row,5).value=o.ex; sD.getCell(row,6).value=o.cpm;
      sD.getCell(row,7).value=fx(`IF(F${row}>0,E${row}/F${row},"S/C")`,mHoy);
      sD.getCell(row,8).value=fx(`INT(IF(F${row}>0,MAX(0,E${row}-UmbralExcedente*F${row}),E${row})+0.000000001)`,o.exceso);
      if(mm[o.alm]!=null) sD.getCell(row,9).value=mm[o.alm];
      sD.getCell(row,10).value=fx(`IF(I${row}<>"",MAX(0,MIN(I${row},E${row})),0)`,fijado);
      sD.getCell(row,11).value= i===0? fx(`${MQ}$M$${mr}-SUM(J${a}:J${a+r.orig.length-1})`,restoI) : fx(`K${row-1}-L${row-1}`,restoI);
      sD.getCell(row,12).value=fx(`IF(I${row}<>"",0,MAX(0,MIN(H${row},K${row})))`,auto);
      sD.getCell(row,13).value=fx(`J${row}+L${row}`,dev);
      if(dev>0) devRows.push({alm:o.alm,cat:r.cat,desc:r.desc,um:r.um||"",row,dev});
      sD.getCell(row,14).value=fx(`E${row}-M${row}`,desp);
      sD.getCell(row,15).value=fx(`IF(F${row}>0,N${row}/F${row},"S/C")`,mDesp);
      const aviso= (o.cpm>0&&mDesp<U-1e-9)?"Queda por debajo de "+U+" meses":(dev>o.exceso?"Devuelve más que su excedente":"");
      sD.getCell(row,16).value=fx(`IF(AND(F${row}>0,O${row}<UmbralExcedente),"Queda por debajo de "&UmbralExcedente&" meses",IF(M${row}>H${row},"Devuelve más que su excedente",""))`,aviso);
      for(let k=1;k<=16;k++){ const c=sD.getCell(row,k); c.font={name:F,size:10,color:{argb:"FF"+([5,6].includes(k)?AZULD:"1E293B")}}; c.border=bord; if(![9].includes(k)&&![1,2,3,4,5,6].includes(k)) bgGris(c); }
      sD.getCell(row,9).fill=fill(AMAR);
      [5,8,10,11,12,13,14].forEach(k=>sD.getCell(row,k).numFmt="#,##0"); sD.getCell(row,6).numFmt="#,##0.00"; [7,15].forEach(k=>{ sD.getCell(row,k).numFmt="0.0"; sD.getCell(row,k).alignment={horizontal:"right"}; });
      sD.getCell(row,13).font={name:F,size:10,bold:true}; sD.getCell(row,3).alignment={horizontal:"center"};
      sD.getCell(row,9).dataValidation={type:"decimal",operator:"greaterThanOrEqual",formula1:0,allowBlank:true,showErrorMessage:true,errorTitle:"Cantidad",error:"Escribe un número de piezas (0 o más), o deja vacío para el reparto automático."};
      const ptxt= dev>0? o.alm+" "+dev+" ("+(o.cpm>0?r1(o.ex/o.cpm):"S/C")+"→"+(o.cpm>0?r1((o.ex-dev)/o.cpm):"S/C")+" m); " : "";
      sD.getCell(row,17).value=fx(`IF(M${row}>0,C${row}&" "&M${row}&" ("&IF(ISNUMBER(G${row}),ROUND(G${row},1),"S/C")&"→"&IF(ISNUMBER(O${row}),ROUND(O${row},1),"S/C")&" m); ","")`,ptxt);
      sD.getCell(row,17).font={name:F,size:9,color:{argb:"FF94A3B8"}}; piezas[row]=ptxt;
      prevResto=restoI; prevAuto=auto; rd++;
    });
    rango.push([a,rd-1]);
  });
  const DN=Math.max(rd-1,D0);
  sD.views=[{showGridLines:false,state:"frozen",xSplit:4,ySplit:HD}];
  sD.autoFilter={from:{row:HD,column:1},to:{row:HD,column:16}};
  sD.addConditionalFormatting({ref:`O${D0}:O${DN}`,rules:[{type:"expression",formulae:[`AND(ISNUMBER(O${D0}),O${D0}<UmbralExcedente)`],style:{font:{color:{argb:"FFA12626"},bold:true},fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FFFBD5D5"},fgColor:{argb:"FFFBD5D5"}}},priority:1}]});
  sD.addConditionalFormatting({ref:`P${D0}:P${DN}`,rules:[{type:"expression",formulae:[`P${D0}<>""`],style:{font:{color:{argb:"FFA12626"}}},priority:2}]});

  // ---------- PRINCIPAL ----------
  sM.mergeCells("A1:Y1"); sM.getCell("A1").value=`Regreso a ${D} · de dónde recuperar los materiales`; sM.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sM.getRow(1).height=28;
  sM.mergeCells("A2:Y2"); sM.getCell("A2").value=`Todo se recalcula al cambiar un dato. Amarillo = editable (parámetros, cantidad de la lista, necesidad manual y, en «Detalle por almacén», la cantidad fijada a mano). Existencias y CPM salen de la app al ${new Date().toLocaleDateString("es-MX")} y también se pueden corregir.`;
  sM.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sM.getCell("A2").alignment={wrapText:true,vertical:"top"}; sM.getRow(2).height=30;
  const par=[["Stock objetivo (meses)",obj,"Nombre: MesesStock. Meses de consumo de todo Pacífico Golfo que D041 quiere tener (necesidad sugerida)."],["Umbral de excedente base (meses)",base,"Nombre: UmbralBase. Regla general de la app."],["Umbral de excedente aplicado (meses)",null,"Nombre: UmbralExcedente = el mayor entre el base y el stock objetivo. Existencia por encima de este número de meses de consumo = excedente."],["Meses de consumo del CPM",N,"Solo informativo: el CPM de cada almacén ya está calculado con estos meses."]];
  par.forEach((p,i)=>{ const r=3+i; sM.getCell(r,1).value=p[0]; sM.getCell(r,1).font={name:F,size:10,bold:true}; sM.mergeCells(r,1,r,2);
    const c=sM.getCell(r,3); c.value= i===2? fx(`MAX(C4,C3)`,U) : p[1]; c.font={name:F,size:11,bold:true,color:{argb:"FF"+(i===2||i===3?"1E293B":AZULD)}}; c.fill=fill(i===2||i===3?GRIS:AMAR); c.border=bord; c.alignment={horizontal:"center"}; c.numFmt="0.0";
    sM.getCell(r,4).value=p[2]; sM.getCell(r,4).font={name:F,size:9,italic:true,color:{argb:"FF64748B"}}; });
  wb.definedNames.add("'Regreso a D041'!$C$3","MesesStock"); wb.definedNames.add("'Regreso a D041'!$C$4","UmbralBase"); wb.definedNames.add("'Regreso a D041'!$C$5","UmbralExcedente");
  sM.getCell("C3").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Stock objetivo",error:"Entre 0.5 y 12 meses."};
  sM.getCell("C4").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:24,allowBlank:false,showErrorMessage:true,errorTitle:"Umbral",error:"Entre 0.5 y 24 meses."};
  const enc=["Catálogo","Descripción","UM","Nombre genérico","CPM D041","CPM otros almacenes","CPM Pacífico Golfo","Exist. "+D,"Exist. otros almacenes","Cantidad de la lista","Necesidad sugerida","Necesidad manual","NECESIDAD USADA","Excedente disponible","SE RECUPERA","Falta","Sobra","Exist. "+D+" después","Estado","De dónde (almacén cantidad (meses de stock hoy→después))","Meses de inventario de Pacífico Golfo","Meses de inventario en "+D,"Déficit en almacenes (pzas)","Acción sugerida","Situación en Pacífico Golfo"];
  hdr(sM,HM,enc,[10,12,23],[10,36,6,22,10,11,10,10,11,11,11,11,12,12,12,9,9,12,19,70,12,12,13,52,44]);
  const NOTAS_M={
    1:"Clave del material (catálogo).",2:"Descripción del material en la base maestra.",3:"Unidad de medida.",4:"Nombre genérico: agrupa catálogos sustitutos entre sí.",
    5:"Consumo promedio mensual de "+D+" (consumo de los meses cargados ÷ meses).",6:"Consumo promedio mensual de los demás almacenes de Pacífico Golfo, sumados.",
    7:"Consumo mensual de todo Pacífico Golfo = CPM "+D+" + CPM otros. Es la demanda del área.",8:"Existencia actual en "+D+".",9:"Existencia sumada de los otros almacenes de Pacífico Golfo.",
    10:"Cantidad que trae el archivo cargado. Dato de origen; vacía si el archivo no la trae.",11:"Lo que el sistema calcula que necesita "+D+": stock objetivo × CPM Pacífico Golfo − existencia "+D+". No baja de 0.",
    12:"Para que TÚ escribas una cantidad. Si la llenas, manda sobre la de la lista y la sugerida.",13:"La cantidad con la que se hacen los cálculos: la manual si hay; si no, la de la lista; si no, la sugerida.",
    14:"Suma de lo que los almacenes tienen por encima del umbral de excedente (3.5 meses). Es lo máximo que podrían devolver.",15:"Lo que realmente se pide devolver a los almacenes (suma de la hoja «Detalle por almacén»). Nunca pasa del excedente.",
    16:"Lo que no se logra cubrir: necesidad usada − se recupera. 0 = el excedente alcanza.",17:"Lo que se devuelve de más que la necesidad (por ejemplo al cerrar empaques). 0 = no hay sobrante.",
    18:"Existencia de "+D+" si se hace la devolución: existencia hoy + se recupera.",19:"Resumen del resultado: Se puede completar, Solo parcial, Sin excedente o ya cubre.",
    20:"De qué almacenes se recupera, cuánto, y los meses de stock que tenían hoy → los que quedan después.",21:"Meses que dura la existencia de todo Pacífico Golfo con su consumo (existencia total ÷ CPM Pacífico Golfo).",
    22:"Meses que dura la existencia de "+D+" contra la demanda de TODO Pacífico Golfo (existencia "+D+" ÷ CPM Pacífico Golfo).",23:"Lo que les falta a los almacenes que están por debajo de su stock objetivo. Dato calculado al exportar; se puede corregir a mano.",
    24:"Qué hacer: primero centralizar en "+D+"; lo que sobre se envía directo a almacenes con déficit de su misma área; o revisar compra si no hay excedente. Valor calculado al exportar.",25:"Diagnóstico del material en el área: estancado, faltante, redistribuir, enviar directo, exceso o equilibrado."};
  for(const k in NOTAS_M){ try{ sM.getCell(HM,+k).note={texts:[{text:NOTAS_M[k],font:{name:"Calibri",size:10}}],margins:{insetmode:"custom",inset:[0.1,0.1,0.1,0.1]}}; }catch(e){} }
  datos.forEach((r,i)=>{
    const row=M0+i, rg=rango[i];
    sM.getCell(row,1).value=String(r.cat);
    if(!r.existe){ sM.getCell(row,2).value="No existe en la base"; sM.getCell(row,19).value="No existe"; for(let k=1;k<=25;k++){ const c=sM.getCell(row,k); c.font={name:F,size:10,color:{argb:"FF"+(k===2||k===19?"A12626":"1E293B")}}; c.border=bord; } return; }
    sM.getCell(row,2).value=r.desc; sM.getCell(row,3).value=r.um; sM.getCell(row,4).value=r.ng==="SIN SUSTITUTO"?"":r.ng;
    sM.getCell(row,5).value=r.cpmD; sM.getCell(row,6).value=r.cpmRed-r.cpmD;
    sM.getCell(row,7).value=fx(`E${row}+F${row}`,r.cpmRed);
    sM.getCell(row,8).value=r.exD;
    const sum=c=>rg?`SUM(${DQ}${c}${rg[0]}:${c}${rg[1]})`:"0";
    sM.getCell(row,9).value=fx(sum("E"),r.exRed);
    if(r.qtyLista!=null) sM.getCell(row,10).value=r.qtyLista;
    sM.getCell(row,11).value=fx(`MAX(0,ROUND(MesesStock*G${row}-H${row},0))`,r.sug);
    if(anRegCant[r.cat]!=null) sM.getCell(row,12).value=anRegCant[r.cat];
    sM.getCell(row,13).value=fx(`IF(L${row}<>"",L${row},IF(J${row}>0,J${row},K${row}))`,r.necesidad);
    sM.getCell(row,14).value=fx(sum("H"),r.excTot);
    sM.getCell(row,15).value=fx(sum("M"),r.recup);
    sM.getCell(row,16).value=fx(`MAX(0,M${row}-O${row})`,Math.max(0,r.necesidad-r.recup));
    sM.getCell(row,17).value=fx(`MAX(0,O${row}-M${row})`,Math.max(0,r.recup-r.necesidad));
    sM.getCell(row,18).value=fx(`H${row}+O${row}`,r.exD+r.recup);
    sM.getCell(row,19).value=fx(`IF(AND(M${row}<=0,O${row}<=0),"D041 ya cubre",IF(O${row}>=M${row},"Se puede completar",IF(O${row}>0,"Solo parcial","Sin excedente")))`.replace("D041",D),
      r.est==="nec0"?D+" ya cubre":r.est==="ok"?"Se puede completar":r.est==="parcial"?"Solo parcial":"Sin excedente");
    let txt="", f="";
    if(rg){ const parts=[]; for(let dr=rg[0];dr<=rg[1];dr++){ parts.push(`${DQ}Q${dr}`); txt+=piezas[dr]||""; } f=parts.join("&"); }
    sM.getCell(row,20).value= rg? fx(f,txt) : "";
    sM.getCell(row,21).value=fx(`IF(G${row}>0,(H${row}+I${row})/G${row},"S/C")`,r.mRed==null?"S/C":r.mRed);
    sM.getCell(row,22).value=fx(`IF(G${row}>0,H${row}/G${row},"S/C")`,r.mD==null?"S/C":r.mD);
    sM.getCell(row,23).value=r.defTot;
    sM.getCell(row,24).value=r.accion; sM.getCell(row,25).value=r.sitTxt;   // estáticos: dependen del reparto entre áreas
    for(let k=1;k<=25;k++){ const c=sM.getCell(row,k); c.font={name:F,size:10,color:{argb:"FF"+([5,6,8].includes(k)?AZULD:"1E293B")}}; c.border=bord; if(![10,12,23].includes(k)&&k>=7) c.fill=fill(GRIS); }
    sM.getCell(row,23).fill=fill(AMAR); sM.getCell(row,23).numFmt="#,##0"; [21,22].forEach(k=>{ sM.getCell(row,k).numFmt="0.0"; sM.getCell(row,k).alignment={horizontal:"right"}; });
    sM.getCell(row,10).fill=fill(AMAR); sM.getCell(row,12).fill=fill(AMAR);
    sM.getCell(row,10).font={name:F,size:10,color:{argb:"FF"+AZULD}}; sM.getCell(row,12).font={name:F,size:10,color:{argb:"FF"+AZULD}};
    [8,9,10,11,12,13,14,15,16,17,18].forEach(k=>sM.getCell(row,k).numFmt="#,##0"); [5,6,7].forEach(k=>sM.getCell(row,k).numFmt="#,##0.0");
    sM.getCell(row,23).font={name:F,size:10,color:{argb:"FF"+AZULD}}; sM.getCell(row,13).font={name:F,size:10,bold:true}; sM.getCell(row,15).font={name:F,size:10,bold:true}; sM.getCell(row,3).alignment={horizontal:"center"}; sM.getCell(row,19).alignment={horizontal:"center"};
    [10,12].forEach(k=>sM.getCell(row,k).dataValidation={type:"decimal",operator:"greaterThanOrEqual",formula1:0,allowBlank:true,showErrorMessage:true,errorTitle:"Cantidad",error:"Escribe un número de piezas (0 o más)."});
  });
  const bg=c=>({fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+c},fgColor:{argb:"FF"+c}}});
  sM.addConditionalFormatting({ref:`S${M0}:S${MN}`,rules:[
    {type:"containsText",operator:"containsText",text:"completar",style:bg("DDF3E4"),priority:1},{type:"containsText",operator:"containsText",text:"parcial",style:bg("FDEBC8"),priority:2},
    {type:"containsText",operator:"containsText",text:"Sin excedente",style:bg("FBD5D5"),priority:3},{type:"containsText",operator:"containsText",text:"No existe",style:bg("FBD5D5"),priority:4}]});
  sM.addConditionalFormatting({ref:`P${M0}:P${MN}`,rules:[{type:"expression",formulae:[`P${M0}>0`],style:{font:{color:{argb:"FFA12626"},bold:true}},priority:5}]});
  sM.views=[{showGridLines:false,state:"frozen",xSplit:2,ySplit:HM}];
  sM.autoFilter={from:{row:HM,column:1},to:{row:HM,column:25}};
  // ---------- DEVOLVER POR ALMACÉN (tabla simple para filtrar por almacén) ----------
  { const ar=a=>DB.directorio?.almacenes?.[a]?.centro_desc||"";
    devRows.sort((x,y)=>String(anNombre(x.alm)).localeCompare(String(anNombre(y.alm)),"es")||String(x.cat).localeCompare(String(y.cat)));
    sV.mergeCells("A1:G1"); sV.getCell("A1").value="Materiales a devolver a "+D+" · por almacén"; sV.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sV.getRow(1).height=28;
    sV.mergeCells("A2:G2"); sV.getCell("A2").value="Para sacar la lista de un almacén: usa la flecha del encabezado «Nombre del almacén» (o «Almacén») y elige solo ese almacén. Abajo se suman las piezas y renglones de lo que quede filtrado. La cantidad viene de la hoja «Detalle por almacén».";
    sV.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sV.getCell("A2").alignment={wrapText:true,vertical:"top"}; sV.getRow(2).height=30;
    const H=5, V0=6, VN=V0+Math.max(devRows.length,1)-1;
    sV.getCell("A3").value="Renglones visibles"; sV.getCell("C3").value="Piezas a devolver (visibles)";
    ["A3","C3"].forEach(a=>{ sV.getCell(a).font={name:F,size:10,bold:true}; });
    sV.getCell("B3").value=fx(`SUBTOTAL(103,D${V0}:D${VN})`,devRows.length); sV.getCell("D3").value=fx(`SUBTOTAL(109,G${V0}:G${VN})`,devRows.reduce((a,b)=>a+b.dev,0));
    ["B3","D3"].forEach(a=>{ sV.getCell(a).font={name:F,size:11,bold:true,color:{argb:"FF15803D"}}; sV.getCell(a).numFmt="#,##0"; sV.getCell(a).alignment={horizontal:"left"}; });
    hdr(sV,H,["Almacén","Nombre del almacén","Área","Catálogo","Descripción","UM","Cantidad a devolver a "+D],[],[10,28,18,11,48,7,16]);
    sV.getRow(H).height=32;
    devRows.forEach((d,i)=>{ const row=V0+i;
      [d.alm,anNombre(d.alm),ar(d.alm),String(d.cat),d.desc,d.um].forEach((v,k)=>{ sV.getCell(row,k+1).value=v; });
      sV.getCell(row,7).value=fx(`${DQ}M${d.row}`,d.dev);
      for(let k=1;k<=7;k++){ const c=sV.getCell(row,k); c.font={name:F,size:10,bold:k===7}; c.border=bord; }
      sV.getCell(row,1).alignment={horizontal:"center"}; sV.getCell(row,6).alignment={horizontal:"center"}; sV.getCell(row,7).numFmt="#,##0";
      if(i%2) for(let k=1;k<=7;k++) sV.getCell(row,k).fill=fill("F8FAFC"); });
    if(!devRows.length){ sV.mergeCells(`A${V0}:G${V0}`); sV.getCell(`A${V0}`).value="No hay materiales por devolver con los datos actuales."; }
    sV.views=[{showGridLines:false,state:"frozen",ySplit:H}];
    sV.autoFilter={from:{row:H,column:1},to:{row:VN,column:7}};
    sV.pageSetup={orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:`${H}:${H}`}; }
  // ---------- ENVÍOS ENTRE ALMACENES (misma área; D041 tiene prioridad) ----------
  { const sE=wb.addWorksheet("Envíos entre almacenes",{properties:{tabColor:{argb:"FF7C3AED"}},views:[{showGridLines:false,state:"frozen",ySplit:4}]});
    sE.mergeCells("A1:I1"); sE.getCell("A1").value="Envíos directos entre almacenes de la misma área"; sE.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sE.getRow(1).height=28;
    sE.mergeCells("A2:I2"); sE.getCell("A2").value="Primero se cubre lo que necesita "+D+". Solo el excedente que sobra se envía directo, y solo a almacenes con déficit de su misma área. Valores calculados al exportar (no se recalculan al editar el Excel).";
    sE.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; sE.getCell("A2").alignment={wrapText:true,vertical:"top"}; sE.getRow(2).height=30;
    hdr(sE,4,["Catálogo","Descripción","Almacén que envía","Nombre","Área","Almacén que recibe","Nombre","Área","Cantidad"],[],[10,36,10,26,16,10,26,16,11]);
    let re=5; const ar=a=>DB.directorio?.almacenes?.[a]?.centro_desc||"";
    datos.forEach(r=>(r.envios||[]).forEach(e=>{ [String(r.cat),r.desc,e.de,anNombre(e.de),ar(e.de),e.a,anNombre(e.a),ar(e.a),e.cant].forEach((v,k)=>{ const c=sE.getCell(re,k+1); c.value=v; c.font={name:F,size:10,bold:k===8}; c.border=bord; if(k===8) c.numFmt="#,##0"; if(k===2||k===5) c.alignment={horizontal:"center"}; }); re++; }));
    if(re===5){ sE.mergeCells("A5:I5"); sE.getCell("A5").value="No hay envíos directos: lo que sobra no tiene un almacén con déficit en su misma área."; sE.getCell("A5").font={name:F,size:10,italic:true}; }
    else sE.autoFilter={from:{row:4,column:1},to:{row:re-1,column:9}}; }
  // ---------- RESUMEN ----------
  sR.getColumn(1).width=44; sR.getColumn(2).width=16; sR.getColumn(3).width=100;
  sR.mergeCells("A1:C1"); sR.getCell("A1").value="Resumen y cómo usar este Excel"; sR.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; sR.getRow(1).height=28;
  const est=["Se puede completar","Solo parcial","Sin excedente",D+" ya cubre","No existe"];
  sR.getCell("A3").value="Estado"; sR.getCell("B3").value="Materiales"; ["A3","B3"].forEach(a=>{ const c=sR.getCell(a); c.font={name:F,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.border=bord; });
  est.forEach((e,i)=>{ const row=4+i; sR.getCell(row,1).value=e; sR.getCell(row,2).value=fx(`COUNTIF(${MQ}$S$${M0}:$S$${MN},A${row})`,datos.filter(r=>(!r.existe?"No existe":r.est==="nec0"?D+" ya cubre":r.est==="ok"?"Se puede completar":r.est==="parcial"?"Solo parcial":"Sin excedente")===e).length); [1,2].forEach(k=>{ sR.getCell(row,k).border=bord; sR.getCell(row,k).font={name:F,size:10}; }); });
  sR.getCell("A9").value="Total en la lista"; sR.getCell("B9").value=fx(`SUM(B4:B8)`,datos.length); [1,2].forEach(k=>{ sR.getCell(9,k).font={name:F,size:10,bold:true}; sR.getCell(9,k).border=bord; });
  const sits=["Redistribuir: D041 bajo y hay excedente en almacenes","Enviar directo entre almacenes de la misma área","Exceso en almacenes sin demanda","Estancado: sin consumo en Pacífico Golfo","Faltante en Pacífico Golfo: reponer","Equilibrado"];
  sR.getCell("A11").value="Situación en Pacífico Golfo"; sR.getCell("B11").value="Materiales"; ["A11","B11"].forEach(a=>{ const c=sR.getCell(a); c.font={name:F,bold:true,color:{argb:"FFFFFFFF"}}; c.fill=fill("1E293B"); c.border=bord; });
  sits.forEach((e,i)=>{ const row=12+i; sR.getCell(row,1).value=e; sR.getCell(row,2).value=fx(`COUNTIF(${MQ}$Y$${M0}:$Y$${MN},A${row})`,datos.filter(r=>r.existe&&r.sitTxt===e).length); [1,2].forEach(k=>{ sR.getCell(row,k).border=bord; sR.getCell(row,k).font={name:F,size:10}; }); });
  sR.getColumn(1).width=52;
  const lin=[
   ["CÓMO USARLO",""],
   ["Lista para los jefes","Hoja «Devolver por almacén»: tabla simple de lo que cada almacén debe regresar a "+D+". Filtra por almacén con la flecha del encabezado y copia o imprime lo que quede."],
   ["1. Parámetros","En «Regreso a D041», celdas amarillas C3 y C4: stock objetivo y umbral base de excedente. Cambian la necesidad sugerida y el excedente de todos los renglones."],
   ["2. Necesidad de cada material","NECESIDAD USADA = «Necesidad manual» si la escribes; si no, la «Cantidad de la lista» (la que trae el archivo de origen); si no, la «Necesidad sugerida»."],
   ["3. Quién devuelve","En «Detalle por almacén» cada renglón es un almacén con existencia. El reparto automático toma de mayor a menor excedente hasta cubrir la necesidad, sin pasar del excedente de cada almacén."],
   ["4. Cerrar empaques","En «Cantidad fijada a mano» (amarillo) escribe cuánto devolverá ese almacén. Esa cantidad manda (hasta su existencia) y el resto se reparte solo entre los demás. Deja vacío para volver al reparto automático."],
   ["5. Con cuánto se queda el almacén","«Meses de stock después» = (existencia − devuelve) ÷ CPM del almacén. En rojo si queda por debajo del umbral de excedente."],
   ["6. Resultado","«SE RECUPERA» es la suma de lo que devuelve cada almacén; «Falta» y «Sobra» comparan contra la necesidad; «Estado» lo resume."],
   ["",""],["DE DÓNDE SALEN LOS DATOS",""],
   ["Existencias","TOTAL.xlsx (SAP) publicado en la app: existencia por catálogo y almacén. Se copian como dato; se pueden corregir a mano."],
   ["CPM","Consumos mensuales cargados en la app: consumo de los últimos "+N+" meses ÷ "+N+". «CPM otros almacenes» incluye también a los almacenes sin existencia."],
   ["Descripción, UM, nombre genérico","Base maestra y nombres genéricos de la app."],
   ["",""],["FÓRMULAS",""],
   ["CPM Pacífico Golfo","= CPM D041 + CPM otros almacenes"],["Necesidad sugerida","= MAX(0; REDONDEAR(MesesStock × CPM Pacífico Golfo − Exist. "+D+"))"],
   ["Excedente (por almacén)","= ENTERO(existencia − UmbralExcedente × CPM); si el almacén no tiene consumo, toda su existencia"],
   ["Devuelve automático","= MAX(0; MIN(Excedente; Resto por cubrir)), con Resto por cubrir = Necesidad − lo fijado a mano − lo que ya devolvieron los renglones de arriba"],
   ["Exist. "+D+" después","= Exist. "+D+" + SE RECUPERA"],
   ["Meses de inventario de Pacífico Golfo","= (Exist. "+D+" + Exist. otros almacenes) ÷ CPM Pacífico Golfo"],
   ["Meses de inventario en "+D,"= Exist. "+D+" ÷ CPM Pacífico Golfo"],
   ["Déficit en almacenes (pzas)","Dato: suma de lo que les falta a los almacenes que tienen menos que stock objetivo × su CPM (incluye los que hoy no tienen existencia). Se calculó al exportar; se puede corregir a mano."],
   ["Situación en Pacífico Golfo","Estancado = sin consumo en ningún almacén; Faltante = Pacífico Golfo tiene menos meses de inventario que el stock objetivo; Redistribuir = D041 tiene menos que el stock objetivo y hay excedente en otros almacenes; Enviar directo = hay excedente y almacenes que lo necesitan; Exceso = excedente sin demanda; Equilibrado = nada que mover."],
   ["Acción sugerida","D041 va primero: se centraliza en "+D+" lo que necesita. Si aún sobra excedente, se envía directo solo a almacenes con déficit de la MISMA área (detalle en la hoja «Envíos entre almacenes»). Si no hay excedente: revisar compra. Esta columna es un valor calculado al exportar."]];
  lin.forEach((l,i)=>{ const row=20+i; sR.getCell(row,1).value=l[0]; sR.getCell(row,3).value=l[1]; sR.getCell(row,1).font={name:F,size:10,bold:true,color:{argb:"FF"+(l[1]===""&&l[0]?AZUL:"1E293B")}}; sR.getCell(row,3).font={name:F,size:10}; sR.getCell(row,3).alignment={wrapText:true,vertical:"top"}; sR.getCell(row,1).alignment={vertical:"top"}; });
  return {wb,info:{filas:datos.length,detalle:rd-D0}};
}
let _anRegOcupado=false;
async function anRegExportarExcel(){
  if(_anRegOcupado) return;
  if(!anRegLista.length){ alert("Primero carga la lista de materiales."); return; }
  _anRegOcupado=true; const btn=document.getElementById("an-btn-exp-xl"), txt0=btn?btn.textContent:"";
  try{
    if(btn) btn.textContent="Generando…";
    const EJ=await anRegCargarExcelJS();
    const {wb}=anRegConstruirXLSX(EJ);
    const buf=await wb.xlsx.writeBuffer();
    const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=`Regreso_a_D041_interactivo_${fechaTag()}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  }catch(e){ console.error(e); alert("No se pudo generar el Excel: "+(e.message||e)+"\nRevisa tu conexión a internet e inténtalo de nuevo."); }
  finally{ _anRegOcupado=false; if(btn) btn.textContent=txt0; }
}
