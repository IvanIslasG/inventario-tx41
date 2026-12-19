/* ============================================================
   or.js  -  Módulo Orden de Reabasto · Sistema TX41 Puebla
   Depende de: DB, mat(), ngDe(), ngLista(), almName(),
               almList(), DIST(), showMod(), $(), AREAS,
               XLSX (SheetJS)
   ============================================================ */

/* ============ ORDEN DE REABASTO ============ */
let orAlm="", orSort={col:"cat",dir:1}, _orManual={};

// Estados posibles por partida en el OR, con su color de referencia
const ESTADOS_OR = {
  pendiente: { label: "Pendiente",  color: "#6b7280", bg: "#f1f2f4" },
  validado:  { label: "Validado",   color: "#15803d", bg: "#e7f4ec" },
  parcial:   { label: "Parcial",    color: "#b45309", bg: "#fbf0df" },
  no_surtir: { label: "No surtir",  color: "#475569", bg: "#e2e8f0" },
  revisar:   { label: "Revisar",    color: "#c0392b", bg: "#fdeaea" }
};


/* ================= Estilos del módulo OR (prefijo or-) ================= */
const OR_CSS = `
.or{--or-ink:var(--ink,#0f1b2d);--or-mut:var(--muted,#5b6b80);--or-pri:var(--primary,#0a4ea3);--or-tint:#eaf1fb;--or-hover:#f1f5fa;--or-line:#e6ebf1;
    color:var(--or-ink);animation:orIn .26s ease-out both}
.or *{box-sizing:border-box}
@keyframes orIn{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}
@keyframes orFade{from{opacity:0}to{opacity:1}}
.or-wrap{max-width:880px;margin:0 auto}
.or-crumb{display:flex;align-items:center;gap:6px;margin:0 0 12px;font-size:12.5px;color:var(--or-mut);flex-wrap:wrap}
.or-crumb button{border:0;background:none;color:var(--or-mut);padding:3px 7px;border-radius:6px;font-weight:500;transition:background .15s,color .15s}
.or-crumb button:hover{background:var(--or-tint);color:var(--or-pri)}
.or-crumb b{color:var(--or-ink);font-weight:600;padding:3px 4px}
.or-crumb .sep{opacity:.5}
.or-crumb .sp{margin-left:auto;display:flex;gap:6px}
.or-head{margin:0 0 16px}
.or-eyebrow{font-size:11.5px;font-weight:600;letter-spacing:.6px;text-transform:uppercase;color:var(--or-pri);margin-bottom:6px}
.or-head h1{margin:0 0 3px;font-size:21px;font-weight:650;letter-spacing:-.3px}
.or-head p{margin:0;color:var(--or-mut);font-size:13px}
.or-search{position:relative}
.or-search svg{position:absolute;left:12px;top:50%;width:15px;height:15px;transform:translateY(-50%);stroke:var(--or-mut);fill:none;stroke-width:2;stroke-linecap:round;pointer-events:none}
.or-search input,.or-in,.or-sel{height:36px;border:1px solid var(--or-line);border-radius:9px;background:#fff;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s}
.or-search input{width:100%;padding:0 12px 0 35px}
.or-in{padding:0 10px;width:72px;text-align:center}
.or-sel{padding:0 10px}
.or-search input:focus,.or-in:focus,.or-sel:focus{outline:0;border-color:var(--or-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
.or-lab{font-size:11.5px;font-weight:600;color:var(--or-mut);margin:18px 2px 8px;letter-spacing:.3px;text-transform:uppercase}
.or-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:8px;margin-top:14px}
.or-tile{position:relative;display:flex;flex-direction:column;gap:2px;text-align:left;padding:11px 13px;border:0;border-radius:10px;background:#fff;
    box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);transition:box-shadow .15s,background .15s,transform .15s;animation:orIn .28s ease-out both}
.or-tile:hover{background:var(--or-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.or-tile:active{transform:scale(.99)}
.or-tile:focus-visible,.or-area:focus-visible{outline:2px solid var(--or-pri);outline-offset:2px}
.or-load{display:flex;flex-direction:column;align-items:center;gap:6px;padding:46px 16px 24px;animation:orFade .25s ease-out both}
.or-spin{width:34px;height:34px;border-radius:50%;border:3px solid var(--or-tint);border-top-color:var(--or-pri);animation:orSpin .8s linear infinite;margin-bottom:8px}
.or-load .t{font-weight:600;font-size:15px}
.or-load .s{font-size:12.5px;color:var(--or-mut)}
.or-skel{width:100%;max-width:760px;margin-top:26px;display:grid;gap:9px}
.or-skel i{display:block;height:34px;border-radius:9px;background:linear-gradient(90deg,#eef2f7 25%,#f7f9fc 50%,#eef2f7 75%);background-size:200% 100%;animation:orShim 1.3s ease-in-out infinite}
.or-skel i:nth-child(2){opacity:.8}.or-skel i:nth-child(3){opacity:.6}.or-skel i:nth-child(4){opacity:.4}
@keyframes orSpin{to{transform:rotate(360deg)}}
@keyframes orShim{from{background-position:200% 0}to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.or-spin{animation-duration:2.4s}.or-skel i{animation:none}}
.or-tile.off{cursor:not-allowed;opacity:.62;background:#fafbfd}
.or-tile.off:hover{background:#fafbfd;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06)}
.or-tile.off .b{background:#fdf1de;color:#8a5200}
.or-modal-bk *{box-sizing:border-box}
.or-modal-bk{position:fixed;inset:0;z-index:9000;background:rgba(15,27,45,.45);display:flex;align-items:center;justify-content:center;padding:16px;animation:orFade .16s ease-out}
.or-modal{--or-ink:var(--ink,#0f1b2d);--or-mut:var(--muted,#5b6b80);--or-pri:var(--primary,#0a4ea3);--or-tint:#eaf1fb;background:#fff;border-radius:12px;max-width:380px;width:100%;padding:22px 22px 18px;text-align:center;box-shadow:0 0 0 1px rgba(15,27,45,.06),0 16px 40px rgba(15,27,45,.2);animation:orIn .2s ease-out both;color:var(--or-ink)}
.or-modal-ic{width:44px;height:44px;margin:0 auto 10px;border-radius:50%;background:#fdf1de;color:#8a5200;display:grid;place-items:center}
.or-modal-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.or-modal h3{margin:0 0 8px;font-size:16px}
.or-modal p{margin:0 0 16px;font-size:13px;color:var(--or-mut);line-height:1.5}
.or-modal p b{color:var(--or-ink)}
#orTable tr.or-more td{text-align:center;padding:12px;background:#f6f8fb;color:var(--or-mut);font-size:12.5px}
#orTable tr.or-more .or-btn{margin-left:8px;height:28px;padding:0 12px}
.or-rec-lab{display:flex;align-items:center;justify-content:space-between}
.or-rec-lab button{border:0;background:none;color:var(--or-mut);font:inherit;font-size:11px;text-transform:none;letter-spacing:0;font-weight:500;padding:2px 7px;border-radius:6px;cursor:pointer}
.or-rec-lab button:hover{background:var(--or-tint);color:var(--or-pri)}
.or-tile .u{font-size:10.8px;color:var(--or-pri);font-weight:500;margin-top:1px}
.or-rec .or-tile{background:var(--or-tint);box-shadow:0 0 0 1px rgba(10,78,163,.16)}
.or-rec .or-tile:hover{background:#dfeafa}
.or-tile .k{font-family:ui-monospace,Consolas,monospace;font-weight:700;font-size:14px}
.or-tile .n{font-size:12px;color:var(--or-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.or-tile .b,.or-area .b{font-size:10.5px;font-weight:600;border-radius:99px;padding:1px 8px;background:#e5f4ec;color:#166a3d;white-space:nowrap}
.or-tile .b{position:absolute;top:10px;right:11px}
.or-tile.prog{box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(26,155,91,.35)}
.or-areas{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.or-area{position:relative;display:grid;grid-template-columns:38px 1fr auto;column-gap:12px;align-items:center;text-align:left;padding:13px 14px;border:0;border-radius:11px;
    background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);cursor:pointer;transition:box-shadow .15s,background .15s;animation:orIn .3s ease-out both}
.or-area:hover{background:var(--or-hover);box-shadow:0 0 0 1px rgba(10,78,163,.32),0 2px 6px rgba(10,78,163,.08)}
.or-area .ic{width:38px;height:38px;border-radius:9px;background:var(--or-tint);color:var(--or-pri);display:grid;place-items:center;transition:background .15s,color .15s}
.or-area:hover .ic{background:var(--or-pri);color:#fff}
.or-area .ic svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.or-area .an{font-weight:600;font-size:14px}
.or-area .am{font-size:12px;color:var(--or-mut);font-variant-numeric:tabular-nums}
.or-area.all{grid-column:1 / -1;background:var(--or-pri);box-shadow:0 2px 8px rgba(10,78,163,.28)}
.or-area.all:hover{background:#0b5fc4}
.or-area.all .ic{background:rgba(255,255,255,.16);color:#fff}
.or-area.all .an{color:#fff}.or-area.all .am{color:rgba(255,255,255,.8)}
.or-tools{margin-top:22px;padding:14px 16px;border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06)}
.or-tools h3{margin:0 0 6px;font-size:12px;font-weight:600;color:var(--or-mut);text-transform:uppercase;letter-spacing:.4px}
.or-tools p{margin:0 0 10px;font-size:12.5px;color:var(--or-mut)}
.or-chipsr{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.or-chipsr span{font-size:11px;font-weight:600;background:#e5f4ec;color:#166a3d;border-radius:99px;padding:2px 9px}
.or-btns{display:flex;gap:6px;flex-wrap:wrap}
.or-btn{height:34px;padding:0 13px;border:0;border-radius:8px;background:#fff;color:var(--or-ink);font-weight:600;font-size:12.5px;box-shadow:0 0 0 1px rgba(15,27,45,.1);transition:background .15s,color .15s,box-shadow .15s}
.or-btn:hover{background:var(--or-tint);color:var(--or-pri);box-shadow:0 0 0 1px rgba(10,78,163,.3)}
.or-btn.pri{background:var(--or-pri);color:#fff;box-shadow:none}.or-btn.pri:hover{background:#073a7a;color:#fff}
.or-btn.dng{color:#b42318}.or-btn.dng:hover{background:#fdecea;color:#b42318;box-shadow:0 0 0 1px rgba(180,35,24,.3)}
/* panel de trabajo */
.or-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px}
.or-field{display:flex;flex-direction:column;gap:4px}
.or-field>span{font-size:10.5px;font-weight:600;color:var(--or-mut);text-transform:uppercase;letter-spacing:.4px}
.or-bar .or-search{flex:1 1 260px;min-width:200px}
.or-bar .or-grow{flex:1 1 260px;min-width:200px}
.or-areatag{align-self:flex-end;height:36px;display:inline-flex;align-items:center;padding:0 12px;border-radius:9px;background:var(--or-tint);color:var(--or-pri);font-weight:600;font-size:12.5px}
.or-chips{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.or-chip{position:relative;cursor:pointer;user-select:none}
.or-chip input{position:absolute;opacity:0;pointer-events:none}
.or-chip span{display:inline-block;padding:5px 11px;border-radius:99px;background:#fff;color:var(--or-mut);font-size:12.5px;font-weight:500;box-shadow:0 0 0 1px rgba(15,27,45,.09);transition:background .15s,color .15s,box-shadow .15s}
.or-chip:hover span{color:var(--or-ink)}
.or-chip input:checked+span{background:var(--or-tint);color:var(--or-pri);box-shadow:0 0 0 1px rgba(10,78,163,.35);font-weight:600}
.or-chip input:focus-visible+span{outline:2px solid var(--or-pri);outline-offset:2px}
.or-chips .or-sel{height:32px}
.or-chips .or-end{margin-left:auto;display:flex;gap:6px}
.or-sum{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 10px;font-size:12px;color:var(--or-mut)}
.or-sum #orResumen{background:var(--or-tint);color:var(--or-pri);font-weight:600;border-radius:99px;padding:3px 11px}
.or-main{display:flex;align-items:flex-start;gap:12px}
#orNGSidebar.or-side{width:208px;flex-shrink:0;position:sticky;top:8px;max-height:calc(100vh - 120px);overflow-y:auto;overflow-x:hidden;background:#fff;border-radius:12px;
    box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);display:flex;flex-direction:column}
.or-side-h{padding:10px 12px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:1}
.or-side-h b{font-size:11px;font-weight:600;color:var(--or-mut);text-transform:uppercase;letter-spacing:.4px}
.or-side-h button{border:0;background:none;font-size:11.5px;color:var(--or-pri);padding:2px 4px;border-radius:5px}
.or-side-h button:hover{background:var(--or-tint)}
.or-side-h button.m{color:var(--or-mut)}
.or-side-s{padding:0 10px 8px}
.or-side-s input{-webkit-appearance:none;appearance:none;width:100%;min-width:0;max-width:100%;height:30px;padding:0 9px;border:1px solid var(--or-line);border-radius:8px;font:inherit;font-size:12px}
.or-side-s input:focus{outline:0;border-color:var(--or-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
.or-side-s .solo{width:100%;margin-bottom:6px;height:30px;border:0;border-radius:8px;background:var(--or-tint);color:var(--or-pri);font-weight:600;font-size:12px;transition:background .15s}
.or-side-s .solo:hover{background:#dbe7f8}
.or-card{background:#fff;border-radius:12px;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06);overflow:hidden}
.or-card-h{display:flex;align-items:center;gap:10px;padding:11px 16px}
.or-card-h h2{margin:0;font-size:14.5px;font-weight:600}
.or-pill{font-size:11px;font-weight:600;border-radius:99px;padding:2px 9px;background:var(--or-tint);color:var(--or-pri)}
#orTable{border-collapse:separate;border-spacing:0}
#orTable th{background:#f8fafc;font-size:11px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;color:var(--or-mut);padding:8px 10px;border-bottom:1px solid #edf1f6;cursor:pointer;position:sticky;top:0;z-index:2;transition:color .15s}
#orTable th:hover{color:var(--or-pri)}
#orTable th.or-thaux{background:#eaf1fb;color:var(--or-pri)}
#orTable th.or-thd{background:var(--or-pri);color:#fff}
#orTable th.or-thx{position:sticky;right:0;z-index:4;background:#fdf6e6;color:#8a5200;box-shadow:-6px 0 8px -6px rgba(15,27,45,.18)}
#orTable td{padding:7px 10px;border-bottom:1px solid #f1f4f8;font-size:13px}
#orTable tbody tr{transition:background .12s}
#orTable tbody tr:hover{background:var(--or-hover)}
#orTable td.cat{font-weight:600;color:var(--or-pri)}
#orTable td.or-aux{background:#f3f8ff;font-weight:650}
#orTable td.or-d{background:#eaf1fb;color:var(--or-pri);font-weight:700}
#orTable td.or-x{position:sticky;right:0;z-index:3;box-shadow:-6px 0 8px -6px rgba(15,27,45,.18)}
#orTable input.or-xs{width:68px;text-align:right;padding:4px 7px;border:1px solid var(--or-line);border-radius:7px;background:#fff;font:inherit;transition:border-color .15s,box-shadow .15s}
#orTable input.or-obs{min-width:110px;padding:4px 8px;border:1px solid transparent;border-radius:7px;background:transparent;font:inherit;transition:border-color .15s,background .15s}
#orTable input.or-obs:hover{border-color:var(--or-line)}
#orTable input.or-xs:focus,#orTable input.or-obs:focus{outline:0;border-color:var(--or-pri);background:#fff;box-shadow:0 0 0 3px rgba(10,78,163,.12)}
#orTable tbody.fade tr{animation:orFade .22s ease-out both}
/* resumen */
.or-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px}
.or-stat{background:#fff;border-radius:12px;padding:14px 16px;box-shadow:0 1px 2px rgba(15,27,45,.05),0 0 0 1px rgba(15,27,45,.06)}
.or-stat .v{font-size:26px;font-weight:650;letter-spacing:-.5px;font-variant-numeric:tabular-nums;color:var(--or-pri);line-height:1.1}
.or-stat .l{font-size:12px;color:var(--or-mut);margin-top:3px}
.or-form{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}
.or-form label{display:block;font-size:10.5px;font-weight:600;color:var(--or-mut);text-transform:uppercase;letter-spacing:.4px;margin-bottom:5px}
.or-form input{width:100%;height:42px;padding:0 13px;border:1px solid var(--or-line);border-radius:10px;font:inherit;font-size:15px;background:#fff;transition:border-color .15s,box-shadow .15s}
.or-form input:focus{outline:0;border-color:var(--or-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
.or-form input.num{font-weight:650;color:var(--or-pri)}
.or-form .or-gen{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
.or-form .or-gen button{border:0;background:#fff;color:var(--or-mut);font-size:11.5px;font-weight:500;padding:3px 10px;border-radius:99px;box-shadow:0 0 0 1px rgba(15,27,45,.1);transition:background .15s,color .15s,box-shadow .15s}
.or-form .or-gen button:hover{color:var(--or-pri);background:var(--or-tint)}
.or-form .or-gen button.on{background:var(--or-pri);color:#fff;box-shadow:none}
.or-ruta{display:flex;align-items:center;gap:10px;padding:11px 14px;margin-bottom:16px;border-radius:10px;background:var(--or-tint);color:var(--or-pri)}
.or-ruta small{display:block;font-size:10.5px;font-weight:600;text-transform:uppercase;letter-spacing:.4px;opacity:.8}
.or-ruta div{font-size:13px;font-weight:600;color:var(--or-ink)}
.or-ruta svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex:none}
.or-list{max-height:340px;overflow:auto}
.or-list table{width:100%;border-collapse:collapse}
.or-list th{position:sticky;top:0;background:#f8fafc;padding:8px 12px;font-size:11px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;color:var(--or-mut);text-align:left}
.or-list td{padding:7px 12px;border-bottom:1px solid #f1f4f8;font-size:12.5px}
.or-list td.c{font-family:ui-monospace,Consolas,monospace;font-weight:600;color:var(--or-pri);white-space:nowrap}
.or-list td.q{text-align:center;font-weight:650;color:var(--or-pri);font-variant-numeric:tabular-nums}
.or-list td.o{color:var(--or-mut);font-style:italic;font-size:12px}
.or-list tbody tr:hover{background:var(--or-hover)}
.or-go{width:100%;height:46px;border:0;border-radius:11px;background:linear-gradient(180deg,#0d5bb8,#0a4ea3);color:#fff;font-weight:600;font-size:14.5px;box-shadow:0 1px 2px rgba(5,30,70,.3),inset 0 1px 0 rgba(255,255,255,.15);transition:background .15s,transform .1s}
.or-go:hover{background:linear-gradient(180deg,#0b52a6,#073a7a)}.or-go:active{transform:translateY(1px)}
@media (max-width:768px){#orNGSidebar.or-side{display:none!important}.or-main{display:block}.or-form{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.or,.or *{animation:none !important;transition:none !important}}
`;
const OR_ICON={
  Herramientas:'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L3.5 17.2a1.8 1.8 0 0 0 2.5 2.5l5.8-5.8a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.1-.6-.6-2.1z"/>',
  "Misceláneos":'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  "Papelería":'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h5M9.5 16h5"/>',
  Cables:'<path d="M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5"/>',
  "Ropa y Calzado":'<path d="M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  Baja:'<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  Todas:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>'
};
function _orCss(){ if(document.getElementById("orStyle")) return; const st=document.createElement("style"); st.id="orStyle"; st.textContent=OR_CSS; document.head.appendChild(st); }
const _orSearchSvg='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
const _orEsc=x=>String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));


// ── Persistencia OR en localStorage ──────────────────────────────────────────
const _OR_LS_KEY = () => `or_tx41_${orAlm}`;
const _OR_CFG_KEY = "or_tx41_config";

function _orGuardar(){
  try{
    localStorage.setItem(_OR_LS_KEY(), JSON.stringify(_orManual));
    // Guardar también almacén y parámetros
    const cfg = {
      alm:  orAlm,
      mCPM: _orCpmN(),
      mStk: _orStkN(),
      area: _orAreaSel,
    };
    localStorage.setItem(_OR_CFG_KEY, JSON.stringify(cfg));
  } catch(e){}
}

function _orCargar(){
  try{
    const raw = localStorage.getItem(_OR_LS_KEY());
    if(raw) _orManual = JSON.parse(raw);
    else _orManual = {};
  } catch(e){ _orManual = {}; }
}

function _orLimpiarLS(){
  try{
    localStorage.removeItem(_OR_LS_KEY());
    localStorage.removeItem(_OR_CFG_KEY);
  } catch(e){}
}

// Almacenes con existencias en el TOTAL cargado. Sin ellas no se puede calcular una OR.
let _orConDatosCache=null, _orConDatosRef=null;
function _orConDatos(){
  if(_orConDatosCache && _orConDatosRef===DB.existencias) return _orConDatosCache;
  let s; try{ s=almacenesConExistencia(); }catch(e){ s=new Set(); for(const e2 of Object.values(DB.existencias||{})) for(const k in e2) s.add(k); }
  _orConDatosCache=s; _orConDatosRef=DB.existencias; return s;
}
const _orTieneDatos=alm=>_orConDatos().has(alm);
function _orSinDatos(alm){
  _orCss();
  document.getElementById("or-nodata")?.remove();
  const d=document.createElement("div"); d.id="or-nodata"; d.className="or-modal-bk";
  d.innerHTML="<div class=\"or-modal\" role=\"alertdialog\" aria-modal=\"true\" aria-labelledby=\"or-nd-t\">" +
    "<div class=\"or-modal-ic\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7.5v5M12 16.2v.01\"/></svg></div>" +
    "<h3 id=\"or-nd-t\">Sin datos para trabajar una OR</h3>" +
    "<p><b>" + _orEsc(alm) + " · " + _orEsc(almName(alm)) + "</b><br>No se cuenta con datos de este almacén para trabajar una OR: el archivo TOTAL cargado no trae sus existencias. Se habilitará solo cuando el TOTAL lo incluya.</p>" +
    "<button class=\"or-btn pri\" id=\"or-nd-ok\">Entendido</button></div>";
  document.body.appendChild(d);
  const cerrar=()=>{ d.remove(); document.removeEventListener("keydown",esc); };
  const esc=e=>{ if(e.key==="Escape"||e.key==="Enter") cerrar(); };
  d.addEventListener("mousedown",e=>{ if(e.target===d) cerrar(); });
  d.querySelector("#or-nd-ok").onclick=cerrar; document.addEventListener("keydown",esc);
  setTimeout(()=>d.querySelector("#or-nd-ok")?.focus(),0);
}
function _orTieneAvance(alm){
  try{
    const raw = localStorage.getItem(`or_tx41_${alm}`);
    if(!raw) return 0;
    return Object.keys(JSON.parse(raw)).length;
  } catch(e){ return 0; }
}

function _orCargarConfig(){
  try{ return JSON.parse(localStorage.getItem(_OR_CFG_KEY)||"{}"); }
  catch(e){ return {}; }
}

// ── Respaldo y reinicio global de todas las ORs ──────────────────────────────
// Recorre localStorage y devuelve [{alm, n, datos}] de cada OR con avance guardado.
function _orTodasLasORs(){
  const out=[];
  for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i)||"";
    if(!k.startsWith("or_tx41_") || k===_OR_CFG_KEY) continue;
    const alm=k.slice("or_tx41_".length);
    if(!alm) continue;
    let datos;
    try{ datos=JSON.parse(localStorage.getItem(k)||"{}"); }
    catch(e){ console.warn("OR ilegible en",k,e); continue; }
    const n=Object.keys(datos||{}).length;
    if(n>0) out.push({alm, n, datos});
  }
  return out.sort((a,b)=>a.alm.localeCompare(b.alm));
}

function _orTotalEditados(){ return _orTodasLasORs().reduce((s,o)=>s+o.n,0); }

// Respaldo legible en Excel: hoja resumen + una fila por partida editada.
function _orExportarRespaldo(){
  const ors=_orTodasLasORs();
  if(!ors.length){ alert("No hay ninguna OR con avance guardado."); return; }
  if(typeof XLSX==="undefined"){ alert("No se pudo cargar el generador de Excel."); return; }

  const hoy=new Date().toLocaleDateString("es-MX");
  const cfg=_orCargarConfig();

  const resumen=[
    ["RESPALDO DE ÓRDENES DE REABASTO"],
    [`Generado: ${hoy}   ·   Almacenes con avance: ${ors.length}   ·   Partidas editadas: ${_orTotalEditados()}`],
    [],
    ["Almacén","Nombre","Partidas editadas","Piezas a surtir","Con observación","Pendiente","Validado","Parcial","No surtir","Revisar"]
  ];
  const detalle=[["Almacén","Catálogo","Descripción","U.M.","Área","No genérico","X surtir","Estado","Observación"]];

  ors.forEach(o=>{
    const c={pendiente:0,validado:0,parcial:0,no_surtir:0,revisar:0};
    let pzas=0, obs=0;
    Object.entries(o.datos).forEach(([key,man])=>{
      const cat=key.split("|")[1]||key;
      const info=(typeof mat==="function" ? mat(cat) : null)||{};
      const est=man.estado||"pendiente";
      if(c[est]!=null) c[est]++;
      const xs=+man.xs||0; pzas+=xs;
      if(man.obs) obs++;
      detalle.push([o.alm, cat, info.desc||"", info.um||"", info.area||"Sin clasificar",
                    (typeof ngDe==="function" ? (ngDe(cat)||"") : ""),
                    xs, (ESTADOS_OR[est]||{}).label||est, man.obs||""]);
    });
    resumen.push([o.alm, (typeof almName==="function"?almName(o.alm):o.alm), o.n, pzas, obs,
                  c.pendiente, c.validado, c.parcial, c.no_surtir, c.revisar]);
  });

  resumen.push([], ["Parámetros guardados", `CPM: ${cfg.mCPM??"—"} meses · Stock: ${cfg.mStk??"—"} · Último almacén: ${cfg.alm||"—"}`]);

  const wb=XLSX.utils.book_new();
  const wsR=XLSX.utils.aoa_to_sheet(resumen);
  wsR["!cols"]=[{wch:10},{wch:38},{wch:17},{wch:15},{wch:15},{wch:11},{wch:10},{wch:9},{wch:11},{wch:9}];
  wsR["!merges"]=[{s:{r:0,c:0},e:{r:0,c:9}},{s:{r:1,c:0},e:{r:1,c:9}}];
  XLSX.utils.book_append_sheet(wb, wsR, "Resumen");

  const wsD=XLSX.utils.aoa_to_sheet(detalle);
  wsD["!cols"]=[{wch:10},{wch:12},{wch:46},{wch:7},{wch:16},{wch:13},{wch:10},{wch:12},{wch:40}];
  wsD["!autofilter"]={ref:`A1:I${detalle.length}`};
  wsD["!freeze"]={xSplit:0,ySplit:1};
  XLSX.utils.book_append_sheet(wb, wsD, "Detalle");

  const tag=new Date().toISOString().slice(0,10);
  XLSX.writeFile(wb, `Respaldo_OR_${tag}.xlsx`);
}

// Respaldo restaurable: JSON con todo lo guardado, para volver a cargarlo después.
function _orExportarRespaldoJSON(){
  const ors=_orTodasLasORs();
  if(!ors.length){ alert("No hay ninguna OR con avance guardado."); return; }
  const paquete={
    tipo:"respaldo_or_tx41", version:1,
    generado:new Date().toISOString(),
    config:_orCargarConfig(),
    ors:ors.map(o=>({alm:o.alm, datos:o.datos}))
  };
  const blob=new Blob([JSON.stringify(paquete,null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=`Respaldo_OR_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

function _orImportarRespaldo(){
  const inp=document.createElement("input");
  inp.type="file"; inp.accept=".json,application/json";
  inp.onchange=()=>{
    const f=inp.files&&inp.files[0]; if(!f) return;
    const fr=new FileReader();
    fr.onload=()=>{
      let p;
      try{ p=JSON.parse(fr.result); }
      catch(e){ alert("El archivo no es un JSON válido."); return; }
      if(!p || p.tipo!=="respaldo_or_tx41" || !Array.isArray(p.ors)){
        alert("Ese archivo no es un respaldo de Órdenes de Reabasto."); return;
      }

      const entrantes=p.ors.filter(o=>o.alm && o.datos && Object.keys(o.datos).length);
      if(!entrantes.length){ alert("El respaldo no contiene ninguna OR con datos."); return; }

      const actuales={}; _orTodasLasORs().forEach(o=>actuales[o.alm]=o.n);
      const choque=entrantes.filter(o=>actuales[o.alm]);
      const fecha=p.generado ? new Date(p.generado).toLocaleString("es-MX") : "sin fecha";
      const detalle=entrantes.map(o=>{
        const n=Object.keys(o.datos).length;
        return `  · ${o.alm} — ${n} partidas` + (actuales[o.alm] ? `  (aquí ya hay ${actuales[o.alm]})` : "");
      }).join("\n");

      let modo="reemplazar";
      if(choque.length){
        // Hay ORs que ya existen: hay que decidir qué pasa con ellas antes de tocar nada
        const r=prompt(
          `Respaldo del ${fecha}\n\n${detalle}\n\n` +
          `${choque.length} almacén(es) ya tienen avance en este navegador.\n\n` +
          `Escribe:\n` +
          `  R = reemplazar (se pierde lo que hay aquí)\n` +
          `  C = combinar (el respaldo gana en las partidas repetidas)\n` +
          `  cancelar = no hacer nada`, "C");
        if(r===null) return;
        const op=r.trim().toUpperCase();
        if(op==="R") modo="reemplazar";
        else if(op==="C") modo="combinar";
        else { alert("Restauración cancelada."); return; }
      } else {
        if(!confirm(`Respaldo del ${fecha}\n\n${detalle}\n\n¿Restaurar?`)) return;
      }

      let ok=0, partidas=0;
      try{
        entrantes.forEach(o=>{
          let datos=o.datos;
          if(modo==="combinar"){
            let previos={};
            try{ previos=JSON.parse(localStorage.getItem(`or_tx41_${o.alm}`)||"{}"); }catch(e){ previos={}; }
            datos=Object.assign({}, previos, o.datos);
          }
          localStorage.setItem(`or_tx41_${o.alm}`, JSON.stringify(datos));
          ok++; partidas+=Object.keys(o.datos).length;
        });
        if(p.config) localStorage.setItem(_OR_CFG_KEY, JSON.stringify(p.config));
      }catch(e){
        alert("No se pudo guardar todo el respaldo. Puede que el navegador esté sin espacio.\n\n"+e.message);
      }
      _orManual={}; orAlm=""; _orAreaSel="";
      alert(`Respaldo restaurado (${modo}): ${ok} almacén(es), ${partidas} partidas.`);
      modOR();
    };
    fr.onerror=()=>alert("No se pudo leer el archivo.");
    fr.readAsText(f);
  };
  inp.click();
}

function _orReiniciarTodas(){
  const ors=_orTodasLasORs();
  if(!ors.length){ alert("No hay ninguna OR con avance guardado."); return; }
  const total=_orTotalEditados();
  const lista=ors.map(o=>`  · ${o.alm} — ${o.n} partidas`).join("\n");
  if(!confirm(`Reiniciar TODAS las Órdenes de Reabasto?\n\n${lista}\n\nSe borrarán ${total} partidas editadas en ${ors.length} almacén(es).\nEsta acción no se puede deshacer.`)) return;
  if(!confirm("Última confirmación.\n\n¿Seguro que quieres borrar todo el avance de las ORs?\nSi aún no exportaste un respaldo, cancela y hazlo primero.")) return;
  try{
    ors.forEach(o=>localStorage.removeItem(`or_tx41_${o.alm}`));
    localStorage.removeItem(_OR_CFG_KEY);
  }catch(e){ alert("No se pudieron borrar todos los datos: "+e.message); }
  _orManual={}; orAlm=""; _orAreaSel="";
  alert(`Listo. Se reiniciaron ${ors.length} OR(s).`);
  modOR();
}

function _orMesesDisp(){ try{ return (window.consumosMensuales&&consumosMensuales.doc)? consumosMensuales.doc.periodo.meses.length : 0; }catch(e){ return 0; } }
function _orUmb(){ return (typeof txUmbralExc==="function")? txUmbralExc() : 3.5; }
function _orHintMeses(){
  const el=$("#orMCPMHint"); if(!el) return;
  const M=_orMesesDisp(); if(!M){ el.textContent=""; return; }
  const N=+$("#orMCPM")?.value||0;
  if(N>M){ el.style.color="#a12626"; el.textContent="Solo hay "+M+" meses cargados ("+consumosMensuales.periodoTxt().replace(/ \(.*/,"")+"). Se promedia con "+M+"."; }
  else { el.style.color=""; el.textContent="Disponibles: "+M+" ("+consumosMensuales.periodoTxt().replace(/ \(.*/,"")+")"; }
}
function consumosDisp(){ return DB.consumos ? Object.keys(DB.consumos).sort() : []; }

// ── Pantalla bienvenida OR ───────────────────────────────────────────────────
let _orAreaSel = "";  // área seleccionada desde el menú inicial

function modOR(){
  // El CPM siempre se propone con el máximo de meses cargados (se puede bajar a mano en el panel).
  try{ const _M=_orMesesDisp(); if(_M && window.TX_PARAMS) TX_PARAMS.mCPM=_M; }catch(e){}
  _orAreaSel = "";
  orAlm = "";
  _mostrarPaso1Alm();
}

// ── PASO 1: Selección de almacén ─────────────────────────────────────────────
// ── Almacenes usados recientemente / con más frecuencia (por navegador) ──
const _OR_USO_KEY = "or_alm_uso_v1";
function _orUsoLeer(){ try{ return JSON.parse(localStorage.getItem(_OR_USO_KEY)||"{}")||{}; }catch(e){ return {}; } }
function _orUsoRegistrar(alm){
  if(!alm) return;
  try{ const u=_orUsoLeer(); const r=u[alm]||{n:0,t:0}; r.n++; r.t=Date.now(); u[alm]=r; localStorage.setItem(_OR_USO_KEY,JSON.stringify(u)); }catch(e){}
}
function _orUsoLimpiar(){ try{ localStorage.removeItem(_OR_USO_KEY); }catch(e){} _mostrarPaso1Alm(); }
function _orUsoRelativo(t){
  const d=Math.floor((Date.now()-t)/86400000);
  if(d<=0) return "hoy"; if(d===1) return "ayer"; if(d<30) return "hace "+d+" días";
  const m=Math.floor(d/30); return "hace "+m+(m===1?" mes":" meses");
}
// Hasta 6: los 2 más usados + los más recientes, ordenados por último uso.
function _orRecientes(alms){
  const u=_orUsoLeer(), ok=new Set(alms);
  const lista=Object.keys(u).filter(a=>ok.has(a)&&u[a]&&u[a].t);
  if(!lista.length) return [];
  const rec=[...lista].sort((a,b)=>u[b].t-u[a].t);
  const frec=[...lista].sort((a,b)=>(u[b].n-u[a].n)||(u[b].t-u[a].t)).filter(a=>u[a].n>1).slice(0,2);
  const set=new Set([...frec]);
  for(const a of rec){ if(set.size>=6) break; set.add(a); }
  return [...set].sort((a,b)=>u[b].t-u[a].t);
}
function _tplPaso1Alm(alms){
  _orCss();
  var tarjetas = "";
  for(var i=0; i<alms.length; i++){
    var alm = alms[i];
    var avance = _orTieneAvance(alm);
    var sinDatos = !_orTieneDatos(alm);
    tarjetas +=
      "<button class=\"or-tile" + (avance?" prog":"") + (sinDatos?" off":"") + "\" data-alm=\"" + alm + "\" onclick=\"_orIrAreas('" + alm + "')\"" +
      (sinDatos ? " aria-disabled=\"true\" title=\"Sin existencias en el TOTAL cargado\"" : "") + " style=\"animation-delay:" + (Math.min(i,24)*14) + "ms\">" +
      (sinDatos ? "<span class=\"b\">Sin datos</span>" : (avance ? "<span class=\"b\">" + avance + " editados</span>" : "")) +
      "<span class=\"k\">" + alm + "</span>" +
      "<span class=\"n\">" + _orEsc(almName(alm)) + "</span></button>";
  }
  var recHtml = "";
  var recs = _orRecientes(alms.filter(_orTieneDatos)), uso = _orUsoLeer();
  if(recs.length){
    recHtml = "<div id=\"or-rec-wrap\"><div class=\"or-lab or-rec-lab\" style=\"margin-top:8px\"><span>Recientes</span><button type=\"button\" onclick=\"_orUsoLimpiar()\" title=\"Borrar el historial de este equipo\">Limpiar</button></div>" +
      "<div class=\"or-tiles or-rec\" style=\"margin-top:0\">";
    for(var j=0;j<recs.length;j++){
      var ra=recs[j], av=_orTieneAvance(ra), r=uso[ra];
      recHtml += "<button class=\"or-tile" + (av?" prog":"") + "\" data-alm=\"" + ra + "\" onclick=\"_orIrAreas('" + ra + "')\" style=\"animation-delay:" + (j*20) + "ms\">" +
        (av ? "<span class=\"b\">" + av + " editados</span>" : "") +
        "<span class=\"k\">" + ra + "</span>" +
        "<span class=\"n\">" + _orEsc(almName(ra)) + "</span>" +
        "<span class=\"u\">" + _orUsoRelativo(r.t) + (r.n>1?" · "+r.n+" veces":"") + "</span></button>";
    }
    recHtml += "</div></div>";
  }
  return (
    "<div class=\"or\"><div class=\"or-wrap\">" +
    "<div class=\"or-head\"><div class=\"or-eyebrow\">Sistema auxiliar · TX41</div>" +
    "<h1>Orden de Reabasto</h1>" +
    "<p>Telmex RNUM · " + _orEsc(almName(DIST())) + " · " + DIST() + (window.consumosMensuales&&consumosMensuales.doc?" · Consumos " + consumosMensuales.periodoTxt():"") + "</p></div>" +
    recHtml +
    "<div class=\"or-lab\" style=\"margin-top:" + (recHtml?"18":"8") + "px\">" + (recHtml?"Todos los almacenes":"¿Con qué almacén vas a trabajar?") + "</div>" +
    "<div class=\"or-search\">" + _orSearchSvg + "<input type=\"search\" id=\"or-alm-search\" placeholder=\"Buscar almacén por clave o nombre\" autocomplete=\"off\" oninput=\"_filtrarAlmMenu(this.value)\"></div>" +
    "<div id=\"or-alm-grid\" class=\"or-tiles\">" + tarjetas + "</div>" +
    _tplOrHerramientas() +
    "</div></div>"
  );
}

// Barra de respaldo / reinicio global.
// Se dibuja SIEMPRE: aunque no haya avance, hay que poder restaurar un respaldo.
function _tplOrHerramientas(){
  var ors   = _orTodasLasORs();
  var hay   = ors.length > 0;
  var total = _orTotalEditados();
  var btn = function(txt, fn, cls){ return "<button class=\"or-btn " + (cls||"") + "\" onclick=\"" + fn + "\">" + txt + "</button>"; };
  var cuerpo;
  if(hay){
    var chips = ors.map(function(o){ return "<span>" + o.alm + " · " + o.n + "</span>"; }).join("");
    cuerpo =
      "<div class=\"or-chipsr\">" + chips + "</div>" +
      "<p>" + total + " partidas editadas en " + ors.length + " almacén(es), guardadas solo en este navegador.</p>" +
      "<div class=\"or-btns\">" +
      btn("⇩ Respaldo en Excel", "_orExportarRespaldo()") +
      btn("⇩ Respaldo restaurable", "_orExportarRespaldoJSON()") +
      btn("⇧ Restaurar respaldo", "_orImportarRespaldo()") +
      btn("Reiniciar todas las ORs", "_orReiniciarTodas()", "dng") +
      "</div>";
  } else {
    cuerpo =
      "<p>No hay avance guardado en este navegador. Si traes un respaldo en JSON, puedes cargarlo aquí.</p>" +
      "<div class=\"or-btns\">" + btn("⇧ Restaurar respaldo", "_orImportarRespaldo()") + "</div>";
  }
  return "<div class=\"or-tools\"><h3>" + (hay ? "Avance guardado" : "Respaldos") + "</h3>" + cuerpo + "</div>";
}

function _orIrAreas(alm){
  if(!_orTieneDatos(alm)){ _orSinDatos(alm); return; }
  (window.conCarga||((f)=>f()))(()=>_mostrarBienvenidaOR(alm), "Preparando datos para OR", alm+" · "+almName(alm)); }
function _mostrarPaso1Alm(){
  const alms = consumosDisp();
  $("#moduleView").innerHTML = _tplPaso1Alm(alms);
  if(!/Mobi|Android/i.test(navigator.userAgent||"")){ const i=$("#or-alm-search"); if(i) i.focus(); }
}

function _orAreaTieneAvance(area){
  // Verifica si hay entradas en _orManual para materiales de esta área
  return Object.keys(_orManual).some(key => {
    const cat = key.split("|")[1];
    if(!cat) return false;
    const m = mat(cat);
    const areaM = m?.area || "Sin clasificar";
    return !area || areaM === area;
  });
}

function _filtrarAlmMenu(q){
  const q2 = q.toLowerCase();
  const rw = document.getElementById("or-rec-wrap"); if(rw) rw.style.display = q2 ? "none" : "";
  document.querySelectorAll("#or-alm-grid button[data-alm]").forEach(btn => {
    const alm  = btn.dataset.alm.toLowerCase();
    const nom  = almName(btn.dataset.alm).toLowerCase();
    btn.style.display = (!q2 || alm.includes(q2) || nom.includes(q2)) ? "" : "none";
  });
}

// ── PASO 2: Selección de área ─────────────────────────────────────────────────
function _mostrarBienvenidaOR(almSeleccionado){
  _orCss();
  if(almSeleccionado && !_orTieneDatos(almSeleccionado)){ _orSinDatos(almSeleccionado); return; }
  if(almSeleccionado){ orAlm = almSeleccionado; _orUsoRegistrar(almSeleccionado); }
  _orCargar();

  const cons    = DB.consumos?.[orAlm] || {};
  const criticos= DB.criticos || [];
  const todos   = new Set([...Object.keys(cons), ...criticos]);

  var areasList = AREAS.concat(["Sin clasificar"]);
  var areasHtml = "";
  for(var ai=0; ai<areasList.length; ai++){
    var area = areasList[ai];
    var nMats = 0;
    todos.forEach(function(cat){
      var info = mat(cat);
      var a = info.area || "Sin clasificar";
      if(a === area) nMats++;
    });
    var enProg = _orAreaTieneAvance(area);
    var areaEsc = area.replace(/'/g, "&#39;");
    areasHtml +=
      "<button class=\"or-area\" onclick=\"_iniciarOR('" + areaEsc + "')\" style=\"animation-delay:" + (ai*35) + "ms\">" +
      "<span class=\"ic\"><svg viewBox=\"0 0 24 24\">" + (OR_ICON[area]||OR_ICON.Baja) + "</svg></span>" +
      "<span><div class=\"an\">" + area + "</div><div class=\"am\">" + nMats + " materiales</div></span>" +
      (enProg ? "<span class=\"b\">En progreso</span>" : "<span></span>") +
      "</button>";
  }
  areasHtml +=
    "<button class=\"or-area all\" onclick=\"_iniciarOR('')\" style=\"animation-delay:" + (areasList.length*35) + "ms\">" +
    "<span class=\"ic\"><svg viewBox=\"0 0 24 24\">" + OR_ICON.Todas + "</svg></span>" +
    "<span><div class=\"an\">Todas las áreas</div><div class=\"am\">Vista completa</div></span><span></span></button>";

  $("#moduleView").innerHTML =
    "<div class=\"or\"><div class=\"or-wrap\">" +
    "<div class=\"or-crumb\"><button onclick=\"_mostrarPaso1Alm()\">‹ Almacenes</button><span class=\"sep\">/</span><b>" + orAlm + "</b></div>" +
    "<div class=\"or-head\"><div class=\"or-eyebrow\">Orden de Reabasto</div>" +
    "<h1>" + _orEsc(almName(orAlm)) + "</h1>" +
    "<p>" + orAlm + " · Telmex RNUM · " + _orEsc(almName(DIST())) + "</p></div>" +
    "<div class=\"or-lab\" style=\"margin-top:4px\">¿Qué área quieres trabajar?</div>" +
    "<div class=\"or-areas\">" + areasHtml + "</div>" +
    "<div style=\"margin-top:18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap\">" +
    "<button class=\"or-btn\" onclick=\"_orReporteDetallado()\" title=\"No necesitas abrir ningún área\">📑 Reporte de cálculo (todas las áreas)</button>" +
    "<span style=\"font-size:12px;color:var(--or-mut,#64748b)\">Excel para trabajar con el almacén: datos, fórmulas, fuentes y columnas para su solicitud. Incluye tus X Surtir y observaciones guardados.</span></div>" +
    "</div></div>";
}

function _tplCargandoOR(area){
  return "<div class=\"or\"><div class=\"or-wrap\">" +
    "<div class=\"or-crumb\"><span style=\"padding:3px 7px\">‹ Áreas</span><span class=\"sep\">/</span><b>" + _orEsc(orAlm) + "</b></div>" +
    "<div class=\"or-load\" role=\"status\" aria-live=\"polite\"><span class=\"or-spin\" aria-hidden=\"true\"></span>" +
    "<div class=\"t\">Preparando datos para OR</div>" +
    "<div class=\"s\">" + _orEsc(almName(orAlm)) + " · " + (area ? _orEsc(area) : "Todas las áreas") + "</div>" +
    "<div class=\"or-skel\"><i></i><i></i><i></i><i></i></div></div></div></div>";
}
function _iniciarOR(area){
  _orAreaSel = area;
  _orCss();
  // 1) pinta la pantalla de carga; 2) en el siguiente cuadro hace el cálculo pesado
  $("#moduleView").innerHTML = _tplCargandoOR(area);
  window.scrollTo(0,0);
  requestAnimationFrame(()=>setTimeout(()=>{ try{ _modORPanel(); }catch(e){ console.error(e); $("#moduleView").innerHTML="<div class=\"panel\"><div class=\"soon\"><p>No se pudo abrir la OR: "+_orEsc(e.message||e)+"</p></div></div>"; } },30));
}

function _tplPanelOR(orAlm, mCPM, mStk, areaSel){
  _orCss();
  var chip=function(id,txt){ return "<label class=\"or-chip\"><input type=\"checkbox\" id=\""+id+"\"><span>"+txt+"</span></label>"; };
  return (
    "<div class=\"or\">" +
    "<div class=\"or-crumb\">" +
    "<button onclick=\"_mostrarPaso1Alm()\">‹ Almacenes</button><span class=\"sep\">/</span>" +
    "<button onclick=\"_mostrarBienvenidaOR()\">‹ Áreas</button><span class=\"sep\">/</span>" +
    "<b>" + orAlm + " · " + _orEsc(almName(orAlm)) + "</b>" +
    "<span class=\"sp\">" +
    "<button class=\"or-btn dng\" onclick=\"_orReiniciar()\">↺ Reiniciar</button>" +
    "<button class=\"or-btn\" onclick=\"if(typeof ngcPanel==='function')ngcPanel()\">🏷 Correcciones NG</button>" +
    "</span></div>" +
    "<div class=\"or-bar\">" +
    "<div class=\"or-field\"><span>CPM (meses)</span><input class=\"or-in\" type=\"number\" id=\"orMCPM\" value=\"" + mCPM + "\" min=\"1\" max=\"" + (_orMesesDisp()||24) + "\" step=\"1\"><small id=\"orMCPMHint\" style=\"font-size:11px;color:var(--or-mut);line-height:1.3\"></small></div>" +
    "<div class=\"or-field\"><span>Stock obj.</span><input class=\"or-in\" type=\"number\" id=\"orMS\" value=\"" + mStk + "\" min=\"0.5\" max=\"12\" step=\"0.5\"></div>" +
    "<span class=\"or-areatag\">Área: " + (areaSel || "Todas") + "</span>" +
    "<div class=\"or-search\">" + _orSearchSvg + "<input type=\"search\" id=\"orSearch\" placeholder=\"Buscar catálogo o descripción\" autocomplete=\"off\"></div>" +
    "</div>" +
    "<div class=\"or-chips\">" +
    chip("orSolo","Solo Calc. surtir &gt; 0") + chip("orSoloX","Solo X Surtir &gt; 0") + chip("orExced","Solo excedentes") + chip("orSoloD041","Con existencia D041") +
    "<select class=\"or-sel\" id=\"orEstadoFiltro\"><option value=\"\">Todos los estados</option>" +
    Object.keys(ESTADOS_OR).map(k=>`<option value="${k}">${ESTADOS_OR[k].label}</option>`).join("") + "</select>" +
    "<span class=\"or-end\">" +
    "<button class=\"or-btn\" onclick=\"_orAbrirSolicitud()\">📋 Solicitud de correo</button>" +
    "<button class=\"or-btn\" id=\"orExportRep\" title=\"Excel con TODAS las áreas: datos, fórmulas y fuentes de cada cálculo, con tus X Surtir y observaciones\">📑 Reporte de cálculo</button>" +
    "<button class=\"or-btn\" id=\"orExportExc\" title=\"Excel solo con los catálogos en excedente (existencia mayor a " + _orUmb() + " meses de consumo)\">⇩ Excedentes</button>" +
    "<button class=\"or-btn pri\" id=\"orExport\">⇩ Exportar OR</button>" +
    "</span></div>" +
    "<div class=\"or-sum\"><span id=\"orResumen\"></span>" +
    "<span>CPM = consumo ÷ meses · Calc. surtir = (meses stock × CPM) − existencia aux · <b>X Surtir</b> editable</span></div>" +
    "<div class=\"or-main\">" +
    "<div id=\"orNGSidebar\" class=\"or-side\">" +
    "<div class=\"or-side-h\"><b>Grupos</b><span>" +
    "<button onclick=\"_orNGTodos(true)\" title=\"Marcar todos\">✓ Todos</button>" +
    "<button class=\"m\" onclick=\"_orNGTodos(false)\" title=\"Desmarcar todos\">× Ninguno</button></span></div>" +
    "<div class=\"or-side-s\">" +
    "<button class=\"solo\" onclick=\"_orNGSoloSinSustituto()\" title=\"Marcar solo el grupo SIN SUSTITUTO\">⚖ Solo sin sustituto</button>" +
    "<input type=\"search\" id=\"orNGSearch\" placeholder=\"Buscar grupo…\" oninput=\"_orNGFiltrar(this.value)\" autocomplete=\"off\">" +
    "</div>" +
    "<div id=\"orNGList\" style=\"padding:0 4px 8px;flex:1;overflow-y:auto\"></div>" +
    "</div>" +
    "<div id=\"orNGToggleWrap\" style=\"display:none;margin-bottom:8px;width:100%\">" +
    "<button class=\"or-btn\" style=\"width:100%;height:38px;text-align:left\" onclick=\"_orNGToggleMobile()\">▼ Filtrar por grupo (NG)</button>" +
    "<div id=\"orNGMobileControles\" style=\"display:none;background:white;border-left:1px solid var(--line);" +
    "border-right:1px solid var(--line);display:flex;gap:10px;align-items:center;padding:6px 10px\">" +
    "<button onclick=\"_orNGTodos(true)\" style=\"border:none;background:none;cursor:pointer;font-size:11px;" +
    "color:var(--primary);font-family:inherit;padding:0\">✓ Todos</button>" +
    "<span style=\"color:var(--line)\">|</span>" +
    "<button onclick=\"_orNGTodos(false)\" style=\"border:none;background:none;cursor:pointer;font-size:11px;" +
    "color:var(--muted);font-family:inherit;padding:0\">× Ninguno</button>" +
    "<span style=\"color:var(--line)\">|</span>" +
    "<button onclick=\"_orNGSoloSinSustituto()\" style=\"border:none;background:none;cursor:pointer;font-size:11px;" +
    "font-weight:700;color:var(--primary);font-family:inherit;padding:0\">⚖ Solo sin sustituto</button>" +
    "</div>" +
    "<div id=\"orNGMobilePanel\" style=\"display:none;background:white;border:1px solid var(--line);" +
    "border-radius:0 0 10px 10px;padding:8px 4px;max-height:200px;overflow-y:auto\"></div>" +
    "</div>" +
    "<div style=\"flex:1;min-width:0\">" +
    "<div id=\"orBandaNG\"></div>" +
    "<div class=\"or-card\"><div class=\"or-card-h\">" +
    "<h2 id=\"orTitle\"></h2><span class=\"or-pill\" id=\"orCount\"></span></div>" +
    "<div style=\"overflow-x:auto\"><table id=\"orTable\" style=\"min-width:1100px\"></table></div>" +
    "</div></div></div></div>" +
    "<style>@media(max-width:768px){#orNGSidebar{display:none!important}#orNGToggleWrap{display:block!important}}</style>"
  );
}

function _modORPanel(){
  // Cargar avance guardado del almacén actual
  _orCargar();
  const hayAvance = Object.keys(_orManual).length > 0;
  const alms=consumosDisp();
  if(!alms.length){
    $("#moduleView").innerHTML="<div class=\"panel\"><div class=\"soon\">" +
      "<h2>Orden de Reabasto</h2>" +
      "<p>Aun no hay archivos de consumo cargados.</p>" +
      "<p>Ve a <b>Configuracion &rarr; Archivos de consumo</b>, sube el export de consumo (ej. <b>TX8A</b>) y publica.</p>" +
      "</div></div>";
    return;
  }
  // Respetar orAlm elegido en el menú; solo usar fallback si no hay ninguno
  if(!orAlm) orAlm = alms[0];
  const m=DB.meta, mCPM=(typeof txCpmMeses==="function")?txCpmMeses((window.TX_PARAMS&&TX_PARAMS.mCPM)||m?.meses_cpm||6):(m?.meses_cpm||6), mStk=(window.TX_PARAMS&&TX_PARAMS.mStk)||m?.meses_stock||1.5;

  $("#moduleView").innerHTML = _tplPanelOR(orAlm, mCPM, mStk, _orAreaSel);

  const _orSync=()=>{
    const c=$("#orMCPM"), st=$("#orMS");
    if(c && c.value!==""){ const t=_orCpmN(); if(String(t)!==String(parseInt(c.value))) c.value=t; if(window.TX_PARAMS) TX_PARAMS.mCPM=t; }
    if(st && st.value!=="" && window.TX_PARAMS) TX_PARAMS.mStk=_orStkN();
    _orHintMeses(); pintarOR();
  };
  ["orMCPM","orMS"].forEach(id=>{ const el=$("#"+id); el.oninput=_orSync; el.onchange=()=>{ const t=$("#orMCPM"), s2=$("#orMS"); if(el===t) t.value=_orCpmN(); else s2.value=_orStkN(); _orSync(); }; });
  _orHintMeses();
  const orSearchEl=$("#orSearch"); if(orSearchEl){ let _orT=null; orSearchEl.oninput=()=>{ clearTimeout(_orT); _orT=setTimeout(()=>{ _actualizarNGOpts(); _orAnim=false; pintarOR(); _orAnim=true; },180); }; }
  ["orSolo","orSoloX","orExced","orSoloD041","orEstadoFiltro"].forEach(id=>{ const el=$("#"+id); if(el) el.onchange=pintarOR; });
  $("#orExport").onclick=_mostrarResumenOR;
  const bExc=$("#orExportExc"); if(bExc) bExc.onclick=_orExportarExcedentes;
  const bRep=$("#orExportRep"); if(bRep) bRep.onclick=_orReporteDetallado;

  // Autocomplete nombre genérico — filtra por área activa
  function _actualizarNGOpts(){
    const fArea=_orAreaSel||"";
    const ngsActivos=new Set();
    for(const cat of Object.keys(DB.materiales||{})){
      const info=mat(cat);
      const area=info.area||"Sin clasificar";
      if(fArea && area!==fArea) continue;
      const ng=ngDe(cat);
      ngsActivos.add(ng||"SIN SUSTITUTO");
    }
  }
  _actualizarNGOpts();
  _orNGIniciado = false;
  setTimeout(_orNGRender, 100);

  pintarOR();
}

function _orReiniciar(){
  const n = Object.keys(_orManual).length;
  if(n === 0){ alert("No hay datos editados que reiniciar."); return; }
  if(!confirm("Reiniciar la OR de " + almName(orAlm) + "? Se borraran " + n + " valores editados. Esta accion no se puede deshacer.")) return;
  _orManual = {};
  _orLimpiarLS();
  pintarOR();
}

// Sidebar NG
let _orNGSeleccionados = new Set();
let _orNGIniciado = false;

function _orNGRender(){
  var fArea = _orAreaSel || "";
  var ngs = new Set();
  var cats = Object.keys(DB.materiales || {});
  for(var i=0; i<cats.length; i++){
    var cat = cats[i];
    var info = mat(cat);
    var area = info.area || "Sin clasificar";
    if(fArea && area !== fArea) continue;
    ngs.add(ngDe(cat) || "SIN SUSTITUTO");
  }
  var lista = Array.from(ngs).sort();
  if(!_orNGIniciado){
    _orNGSeleccionados = new Set(lista);
    _orNGIniciado = true;
  }

  // ¿Qué nombres genéricos necesitan atención? Se suma el calc.surtir de todos los
  // catálogos del grupo (son sustitutos entre sí) y se marca si esa sumatoria es > 0,
  // en vez de marcar por un catálogo individual aislado.
  var necesitaMaterial = new Set();
  var todasFilas = calcularOR();
  var sumaCalcPorNG = {};
  for(var k=0; k<todasFilas.length; k++){
    var fr = todasFilas[k];
    if(fArea && fr.area !== fArea) continue;
    var ngKey = fr.ng || "SIN SUSTITUTO";
    sumaCalcPorNG[ngKey] = (sumaCalcPorNG[ngKey] || 0) + fr.calcSurtir;
  }
  for(var ngKey in sumaCalcPorNG){
    if(sumaCalcPorNG[ngKey] > 0) necesitaMaterial.add(ngKey);
  }

  // De los que necesitan surtido, ¿cuáles no tienen NADA de existencia en D041 en ninguno de sus
  // sustitutos? Esos, aunque se marquen y se necesiten, no se van a poder atender ahorita.
  var sumaExDPorNG = {};
  for(var k2=0; k2<todasFilas.length; k2++){
    var fr2 = todasFilas[k2];
    if(fArea && fr2.area !== fArea) continue;
    var ngKey2 = fr2.ng || "SIN SUSTITUTO";
    if(ngKey2 === "SIN SUSTITUTO") continue; // no es un grupo real de sustitutos, no aplica
    sumaExDPorNG[ngKey2] = (sumaExDPorNG[ngKey2] || 0) + fr2.exD;
  }
  var sinExistenciaGrupo = new Set();
  necesitaMaterial.forEach(function(ng){
    if(ng !== "SIN SUSTITUTO" && (sumaExDPorNG[ng] || 0) <= 0) sinExistenciaGrupo.add(ng);
  });

  // Los que necesitan surtido van primero, para no tener que buscarlos entre los demás
  lista.sort(function(a,b){
    var na=necesitaMaterial.has(a), nb=necesitaMaterial.has(b);
    if(na!==nb) return na?-1:1;
    return a.localeCompare(b);
  });

  function pintar(containerId){
    var el = document.getElementById(containerId);
    if(!el) return;
    el.innerHTML = "";
    for(var j=0; j<lista.length; j++){
      var ng = lista[j];
      var necesita = necesitaMaterial.has(ng);
      var sinExistencia = sinExistenciaGrupo.has(ng);

      var label = document.createElement("label");
      label.style.display = "flex";
      label.style.alignItems = "center";
      label.style.gap = "6px";
      label.style.padding = "5px 10px";
      label.style.cursor = "pointer";
      label.style.borderRadius = "7px";
      label.style.fontSize = "12px";
      if(necesita){
        label.style.background = sinExistencia ? "#fde8e8" : "#fff1e6";
        label.style.borderLeft = "3px solid " + (sinExistencia ? "#dc2626" : "#e8590c");
      }

      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = _orNGSeleccionados.has(ng);
      input.setAttribute("data-ng", ng);
      input.style.accentColor = "var(--primary)";
      input.style.width = "14px";
      input.style.height = "14px";
      input.addEventListener("change", function(){ _orNGCambio(this); });

      var span = document.createElement("span");
      span.textContent = ng;
      if(necesita){ span.style.fontWeight = "700"; span.style.color = sinExistencia ? "#a11" : "#a8390f"; }

      label.appendChild(input);
      label.appendChild(span);
      if(sinExistencia){
        var dot2 = document.createElement("span");
        dot2.textContent = "🚫";
        dot2.title = "Se necesita, pero D041 no tiene existencia en ningún sustituto de este grupo";
        dot2.style.fontSize = "10px";
        dot2.style.marginLeft = "auto";
        label.appendChild(dot2);
      } else if(necesita){
        var dot = document.createElement("span");
        dot.textContent = "●";
        dot.title = "Tiene material por surtir";
        dot.style.color = "#e8590c";
        dot.style.fontSize = "9px";
        dot.style.marginLeft = "auto";
        label.appendChild(dot);
      }
      el.appendChild(label);
    }
  }

  pintar("orNGList");
  pintar("orNGMobilePanel");
}

function _orNGCambio(chk){
  var ng = chk.getAttribute("data-ng");
  var all = document.querySelectorAll('input[data-ng="' + ng.replace(/"/g, '\\"') + '"]');
  for(var i=0; i<all.length; i++){ all[i].checked = chk.checked; }
  if(chk.checked) _orNGSeleccionados.add(ng);
  else _orNGSeleccionados.delete(ng);
  pintarOR();
}

function _orNGTodos(marcar){
  var fArea = _orAreaSel || "";
  var ngs = new Set();
  var cats = Object.keys(DB.materiales || {});
  for(var i=0; i<cats.length; i++){
    var cat = cats[i];
    var info = mat(cat);
    var area = info.area || "Sin clasificar";
    if(fArea && area !== fArea) continue;
    ngs.add(ngDe(cat) || "SIN SUSTITUTO");
  }
  if(marcar) _orNGSeleccionados = new Set(Array.from(ngs));
  else _orNGSeleccionados = new Set();
  _orNGRender();
  pintarOR();
}

// Atajo: deja marcado solo el grupo "SIN SUSTITUTO" (catálogos que no tienen sustitutos entre sí).
// Reemplaza la selección actual — no hace falta desmarcar todo primero y luego buscarlo.
function _orNGSoloSinSustituto(){
  _orNGSeleccionados = new Set(["SIN SUSTITUTO"]);
  _orNGRender();
  pintarOR();
}

function _orNGFiltrar(q){
  var qn = (q || "").toLowerCase();
  var labels = document.querySelectorAll("#orNGList label, #orNGMobilePanel label");
  for(var i=0; i<labels.length; i++){
    var lbl = labels[i];
    var input = lbl.querySelector("input[data-ng]");
    var ng = input ? (input.getAttribute("data-ng") || "") : "";
    var match = !qn || ng.toLowerCase().includes(qn);
    lbl.style.display = match ? "flex" : "none";
  }
}

function _orNGToggleMobile(){
  var panel = document.getElementById("orNGMobilePanel");
  var controles = document.getElementById("orNGMobileControles");
  var btn = document.querySelector("#orNGToggleWrap button");
  if(!panel) return;
  var open = panel.style.display === "none";
  panel.style.display = open ? "block" : "none";
  if(controles) controles.style.display = open ? "flex" : "none";
  if(btn) btn.textContent = (open ? "▲" : "▼") + " Filtrar por grupo (NG)";
}

// Parámetros de la pantalla, leídos UNA vez por cálculo (antes se leían del DOM por cada fila).
// CPM y stock objetivo leídos de pantalla, con tope: el CPM nunca excede los meses cargados.
function _orCpmN(){ const v=$("#orMCPM")?.value; return (typeof txCpmMeses==="function")? txCpmMeses(v||(window.TX_PARAMS&&TX_PARAMS.mCPM)||_orMesesDisp()||6) : Math.max(1,+v||6); }
function _orStkN(){ const v=$("#orMS")?.value; return (typeof txStkMeses==="function")? txStkMeses(v||(window.TX_PARAMS&&TX_PARAMS.mStk)||1.5) : Math.max(0.1,+v||1.5); }
function _orParams(orAlmParam){
  return { alm:orAlmParam||orAlm, D:DIST(),
           mCPM:_orCpmN(), mStk:_orStkN() };
}
function _orCalcFila(cat, orAlmParam, P){
  P = P || _orParams(orAlmParam);
  const alm=P.alm, D=P.D, mCPM=P.mCPM, mStk=P.mStk;
  const cons=DB.consumos?.[alm]||{};
  const _cv = (typeof consumoVentana==="function") ? consumoVentana(alm,cat,mCPM) : null;
  const consumo = (_cv!==null) ? _cv : (cons[cat] || 0);
  const info=mat(cat), ng=ngDe(cat)||"SIN SUSTITUTO";
  const cpm=consumo/mCPM;
  const exAux=(DB.existencias?.[cat]?.[alm])||0;
  const exD=(DB.existencias?.[cat]?.[D])||0;
  const calcSurtir=mStk*cpm-exAux;
  const man=_orManual[alm+"|"+cat]||{};
  const esSinSust=ng==="SIN SUSTITUTO";
  const sugerido=esSinSust ? Math.max(0,Math.min(Math.round(calcSurtir),exD)) : 0;
  const xsurtir=man.xs!=null ? man.xs : sugerido;
  const mdInv=cpm>0?exAux/cpm:null;
  const excedente=(_orUmb()*cpm-exAux)<0;
  // El faltante se calcula EN VIVO contra el pedido guardado — si luego se sube el X Surtir a mano
  // (o con otra solicitud) y ya cubre lo pedido, la marca desaparece sola, sin tener que reprocesar nada.
  const faltanteSolicitud=man.pedidoSolicitud!=null ? Math.max(0,man.pedidoSolicitud-xsurtir) : 0;
  return {cat,desc:info.desc,um:info.um,area:info.area||"Sin clasificar",ng,consumo,cpm,exAux,exD,calcSurtir,xsurtir,mdInv,excedente,
          obs:man.obs||"",estado:man.estado||"pendiente",faltanteSolicitud,agregadoSolicitud:man.agregadoSolicitud||0};
}

function calcularOR(){
  const P=_orParams(), cats=Object.keys(DB.materiales||{}), out=new Array(cats.length);
  for(let i=0;i<cats.length;i++) out[i]=_orCalcFila(cats[i],null,P);
  return out;
}

function filasOR(){
  const q=($("#orSearch")?.value||"").trim().toLowerCase();
  const fArea=_orAreaSel||"";

  const soloCal=$("#orSolo")?.checked;
  const soloX=$("#orSoloX")?.checked;
  const soloExc=$("#orExced")?.checked;
  const fEstado=$("#orEstadoFiltro")?.value||"";

  const soloD=!!$("#orSoloD041")?.checked, ngSel=_orNGSeleccionados, hayNG=ngSel.size>0;
  let rows=calcularOR().filter(r=>{
    if(q && !(r.cat.toLowerCase().includes(q)||(r.desc||"").toLowerCase().includes(q))) return false;
    if(fArea && r.area!==fArea) return false;
    // Filtro sidebar NG — si hay selección parcial, filtrar
    if(hayNG && !ngSel.has(r.ng)) return false;

    if(soloCal && r.calcSurtir<=0) return false;
    if(soloX && r.xsurtir<=0) return false;
    if(soloExc && !r.excedente) return false;
    if(fEstado && r.estado!==fEstado) return false;
    if(soloD && (r.exD||0) <= 0) return false;
    return true;
  });

  // Punto 2: orden por defecto catálogo asc; respeta el sort manual si el usuario cambió columna
  const c=orSort.col, k=orSort.dir;
  const numCols=["consumo","cpm","exAux","exD","calcSurtir","xsurtir","mdInv"];
  rows.sort((a,b)=> numCols.includes(c)?((a[c]??-1)-(b[c]??-1))*k:String(a[c]||"").localeCompare(String(b[c]||""))*k);
  return rows;
}

// ── Exportar solo excedentes (existencia > umbral de excedente en meses de consumo). Respeta Área y grupos NG elegidos;
//    ignora los chips, el estado y la búsqueda para no devolver un archivo vacío por un filtro olvidado.
function _orFilasExcedentes(){
  const fArea=_orAreaSel||"", ngSel=_orNGSeleccionados, hayNG=ngSel.size>0;
  return calcularOR().filter(r=>{
    if(!r.excedente) return false;
    if(fArea && r.area!==fArea) return false;
    if(hayNG && !ngSel.has(r.ng)) return false;
    return r.exAux>0;
  }).map(r=>({...r, exceso: r.exAux-_orUmb()*r.cpm}))
    .sort((a,b)=>b.exceso-a.exceso);
}
function _orExportarExcedentes(){
  if(typeof XLSX==="undefined"){ alert("No se pudo cargar el generador de Excel."); return; }
  const rows=_orFilasExcedentes();
  const alm=orAlm, nom=almName(alm);
  if(!rows.length){ alert("No hay excedentes en "+alm+(_orAreaSel?" ("+_orAreaSel+")":"")+" con los grupos seleccionados."); return; }
  const mCPM=_orCpmN();
  const hoy=new Date().toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"});
  const totExceso=rows.reduce((s,r)=>s+r.exceso,0);
  const enc=["Catálogo","Descripción","UM","Área","Nombre genérico","Consumo","CPM","Exist. "+alm,"Meses de inventario","Excedente (pzas)","Exist. D041"];
  const aoa=[
    [`Excedentes · ${alm} · ${nom}`],
    [`Fecha: ${hoy}   ·   Área: ${_orAreaSel||"Todas"}   ·   CPM ${mCPM} meses   ·   ${rows.length} catálogos`],
    [`Excedente = existencia mayor a ${_orUmb()} meses de consumo (${_orUmb()} × CPM). Excedente (pzas) = existencia − ${_orUmb()} × CPM. Sin consumo: todo se considera excedente.`],
    [],
    enc,
    ...rows.map(r=>[r.cat,r.desc||"",r.um||"",r.area,r.ng==="SIN SUSTITUTO"?"":r.ng,
      Math.round(r.consumo*100)/100, Math.round(r.cpm*100)/100, r.exAux,
      r.cpm>0?Math.round(r.exAux/r.cpm*10)/10:"S/C", Math.round(r.exceso*10)/10, r.exD||0])
  ];
  const n0=5+1; // primera fila de datos (1-based): encabezado en fila 5
  aoa.push([],["","","","","","","","","Total excedente (pzas)",{t:"n",f:`SUM(J${n0}:J${n0+rows.length-1})`,v:Math.round(totExceso*10)/10}]);
  const ws=XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"]=[{wch:12},{wch:46},{wch:7},{wch:16},{wch:22},{wch:11},{wch:10},{wch:12},{wch:12},{wch:14},{wch:12}];
  ws["!merges"]=[{s:{r:0,c:0},e:{r:0,c:10}},{s:{r:1,c:0},e:{r:1,c:10}},{s:{r:2,c:0},e:{r:2,c:10}}];
  ws["!autofilter"]={ref:`A5:K${5+rows.length}`};
  ws["!freeze"]={xSplit:0,ySplit:5};
  const wb=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb,ws,"Excedentes");
  XLSX.writeFile(wb,`Excedentes_${alm}${_orAreaSel?"_"+_orLetrasArea([_orAreaSel]):""}_${new Date().toISOString().slice(0,10)}.xlsx`);
}

const fmt1=n=>n==null?"S/C":(Math.round(n*10)/10).toLocaleString("es-MX");

let _orAnim=true;
function pintarOR(){
  const rows=filasOR();
  const nNec=rows.filter(r=>r.calcSurtir>0.5).length;
  const totalX=rows.reduce((s,r)=>s+r.xsurtir,0);
  $("#orTitle").innerHTML=`OR · ${orAlm} · ${almName(orAlm)}`;
  $("#orCount").textContent=`${rows.length} catálogos`;
  const conteoEstados={};
  rows.forEach(r=>{ conteoEstados[r.estado]=(conteoEstados[r.estado]||0)+1; });
  const resumenEstados=Object.keys(ESTADOS_OR)
    .filter(k=>conteoEstados[k])
    .map(k=>`<span style="color:${ESTADOS_OR[k].color};font-weight:700">${conteoEstados[k]} ${ESTADOS_OR[k].label.toLowerCase()}</span>`)
    .join(" · ");
  $("#orResumen").innerHTML=`${nNec} a surtir · Total X surtir: ${nfmt(totalX)}` + (resumenEstados?` · ${resumenEstados}`:"");

  // Punto 4: sumatoria por nombre genérico — siempre actualizar el contenedor fijo
  const sumNG={};
  rows.forEach(r=>{
    if(r.ng==="SIN SUSTITUTO") return;
    if(!sumNG[r.ng]) sumNG[r.ng]={calc:0,xs:0,cats:[]};
    sumNG[r.ng].calc+=r.calcSurtir;
    sumNG[r.ng].xs+=r.xsurtir;
    sumNG[r.ng].cats.push(r.cat);
  });
  const bandaEl=$("#orBandaNG");
  const ngsActivos=Object.keys(sumNG);
  if(bandaEl){
    if(ngsActivos.length){
      bandaEl.style.display="";
      bandaEl.innerHTML=_htmlBandaNG(sumNG, false); // cerrada por defecto
    } else {
      bandaEl.style.display="none";
      bandaEl.innerHTML="";
    }
  }

  const thEx=`class="r or-thaux"`;
  const thExD=`class="r or-thd"`;
  $("#orTable").innerHTML=`
  <colgroup>
    <col style="width:85px"><col style="width:190px"><col style="width:95px">
    <col style="width:115px"><col style="width:46px"><col style="width:65px">
    <col style="width:58px"><col style="width:52px"><col style="width:86px">
    <col style="width:86px"><col style="width:85px"><col style="width:86px">
    <col style="width:55px"><col>
  </colgroup>
  <thead><tr>
    <th data-c="cat">Catálogo</th><th data-c="desc">Descripción</th>
    <th data-c="area">Área</th><th data-c="ng">Nombre genérico</th><th>UM</th>
    <th class="r" data-c="consumo">Consumo</th><th class="r" data-c="cpm">CPM</th>
    <th class="r" data-c="mdInv">mdInv</th>
    <th data-c="exAux" ${thEx}>Exist. ${orAlm}</th>
    <th data-c="exD" ${thExD}>Exist. D041</th>
    <th class="r" data-c="calcSurtir">Cálc. surtir</th>
    <th class="r or-thx" data-c="xsurtir">X Surtir</th>
    <th>Exced.</th><th>Observaciones</th>
  </tr></thead><tbody class="${_orAnim?"fade":""}">${ rows.length ? "" : `<tr><td colspan="14" class="empty">Sin catálogos con estos filtros.</td></tr>` }</tbody>`;
  _orFilasVista=rows; _orPintadas=0;
  _orPintarTramo();
  _orEnlazarTabla();
}

// ── Render por tramos: con ~5,600 catálogos el DOM completo (≈100 mil nodos) congelaba la pantalla.
//    Se pintan 120 filas y el resto se agrega al bajar (o con el botón "Mostrar más").
const _OR_TRAMO=120;
let _orFilasVista=[], _orPintadas=0, _orObs=null;
function _orRowHtml(r){
    const nec=r.calcSurtir>0.5;
    const esSinSust=r.ng==="SIN SUSTITUTO";
    const rowBgColor=nec?"#fdf1f1":(r.excedente?"var(--low-bg)":"#fff");
    const rowBg=nec?`style="background:${rowBgColor}"`:(r.excedente?`style="background:${rowBgColor}"`:"");
    // resaltar ng cuando es sustituto (no SIN SUSTITUTO)
    const ngStyle=esSinSust?"color:var(--muted);font-size:12px":"color:#7a5c00;font-size:12px;font-weight:700";
    const est=ESTADOS_OR[r.estado]||ESTADOS_OR.pendiente;
    return `<tr ${rowBg} style="box-shadow:inset 3px 0 0 ${est.color}">
      <td class="cat num">${r.cat}${r.agregadoSolicitud>0?`<span title="Se agregaron ${fmt1(r.agregadoSolicitud)} por una solicitud de correo" style="margin-left:5px;cursor:help">📩</span>`:""}${r.faltanteSolicitud>0?`<span title="Se solicitó por correo y faltó existencia en D041 para cubrir ${fmt1(r.faltanteSolicitud)}" style="margin-left:5px;cursor:help">🚫</span>`:""}</td>
      <td class="desc">${r.desc||"—"}</td>
      <td><span class="area-tag">${r.area}</span></td>
      <td style="${ngStyle}">${r.ng}${typeof ngcLapiz==="function"?ngcLapiz(r.cat):""}</td>
      <td>${r.um||""}</td>
      <td class="r num">${nfmt(r.consumo)}</td>
      <td class="r num">${fmt1(r.cpm)}</td>
      <td class="r num">${fmt1(r.mdInv)}</td>
      <td class="r num or-aux">${nfmt(r.exAux)}</td>
      <td class="r num or-d">${nfmt(r.exD)}</td>
      <td class="r num" style="font-weight:700;color:${nec?"#c0392b":"var(--muted)"}">${fmt1(r.calcSurtir)}</td>
      <td class="r or-x" style="background:${rowBgColor}">
        <input type="number" class="or-xs" data-cat="${r.cat}" value="${r.xsurtir}" min="0">
      </td>
      <td style="text-align:center">${r.excedente?"":""}</td>
      <td><input type="text" class="or-obs" data-cat="${r.cat}" value="${r.obs.replace(/"/g,"&quot;")}" placeholder="…"></td>
    </tr>`;
  }
function _orPintarTramo(todo){
  const tb=$("#orTable tbody"); if(!tb) return;
  const rows=_orFilasVista; if(!rows.length) return;
  tb.querySelector("tr.or-more")?.remove();
  if(_orObs){ _orObs.disconnect(); _orObs=null; }
  const hasta=todo?rows.length:Math.min(rows.length,_orPintadas+_OR_TRAMO);
  let h=""; for(let i=_orPintadas;i<hasta;i++) h+=_orRowHtml(rows[i]);
  _orPintadas=hasta;
  if(_orPintadas<rows.length){
    h+=`<tr class="or-more"><td colspan="14"><span>Mostrando ${nfmt(_orPintadas)} de ${nfmt(rows.length)} catálogos</span> <button type="button" class="or-btn" data-more="1">Mostrar más</button> <button type="button" class="or-btn" data-more="all">Mostrar todos</button></td></tr>`;
  }
  tb.insertAdjacentHTML("beforeend",h);
  const mas=tb.querySelector("tr.or-more");
  if(mas && "IntersectionObserver" in window){
    _orObs=new IntersectionObserver(es=>{ if(es.some(e=>e.isIntersecting)) _orPintarTramo(); },{rootMargin:"500px 0px"});
    _orObs.observe(mas);
  }
}
// Una sola vez por tabla: eventos delegados (antes eran ~11 mil listeners por repintado).
function _orEnlazarTabla(){
  const t=$("#orTable"); if(!t||t._orEnl) return; t._orEnl=true;
  t.addEventListener("click",e=>{
    const m=e.target.closest("[data-more]"); if(m){ _orPintarTramo(m.dataset.more==="all"); return; }
    const th=e.target.closest("th[data-c]"); if(!th) return;
    const c=th.dataset.c;
    orSort={col:c, dir:orSort.col===c?-orSort.dir:(["cat","desc","area","ng"].includes(c)?1:-1)};
    pintarOR();
  });
  t.addEventListener("focusin",e=>{ if(e.target.matches(".or-xs,.or-obs")) e.target.select(); });
  t.addEventListener("change",e=>{
    const inp=e.target; if(!inp.matches(".or-xs")) return;
    (_orManual[orAlm+"|"+inp.dataset.cat]||={xs:0,obs:""}).xs=+inp.value||0;
    _orGuardar();
    _repintarBandaNG();
  });
  t.addEventListener("input",e=>{
    const inp=e.target; if(!inp.matches(".or-obs")) return;
    (_orManual[orAlm+"|"+inp.dataset.cat]||={xs:0,obs:""}).obs=inp.value; _orGuardar();
  });
  t.addEventListener("keydown",e=>{
    const inp=e.target; if(!inp.matches(".or-xs")) return;
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();
      let all=[...t.querySelectorAll(".or-xs")]; let i=all.indexOf(inp);
      if(e.key==="ArrowDown" && i===all.length-1 && _orPintadas<_orFilasVista.length){ _orPintarTramo(); all=[...t.querySelectorAll(".or-xs")]; }
      const next=all[e.key==="ArrowDown"?i+1:i-1];
      if(next){ next.focus(); next.select(); }
    }
  });
}

function _htmlBandaNG(sumNG, open=true){
  const entries=Object.entries(sumNG).sort((a,b)=>b[1].calc-a[1].calc);
  const n=entries.length;

  var resumenParts = [];
  for(var i=0; i<Math.min(4,entries.length); i++){
    var ng = entries[i][0], v = entries[i][1];
    resumenParts.push(
      "<span style=\"font-weight:700;color:#5a3e00\">" + ng + "</span> " +
      "<span style=\"color:#c0392b;margin-left:3px\">Calc: <b>" + fmt1(v.calc) + "</b></span>"
    );
  }
  var resumen = resumenParts.join(" &middot; ");
  if(n>4) resumen += " <span style=\"color:var(--muted)\">+" + (n-4) + " mas</span>";

  var chipsHtml = "";
  for(var j=0; j<entries.length; j++){
    var ngc = entries[j][0], vc = entries[j][1];
    chipsHtml +=
      "<div title=\"" + vc.cats.join(", ") + "\" style=\"background:#fff;border:1px solid #e8d080;" +
      "border-radius:8px;padding:4px 10px;font-size:12px;cursor:default;white-space:nowrap\">" +
      "<span style=\"font-weight:700;color:#5a3e00\">" + ngc + "</span>" +
      "<span style=\"color:#7a5c00;margin-left:5px\">Calc: <b>" + fmt1(vc.calc) + "</b></span>" +
      "<span style=\"color:#0a4ea3;margin-left:5px\">X: <b>" + nfmt(vc.xs) + "</b></span>" +
      "<span style=\"color:var(--muted);font-size:10.5px;margin-left:4px\">" + vc.cats.length + " cat.</span>" +
      "</div>";
  }

  return (
    "<details " + (open?"open":"") + " style=\"background:#fffbe8;border:1px solid #f0d060;" +
    "border-radius:10px;margin-bottom:8px\">" +
    "<summary style=\"list-style:none;padding:7px 12px;cursor:pointer;display:flex;" +
    "align-items:center;gap:10px;user-select:none\">" +
    "<span style=\"font-size:12px;font-weight:800;color:#7a5c00;white-space:nowrap\">&Sigma; Sustitutos</span>" +
    "<span style=\"font-size:11px;color:#b8960a;white-space:nowrap\">" + n + " grupo" + (n!==1?"s":"") + "</span>" +
    "<span style=\"flex:1\"></span>" +
    "<span class=\"ng-resumen\" style=\"font-size:13px;overflow:hidden;text-overflow:ellipsis;" +
    "white-space:nowrap;text-align:right\">" + resumen + "</span>" +
    "<span class=\"ng-arrow\" style=\"font-size:13px;color:#b8960a;flex-shrink:0;margin-left:8px\">&#9662;</span>" +
    "</summary>" +
    "<div style=\"padding:6px 10px 10px;display:flex;flex-wrap:wrap;gap:5px\">" + chipsHtml + "</div>" +
    "</details>"
  );
}
function _repintarBandaNG(){
  const rows=filasOR();
  const sumNG={};
  rows.forEach(r=>{
    if(r.ng==="SIN SUSTITUTO") return;
    if(!sumNG[r.ng]) sumNG[r.ng]={calc:0,xs:0,cats:[]};
    sumNG[r.ng].calc+=r.calcSurtir;
    const man=_orManual[orAlm+"|"+r.cat];
    sumNG[r.ng].xs+=(man?.xs!=null?man.xs:r.xsurtir);
    sumNG[r.ng].cats.push(r.cat);
  });
  const totalX=rows.reduce((s,r)=>{
    const man=_orManual[orAlm+"|"+r.cat]; return s+(man?.xs!=null?man.xs:r.xsurtir);
  },0);
  $("#orResumen").textContent=`${rows.filter(r=>r.calcSurtir>0.5).length} a surtir · Total X surtir: ${nfmt(totalX)}`;
  const bandaEl=$("#orBandaNG"); if(!bandaEl) return;
  if(!Object.keys(sumNG).length){ bandaEl.style.display="none"; bandaEl.innerHTML=""; return; }
  bandaEl.style.display="";
  const wasOpen=bandaEl.querySelector("details")?.open===true;
  bandaEl.innerHTML=_htmlBandaNG(sumNG, wasOpen);
}

/* ---- Modal exportación OR (captura Nº Reabasto y Genera OR) ---- */
function abrirModalOR(){
  const rows=filasOR().filter(r=>r.xsurtir>0||r.calcSurtir>0.5);
  if(!rows.length){ alert("No hay catálogos para exportar (todos con X Surtir = 0)."); return; }
  const areasPresentes=[...new Set(rows.map(r=>r.area))].sort();
  const mCPM=_orCpmN(), mStk=_orStkN();

  var areasChecksHtml = "";
  for(var i=0; i<areasPresentes.length; i++){
    var a = areasPresentes[i];
    areasChecksHtml +=
      "<label class=\"chk\" style=\"background:#f7f9fc;padding:5px 9px;border:1px solid var(--line);" +
      "border-radius:8px\"><input type=\"checkbox\" class=\"or-area-chk\" data-a=\"" + a + "\" checked> " + a + "</label>";
  }

  const modal=document.createElement("div"); modal.className="modal on"; modal.id="orModal";
  modal.innerHTML =
    "<div class=\"modal-box\" style=\"max-width:400px\">" +
    "<h3>&#8681; Exportar Orden de Reabasto</h3>" +
    "<div class=\"modal-body\" style=\"gap:14px\">" +
    "<div><label style=\"display:block;font-size:12px;font-weight:700;color:var(--muted);" +
    "margin-bottom:5px\">Numero de Reabasto</label>" +
    "<input type=\"number\" id=\"orNumReabasto\" min=\"1\" placeholder=\"Ej. 5\" style=\"width:100%\"></div>" +
    "<div><label style=\"display:block;font-size:12px;font-weight:700;color:var(--muted);" +
    "margin-bottom:5px\">&iquest;Quien genera la OR?</label>" +
    "<input type=\"text\" id=\"orGenerador\" placeholder=\"Nombre del responsable\" style=\"width:100%\"></div>" +
    "<div><label style=\"display:block;font-size:12px;font-weight:700;color:var(--muted);" +
    "margin-bottom:5px\">Areas a exportar</label>" +
    "<div style=\"display:flex;flex-wrap:wrap;gap:6px\">" + areasChecksHtml + "</div></div>" +
    "<p style=\"font-size:12px;color:var(--muted);margin:0\">" + nfmt(rows.length) + " catalogos &middot; CPM " + mCPM + "m &middot; Stock obj. " + mStk + "m</p>" +
    "</div>" +
    "<div class=\"modal-foot\" style=\"gap:8px\">" +
    "<button class=\"btn\" id=\"orModalCancel\">Cancelar</button>" +
    "<button class=\"btn-prim\" id=\"orModalOk\">&#8681; Exportar Excel</button>" +
    "</div></div>";

  document.body.appendChild(modal);
  $("#orModalCancel").onclick=()=>modal.remove();

  const getParams=()=>{
    const num=$("#orNumReabasto").value.trim()||"—";
    const gen=$("#orGenerador").value.trim()||"";
    const selAreas=[...modal.querySelectorAll(".or-area-chk:checked")].map(c=>c.dataset.a);
    return {num, gen, selAreas};
  };

  $("#orModalOk").onclick=()=>{
    const {num,gen,selAreas}=getParams();
    if(!selAreas.length){ alert("Selecciona al menos un área."); return; }
    const rowsFilt=rows.filter(r=>selAreas.includes(r.area));
    modal.remove();
    try{
      _exportarORSimple(rowsFilt, num, gen, selAreas);
    }catch(e){
      console.error("Error al exportar OR:",e);
      alert("Error al generar el Excel: "+e.message);
    }
  };
}

/* ---- Solicitud de correo: pegar tabla o subir Excel, cruzar contra existencia D041 ---- */
// Reutiliza _guiasDetectarHeaderYColumnas(rows) de guias.js (ya cargado globalmente) para
// identificar las columnas de Catálogo y Cantidad, sea cual sea el formato de la tabla.

function _orAbrirSolicitud(){
  if(!orAlm){ alert("Primero entra a la OR de un almacén."); return; }
  const modal=document.createElement("div"); modal.className="modal on"; modal.id="orSolModal";
  modal.innerHTML=
    `<div class="modal-box" style="max-width:640px">
      <h3 style="margin:0 0 6px">📋 Solicitud de correo — ${orAlm}</h3>
      <p style="font-size:12px;color:var(--muted);margin:0 0 12px">
        Pega la tabla del correo (Ctrl+V) <b>o</b> sube el Excel que te mandaron. El sistema cruza cada
        catálogo contra la existencia actual de D041 y te dice si se puede surtir completo, parcial o nada.<br>
        También puedes subir aquí el <b>Reporte de cálculo</b> ya trabajado en la reunión: se leen las «Cantidad final a surtir» (o, si no hay, lo solicitado).</p>
      <div id="orSolPasteArea" contenteditable="true"
        style="min-height:140px;max-height:280px;overflow:auto;border:1.5px dashed var(--line);
        border-radius:8px;padding:12px;font-size:12px" data-placeholder="Pega aquí la tabla…"></div>
      <div style="display:flex;align-items:center;gap:10px;margin:10px 0;font-size:12px;color:var(--muted)">
        <span style="flex:1;border-top:1px solid var(--line)"></span>o<span style="flex:1;border-top:1px solid var(--line)"></span>
      </div>
      <label class="btn" style="cursor:pointer;display:inline-block">📁 Elegir archivo Excel
        <input type="file" id="orSolFile" accept=".xlsx,.xls,.csv" hidden></label>
      <span id="orSolFileName" style="font-size:12px;color:var(--muted);margin-left:8px">Ningún archivo</span>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
        <button class="btn" onclick="this.closest('.modal').remove()">Cancelar</button>
        <button class="btn-prim" id="orSolProcesar">Procesar</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  setTimeout(()=>document.getElementById("orSolPasteArea")?.focus(),50);
  let archivoSol=null;
  $("#orSolFile").onchange=e=>{ archivoSol=e.target.files[0]||null; $("#orSolFileName").textContent=archivoSol?archivoSol.name:"Ningún archivo"; };
  $("#orSolProcesar").onclick=()=>_orProcesarSolicitud(archivoSol);
}

// Extrae filas [][] desde el área de pegado (tabla HTML real, o texto tabulado/alineado por espacios)
function _orExtraerFilasPegado(area){
  let rows=[];
  const tabla=area.querySelector("table");
  if(tabla){
    tabla.querySelectorAll("tr").forEach(tr=>{
      const celdas=[...tr.querySelectorAll("td,th")].map(td=>td.innerText.trim());
      if(celdas.length) rows.push(celdas);
    });
  }
  if(rows.length<2){
    rows=[];
    (area.innerText||"").split(/\n/).forEach(linea=>{
      linea=linea.replace(/\s+$/,"");
      if(!linea.trim()) return;
      const celdas=linea.indexOf("\t")>=0 ? linea.split("\t") : linea.split(/\s{2,}/);
      rows.push(celdas.map(c=>c.trim()));
    });
  }
  return rows;
}

// Lee un archivo Excel/CSV subido y regresa filas [][] (usa la misma librería XLSX ya cargada en la app)
async function _orLeerFilasXLSX(file){
  const buf=await file.arrayBuffer();
  const wb=XLSX.read(buf,{type:"array"});
  const ws=wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:""}).map(r=>r.map(c=>String(c==null?"":c)));
}

// Lee las solicitudes capturadas en el «Reporte de cálculo»: columna «Solicitud del almacén» de «Detalle OR» + hoja «Solicitud adicional».
// Devuelve null si el archivo no es un reporte (para usar el lector normal).
async function _orParesDeReporte(file){
  const buf=await file.arrayBuffer(), wb=XLSX.read(buf,{type:"array"});
  if(!wb.Sheets["Detalle OR"]) return null;
  const rd=n=>wb.Sheets[n]? XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:""}) : [];
  let almRep=""; for(const r of rd("Resumen")){ if(String(r[0]).startsWith("Código del almacén")){ almRep=String(r[1]).trim(); break; } }
  const leer=(filas,colCant)=>{
    const out=[], h=filas.findIndex(r=>String(r[0]).trim()==="Catálogo"); if(h<0) return out;
    const iC=filas[h].findIndex(c=>String(c).trim().startsWith(colCant)); if(iC<0) return out;
    for(let i=h+1;i<filas.length;i++){
      const cat=String(filas[i][0]).trim(), q=filas[i][iC];
      if(!cat || q==="" || q==null || isNaN(+q) || +q<=0) continue;
      out.push([cat,String(q)]);
    }
    return out;
  };
  // Prioridad: «Cantidad final a surtir» (decisión de los jefes) en Detalle y en la hoja de solicitud; si nadie capturó cantidades finales, se usa lo solicitado.
  const unir=(...listas)=>{ const v=new Set(), r=[]; for(const l of listas) for(const p of l){ if(!v.has(p[0])){ v.add(p[0]); r.push(p); } } return r; };
  let pares=unir(leer(rd("Detalle OR"),"Cantidad final a surtir"), leer(rd("Solicitud del almacén"),"Cantidad final a surtir"));
  let origen="finales";
  if(!pares.length){ pares=leer(rd("Solicitud del almacén"),"Cantidad solicitada"); origen="solicitadas"; }
  return {pares,almRep,origen};
}

async function _orProcesarSolicitud(archivo){
  let rows=[];
  try{
    if(archivo){
      // ¿Es el «Reporte de cálculo» ya trabajado con el almacén? Entonces se leen sus solicitudes directamente.
      const rep=await _orParesDeReporte(archivo).catch(()=>null);
      if(rep){
        if(rep.almRep && rep.almRep!==orAlm && !confirm("Este reporte es de "+rep.almRep+" y la OR abierta es de "+orAlm+".\n¿Procesarlo de todos modos?")) return;
        if(!rep.pares.length){ alert("El reporte no trae cantidades capturadas: llena «Cantidad final a surtir» (o pega la solicitud en la hoja «Solicitud del almacén»)."); return; }
        document.getElementById("orSolModal")?.remove();
        _orAbrirRevisionSolicitud(rep.pares);
        return;
      }
      rows=await _orLeerFilasXLSX(archivo);
    } else {
      const area=document.getElementById("orSolPasteArea");
      rows=area ? _orExtraerFilasPegado(area) : [];
    }
  }catch(err){
    alert("No se pudo leer el archivo: "+err.message);
    return;
  }
  if(rows.length<2){
    alert("No se detectó una tabla válida. Pega la tabla completa (con encabezados) o sube el Excel.");
    return;
  }
  const det=_guiasDetectarHeaderYColumnas(rows);
  if(!det){
    alert("No pude identificar las columnas de Catálogo y Cantidad. Verifica que la tabla tenga encabezados como \"Catálogo\" y \"Cantidad\" (o \"Piezas\", \"Surtir\", etc.).");
    return;
  }
  const pares=[];
  for(let r=det.hdrIdx+1;r<rows.length;r++){
    const row=rows[r];
    const cat=String(row[det.iCat]||"").trim();
    const cant=String(row[det.iXS]||"").replace(/[,\s]/g,"").trim();
    if(!cat && !cant) continue;
    pares.push([cat,cant]);
  }
  if(!pares.length){ alert("No se encontraron líneas con catálogo y cantidad."); return; }
  document.getElementById("orSolModal")?.remove();
  _orAbrirRevisionSolicitud(pares);
}

// Clasifica una línea de la solicitud contra lo YA comprometido en esta OR + lo disponible en D041.
// No sobrescribe: si el X Surtir actual ya cubre lo pedido, no se mueve; si falta, se agrega solo la
// diferencia, topada por lo que realmente queda libre en D041 (existencia menos lo ya comprometido).
function _orEvaluarSolicitud(cat, pedido){
  const fila=_orCalcFila(cat);
  const xsActual=fila.xsurtir||0;
  const exD=fila.exD||0;
  const faltante=Math.max(0,pedido-xsActual);
  const disponibleAdicional=Math.max(0,exD-xsActual);
  const aAgregar=Math.min(faltante,disponibleAdicional);
  const nuevoXS=xsActual+aAgregar;
  const faltanteFinal=faltante-aAgregar; // lo que queda sin poder cubrir por falta de existencia
  let estado,color,bg;
  if(faltante<=0){ estado="✅ Ya cubierto (sin cambio)"; color="var(--ok,#16a34a)"; bg="var(--ok-bg,#e7f4ec)"; }
  else if(faltanteFinal<=0){ estado=`✅ Se agrega ${fmt1(aAgregar)}`; color="var(--ok,#16a34a)"; bg="var(--ok-bg,#e7f4ec)"; }
  else if(aAgregar>0){ estado=`⚠ Parcial: +${fmt1(aAgregar)}, faltan ${fmt1(faltanteFinal)}`; color="var(--dist,#b8860b)"; bg="var(--dist-bg,#fdf6e3)"; }
  else { estado="❌ Sin existencia adicional"; color="var(--rojo,#dc2626)"; bg="#fde8e8"; }
  return {xsActual,exD,faltante,disponibleAdicional,aAgregar,nuevoXS,faltanteFinal,estado,color,bg,sugerido:nuevoXS};
}

function _orTplFilaSolicitud(cat, solicitado){
  const m=mat(cat), info=cat && DB.materiales[cat] ? _orEvaluarSolicitud(cat, solicitado) : null;
  const desc=cat ? (m.desc||"— catálogo no encontrado en el maestro —") : "";
  const yaTenia=info?`<span style="color:var(--muted);font-size:10.5px">ya: ${fmt1(info.xsActual)}</span>`:"";
  return `<div class="or-sol-row" data-cat-orig="${cat}" style="display:grid;grid-template-columns:110px 1fr 90px 90px 150px 34px;
    gap:8px;align-items:center;padding:6px 4px;border-bottom:1px solid var(--line);font-size:12.5px">
    <input type="text" class="orSolCat" value="${cat}" placeholder="Catálogo"
      style="padding:6px 8px;border:1px solid var(--line);border-radius:6px;font-family:inherit;font-size:12.5px">
    <span class="orSolDesc" style="color:var(--muted);font-size:11.5px">${desc}</span>
    <input type="text" inputmode="numeric" class="orSolPedido" value="${solicitado}" placeholder="Pedido"
      style="padding:6px 8px;border:1px solid var(--line);border-radius:6px;font-family:inherit;font-size:12.5px;text-align:right">
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:1px">
      <input type="text" inputmode="numeric" class="orSolDar" value="${info?info.nuevoXS:""}" placeholder="X Surtir"
        style="width:100%;padding:6px 8px;border:1.5px solid var(--primary);border-radius:6px;font-family:inherit;font-size:12.5px;text-align:right;font-weight:700">
      ${yaTenia}
    </div>
    <span class="orSolEstado" style="font-size:10.5px;font-weight:700;padding:3px 6px;border-radius:6px;text-align:center;
      ${info?`color:${info.color};background:${info.bg}`:""}">${info?info.estado:(cat?"Revisar":"")}</span>
    <button type="button" onclick="this.closest('.or-sol-row').remove()" title="Quitar línea"
      style="border:none;background:none;color:var(--rojo,#dc2626);font-size:18px;line-height:1;cursor:pointer;font-weight:700">&times;</button>
  </div>`;
}

function _orAbrirRevisionSolicitud(pares){
  const filasHtml=pares.map(p=>_orTplFilaSolicitud(p[0], +String(p[1]).replace(/[^\d.]/g,"")||0)).join("");
  const modal=document.createElement("div"); modal.className="modal on"; modal.id="orSolRevModal";
  modal.innerHTML=`<div class="modal-box" style="max-width:780px">
    <h3 style="margin:0 0 6px">Revisar solicitud antes de integrar — ${orAlm}</h3>
    <p style="font-size:12px;color:var(--muted);margin:0 0 10px">
      No se sobrescribe lo que ya tenías: si el X Surtir actual ya cubre lo pedido, no se mueve; si falta,
      se suma solo la diferencia, topada por lo que realmente queda libre en D041.</p>
    <div style="display:grid;grid-template-columns:110px 1fr 90px 90px 150px 34px;gap:8px;padding:0 4px 6px;
      font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.3px">
      <span>Catálogo</span><span>Descripción</span><span>Pedido</span><span>X Surtir final</span><span>Resultado</span><span></span>
    </div>
    <div id="orSolRowsWrap" style="max-height:360px;overflow-y:auto">${filasHtml}</div>
    <button type="button" onclick="_orAgregarFilaSolicitud()"
      style="margin-top:8px;border:1.5px dashed var(--line);background:none;border-radius:6px;
      padding:7px 12px;font-family:inherit;font-size:12px;color:var(--primary);cursor:pointer;width:100%">
      + Agregar línea</button>
    <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
      <button class="btn" onclick="this.closest('.modal').remove()">Cancelar</button>
      <button class="btn-prim" onclick="_orConfirmarSolicitud()">Confirmar e integrar a la OR</button>
    </div>
  </div>`;
  document.body.appendChild(modal);
  _orWireFilasSolicitud();
}

// Recalcula descripción/disponibilidad de una fila cuando el usuario edita catálogo o cantidad pedida
function _orRepintarFilaSolicitud(fila){
  const cat=fila.querySelector(".orSolCat").value.trim();
  const pedido=+fila.querySelector(".orSolPedido").value.replace(/[^\d.]/g,"")||0;
  const m=cat?mat(cat):null;
  const desc=cat ? (DB.materiales[cat]?(m.desc||"—"):"— catálogo no encontrado en el maestro —") : "";
  fila.querySelector(".orSolDesc").textContent=desc;
  const estadoEl=fila.querySelector(".orSolEstado");
  if(cat && DB.materiales[cat]){
    const info=_orEvaluarSolicitud(cat, pedido);
    estadoEl.textContent=info.estado; estadoEl.style.color=info.color; estadoEl.style.background=info.bg;
    if(!fila.dataset.darEditado) fila.querySelector(".orSolDar").value=info.sugerido;
  } else {
    estadoEl.textContent=cat?"Revisar":""; estadoEl.style.background=""; estadoEl.style.color="";
  }
}
function _orWireFilasSolicitud(){
  document.querySelectorAll("#orSolRowsWrap .or-sol-row").forEach(fila=>{
    fila.querySelector(".orSolCat").addEventListener("input",()=>_orRepintarFilaSolicitud(fila));
    fila.querySelector(".orSolPedido").addEventListener("input",()=>_orRepintarFilaSolicitud(fila));
    fila.querySelector(".orSolDar").addEventListener("input",()=>{ fila.dataset.darEditado="1"; });
  });
}
function _orAgregarFilaSolicitud(){
  const wrap=document.getElementById("orSolRowsWrap");
  if(!wrap) return;
  wrap.insertAdjacentHTML("beforeend", _orTplFilaSolicitud("",""));
  _orWireFilasSolicitud();
  const filas=wrap.querySelectorAll(".or-sol-row .orSolCat");
  filas[filas.length-1]?.focus();
}

function _orConfirmarSolicitud(){
  const wrap=document.getElementById("orSolRowsWrap");
  if(!wrap) return;
  let integrados=0;
  wrap.querySelectorAll(".or-sol-row").forEach(fila=>{
    const cat=fila.querySelector(".orSolCat").value.trim();
    if(!cat || !DB.materiales[cat]) return;
    const xsFinal=+fila.querySelector(".orSolDar").value.replace(/[^\d.]/g,"")||0;
    const pedido=+fila.querySelector(".orSolPedido").value.replace(/[^\d.]/g,"")||0;
    const xsAntes=_orCalcFila(cat).xsurtir||0; // lo que ya tenía ANTES de esta solicitud, para saber cuánto se sumó de verdad
    const man=(_orManual[orAlm+"|"+cat]||={xs:0,obs:""});
    man.xs=xsFinal;
    // Se guarda el TOTAL pedido (no un faltante fijo) — el faltante real se recalcula en vivo en
    // _orCalcFila contra el X Surtir que haya en cada momento, así se autolimpia si se cubre después.
    man.pedidoSolicitud=pedido;
    // Cuánto se agregó de verdad en esta solicitud (para la marca silenciosa 📩 en la tabla).
    man.agregadoSolicitud=Math.max(0,xsFinal-xsAntes);
    integrados++;
  });
  if(!integrados){ alert("No quedó ninguna línea válida para integrar."); return; }
  _orGuardar();
  document.getElementById("orSolRevModal")?.remove();
  pintarOR(); _repintarBandaNG();
}


function _exportarORJson(rows, numReabasto, generador, areasSeleccionadas){
  const hoy=new Date().toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"});
  const mCPM=_orCpmN(), mStk=_orStkN();
  const areas={};
  areasSeleccionadas.forEach(a=>{ areas[a]=[]; });
  rows.forEach(r=>{ if(areas[r.area]) areas[r.area].push({cat:r.cat,desc:r.desc,um:r.um,xs:r.xsurtir,obs:r.obs}); });
  const payload={
    meta:{
      alm_sigla:orAlm, alm_nombre:almName(orAlm),
      num_reabasto:numReabasto, generador, fecha:hoy,
      meses_cpm:mCPM, meses_stock:mStk
    },
    areas
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a"); a.href=url;
  a.download=`OR_${orAlm}_Reb${numReabasto}_${hoy.replace(/\//g,"-")}_datos.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}

/* ---- Excel OR directo (sin servidor externo) ---- */
/* Letra(s) por área para el nombre del archivo: M, H, C, P (R = Ropa y Calzado, X = sin clasificar).
   Si la OR trae varias áreas, se juntan en este orden: M H C P R X  (ej. OR_A08J_MH) */
const OR_LETRA_AREA = {"Misceláneos":"M","Herramientas":"H","Cables":"C","Papelería":"P","Ropa y Calzado":"R","Sin clasificar":"X"};
function _orLetrasArea(areas){
  const set=new Set(areas), orden=["Misceláneos","Herramientas","Cables","Papelería","Ropa y Calzado","Sin clasificar"];
  const l=orden.filter(a=>set.has(a)).map(a=>OR_LETRA_AREA[a]).join("");
  return l||"OR";
}

async function _exportarORSimple(rows, numReabasto, generador, areasSeleccionadas){
  const hoy=new Date().toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"});
  const alm=orAlm, almNom=almName(alm);
  console.log("[OR export] orAlm:", orAlm, "rows:", rows.length, "areas:", areasSeleccionadas);
  const mCPM=_orCpmN();
  const mStk=_orStkN();
  const filename=`OR_${alm}_${_orLetrasArea(rows.map(r=>r.area))}.xlsx`;
  const porArea={}; rows.forEach(r=>(porArea[r.area]||=[]).push(r));
  const wb=XLSX.utils.book_new();

  // ---- Hojas visuales (una por área, sin cambios) ----
  areasSeleccionadas.forEach(area=>{
    const filas=(porArea[area]||[]).filter(r=>r.xsurtir>0);
    if(!filas.length) return;
    const aoa=[
      [`Almacén: ${almNom} - ${alm}`,"","","","","","","","No. Guía",""],
      [`OR ${area}`],
      [`Reabasto: ${numReabasto}`,"","","","Pedido","","","","Siatel",""],
      [`Fecha: ${hoy}`],
      [],
      ["","","CATÁLOGO","DESCRIPCIÓN","Unidad","X SURTIR","","OBSERVs"],
      ...filas.map(f=>["","",f.cat,f.desc,f.um,f.xsurtir,"",f.obs||""]),
      [],
      ["","","","","HLog",`=SUM(F7:F${6+filas.length})`],
      [],[],[],
      ["","","Despacha:"],
      ["","","","Nombre"],
      [],[],[],
      ["","","Genera OR:",generador||""],
      [],
      ["","",`CPM ${mCPM} meses · Stock obj. ${mStk} meses`],
    ];
    const ws=XLSX.utils.aoa_to_sheet(aoa);
    ws["!merges"]=[
      {s:{r:0,c:0},e:{r:0,c:7}},{s:{r:0,c:8},e:{r:0,c:9}},
      {s:{r:1,c:0},e:{r:1,c:7}},
      {s:{r:2,c:0},e:{r:2,c:3}},{s:{r:2,c:4},e:{r:2,c:7}},{s:{r:2,c:8},e:{r:2,c:9}},
      {s:{r:3,c:0},e:{r:3,c:3}},
    ];
    ws["!cols"]=[{wch:3},{wch:3},{wch:13},{wch:40},{wch:8},{wch:11},{wch:3},{wch:32},{wch:14},{wch:14}];
    ws["!rows"]=[{hpt:22},{hpt:18},{hpt:20},{hpt:18},{hpt:6},{hpt:16}];
    XLSX.utils.book_append_sheet(wb, ws, area.substring(0,28));
  });

  // ---- Hoja SAP pegable ----
  const filasSAP=rows.filter(r=>r.xsurtir>0);
  if(filasSAP.length){
    // Detectar centro destino (todas las filas son del mismo centro)
    const siglaDestino=orAlm; // orAlm es el almacén auxiliar = destino de la OR
    const entryDir=DB.directorio?.almacenes?.[siglaDestino];
    // El bundle puede tener el centro como string directo o como objeto {centro, desc, ...}
    const centroDestino=(typeof entryDir==="string" ? entryDir : entryDir?.centro)||"";
    const esRN58=centroDestino==="RN58";

    let wsaSAP, colWidths;
    if(esRN58){
      // Rama MIGO 313 — mismo centro
      const hdr=["Txt. Breve mat.","Ctd. En UME","Lote","Lote,traspaso","Cl. Valoracion","Ce. Traspaso","Almacén, traspaso","Cl.valor., traspaso"];
      const datRows=filasSAP.map(f=>[f.cat, f.xsurtir, "", "", "", "", siglaDestino, "NUEVO"]);
      wsaSAP=XLSX.utils.aoa_to_sheet([hdr,...datRows]);
      colWidths=[{wch:18},{wch:13},{wch:8},{wch:14},{wch:15},{wch:13},{wch:18},{wch:18}];
      wsaSAP["!cols"]=colWidths;
      XLSX.utils.book_append_sheet(wb, wsaSAP, "SAP MIGO 313");
    } else {
      // Rama ME21N — diferente centro
      const hdr=["Material","Txt.brv.","Ctd.Pedido","Lote","Almacén Procedencia","Centro","Almacén"];
      const datRows=filasSAP.map(f=>[f.cat, "", f.xsurtir, "", "D041", centroDestino, siglaDestino]);
      wsaSAP=XLSX.utils.aoa_to_sheet([hdr,...datRows]);
      wsaSAP["!cols"]=[{wch:13},{wch:8},{wch:13},{wch:8},{wch:20},{wch:10},{wch:10}];
      XLSX.utils.book_append_sheet(wb, wsaSAP, "SAP ME21N");

      // ---- Hoja MIGO 351 — salida de mercancías D041 ----
      const hdr351=["Material","Ctd. en UME","Lote","Cl. Valoracion"];
      const datRows351=filasSAP.map(f=>{
        const lotesD041=DB.lotes?.[f.cat];
        let lote="", clVal="";
        if(lotesD041 && lotesD041.length){
          lote=lotesD041[0].lote;
          clVal=lotesD041[0].lote;
        } else {
          const exD041=(DB.existencias?.[f.cat]?.["D041"])||0;
          if(exD041>0) clVal="NUEVO";
        }
        return [f.cat, f.xsurtir, lote, clVal];
      }).filter(r=>r[3]!=="");
      if(datRows351.length){
        const ws351=XLSX.utils.aoa_to_sheet([hdr351,...datRows351]);
        ws351["!cols"]=[{wch:13},{wch:13},{wch:18},{wch:16}];
        XLSX.utils.book_append_sheet(wb, ws351, "SAP MIGO 351");
      }
    }
  }

  if(!wb.SheetNames.length){ alert("Sin datos para exportar."); return; }
  XLSX.writeFile(wb, filename);
}

function _ejecutarExportOR(numOR, generador){
  const n = parseInt(numOR)||1;
  const g = (generador||"").trim() || "—";
  // Llamar directamente a exportar sin el modal
  const rows = filasOR().filter(r=>r.xsurtir>0);
  const areas = [...new Set(rows.map(r=>r.area))];
  if(!rows.length){ alert("Sin materiales con X Surtir > 0."); return; }
  _exportarORSimple(rows, n, g, areas);
}

/* ── Resumen antes de exportar ── */
function _tplFilaMatResumen(r){
  var obs = r.obs || "&mdash;";
  return "<tr><td class=\"c\">" + r.cat + "</td><td>" + r.desc + "</td><td class=\"q\">" + r.xsurtir + "</td><td class=\"o\">" + obs + "</td></tr>";
}

function _tplStatCard(n, l){
  return "<div class=\"or-stat\"><div class=\"v\">" + n + "</div><div class=\"l\">" + l + "</div></div>";
}

function _tplResumenOR(orAlm, totalPzas, totalCats, ramaLabel, matRowsHtml){
  _orCss();
  return (
    "<div class=\"or\"><div class=\"or-wrap\" style=\"max-width:720px\">" +
    "<div class=\"or-crumb\">" +
    "<button onclick=\"_mostrarPaso1Alm()\">&lsaquo; Almacenes</button><span class=\"sep\">/</span>" +
    "<button onclick=\"_mostrarBienvenidaOR()\">&lsaquo; &Aacute;reas</button><span class=\"sep\">/</span>" +
    "<button onclick=\"_modORPanel()\">&lsaquo; Tabla</button></div>" +
    "<div class=\"or-head\"><div class=\"or-eyebrow\">Resumen de la OR</div>" +
    "<h1>" + _orEsc(almName(orAlm)) + "</h1><p>" + orAlm + "</p></div>" +
    "<div class=\"or-stats\">" + _tplStatCard(totalPzas.toLocaleString(), "Total de piezas") + _tplStatCard(totalCats, "Catálogos") + "</div>" +
    "<div class=\"or-form\">" +
    "<div><label for=\"orNumResum\">No. de Reabasto</label>" +
    "<input id=\"orNumResum\" class=\"num\" type=\"number\" min=\"1\" placeholder=\"Ej. 5\"></div>" +
    "<div><label for=\"orGenResum\">Genera OR</label>" +
    "<input id=\"orGenResum\" type=\"text\" placeholder=\"Nombre completo\" autocomplete=\"off\">" +
    _orGenBotonesHtml() +
    "</div></div>" +
    "<div class=\"or-ruta\"><svg viewBox=\"0 0 24 24\"><path d=\"M7 3h7l4 4v14H7z\"/><path d=\"M14 3v4h4M9.5 12h5M9.5 16h5\"/></svg>" +
    "<div><small>Ruta SAP</small>" + ramaLabel + "</div></div>" +
    "<div class=\"or-card\" style=\"margin-bottom:16px\">" +
    "<div class=\"or-card-h\"><h2>Materiales a surtir</h2><span class=\"or-pill\">ordenados por catálogo</span></div>" +
    "<div class=\"or-list\"><table><thead><tr>" +
    "<th>Catálogo</th><th>Descripción</th><th style=\"text-align:center\">X Surtir</th><th>Observaciones</th>" +
    "</tr></thead><tbody>" + matRowsHtml + "</tbody></table></div></div>" +
    "<button class=\"or-go\" onclick=\"_ejecutarExportOR($('#orNumResum').value, $('#orGenResum').value)\">&#8681; Confirmar y exportar OR</button>" +
    "</div></div>"
  );
}

/* ---- Botones de nombres frecuentes para "Genera OR" ---- */
const OR_GENERADORES = ["Misrrain Maldonado V.","Ivan Islas G.","Elisa Molina C.","Carolina Garcia V.","Roberto Triano V."];
function _orGenBotonesHtml(){
  return "<div id=\"orGenBtns\" class=\"or-gen\">" +
    OR_GENERADORES.map(function(n,i){
      return "<button type=\"button\" class=\"or-gen-btn\" data-i=\"" + i + "\" onclick=\"_orGenElegir(" + i + ")\">" + n + "</button>";
    }).join("") + "</div>";
}
function _orGenElegir(i){
  var inp=$("#orGenResum"); if(!inp) return;
  inp.value=OR_GENERADORES[i];
  _orGenMarcar();
}
function _orGenMarcar(){
  var v=(($("#orGenResum")||{}).value||"").trim();
  document.querySelectorAll(".or-gen-btn").forEach(function(b){
    b.classList.toggle("on", OR_GENERADORES[+b.dataset.i]===v);
  });
}

function _mostrarResumenOR(){
  const rows = filasOR();
  const conXS = rows.filter(r => r.xsurtir > 0);
  if(!conXS.length){ alert("No hay materiales con X Surtir > 0. Agrega cantidades antes de exportar."); return; }

  const totalCats = conXS.length;
  const totalPzas = conXS.reduce((s,r) => s + r.xsurtir, 0);

  const siglaDestino = orAlm;
  const centroDestino = (DB.directorio?.almacenes?.[siglaDestino]?.centro) || "";
  const esRN58 = centroDestino === "RN58";
  const ramaLabel = esRN58 ? "MIGO 313 (mismo centro)" : "ME21N + MIGO 351";

  var matRowsHtml = "";
  conXS.sort((a,b) => a.cat.localeCompare(b.cat)).forEach(function(r){
    matRowsHtml += _tplFilaMatResumen(r);
  });

  $("#moduleView").innerHTML = _tplResumenOR(orAlm, totalPzas, totalCats, ramaLabel, matRowsHtml);
  $("#orGenResum").addEventListener("input",_orGenMarcar);
}

/* ---- Fallback: xlsx plano sin formato ---- */
function _exportarORPlano(rows, numReabasto, generador, areasSeleccionadas, hoy, filename){
  const alm=orAlm, almNom=almName(alm);
  const mCPM=_orCpmN();
  const mStk=_orStkN();
  const wb=XLSX.utils.book_new();
  const porArea={}; rows.forEach(r=>(porArea[r.area]||=[]).push(r));
  areasSeleccionadas.forEach(area=>{
    const filas=(porArea[area]||[]).filter(r=>r.xsurtir>0);
    if(!filas.length) return;
    const aoa=[
      [`Almacén: ${almNom} - ${alm}`],
      [`OR ${area}`],
      [`Reabasto: ${numReabasto}`,"","","","Pedido","","","","Siatel"],
      [`Fecha: ${hoy}`],[], 
      ["","","CATÁLOGO","DESCRIPCIÓN","Unidad","X SURTIR","","OBSERVs"],
      ...filas.map(f=>["","",f.cat,f.desc,f.um,f.xsurtir,"",f.obs||""]),
      [],[],[],[],[`Genera OR: ${generador}`],
    ];
    const ws=XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"]=[{wch:3},{wch:3},{wch:13},{wch:40},{wch:8},{wch:11},{wch:3},{wch:32}];
    XLSX.utils.book_append_sheet(wb, ws, area.substring(0,28));
  });
  if(wb.SheetNames.length) XLSX.writeFile(wb, filename||"OR.xlsx");
}

/* ════════════════════════════════════════════════════════════════════════════
   REPORTE DE CÁLCULO DE LA OR (Excel)
   Para negociar con los almacenes: muestra cada dato, de dónde sale y la fórmula que lo convierte en X Surtir.
   · Todas las áreas del almacén (el cálculo es instantáneo; lo que tarda es escribir el Excel, y se hace una sola vez).
   · Las fórmulas son fórmulas reales de Excel (se pueden auditar y cambiar los parámetros en la hoja «Resumen»).
   · X Surtir, estado y observaciones salen tal cual están guardados en la OR (no se recalculan).
   Usa ExcelJS (se descarga solo, igual que el generador de Excel normal) porque permite formato y fórmulas con resultado.
   ════════════════════════════════════════════════════════════════════════════ */
function _orRepCargarExcelJS(){
  if(window.ExcelJS) return Promise.resolve(window.ExcelJS);
  return new Promise((ok,ko)=>{
    const s=document.createElement("script"); s.src="https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js";
    const t=setTimeout(()=>ko(new Error("el generador tardó demasiado en cargar")),30000);
    s.onload=()=>{ clearTimeout(t); window.ExcelJS?ok(window.ExcelJS):ko(new Error("generador no disponible")); };
    s.onerror=()=>{ clearTimeout(t); ko(new Error("no hay conexión con el generador de Excel")); };
    document.head.appendChild(s);
  });
}
const _OR_REP_MES=["","ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const _orRepMesTxt=k=>_OR_REP_MES[k%100]+" "+Math.floor(k/100);

// Arma el libro completo. Devuelve {wb, info}. opts.sinCache = no guardar resultados (solo para pruebas).
function _orRepConstruir(EJ, alm, opts){
  opts=opts||{};
  const P=_orParams(alm), N=P.mCPM, S=P.mStk, D=DIST(), UMB=_orUmb();
  const doc=(window.consumosMensuales&&consumosMensuales.doc)||null;
  const meses=doc?doc.periodo.meses.slice():[], M=meses.length;
  const nomAlm=almName(alm), nomD=almName(D);
  const ahora=new Date();
  const fFecha=ahora.toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"})+" "+ahora.toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"});
  const fTotal=DB.meta?.generado ? new Date(DB.meta.generado).toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"}) : "—";
  const fCons=doc?.actualizado ? new Date(doc.actualizado).toLocaleDateString("es-MX",{day:"2-digit",month:"2-digit",year:"numeric"}) : "—";
  const perTxt=M? _orRepMesTxt(meses[0])+" a "+_orRepMesTxt(meses[M-1])+" ("+M+" meses)" : "sin consumos mensuales cargados";
  const ventTxt=M? _orRepMesTxt(meses[M-N])+" a "+_orRepMesTxt(meses[M-1]) : "";
  const r1=x=>String(Math.round(x*10)/10), r0=x=>String(Math.round(x));

  // ---------- datos: todos los materiales con algo que mostrar ----------
  const areasOrden=AREAS.concat(["Sin clasificar"]), ai=a=>{ const i=areasOrden.indexOf(a); return i<0?99:i; };
  const filas=[]; let omitidos=0;
  for(const cat of Object.keys(DB.materiales||{})){
    const r=_orCalcFila(cat,alm,P), v=doc?.alm?.[alm]?.[cat], ser=v?v.slice(0,M):new Array(M).fill(0);
    const man=_orManual[alm+"|"+cat];
    // Se incluyen TODOS los materiales del maestro (aunque no tengan consumo ni existencia): el reporte se usa para negociar y debe poder mostrar cualquier catálogo.
    if(!(ser.some(x=>x!==0) || r.exAux>0 || man)) omitidos++;
    filas.push({r,ser,man});
  }
  filas.sort((a,b)=> ai(a.r.area)-ai(b.r.area) || a.r.cat.localeCompare(b.r.cat));
  // solicitudes ya procesadas en la OR (Solicitud de correo): se precargan en la hoja «Solicitud del almacén»
  const preSol=[]; for(const k of Object.keys(_orManual||{})){ if(!k.startsWith(alm+"|")) continue; const p=_orManual[k]?.pedidoSolicitud; if(p!=null) preSol.push([k.slice(alm.length+1),p]); }
  preSol.sort((a,b)=>a[0].localeCompare(b[0]));
  const NSOL=300, SR0=6, SRN=SR0+NSOL-1, SN="'Solicitud del almacén'!";
  const pedidoPorCat={}; preSol.forEach(([c,q])=>pedidoPorCat[c]=(pedidoPorCat[c]||0)+(+q||0));

  const wb=new EJ.Workbook(); wb.creator="TX41 · Almacén Distribuidor Puebla"; wb.created=ahora; wb.calcProperties={fullCalcOnLoad:true};
  const F="Calibri";
  const fill=c=>({type:"pattern",pattern:"solid",fgColor:{argb:"FF"+c}});
  const thin={style:"thin",color:{argb:"FFD0D7E2"}}, bord={top:thin,bottom:thin,left:thin,right:thin};
  const AZUL="0A4EA3", AZULDATO="1F4FBF", AMARILLO="FFF8D6";
  const heightFor=(txt,chars)=>Math.max(16,Math.ceil(String(txt).length/chars)*15);
  const fx=(formula,result)=> opts.sinCache? {formula} : {formula,result};
  const sDet=wb.addWorksheet("Detalle OR",{properties:{tabColor:{argb:"FFB45309"}}});
  const sAdi=wb.addWorksheet("Solicitud del almacén",{properties:{tabColor:{argb:"FFCA8A04"}},views:[{showGridLines:false}]});
  const sFin=wb.addWorksheet("Surtido final",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const sFor=wb.addWorksheet("Fórmulas y fuentes",{properties:{tabColor:{argb:"FF15803D"}},views:[{showGridLines:false}]});
  const sRes=wb.addWorksheet("Resumen",{properties:{tabColor:{argb:"FF0A4EA3"}},views:[{showGridLines:false}]});
  const sMae=wb.addWorksheet("Maestro",{state:"hidden"});

  // ---------- DETALLE ----------
  const C={}; let c=1;
  ["cat","desc","um","area","ng"].forEach(k=>C[k]=c++);
  const cMes0=c; c+=M;
  ["cons","cpm","exA","exD","stk","calc","mInv","exc","sug","xs","cob","sit","why","sol","falt","obs","det","fin","est"].forEach(k=>C[k]=c++);
  const nCols=c-1, HR=6, R0=7, RN=R0+filas.length-1;
  const L=n=>sDet.getColumn(n).letter;
  const mesIni=L(cMes0), mesFin=M?L(cMes0+M-1):mesIni;
  sDet.getCell("A1").value=`Detalle de cálculo · ${alm} · ${nomAlm}`; sDet.getCell("A1").font={name:F,size:15,bold:true,color:{argb:"FF"+AZUL}};
  sDet.getCell("A2").value=`Generado ${fFecha} · Existencias: TOTAL del ${fTotal} · Consumos: ${perTxt} · CPM con ${N} mes${N===1?"":"es"}${ventTxt?" ("+ventTxt+")":""} · Stock objetivo ${S} meses · ${filas.length} catálogos`;
  sDet.getCell("A2").font={name:F,size:10,color:{argb:"FF475569"}};
  sDet.getCell("A3").value="Letra azul = dato de su fuente · letra negra = fórmula de Excel · Columnas amarillas = se llenan en la reunión con el almacén · Los parámetros se cambian en «Resumen» y todo se recalcula.";
  sDet.getCell("A3").font={name:F,size:10,italic:true,color:{argb:"FF475569"}};
  const bandas=[
    [C.cat,C.ng,"IDENTIFICACIÓN","475569"],
    ...(M?[[cMes0,cMes0+M-1,"1 · CONSUMO MENSUAL de "+alm+"  ·  Fuente: consumos_mensuales.json","0F766E"]]:[]),
    [C.cons,C.cpm,"2 · CPM","0A4EA3"],
    [C.exA,C.exD,"3 · EXISTENCIAS (TOTAL)","15803D"],
    [C.stk,C.exc,"4 · CÁLCULO Y EXCEDENTE","0A4EA3"],
    [C.sug,C.why,"5 · DECISIÓN DE "+D+" Y POR QUÉ","B45309"],
    [C.sol,C.falt,"6 · LO QUE PIDE EL ALMACÉN","0F766E"],
    [C.obs,C.fin,"7 · DETERMINACIÓN FINAL (la capturan los jefes)","A16207"],
    [C.est,C.est,"8 · OR","475569"]
  ];
  for(const [a,b,t,col] of bandas){
    if(b>a) sDet.mergeCells(4,a,4,b);
    const ce=sDet.getCell(4,a); ce.value=t; ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill(col); ce.alignment={vertical:"middle",horizontal:"left",indent:1};
    for(let k=a;k<=b;k++) sDet.getCell(4,k).fill=fill(col);
  }
  sDet.getRow(4).height=22;
  // fila 5: ¿mes en ventana? + explicación breve de cada columna
  const expl={ng:"¿Mes en la ventana? →",
    cons:"Suma de los meses «Sí»", cpm:"Consumo ÷ N", exA:"Dato del TOTAL", exD:"Dato del TOTAL",
    stk:"Meses de stock × CPM", calc:"Stock obj. − Existencia", mInv:"Existencia ÷ CPM", exc:"Existencia − 3 × CPM",
    sug:"Propuesta de la regla", xs:"Lo que se surte", cob:"(Exist. + X Surtir) ÷ CPM", sit:"Resultado", why:"Explicación para el almacén",
    sol:"Viene de la hoja «Solicitud del almacén»", falt:"Pedido − X Surtir", obs:"Se escribe aquí", det:"Se elige de la lista", fin:"Pzas que se autorizan", est:"Estado en la OR"};
  for(const k in expl){ const ce=sDet.getCell(5,C[k]); ce.value=expl[k]; ce.font={name:F,size:8.5,italic:true,color:{argb:"FF475569"}}; ce.alignment={wrapText:true,vertical:"middle",horizontal:k==="ng"?"right":"left"}; ce.fill=fill(["obs","det","fin"].includes(k)?"FEF3C7":"F1F5F9"); }
  for(let k=1;k<=C.ng;k++){ if(!sDet.getCell(5,k).value) sDet.getCell(5,k).fill=fill("F1F5F9"); }
  for(let i=0;i<M;i++){
    const col=cMes0+i, ce=sDet.getCell(5,col), en=(i>=M-N);
    ce.value=fx(`IF(COLUMN()-COLUMN($${mesIni}$${HR})+1>MesesCargados-MesesCPM,"Sí","—")`, en?"Sí":"—");
    ce.font={name:F,size:10,bold:true,color:{argb:"FF0F766E"}}; ce.alignment={horizontal:"center",vertical:"middle"}; ce.fill=fill("E6F4F1");
  }
  sDet.getRow(5).height=28;
  // encabezados
  const enc={cat:"Catálogo",desc:"Descripción",um:"UM",area:"Área",ng:"Nombre genérico",
    exA:"Existencia "+alm,exD:"Existencia "+D,stk:"Stock objetivo (pzas)",calc:"Calc. surtir",mInv:"Meses de inventario",exc:"Excedente (pzas)",
    sug:"Sugerido automático (desde "+D+")",xs:"X SURTIR",cob:"Meses de cobertura con X Surtir",sit:"Situación",why:"Por qué",
    sol:"Pidió el almacén (pzas)",falt:"Faltante vs X Surtir",obs:"Observaciones",det:"Determinación final",fin:"Cantidad final a surtir",est:"Estado en la OR"};
  for(const k in enc) sDet.getCell(HR,C[k]).value=enc[k];
  sDet.getCell(HR,C.cons).value=fx('"Consumo últimos "&MesesCPM&" meses"',"Consumo últimos "+N+" meses");
  sDet.getCell(HR,C.cpm).value="CPM (consumo mensual promedio)";
  for(let i=0;i<M;i++) sDet.getCell(HR,cMes0+i).value=_orRepMesTxt(meses[i]);
  for(let k=1;k<=nCols;k++){ const ce=sDet.getCell(HR,k); ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill(k>=C.obs&&k<=C.fin?"A16207":"1E293B"); ce.alignment={wrapText:true,vertical:"middle",horizontal:k<=C.ng?"left":"center"}; ce.border=bord; }
  sDet.getRow(HR).height=44;
  const nota=(k,t)=>{ sDet.getCell(HR,C[k]).note={texts:[{text:t,font:{size:9}}],margins:{insetmode:"custom",inset:[0.1,0.1,0.1,0.1]}}; };
  nota("cons","Lo que consumió el almacén en los últimos N meses: suma de los meses marcados «Sí» en la fila 5. Si el neto fuera negativo (reversas mayores a salidas) se toma 0.");
  nota("calc","Calc. surtir = Stock objetivo − Existencia del almacén. Positivo = le falta; negativo = le sobra.");
  nota("sug","Propuesta de la regla automática. Solo aplica a catálogos SIN SUSTITUTO: redondea Calc. surtir y no pasa de la existencia de "+D+". Con sustitutos, la propuesta es 0 y la decisión es manual.");
  nota("xs","Lo que realmente se va a surtir: la propuesta de la regla, salvo que el equipo la haya editado en la OR.");
  nota("sol","Suma de lo que el almacén pidió para este catálogo en la hoja «Solicitud del almacén». Se llena sola.");
  nota("det","Decisión final de los jefes para este catálogo (lista desplegable).");
  nota("fin","Piezas que finalmente se autorizan. Esta columna es la que se sube a la app (OR → Solicitud de correo).");

  // filas
  const catSit=(r,xs,sug)=>{ const calc=S*r.cpm-r.exAux, exceso=Math.max(0,r.exAux-UMB*r.cpm);
    if(xs>0) return xs>=Math.round(calc)?"Se surte completo":"Surtido parcial";
    if(Math.round(calc)<=0){ if(r.cpm===0) return r.exAux>0?"Sin consumo: existencia sin movimiento":"Sin consumo"; return exceso>0?"Excedente: tiene más de "+UMB+" meses":"Cubierto: tiene suficiente"; }
    if(r.ng!=="SIN SUSTITUTO") return "Con sustitutos: se define aparte";
    return r.exD<=0?"No hay existencia en "+D:"No se surte (decisión del equipo)"; };
  filas.forEach((o,ix)=>{
    const r=o.r, i=R0+ix, row=sDet.getRow(i);
    const A=k=>L(C[k])+i;
    const calc=S*r.cpm-r.exAux, sug=r.ng==="SIN SUSTITUTO"?Math.max(0,Math.min(Math.round(calc),r.exD)):0;
    const xs=r.xsurtir, stk=S*r.cpm, exceso=Math.max(0,r.exAux-UMB*r.cpm), sol=o.man?.pedidoSolicitud;
    const sit=catSit(r,xs,sug), rc=Math.round(calc);
    let why;
    if(r.cpm===0) why=r.exAux>0?"Sin consumo en la ventana; tiene "+r.exAux+" sin movimiento.":"Sin consumo ni existencia.";
    else { why="Consume "+r1(r.cpm)+" al mes; para "+S+" meses necesita "+r0(stk)+" y tiene "+r.exAux+".";
      if(xs>0) why+=" Faltan "+Math.max(0,rc)+"; se surten "+xs+(xs<rc?" (en "+D+" hay "+r.exD+")":"")+".";
      else if(Math.round(calc)<=0) why+=" Le alcanza para "+r1(r.exAux/r.cpm)+" meses"+(exceso>0?" (excedente de "+r0(exceso)+")":"")+".";
      else if(r.ng!=="SIN SUSTITUTO") why+=" Tiene sustitutos ("+r.ng+"): se define según el grupo.";
      else if(r.exD<=0) why+=" Faltan "+r0(calc)+" pero en "+D+" no hay existencia.";
      else why+=" Faltan "+r0(calc)+"; no se surte por decisión del equipo."; }
    row.getCell(C.cat).value=r.cat; row.getCell(C.desc).value=r.desc||""; row.getCell(C.um).value=r.um||""; row.getCell(C.area).value=r.area; row.getCell(C.ng).value=r.ng;
    for(let k=0;k<M;k++) row.getCell(cMes0+k).value=o.ser[k]||0;
    row.getCell(C.cons).value= M? fx(`MAX(0,SUMPRODUCT(--($${mesIni}$5:$${mesFin}$5="Sí"),${mesIni}${i}:${mesFin}${i}))`, r.consumo) : r.consumo;
    row.getCell(C.cpm).value=fx(`${A("cons")}/MesesCPM`, r.cpm);
    row.getCell(C.exA).value=r.exAux; row.getCell(C.exD).value=r.exD;
    row.getCell(C.stk).value=fx(`MesesStock*${A("cpm")}`, stk);
    row.getCell(C.calc).value=fx(`${A("stk")}-${A("exA")}`, calc);
    row.getCell(C.mInv).value=fx(`IF(${A("cpm")}>0,${A("exA")}/${A("cpm")},"S/C")`, r.cpm>0? r.exAux/r.cpm : "S/C");
    row.getCell(C.exc).value=fx(`MAX(0,${A("exA")}-UmbralExcedente*${A("cpm")})`, exceso);
    row.getCell(C.sug).value=fx(`IF(${A("ng")}="SIN SUSTITUTO",MAX(0,MIN(ROUND(${A("calc")},0),${A("exD")})),0)`, sug);
    row.getCell(C.xs).value=xs;
    row.getCell(C.cob).value=fx(`IF(${A("cpm")}>0,(${A("exA")}+${A("xs")})/${A("cpm")},"S/C")`, r.cpm>0?(r.exAux+xs)/r.cpm:"S/C");
    row.getCell(C.sit).value=fx(`IF(${A("xs")}>0,IF(${A("xs")}>=ROUND(${A("calc")},0),"Se surte completo","Surtido parcial"),IF(ROUND(${A("calc")},0)<=0,IF(${A("cpm")}=0,IF(${A("exA")}>0,"Sin consumo: existencia sin movimiento","Sin consumo"),IF(${A("exc")}>0,"Excedente: tiene más de "&UmbralExcedente&" meses","Cubierto: tiene suficiente")),IF(${A("ng")}<>"SIN SUSTITUTO","Con sustitutos: se define aparte",IF(${A("exD")}<=0,"No hay existencia en ${D}","No se surte (decisión del equipo)"))))`, sit);
    const pre=`"Consume "&ROUND(${A("cpm")},1)&" al mes; para "&MesesStock&" meses necesita "&ROUND(${A("stk")},0)&" y tiene "&${A("exA")}&"."`;
    row.getCell(C.why).value=fx(`IF(${A("cpm")}=0,IF(${A("exA")}>0,"Sin consumo en la ventana; tiene "&${A("exA")}&" sin movimiento.","Sin consumo ni existencia."),${pre}&IF(${A("xs")}>0," Faltan "&MAX(0,ROUND(${A("calc")},0))&"; se surten "&${A("xs")}&IF(${A("xs")}<ROUND(${A("calc")},0)," (en ${D} hay "&${A("exD")}&")","")&".",IF(ROUND(${A("calc")},0)<=0," Le alcanza para "&ROUND(${A("mInv")},1)&" meses"&IF(${A("exc")}>0," (excedente de "&ROUND(${A("exc")},0)&")","")&".",IF(${A("ng")}<>"SIN SUSTITUTO"," Tiene sustitutos ("&${A("ng")}&"): se define según el grupo.",IF(${A("exD")}<=0," Faltan "&ROUND(${A("calc")},0)&" pero en ${D} no hay existencia."," Faltan "&ROUND(${A("calc")},0)&"; no se surte por decisión del equipo.")))))`, why);
    const pcat=pedidoPorCat[r.cat]||0;
    row.getCell(C.sol).value=fx(`SUMIF(${SN}$A$${SR0}:$A$${SRN},${A("cat")}&"",${SN}$U$${SR0}:$U$${SRN})`, pcat);
    row.getCell(C.falt).value=fx(`IF(${A("sol")}=0,"",MAX(0,${A("sol")}-${A("xs")}))`, pcat>0?Math.max(0,pcat-xs):"");
    row.getCell(C.est).value=(ESTADOS_OR[r.estado]||{}).label||r.estado;
    row.getCell(C.obs).value=r.obs||"";
    // formato
    for(let k=1;k<=nCols;k++){ const ce=row.getCell(k); ce.font={name:F,size:10}; ce.border=bord; }
    const azul=k=>{ row.getCell(k).font={name:F,size:10,color:{argb:"FF"+AZULDATO}}; };
    [C.cat,C.desc,C.um,C.area,C.ng,C.exA,C.exD,C.xs,C.est,C.obs,C.det,C.fin].forEach(azul); for(let k=0;k<M;k++) azul(cMes0+k);
    for(let k=0;k<M;k++) row.getCell(cMes0+k).numFmt="#,##0;[Red]-#,##0";
    [C.cons,C.exA,C.exD,C.sug,C.xs,C.sol,C.falt,C.fin].forEach(k=>row.getCell(k).numFmt="#,##0");
    row.getCell(C.cpm).numFmt="#,##0.00"; row.getCell(C.stk).numFmt="#,##0.0"; row.getCell(C.calc).numFmt="#,##0.0;[Red]-#,##0.0"; row.getCell(C.exc).numFmt="#,##0.0"; row.getCell(C.mInv).numFmt="0.0"; row.getCell(C.cob).numFmt="0.0";
    [C.um,C.est,C.det].forEach(k=>row.getCell(k).alignment={horizontal:"center"});
    [C.mInv,C.cob].forEach(k=>row.getCell(k).alignment={horizontal:"right"});
    row.getCell(C.xs).font={name:F,size:10,bold:true,color:{argb:"FF"+AZULDATO}};
    if(xs>0) row.getCell(C.xs).fill=fill("DDF3E4");
    if(exceso>0) row.getCell(C.exc).fill=fill("FDEBC8");
    [C.obs,C.det,C.fin].forEach(k=>row.getCell(k).fill=fill(AMARILLO));
  });
  const widths={cat:11,desc:36,um:6,area:14,ng:20,cons:13,cpm:13,exA:12,exD:12,stk:12,calc:11,mInv:11,exc:12,sug:16,xs:11,cob:13,sit:30,why:70,sol:13,falt:12,obs:34,det:24,fin:13,est:12};
  for(const k in widths) sDet.getColumn(C[k]).width=widths[k]; for(let k=0;k<M;k++) sDet.getColumn(cMes0+k).width=9.5;
  sDet.views=[{state:"frozen",xSplit:2,ySplit:HR,topLeftCell:"C"+R0,activeCell:"C"+R0}];
  if(filas.length){
    sDet.autoFilter={from:{row:HR,column:1},to:{row:RN,column:nCols}};
    const sitRef=`${L(C.sit)}${R0}:${L(C.sit)}${RN}`, bg=c=>({fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+c},fgColor:{argb:"FF"+c}}});
    sDet.addConditionalFormatting({ref:sitRef,rules:[
      {type:"containsText",operator:"containsText",text:"Se surte",style:bg("DDF3E4"),priority:1},
      {type:"containsText",operator:"containsText",text:"parcial",style:bg("FDEBC8"),priority:2},
      {type:"containsText",operator:"containsText",text:"No hay existencia",style:bg("FBD5D5"),priority:3},
      {type:"containsText",operator:"containsText",text:"Con sustitutos",style:bg("E0E7FF"),priority:4},
      {type:"containsText",operator:"containsText",text:"Excedente",style:bg("FDEBC8"),priority:5}]});
    for(let i=R0;i<=RN;i++){
      sDet.getCell(i,C.det).dataValidation={type:"list",allowBlank:true,formulae:['"Surtir completo,Surtir parcial,No surtir,Pendiente,Conseguir / Esperar"']};
      sDet.getCell(i,C.fin).dataValidation={type:"decimal",operator:"greaterThanOrEqual",formula1:0,allowBlank:true,showErrorMessage:true,errorTitle:"Cantidad final",error:"Escribe un número de piezas (0 o más)."};
    }
  }
  sDet.pageSetup={orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:`${HR}:${HR}`};
  const rng=k=>`'Detalle OR'!$${L(C[k])}$${R0}:$${L(C[k])}$${Math.max(RN,R0)}`;

  // ---------- RESUMEN ----------
  const w=sRes; w.getColumn(1).width=46; w.getColumn(2).width=18; w.getColumn(3).width=78;
  const put=(r,a,b,cc)=>{ const x=w.getRow(r); if(a!=null) x.getCell(1).value=a; if(b!==undefined&&b!==null) x.getCell(2).value=b; if(cc!=null) x.getCell(3).value=cc; return x; };
  const sec=(r,t)=>{ w.mergeCells(r,1,r,3); const ce=w.getCell(r,1); ce.value=t; ce.font={name:F,size:11,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill("0A4EA3"); ce.alignment={vertical:"middle",indent:1}; w.getRow(r).height=22; };
  const par=(r,t,bold)=>{ w.mergeCells(r,1,r,3); const ce=w.getCell(r,1); ce.value=t; ce.font={name:F,size:10.5,bold:!!bold,color:{argb:"FF1E293B"}}; ce.alignment={wrapText:true,vertical:"top"}; w.getRow(r).height=heightFor(t,128); };
  w.mergeCells("A1:C1"); w.getCell("A1").value="Reporte de cálculo de la Orden de Reabasto"; w.getCell("A1").font={name:F,size:18,bold:true,color:{argb:"FF"+AZUL}}; w.getRow(1).height=30;
  w.mergeCells("A2:C2"); w.getCell("A2").value=`${alm} · ${nomAlm}   ←   surte ${D} · ${nomD}`; w.getCell("A2").font={name:F,size:13,bold:true,color:{argb:"FF1E293B"}};
  w.mergeCells("A3:C3"); w.getCell("A3").value=`Generado: ${fFecha}  ·  Existencias: archivo TOTAL del ${fTotal}  ·  Consumos: ${perTxt}, actualizados el ${fCons}`; w.getCell("A3").font={name:F,size:10,color:{argb:"FF475569"}};
  sec(5,"PARÁMETROS  (las celdas en azul se pueden cambiar; el Detalle se recalcula solo)");
  const parm=[[6,"Meses de consumo para el CPM (N)",N,"Nombre en las fórmulas: MesesCPM. Se promedian los últimos N meses cargados (máximo "+(M||"los cargados")+")."+(ventTxt?" Ventana actual: "+ventTxt+".":"")],
              [7,"Meses de stock objetivo",S,"Nombre en las fórmulas: MesesStock. Cuántos meses de consumo debería tener el almacén (entre 0.5 y 12)."],
              [8,"Umbral de excedente (meses)",UMB,"Nombre en las fórmulas: UmbralExcedente. Existencia por encima de este número de meses de consumo = excedente."],
              [9,"Meses de consumo cargados",M,"Nombre en las fórmulas: MesesCargados. Periodo: "+perTxt+". Dato; no cambiar."],
              [10,"Almacén que surte",D,nomD],
              [11,"Código del almacén de este reporte",alm,"No modificar: la app lo usa para comprobar que este archivo corresponde a la OR correcta."]];
  for(const [r,a,b,cc] of parm){ const x=put(r,a,b,cc); x.getCell(1).font={name:F,size:10.5,bold:true}; x.getCell(2).font={name:F,size:11,bold:true,color:{argb:"FF"+(r<=8?AZULDATO:"1E293B")}}; x.getCell(2).alignment={horizontal:"center"}; x.getCell(2).border=bord; if(r<=8) x.getCell(2).fill=fill("EAF1FB"); x.getCell(3).font={name:F,size:10,color:{argb:"FF475569"}}; x.getCell(3).alignment={wrapText:true,vertical:"top"}; x.height=heightFor(cc,92); }
  wb.definedNames.add("'Resumen'!$B$6","MesesCPM"); wb.definedNames.add("'Resumen'!$B$7","MesesStock"); wb.definedNames.add("'Resumen'!$B$8","UmbralExcedente"); wb.definedNames.add("'Resumen'!$B$9","MesesCargados");
  if(M) w.getCell("B6").dataValidation={type:"whole",operator:"between",formula1:1,formula2:M,allowBlank:false,showErrorMessage:true,errorTitle:"Meses de CPM",error:"Debe ser un entero entre 1 y "+M+" (los meses cargados)."};
  w.getCell("B7").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:12,allowBlank:false,showErrorMessage:true,errorTitle:"Stock objetivo",error:"Debe estar entre 0.5 y 12 meses."};
  w.getCell("B8").dataValidation={type:"decimal",operator:"between",formula1:0.5,formula2:24,allowBlank:false,showErrorMessage:true,errorTitle:"Umbral",error:"Debe estar entre 0.5 y 24 meses."};

  sec(13,"RESULTADO DE ESTA OR  (fórmulas sobre la hoja «Detalle OR»)");
  const nLin=preSol.length;
  const nCons=filas.filter(o=>o.r.consumo>0).length, nCalc=filas.filter(o=>S*o.r.cpm-o.r.exAux>0).length, nX=filas.filter(o=>o.r.xsurtir>0).length, nExc=filas.filter(o=>o.r.exAux-UMB*o.r.cpm>0).length, nSol=filas.filter(o=>o.man&&o.man.pedidoSolicitud!=null).length;
  const sumX=filas.reduce((s,o)=>s+(o.r.xsurtir>0?o.r.xsurtir:0),0);
  const res=[[14,"Catálogos incluidos en el reporte",fx(`COUNTA(${rng("cat")})`,filas.length),"Materiales con consumo, existencia en "+alm+" o captura en la OR."],
             [15,"Con consumo en la ventana",fx(`COUNTIF(${rng("cons")},">0")`,nCons),"Consumo de los últimos N meses mayor a 0."],
             [16,"Con Calc. surtir mayor a 0",fx(`COUNTIF(${rng("calc")},">0")`,nCalc),"Les falta existencia para llegar al stock objetivo."],
             [17,"Con X Surtir mayor a 0",fx(`COUNTIF(${rng("xs")},">0")`,nX),"Catálogos que se van a surtir."],
             [18,"Total X Surtir (piezas)",fx(`SUMIF(${rng("xs")},">0")`,sumX),"Suma de unidades de medida distintas (piezas, metros…); úsala solo como referencia."],
             [19,"Catálogos con excedente",fx(`COUNTIF(${rng("exc")},">0")`,nExc),"Existencia mayor a "+UMB+" meses de consumo."],
             [20,"Líneas en «Solicitud del almacén»",fx(`COUNTA(${SN}$A$${SR0}:$A$${SRN})`,nLin),"Catálogos que pidió el almacén (hoja «Solicitud del almacén»)."],
             [21,"Determinaciones finales capturadas",fx(`COUNTA(${rng("det")})+COUNTA(${SN}$Q$${SR0}:$Q$${SRN})`,0),"Filas con una determinación final elegida por los jefes (en «Detalle OR» y en «Solicitud del almacén»)."],
             [22,"Materiales sin consumo ni existencia en "+alm,omitidos,"Están en el Detalle, pero no tienen consumo en la ventana de meses cargados, ni existencia en "+alm+", ni captura: su Calc. surtir es 0. Se incluyen para que el reporte tenga todo el maestro."]];
  for(const [r,a,b,cc] of res){ const x=put(r,a,b,cc); x.getCell(1).font={name:F,size:10.5,bold:true}; x.getCell(2).font={name:F,size:11,bold:true}; x.getCell(2).numFmt="#,##0"; x.getCell(2).alignment={horizontal:"center"}; x.getCell(2).border=bord; x.getCell(3).font={name:F,size:10,color:{argb:"FF475569"}}; x.getCell(3).alignment={wrapText:true,vertical:"top"}; x.height=heightFor(cc,92); }

  sec(24,"CÓMO SE LLEGA AL X SURTIR  (paso a paso)");
  const pasos=[
    `1. CONSUMO. Del archivo de consumos mensuales se toma el consumo neto de ${alm} en cada mes (salidas de las clases de movimiento ${(doc?.clases||["201","202","221","222","281","282"]).join(", ")} menos sus reversas). Solo cuentan los últimos N meses (la «ventana»); ahora N = ${N}${ventTxt?" ("+ventTxt+")":""}. Esa suma es la columna «Consumo últimos N meses».`,
    `2. CPM (consumo promedio mensual) = consumo de la ventana ÷ N.`,
    `3. STOCK OBJETIVO = meses de stock (${S}) × CPM. Es la cantidad que debería tener el almacén.`,
    `4. CALC. SURTIR = stock objetivo − existencia del almacén en el TOTAL. Positivo = le falta; negativo = le sobra.`,
    `5. SUGERIDO AUTOMÁTICO. Es lo que propone la regla de la OR, solo para catálogos SIN SUSTITUTO (sin otro catálogo del mismo Nombre Genérico): se redondea el Calc. surtir y no puede pasar de lo que hay en ${D}. Si tiene sustitutos, la propuesta es 0 y la decisión es manual.`,
    `6. X SURTIR = lo que finalmente se surte: la propuesta de la regla, salvo que el equipo la haya editado en la OR. Aquí se muestra tal como está guardado.`,
    `7. SITUACIÓN Y POR QUÉ. Cada fila explica con sus números por qué se surte, se surte parcial o no se surte (sin existencia en ${D}, tiene sustitutos, ya tiene suficiente, excedente…).`,
    `8. EXCEDENTE = existencia − ${UMB} × CPM (si es positivo). Sin consumo, toda la existencia es excedente. Sirve para negociar qué devolver o dejar de enviar.`
  ];
  pasos.forEach((t,i)=>par(25+i,t));
  const ej=filas.filter(o=>o.r.xsurtir>0&&o.r.consumo>0).sort((a,b)=>b.r.consumo-a.r.consumo)[0];
  let rEj=25+pasos.length+1;
  sec(rEj,"EJEMPLO CON DATOS REALES DE ESTA OR");
  if(ej){
    const r=ej.r, f=n=>(Math.round(n*100)/100).toLocaleString("es-MX"), win=ej.ser.slice(M-N), stk=S*r.cpm;
    const filaEj=R0+filas.indexOf(ej);
    const lineas=[
      `Catálogo ${r.cat} · ${r.desc} (${r.um||"—"}) · Área ${r.area} · Nombre genérico ${r.ng}   → fila ${filaEj} de «Detalle OR»`,
      `Consumo mensual en la ventana (${ventTxt||"—"}): ${win.map(x=>f(x)).join(" + ")} = ${f(r.consumo)}`,
      `CPM = ${f(r.consumo)} ÷ ${N} = ${f(r.cpm)} por mes`,
      `Stock objetivo = ${S} × ${f(r.cpm)} = ${f(stk)}`,
      `Existencia en ${alm} = ${f(r.exAux)}  →  Calc. surtir = ${f(stk)} − ${f(r.exAux)} = ${f(stk-r.exAux)}`,
      `Existencia en ${D} = ${f(r.exD)}  →  Sugerido = ${r.ng==="SIN SUSTITUTO"? `MAX(0; MIN(${Math.round(stk-r.exAux)}; ${f(r.exD)})) = ${f(Math.max(0,Math.min(Math.round(stk-r.exAux),r.exD)))}` : "0 (tiene sustitutos: decisión manual)"}`,
      `X Surtir = ${f(r.xsurtir)}${r.obs?` · Observación del equipo: ${r.obs}`:""}`
    ];
    lineas.forEach((t,i)=>{ par(rEj+1+i,t,i===0); });
    rEj+=lineas.length+1;
  } else { par(rEj+1,"No hay catálogos con consumo y X Surtir mayor a 0 para mostrar un ejemplo."); rEj+=2; }
  rEj+=1;
  sec(rEj,"CÓMO USARLO EN LA REUNIÓN CON EL ALMACÉN");
  [`• «Detalle OR»: una fila por catálogo, todas las áreas (filtros en los encabezados). Las columnas «Situación» y «Por qué» explican cada decisión con sus números.`,
   `• Al iniciar la reunión, pega en la hoja «Solicitud del almacén» (desde la celda A6) las columnas Catálogo y Cantidad de la tabla que comparta el jefe del almacén. La hoja marca sola qué se puede surtir completo, parcial o nada, y por qué; en «Detalle OR» aparece lo que pidió cada catálogo.`,
   `• Todo lo que se escriba en «Cantidad final a surtir» aparece solo en la hoja «Surtido final» (con catálogo, descripción, UM y área), lista para copiar y pegar.`,
   `• Lo que se necesite forzosamente y no alcance en ${D} se marca en la hoja «Solicitud del almacén» (columnas V a AE): «Sí», cantidad y de qué almacén(es) se consigue. El archivo valida que el almacén de origen tenga existencia y que las cantidades sumen.`,
   `• Las columnas amarillas las capturan los jefes: Observaciones, Determinación final (lista) y Cantidad final a surtir, tanto en «Detalle OR» como en «Solicitud del almacén».`,
   `• Después se sube este mismo archivo en la app (OR → 📋 Solicitud de correo): se leen las «Cantidades finales» (si no hay ninguna, lo solicitado), se comparan contra lo ya surtido y contra la existencia de ${D}, y se agrega solo la diferencia. Si hay que reducir un X Surtir, se hace a mano en la OR.`,
   `• Letra azul = dato de su fuente. Letra negra = fórmula de Excel (se audita con un clic). X Surtir, estado y observaciones son lo capturado en la OR y no se recalculan al cambiar parámetros; todo lo demás sí.`,
   `• «Fórmulas y fuentes»: cada columna con su fórmula y de qué archivo sale, y cómo se definen los parámetros. «Surtido final»: tabla lista para copiar con lo autorizado.`
  ].forEach((t,i)=>par(rEj+1+i,t));

  // ---------- MAESTRO (oculta) y SOLICITUD ADICIONAL ----------
  const mats=Object.keys(DB.materiales||{}); const NM=mats.length+1;
  sMae.addRow(["Catálogo","Descripción","UM","Área","Exist. "+alm,"Exist. "+D]);
  sMae.getCell(1,7).value="Otros almacenes de Pacífico Golfo con existencia";
  const sEx=wb.addWorksheet("Existencias",{state:"hidden"}); sEx.addRow(["Catálogo","Almacén","Existencia"]);
  const codsOtros=new Set();
  mats.forEach(cat=>{ const m=mat(cat), e=DB.existencias?.[cat]||{};
    const otros=Object.keys(e).filter(a=>a!==alm&&a!==D&&(+e[a]||0)>0&&(typeof txEsGolfo!=="function"||txEsGolfo(a))).sort((x,y)=>e[y]-e[x]);
    otros.forEach(a=>{ codsOtros.add(a); sEx.addRow([String(cat),a,+e[a]]); });
    const txt=otros.slice(0,6).map(a=>a+" ("+Math.round(e[a]).toLocaleString("en-US")+")").join(" · ")+(otros.length>6?" · +"+(otros.length-6)+" más":"");
    sMae.addRow([String(cat),m.desc||"",m.um||"",m.area||"Sin clasificar",e[alm]||0,e[D]||0,txt||"Ningún otro almacén de Pacífico Golfo tiene existencia"]); });
  const sLis=wb.addWorksheet("Listas",{state:"hidden"}); sLis.addRow(["Almacén","Nombre"]);
  const listaAlm=[...codsOtros].sort(); listaAlm.forEach(a=>sLis.addRow([a,almName(a)]));
  const NEX=sEx.rowCount, NLI=Math.max(2,listaAlm.length+1);
  const ad=sAdi;
  const wd=[16,12,40,7,14,12,11,12,13,12,13,12,26,64,40,34,24,13]; wd.forEach((x,k)=>ad.getColumn(k+1).width=x);
  ad.mergeCells("A1:AE1"); ad.getCell("A1").value=`Solicitud del almacén · ${alm} · ${nomAlm}`; ad.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; ad.getRow(1).height=28;
  ad.mergeCells("A2:AE2"); ad.getCell("A2").value=`Al iniciar la reunión, pega en A6 las columnas Catálogo y Cantidad de la tabla del jefe del almacén (solo esas dos). Las columnas grises se calculan solas contra la OR y la existencia de ${D}; las amarillas las capturan los jefes. Si algo no alcanza en ${D} pero se necesita de forma forzosa, márcalo «Sí» en «¿Conseguir fuera de ${D}?», anota la cantidad y elige de qué almacén(es) sale (columnas Origen); la columna «Validación del abasto» confirma que los orígenes sumen lo necesario y que tengan existencia. Capacidad: ${NSOL} líneas.`; ad.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}};
  const enc2=["Catálogo","Cantidad solicitada","Descripción","UM","Área","Existencia "+alm,"CPM","Meses de inventario","Ya se surte en la OR (X Surtir)","Existencia "+D,"Se puede surtir (total)","Faltante sin cubrir","Veredicto","Por qué","Alerta","Observaciones","Determinación final","Cantidad final a surtir"];
  const pegar=[0,1], jefes=[15,16,17];
  enc2.forEach((t,k)=>{ const ce=ad.getCell(5,k+1); ce.value=t; ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill(pegar.includes(k)||jefes.includes(k)?"A16207":"1E293B"); ce.alignment={wrapText:true,vertical:"middle",horizontal:k>=2&&k<=13&&k!==2?"center":"left"}; ce.border=bord; }); ad.getRow(5).height=44;
  ["Fila en Detalle","Fila en Maestro","Cantidad (número)"].forEach((t,k)=>{ ad.getCell(5,19+k).value=t; ad.getCell(5,19+k).font={name:F,size:8,color:{argb:"FF94A3B8"}}; });
  ad.getColumn(19).hidden=true; ad.getColumn(20).hidden=true; ad.getColumn(21).hidden=true;
  const DR=k=>`'Detalle OR'!$${L(C[k])}$${R0}:$${L(C[k])}$${Math.max(RN,R0)}`, MR=col=>`Maestro!$${col}$2:$${col}$${NM}`;
  const filaPorCat=new Map(filas.map((o,ix)=>[o.r.cat,o]));
  const evalLin=(cat,q)=>{ // mismos cálculos que las fórmulas, para dejar los resultados guardados
    const ex=!!DB.materiales[cat]; if(!ex) return {ex:false};
    const m=mat(cat), e=DB.existencias?.[cat]||{}, exA=e[alm]||0, exD=e[D]||0, o=filaPorCat.get(cat), cpm=o?o.r.cpm:0, xs=o?o.r.xsurtir:0;
    const K=xs+Math.min(Math.max(0,q-xs),Math.max(0,exD-xs)), Lf=Math.max(0,q-K), mI=cpm>0?exA/cpm:"S/C";
    const ver=q<=0?"Sin cantidad":q<=xs?"Ya cubierto por la OR":Lf<=0?"Se puede surtir completo":K>xs?"Surtido parcial":"No hay existencia en "+D;
    const why="Pide "+q+"; en la OR ya se surten "+xs+"; en "+D+" hay "+exD+(Lf<=0?(q<=xs?". Ya está cubierto.":". Se pueden surtir "+K+"."):(K>xs?". Solo se pueden surtir "+K+" (faltan "+Lf+").":". No hay existencia disponible para surtirlo."));
    const al=cpm===0?(exA>0?"Sin consumo en los últimos "+N+" meses y ya tiene "+exA:"Sin consumo en los últimos "+N+" meses"):(exA>UMB*cpm?"Ya tiene "+r1(mI)+" meses de inventario (excedente)":"Con lo que pide quedaría con "+r1((exA+q)/cpm)+" meses de inventario");
    return {ex:true,desc:m.desc||"",um:m.um||"",area:m.area||"Sin clasificar",exA,cpm,mI,xs,exD,K,Lf,ver,why,al,fd:o?filas.indexOf(o)+1:0,fm:Object.keys(DB.materiales).indexOf(cat)+1};
  };
  const cuentas={comp:0,parc:0,sin:0,noex:0,lin:0};
  for(let n=0;n<NSOL;n++){
    const i=SR0+n, pre=preSol[n], q=pre?(+pre[1]||0):0, ev=pre?evalLin(pre[0],q):null, A=`$A${i}`;
    if(pre){ ad.getCell(i,1).value=String(pre[0]); ad.getCell(i,2).value=+pre[1]; }
    const base=`IF(OR(${A}="",$T${i}=0),"",`;
    const cv=(f,r)=>fx(f,pre&&ev?r:"");
    ad.getCell(i,19).value=fx(`IF(${A}="","",IFERROR(MATCH(${A}&"",${DR("cat")},0),0))`, pre?ev.fd||0:"");
    ad.getCell(i,20).value=fx(`IF(${A}="","",IFERROR(MATCH(${A}&"",${MR("A")},0),0))`, pre?(ev.ex?ev.fm:0):"");
    ad.getCell(i,21).value=fx(`IF(${A}="","",IF(ISNUMBER($B${i}),$B${i},IFERROR(VALUE(SUBSTITUTE($B${i}&"",",","")),0)))`, pre?q:"");
    ad.getCell(i,3).value=cv(`IF(${A}="","",IF($T${i}=0,"No existe en el maestro",INDEX(${MR("B")},$T${i})))`, ev&&ev.ex?ev.desc:"No existe en el maestro");
    ad.getCell(i,4).value=cv(`${base}INDEX(${MR("C")},$T${i}))`, ev&&ev.um);
    ad.getCell(i,5).value=cv(`${base}INDEX(${MR("D")},$T${i}))`, ev&&ev.area);
    ad.getCell(i,6).value=cv(`${base}INDEX(${MR("E")},$T${i}))`, ev&&ev.exA);
    ad.getCell(i,7).value=cv(`${base}IF($S${i}>0,INDEX(${DR("cpm")},$S${i}),0))`, ev&&ev.cpm);
    ad.getCell(i,8).value=cv(`${base}IF($G${i}>0,$F${i}/$G${i},"S/C"))`, ev&&ev.mI);
    ad.getCell(i,9).value=cv(`${base}IF($S${i}>0,INDEX(${DR("xs")},$S${i}),0))`, ev&&ev.xs);
    ad.getCell(i,10).value=cv(`${base}INDEX(${MR("F")},$T${i}))`, ev&&ev.exD);
    ad.getCell(i,11).value=cv(`${base}$I${i}+MIN(MAX(0,$U${i}-$I${i}),MAX(0,$J${i}-$I${i})))`, ev&&ev.K);
    ad.getCell(i,12).value=cv(`${base}MAX(0,$U${i}-$K${i}))`, ev&&ev.Lf);
    ad.getCell(i,13).value=cv(`IF(${A}="","",IF($T${i}=0,"Catálogo no existe",IF($U${i}<=0,"Sin cantidad",IF($U${i}<=$I${i},"Ya cubierto por la OR",IF($L${i}<=0,"Se puede surtir completo",IF($K${i}>$I${i},"Surtido parcial","No hay existencia en ${D}"))))))`, ev?(ev.ex?ev.ver:"Catálogo no existe"):"");
    ad.getCell(i,14).value=cv(`${base}"Pide "&$U${i}&"; en la OR ya se surten "&$I${i}&"; en ${D} hay "&$J${i}&IF($L${i}<=0,IF($U${i}<=$I${i},". Ya está cubierto.",". Se pueden surtir "&$K${i}&"."),IF($K${i}>$I${i},". Solo se pueden surtir "&$K${i}&" (faltan "&$L${i}&").",". No hay existencia disponible para surtirlo.")))`, ev&&ev.why);
    ad.getCell(i,15).value=cv(`${base}IF($G${i}=0,IF($F${i}>0,"Sin consumo en los últimos "&MesesCPM&" meses y ya tiene "&$F${i},"Sin consumo en los últimos "&MesesCPM&" meses"),IF($F${i}>UmbralExcedente*$G${i},"Ya tiene "&ROUND($H${i},1)&" meses de inventario (excedente)","Con lo que pide quedaría con "&ROUND(($F${i}+$U${i})/$G${i},1)&" meses de inventario")))`, ev&&ev.al);
    if(pre){ if(!ev.ex) cuentas.noex++; else { cuentas.lin++; if(ev.ver==="Surtido parcial") cuentas.parc++; else if(ev.ver.startsWith("No hay")) cuentas.sin++; else if(ev.ver==="Se puede surtir completo"||ev.ver==="Ya cubierto por la OR") cuentas.comp++; } }
    for(let k=1;k<=18;k++){ const ce=ad.getCell(i,k); ce.border=bord; ce.font={name:F,size:10,color:{argb:"FF"+([1,2,16,17,18].includes(k)?AZULDATO:"1E293B")}}; if([1,2,16,17,18].includes(k)) ce.fill=fill(AMARILLO); else ce.fill=fill("F8FAFC"); }
    ad.getCell(i,1).numFmt="@"; ad.getCell(i,2).numFmt="#,##0"; [6,9,10,11,12,18].forEach(k=>ad.getCell(i,k).numFmt="#,##0"); ad.getCell(i,7).numFmt="#,##0.00"; ad.getCell(i,8).numFmt="0.0";
    [4,17].forEach(k=>ad.getCell(i,k).alignment={horizontal:"center"}); ad.getCell(i,8).alignment={horizontal:"right"};
    ad.getCell(i,17).dataValidation={type:"list",allowBlank:true,formulae:['"Surtir completo,Surtir parcial,No surtir,Pendiente,Conseguir / Esperar"']};
    ad.getCell(i,18).dataValidation={type:"decimal",operator:"greaterThanOrEqual",formula1:0,allowBlank:true,showErrorMessage:true,errorTitle:"Cantidad final",error:"Escribe un número de piezas (0 o más)."};
  }
  const bg2=c=>({fill:{type:"pattern",pattern:"solid",bgColor:{argb:"FF"+c},fgColor:{argb:"FF"+c}}});
  // --- CONSEGUIR EN OTROS ALMACENES (columnas 22-31) ---
  const NC=[["¿Conseguir fuera de "+D+"?",13],["Cantidad a conseguir",13],["Almacenes de Pacífico Golfo con existencia (referencia)",46],["Origen 1",10],["Cant. origen 1",11],["Origen 2",10],["Cant. origen 2",11],["Origen 3",10],["Cant. origen 3",11],["Validación del abasto",46]];
  NC.forEach(([t,w],k)=>{ const ce=ad.getCell(5,22+k); ce.value=t; ad.getColumn(22+k).width=w; ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill([2].includes(k)||k===9?"1E293B":"A16207"); ce.alignment={wrapText:true,vertical:"middle",horizontal:"center"}; ce.border=bord; });
  ad.mergeCells("V4:AE4"); ad.getCell("V4").value="CONSEGUIR EN OTROS ALMACENES (lo que no alcanza en "+D+" y se necesita forzosamente)"; ad.getCell("V4").font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ad.getCell("V4").fill=fill("B45309"); ad.getCell("V4").alignment={horizontal:"center"};
  const EXR=`Existencias!$C$2:$C$${NEX}`, ECR=`Existencias!$A$2:$A$${NEX}`, EAR=`Existencias!$B$2:$B$${NEX}`;
  const sumEx=(i,oc)=>`SUMIFS(${EXR},${ECR},$A${i}&"",${EAR},${oc}${i})`;
  const prob=(i,o,c)=>`IF(AND(${o}${i}<>"",N(${c}${i})>${sumEx(i,o)}),${o}${i}&" solo tiene "&${sumEx(i,o)}&". ","")&IF(AND(${o}${i}="",N(${c}${i})>0),"Falta el almacén de origen. ","")`;
  for(let n=0;n<NSOL;n++){ const i=SR0+n;
    ad.getCell(i,24).value=fx(`IF($A${i}="","",IF($T${i}=0,"",INDEX(${MR("G")},$T${i})))`,"");
    ad.getCell(i,31).value=fx(`IF($V${i}<>"Sí","",IF(N($W${i})<=0,"Falta la cantidad a conseguir.",IF(N($Z${i})+N($AB${i})+N($AD${i})<>$W${i},"Los orígenes suman "&(N($Z${i})+N($AB${i})+N($AD${i}))&" y se necesitan "&$W${i}&". ","")&${prob(i,"Y","Z")}&${prob(i,"AA","AB")}&${prob(i,"AC","AD")}&IF(AND(N($Z${i})+N($AB${i})+N($AD${i})=$W${i},${prob(i,"Y","Z")}&${prob(i,"AA","AB")}&${prob(i,"AC","AD")}=""),"✔ Abasto completo","")))`,"");
    for(let k=22;k<=31;k++){ const ce=ad.getCell(i,k); ce.border=bord; ce.font={name:F,size:10,color:{argb:"FF"+([24,31].includes(k)?"1E293B":AZULDATO)}}; ce.fill=fill([24,31].includes(k)?"F8FAFC":AMARILLO); if([22,25,27,29].includes(k)) ce.alignment={horizontal:"center"}; if([23,26,28,30].includes(k)) ce.numFmt="#,##0"; }
    ad.getCell(i,22).dataValidation={type:"list",allowBlank:true,formulae:['"Sí,No"']};
    [23,26,28,30].forEach(k=>ad.getCell(i,k).dataValidation={type:"decimal",operator:"greaterThanOrEqual",formula1:0,allowBlank:true,showErrorMessage:true,errorTitle:"Cantidad",error:"Escribe un número de piezas (0 o más)."});
    [25,27,29].forEach(k=>ad.getCell(i,k).dataValidation={type:"list",allowBlank:true,formulae:[`Listas!$A$2:$A$${NLI}`],showErrorMessage:true,errorTitle:"Almacén de origen",error:"Elige un almacén de la lista (solo aparecen los que tienen existencia de algún material)."});
  }
  ad.addConditionalFormatting({ref:`AE${SR0}:AE${SRN}`,rules:[{type:"containsText",operator:"containsText",text:"✔",style:bg2("DDF3E4"),priority:1},{type:"expression",formulae:[`AND(AE${SR0}<>"",ISERROR(SEARCH("✔",AE${SR0})))`],style:bg2("FBD5D5"),priority:2}]});
  const rv=`M${SR0}:M${SRN}`;
  ad.addConditionalFormatting({ref:rv,rules:[
    {type:"containsText",operator:"containsText",text:"completo",style:bg2("DDF3E4"),priority:1},
    {type:"containsText",operator:"containsText",text:"Ya cubierto",style:bg2("DDF3E4"),priority:2},
    {type:"containsText",operator:"containsText",text:"parcial",style:bg2("FDEBC8"),priority:3},
    {type:"containsText",operator:"containsText",text:"No hay existencia",style:bg2("FBD5D5"),priority:4},
    {type:"containsText",operator:"containsText",text:"no existe",style:bg2("FBD5D5"),priority:5}]});
  ad.mergeCells("A3:AE3");
  const MV=`$M$${SR0}:$M$${SRN}`;
  ad.getCell("A3").value=fx(`"Líneas: "&COUNTA($A$${SR0}:$A$${SRN})&"   ·   Se pueden surtir (completas o ya cubiertas): "&(COUNTIF(${MV},"Se puede surtir completo")+COUNTIF(${MV},"Ya cubierto por la OR"))&"   ·   Surtido parcial: "&COUNTIF(${MV},"Surtido parcial")&"   ·   Sin existencia en ${D}: "&COUNTIF(${MV},"No hay existencia*")&"   ·   Catálogos que no existen: "&COUNTIF(${MV},"Catálogo no existe")&"   ·   Por conseguir en otros almacenes: "&COUNTIF($V$${SR0}:$V$${SRN},"Sí")`,
    "Líneas: "+preSol.length+"   ·   Se pueden surtir (completas o ya cubiertas): "+cuentas.comp+"   ·   Surtido parcial: "+cuentas.parc+"   ·   Sin existencia en "+D+": "+cuentas.sin+"   ·   Catálogos que no existen: "+cuentas.noex+"   ·   Por conseguir en otros almacenes: 0");
  ad.getCell("A3").font={name:F,size:11,bold:true,color:{argb:"FF1E293B"}}; ad.getCell("A3").fill=fill("EAF1FB"); ad.getRow(3).height=22;
  ad.views=[{showGridLines:false,state:"frozen",xSplit:2,ySplit:5}];
  ad.pageSetup={orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0};

  // ---------- FÓRMULAS Y FUENTES ----------
  const g=sFor; [26,22,52,54,58].forEach((x,i)=>g.getColumn(i+1).width=x);
  g.mergeCells("A1:E1"); g.getCell("A1").value="Fórmulas y fuentes de cada dato"; g.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; g.getRow(1).height=28;
  const hdr=(r,arr)=>{ arr.forEach((t,i)=>{ const ce=g.getCell(r,i+1); ce.value=t; ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill("1E293B"); ce.alignment={vertical:"middle",wrapText:true}; ce.border=bord; }); g.getRow(r).height=24; };
  const fil=(r,arr)=>{ let h=16; arr.forEach((t,i)=>{ const ce=g.getCell(r,i+1); ce.value=t; ce.font={name:F,size:10,bold:i===0}; ce.alignment={wrapText:true,vertical:"top"}; ce.border=bord; h=Math.max(h,heightFor(t,[26,22,52,54,58][i]*1.05)); }); g.getRow(r).height=h; };
  const bandaG=(r,t,col)=>{ g.mergeCells(r,1,r,5); const ce=g.getCell(r,1); ce.value=t; ce.font={name:F,size:11,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill(col); ce.alignment={indent:1,vertical:"middle"}; g.getRow(r).height=22; };
  bandaG(3,"VARIABLES (parámetros) Y CÓMO SE DEFINEN","0A4EA3");
  hdr(4,["Variable","Dónde está","Valor en este reporte","Qué significa","De dónde sale el valor"]);
  [["MesesCPM","Resumen, celda B6",String(N),"Número de meses (N) de consumo que se promedian para el CPM.","Es el campo «CPM (meses)» de la pantalla de la OR en el momento de exportar (por defecto 6; nunca mayor a los meses cargados). Se puede cambiar en el Excel."],
   ["MesesStock","Resumen, celda B7",String(S),"Meses de consumo que debería tener el almacén (stock objetivo).","Es el campo «Stock obj.» de la pantalla de la OR (por defecto 1.5; entre 0.5 y 12). Se puede cambiar en el Excel."],
   ["UmbralExcedente","Resumen, celda B8",String(UMB),"Meses de consumo por encima de los cuales la existencia es excedente.","Regla fija de la OR ("+UMB+" meses). Se puede cambiar en el Excel."],
   ["MesesCargados","Resumen, celda B9",String(M),"Meses que trae el archivo de consumos; define cuántos meses hay en el Detalle.","Periodo del archivo consumos_mensuales.json: "+perTxt+"."]
  ].forEach((t,i)=>fil(5+i,t));
  let rg=5+4+1;
  bandaG(rg,"COLUMNAS DEL «DETALLE OR»","15803D"); hdr(rg+1,["Concepto","Columna (Detalle OR)","Fórmula en Excel","En palabras","Fuente del dato"]);
  const Lc=k=>L(C[k]);
  const T=[
    ["Consumo mensual","Meses ("+(M?mesIni+"–"+mesFin:"—")+")","(dato)","Consumo neto del almacén en cada mes: salidas menos reversas.","consumos_mensuales.json · hecho a partir del Excel de consumo (año, mes, almacén, catálogo, clase de movimiento, cantidad). Clases: "+(doc?.clases||[]).join(", ")+". Periodo "+perTxt+"."],
    ["Mes en la ventana","Fila 5 de los meses","=SI(posición del mes > MesesCargados − MesesCPM; \"Sí\"; \"—\")","Marca los últimos N meses.","Parámetro MesesCPM."],
    ["Consumo últimos N meses (ventana)",Lc("cons"),`=MAX(0; SUMAPRODUCTO(--(fila 5="Sí"); meses de la fila))`,"Lo que consumió el almacén en los últimos N meses: suma de los meses marcados «Sí»; nunca menor a 0.","Se calcula con los meses de arriba."],
    ["CPM",Lc("cpm"),`=${Lc("cons")}/MesesCPM`,"Consumo de la ventana ÷ N meses.","Se calcula."],
    ["Existencia "+alm,Lc("exA"),"(dato)","Cantidad en libre utilización del almacén.","TOTAL.xlsx (export SAP S/4HANA, columna LibrUtiliz, sumada por material y almacén) → datos.enc. Archivo del "+fTotal+"."],
    ["Existencia "+D,Lc("exD"),"(dato)","Cantidad disponible en el almacén que surte.","Igual que la anterior (TOTAL, almacén "+D+")."],
    ["Stock objetivo",Lc("stk"),`=MesesStock*${Lc("cpm")}`,"Cuánto debería tener el almacén.","Parámetro MesesStock."],
    ["Calc. surtir",Lc("calc"),`=${Lc("stk")}-${Lc("exA")}`,"Stock objetivo menos existencia. Positivo = falta; negativo = sobra.","Se calcula."],
    ["Meses de inventario",Lc("mInv"),`=SI(${Lc("cpm")}>0; ${Lc("exA")}/${Lc("cpm")}; "S/C")`,"Para cuántos meses alcanza lo que tiene el almacén. S/C = sin consumo.","Se calcula."],
    ["Excedente",Lc("exc"),`=MAX(0; ${Lc("exA")} − UmbralExcedente × ${Lc("cpm")})`,"Piezas por encima de "+UMB+" meses de consumo.","Parámetro UmbralExcedente."],
    ["Sugerido automático (desde "+D+")",Lc("sug"),`=SI(${Lc("ng")}="SIN SUSTITUTO"; MAX(0; MIN(REDONDEAR(${Lc("calc")};0); ${Lc("exD")})); 0)`,"Lo que propone la regla de la OR: solo para catálogos sin sustituto; se redondea el Calc. surtir y no puede pasar de la existencia de "+D+". Con sustitutos propone 0 (decisión manual).","Se calcula. El Nombre genérico viene de NombresGenericos.xlsx (col. F) más las correcciones del equipo (ng_correcciones.json)."],
    ["X Surtir",Lc("xs"),"(dato)","Lo que se surte: la propuesta de la regla, salvo que se haya editado a mano.","Capturado en la OR por el equipo (guardado en el navegador de quien la trabaja). Se muestra tal cual, no se recalcula."],
    ["Meses de cobertura",Lc("cob"),`=SI(${Lc("cpm")}>0; (${Lc("exA")}+${Lc("xs")})/${Lc("cpm")}; "S/C")`,"Para cuántos meses alcanzará el almacén después de surtirle el X Surtir.","Se calcula."],
    ["Situación",Lc("sit"),"=SI(X Surtir>0; completo o parcial; SI(Calc. redondeado ≤0; cubierto/excedente/sin consumo; SI(tiene sustitutos; …; SI(D041 sin existencia; …))))","Resultado de la fila en una frase corta, filtrable.","Se calcula con las columnas anteriores."],
    ["Por qué",Lc("why"),"(texto armado con fórmulas)","Explica con los números de la fila por qué se surte, se surte parcial o no se surte.","Se calcula con las columnas anteriores."],
    ["Pidió el almacén",Lc("sol"),`=SUMAR.SI(hoja «Solicitud del almacén», columna A; catálogo; columna de cantidad)`,"Lo que el almacén pidió de este catálogo en la reunión.","Hoja «Solicitud del almacén» (tabla pegada del jefe del almacén)."],
    ["Faltante vs X Surtir",Lc("falt"),`=SI(pidió=0; ""; MAX(0; pidió − ${Lc("xs")}))`,"Lo que pide el almacén y no está cubierto por el X Surtir.","Se calcula."],
    ["Observaciones, Determinación final y Cantidad final",Lc("obs")+", "+Lc("det")+", "+Lc("fin"),"(dato; lo capturan los jefes)","Notas, decisión (lista) y piezas autorizadas. Las observaciones traen precargadas las de la OR.","Capturas de los jefes. La cantidad final es la que se sube a la app."],
    ["Estado en la OR",Lc("est"),"(dato)","Estado de seguimiento capturado por el equipo en la OR.","Capturas de la OR."],
    ["Conseguir en otros almacenes",Lc("sol")?"Hoja «Solicitud del almacén», columnas V–AE":"","(dato; lo capturan los jefes)","Lo que no alcanza en "+D+" y se necesita forzosamente se marca «Sí», con cantidad y almacén(es) de origen (hasta 3). La validación compara con la existencia de cada origen.","Existencias de los demás almacenes del TOTAL (hoja oculta «Existencias»)."],
    ["Hoja «Solicitud del almacén»","(otra hoja)","Veredicto = SI(ya cubierto…; SI(faltante=0; completo; SI(hay algo en D041; parcial; sin existencia)))","Para cada línea pegada: Se puede surtir = X Surtir + MIN(faltante; disponible en D041 que no está ya comprometido en el X Surtir). Es la misma cuenta de «Solicitud de correo» en la app.","Tabla pegada por el jefe del almacén (catálogo y cantidad) cruzada con el Detalle y con las existencias del TOTAL."],
    ["Descripción, UM, Área","B, C, D","(dato)","Datos del catálogo.","Base_Maestra_General_41.xlsx (maestro de materiales)."]
  ];
  T.forEach((t,i)=>fil(rg+2+i,t));
  let rs=rg+2+T.length+1; bandaG(rs,"INVENTARIO DE FUENTES","15803D");
  hdr(rs+1,["Dato","Sistema de origen","Archivo","Fecha / versión","Notas"]);
  [["Existencias por almacén","SAP S/4HANA (export TOTAL)","TOTAL.xlsx → datos.enc","TOTAL del "+fTotal,"Libre utilización por material y almacén."],
   ["Consumo mensual","Excel de consumo mensual","consumos_mensuales.json","Actualizado el "+fCons+" · periodo "+perTxt,"Neto = salidas menos reversas, por mes."],
   ["Catálogo, UM, Área","Base maestra","Base_Maestra_General_41.xlsx","Incluida en datos.enc ("+fTotal+")","Maestro de materiales."],
   ["Nombre genérico","Nombres genéricos","NombresGenericos.xlsx + ng_correcciones.json","Incluida en datos.enc ("+fTotal+")","Define qué catálogos son sustitutos entre sí."],
   ["X Surtir, estado, observaciones, solicitud","Capturas del equipo en la OR","Navegador del usuario (localStorage)","Al "+fFecha,"Se respaldan con «Respaldo» en la OR."]
  ].forEach((t,i)=>fil(rs+2+i,t));
  g.views=[{showGridLines:false,state:"frozen",ySplit:2}];

  // ---------- SURTIDO FINAL (tabla lista para copiar) ----------
  { const f=sFin, CAP=(RN-R0+1)+NSOL, F0=5, FN=F0+CAP-1, HC=C.est+1;
    const dcol=k=>`'Detalle OR'!$${L(C[k])}$${R0}:$${L(C[k])}$${RN}`, dH=`'Detalle OR'!$${L(HC)}$${R0}:$${L(HC)}$${RN}`, sH=`${SN}$AF$${SR0}:$AF$${SRN}`;
    // auxiliares: Detalle (columna oculta) y Solicitud (AF oculta)
    sDet.getCell(HR,HC).value="n final (aux)"; sDet.getCell(HR,HC).font={name:F,size:8,color:{argb:"FF94A3B8"}}; sDet.getColumn(HC).hidden=true;
    for(let r=R0;r<=RN;r++) sDet.getCell(r,HC).value=fx(`IF(N(${L(C.fin)}${r})>0,COUNT(${L(HC)}$${HR}:${L(HC)}${r-1})+1,"")`,"");
    ad.getCell(5,32).value="n final (aux)"; ad.getCell(5,32).font={name:F,size:8,color:{argb:"FF94A3B8"}}; ad.getColumn(32).hidden=true;
    for(let i=SR0;i<=SRN;i++) ad.getCell(i,32).value=fx(`IF($A${i}="","",IF(N($R${i})>0,IF($S${i}>0,IF(N(INDEX(${dcol("fin")},$S${i}))>0,"",COUNT(AF$5:AF${i-1})+1),COUNT(AF$5:AF${i-1})+1),""))`,"");
    [18,40,8,16,16].forEach((x,k)=>f.getColumn(k+1).width=x);
    f.mergeCells("A1:E1"); f.getCell("A1").value=`Surtido final · ${alm} · ${nomAlm}`; f.getCell("A1").font={name:F,size:16,bold:true,color:{argb:"FF"+AZUL}}; f.getRow(1).height=28;
    f.mergeCells("A2:E2"); f.getCell("A2").value="Se llena sola con lo que se captura en «Cantidad final a surtir» (en «Detalle OR» y en «Solicitud del almacén»). Si un catálogo está en las dos hojas, vale el del Detalle. Para copiar: selecciona A4:E y pega como valores."; f.getCell("A2").font={name:F,size:10,italic:true,color:{argb:"FF475569"}}; f.getCell("A2").alignment={wrapText:true,vertical:"top"}; f.getRow(2).height=40;
    f.getCell("A3").value=fx(`"Catálogos con cantidad final: "&COUNT($E$${F0}:$E$${FN})`,"Catálogos con cantidad final: 0"); f.getCell("A3").font={name:F,size:10,bold:true};
    ["Catálogo","Descripción","UM","Área","Cantidad final a surtir"].forEach((t,k)=>{ const ce=f.getCell(4,k+1); ce.value=t; ce.font={name:F,size:10,bold:true,color:{argb:"FFFFFFFF"}}; ce.fill=fill("1E293B"); ce.alignment={wrapText:true,vertical:"middle",horizontal:k>=2?"center":"left"}; ce.border=bord; });
    ["Fuente","Fila","Fila maestro"].forEach((t,k)=>{ f.getCell(4,7+k).value=t; f.getCell(4,7+k).font={name:F,size:8,color:{argb:"FF94A3B8"}}; f.getColumn(7+k).hidden=true; });
    const nD=`MAX(${dH})`, nS=`MAX(${sH})`;
    for(let r=F0;r<=FN;r++){
      const n=`ROWS($G$${F0}:G${r})`;
      f.getCell(r,7).value=fx(`IF(${n}<=${nD},1,IF(${n}<=${nD}+${nS},2,""))`,"");
      f.getCell(r,8).value=fx(`IF(G${r}="","",IF(G${r}=1,MATCH(${n},${dH},0),MATCH(${n}-${nD},${sH},0)))`,"");
      f.getCell(r,1).value=fx(`IF(G${r}="","",IF(G${r}=1,INDEX(${dcol("cat")},H${r}),INDEX(${SN}$A$${SR0}:$A$${SRN},H${r})&""))`,"");
      f.getCell(r,9).value=fx(`IF(A${r}="","",IFERROR(MATCH(A${r}&"",${MR("A")},0),0))`,"");
      f.getCell(r,2).value=fx(`IF(A${r}="","",IF(I${r}=0,"No existe en el maestro",INDEX(${MR("B")},I${r})))`,"");
      f.getCell(r,3).value=fx(`IF(A${r}="","",IF(I${r}=0,"",INDEX(${MR("C")},I${r})))`,"");
      f.getCell(r,4).value=fx(`IF(A${r}="","",IF(I${r}=0,"",INDEX(${MR("D")},I${r})))`,"");
      f.getCell(r,5).value=fx(`IF(G${r}="","",IF(G${r}=1,INDEX(${dcol("fin")},H${r}),INDEX(${SN}$R$${SR0}:$R$${SRN},H${r})))`,"");
      for(let k=1;k<=5;k++){ const ce=f.getCell(r,k); ce.font={name:F,size:10}; ce.border=bord; if(k===3||k===5) ce.alignment={horizontal:"center"}; }
      f.getCell(r,5).numFmt="#,##0";
    }
    f.views=[{showGridLines:false,state:"frozen",ySplit:4}];
    f.autoFilter={from:{row:4,column:1},to:{row:4,column:5}};
  }

  return {wb, info:{filas:filas.length, omitidos, M, N, S}};
}

function _orRepOverlay(msg){
  let d=document.getElementById("or-rep-ov");
  if(!msg){ d?.remove(); return; }
  if(!d){ d=document.createElement("div"); d.id="or-rep-ov"; d.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;font-family:inherit";
    d.innerHTML='<div style="background:#fff;border-radius:14px;padding:22px 28px;box-shadow:0 12px 40px rgba(0,0,0,.25);text-align:center;max-width:340px"><div style="font-weight:700;font-size:15px;margin-bottom:6px">Generando reporte de cálculo</div><div id="or-rep-ov-s" style="font-size:12.5px;color:#475569"></div></div>';
    document.body.appendChild(d); }
  d.querySelector("#or-rep-ov-s").textContent=msg;
}
let _orRepOcupado=false;
async function _orReporteDetallado(){
  if(_orRepOcupado) return;
  if(!orAlm){ alert("Primero elige el almacén."); return; }
  if(!DB||!DB.materiales){ alert("Aún no hay datos cargados."); return; }
  _orRepOcupado=true;
  try{
    _orRepOverlay("Cargando generador de Excel…");
    const EJ=await _orRepCargarExcelJS();
    _orRepOverlay("Calculando todos los materiales de "+orAlm+"…");
    await new Promise(r=>setTimeout(r,60));
    const {wb,info}=_orRepConstruir(EJ,orAlm);
    _orRepOverlay("Escribiendo el archivo ("+info.filas.toLocaleString("es-MX")+" catálogos)…");
    await new Promise(r=>setTimeout(r,30));
    const buf=await wb.xlsx.writeBuffer();
    const blob=new Blob([buf],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
    const a=document.createElement("a"), f=new Date().toISOString().slice(0,10);
    a.href=URL.createObjectURL(blob); a.download=`Reporte_calculo_OR_${orAlm}_${f}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),15000);
  }catch(e){
    console.error(e); alert("No se pudo generar el reporte: "+(e.message||e)+"\nRevisa tu conexión a internet e inténtalo de nuevo.");
  }finally{ _orRepOverlay(null); _orRepOcupado=false; }
}
