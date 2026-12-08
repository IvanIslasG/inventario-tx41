// ═══════════════════════════════════════════════════════════════════════════
// MÓDULO: DIRECTORIO — claves y nombres de centros y almacenes
// Depende de helpers globales de index.html: $, almList, DIST
// Rediseño utilitario: búsqueda al instante, copiar clave con un clic, teclado.
// Estilos autocontenidos (prefijo dr-): no dependen de reglas viejas de index.html.
// ═══════════════════════════════════════════════════════════════════════════
/* ============ DIRECTORIO ============ */
let dirScope="recurrentes";

const DR_CSS = `
.dr{--dr-ink:var(--ink,#0f1b2d);--dr-mut:var(--muted,#5b6b80);--dr-pri:var(--primary,#0a4ea3);
    --dr-tint:#eaf1fb;--dr-hover:#f3f6fa;--dr-line:#e6ebf1;
    max-width:760px;margin:0 auto;color:var(--dr-ink)}
.dr *{box-sizing:border-box}
.dr-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.dr-search{position:relative;flex:1 1 280px;min-width:220px}
.dr-search svg{position:absolute;left:11px;top:50%;width:15px;height:15px;transform:translateY(-50%);
    stroke:var(--dr-mut);fill:none;stroke-width:2;stroke-linecap:round;pointer-events:none}
.dr-search input{width:100%;height:36px;padding:0 44px 0 34px;border:1px solid var(--dr-line);border-radius:8px;
    background:#fff;font:inherit;color:inherit;transition:border-color .15s,box-shadow .15s}
.dr-search input::placeholder{color:#8a97a8}
.dr-search input:focus{outline:0;border-color:var(--dr-pri);box-shadow:0 0 0 3px rgba(10,78,163,.12)}
.dr-kbd{position:absolute;right:9px;top:50%;transform:translateY(-50%);font-size:11px;color:var(--dr-mut);
    border:1px solid var(--dr-line);border-radius:5px;padding:0 6px;line-height:18px;background:#fafbfd;pointer-events:none}
.dr-seg{display:inline-flex;background:#e9eef4;border-radius:8px;padding:2px}
.dr-seg button{border:0;background:none;padding:5px 12px;border-radius:6px;font-size:13px;color:var(--dr-mut);
    font-weight:500;transition:background .15s,color .15s,box-shadow .15s}
.dr-seg button:hover{color:var(--dr-ink)}
.dr-seg button.on{background:#fff;color:var(--dr-ink);box-shadow:0 1px 2px rgba(15,27,45,.12)}
.dr-seg button:focus-visible,.dr-row:focus-visible,.dr-chip:focus-visible{outline:2px solid var(--dr-pri);outline-offset:1px}
.dr-count{font-size:12.5px;color:var(--dr-mut);margin-left:auto;white-space:nowrap}
.dr-card{background:#fff;border-radius:12px;box-shadow:0 1px 2px rgba(15,27,45,.06),0 0 0 1px rgba(15,27,45,.05);
    padding:6px 8px 10px;max-height:calc(100vh - 230px);min-height:160px;overflow:auto}
.dr-list.fade{animation:drFade .18s ease-out}
@keyframes drFade{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
.dr-grp{position:sticky;top:0;z-index:2;background:rgba(255,255,255,.96);backdrop-filter:blur(4px);
    display:flex;align-items:baseline;gap:8px;padding:12px 8px 5px;font-size:11.5px;font-weight:600;
    color:var(--dr-mut);text-transform:uppercase;letter-spacing:.4px}
.dr-grp code{font-family:ui-monospace,Consolas,monospace;font-weight:600;color:var(--dr-pri);background:var(--dr-tint);
    border-radius:4px;padding:0 5px;letter-spacing:0;text-transform:none;font-size:11px}
.dr-grp i{font-style:normal;margin-left:auto;font-weight:500;letter-spacing:0}
.dr-row{display:flex;align-items:center;gap:12px;padding:6px 8px;border-radius:7px;cursor:pointer;outline:0;
    transition:background .12s;position:relative}
.dr-row:hover,.dr-row.kb{background:var(--dr-hover)}
.dr-key{font-family:ui-monospace,Consolas,monospace;font-weight:600;font-size:13px;min-width:58px;text-align:center;
    padding:2px 8px;border-radius:6px;background:#f0f3f7;color:var(--dr-ink);transition:background .15s,color .15s}
.dr-row:hover .dr-key{background:#e6ecf4}
.dr-key.dist{background:var(--dr-pri);color:#fff}
.dr-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dr-name mark,.dr-key mark{background:rgba(10,78,163,.16);color:inherit;border-radius:2px;padding:0}
.dr-key.dist mark{background:rgba(255,255,255,.3)}
.dr-tag{font-size:11px;border-radius:99px;padding:1px 8px;background:#f0f3f7;color:var(--dr-mut);white-space:nowrap}
.dr-tag.pri{background:var(--dr-tint);color:var(--dr-pri);font-weight:600}
.dr-act{font-size:11.5px;color:var(--dr-mut);opacity:0;transition:opacity .15s;white-space:nowrap}
.dr-row:hover .dr-act,.dr-row.kb .dr-act{opacity:1}
.dr-row.ok .dr-act{opacity:1;color:#1a7f4b;font-weight:600}
.dr-empty{padding:34px 10px;text-align:center;color:var(--dr-mut)}
.dr-empty button{margin-top:10px;border:0;background:var(--dr-tint);color:var(--dr-pri);border-radius:7px;padding:6px 12px;font-weight:600}
.dr-hint{margin-top:10px;font-size:11.5px;color:var(--dr-mut);text-align:center}
@media (max-width:560px){.dr-tag{display:none}.dr-act{display:none}}
@media (prefers-reduced-motion:reduce){.dr *{animation:none !important;transition:none !important}}
`;

const _drEsc = s => String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function _drHi(txt,q){
  const t=String(txt==null?"":txt); if(!q) return _drEsc(t);
  const i=t.toLowerCase().indexOf(q); if(i<0) return _drEsc(t);
  return _drEsc(t.slice(0,i))+"<mark>"+_drEsc(t.slice(i,i+q.length))+"</mark>"+_drEsc(t.slice(i+q.length));
}
function _drCopiar(txt){
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(txt); }catch(e){}
  return new Promise(res=>{ const t=document.createElement("textarea"); t.value=txt; t.style.position="fixed"; t.style.opacity="0";
    document.body.appendChild(t); t.select(); try{document.execCommand("copy");}catch(e){} t.remove(); res(); });
}

function modDirectorio(){
  if(!document.getElementById("drStyle")){
    const s=document.createElement("style"); s.id="drStyle"; s.textContent=DR_CSS; document.head.appendChild(s);
  }
  $("#moduleView").innerHTML=`
    <div class="dr">
      <div class="dr-top">
        <div class="dr-search">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
          <input type="search" id="dirSearch" placeholder="Buscar clave, nombre o centro" autocomplete="off" spellcheck="false">
          <span class="dr-kbd" id="drKbd">/</span>
        </div>
        <div class="dr-seg" id="dirSeg">
          <button data-s="recurrentes">Recurrentes</button><button data-s="todos">Todos</button>
        </div>
        <span class="dr-count num" id="dirCount"></span>
      </div>
      <div class="dr-card" id="dirCard"><div class="dr-list" id="dirList"></div></div>
      <div class="dr-hint">Clic en una fila para copiar la clave · <b>/</b> buscar · <b>↑ ↓</b> moverse · <b>Enter</b> copiar · <b>Esc</b> limpiar</div>
    </div>`;
  const seg=$("#dirSeg");
  const marca=()=>seg.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.s===dirScope));
  seg.querySelectorAll("button").forEach(b=> b.onclick=()=>{ dirScope=b.dataset.s; marca(); pintarDir(true); });
  marca();
  const inp=$("#dirSearch");
  inp.oninput=()=>pintarDir(false);
  inp.onkeydown=e=>{
    if(e.key==="Escape"){ if(inp.value){ inp.value=""; pintarDir(true); } else inp.blur(); }
    else if(e.key==="ArrowDown"){ e.preventDefault(); _drMover(0,true); }
    else if(e.key==="Enter"){ const r=document.querySelector("#dirList .dr-row"); if(r) _drCopiarFila(r); }
  };
  inp.onfocus=()=>{ $("#drKbd").style.display="none"; };
  inp.onblur =()=>{ $("#drKbd").style.display=""; };
  const lista=$("#dirList");
  lista.onclick=e=>{ const r=e.target.closest(".dr-row"); if(r) _drCopiarFila(r); };
  lista.onkeydown=e=>{
    if(e.key==="ArrowDown"){ e.preventDefault(); _drMover(1); }
    else if(e.key==="ArrowUp"){ e.preventDefault(); _drMover(-1); }
    else if(e.key==="Enter"||e.key===" "){ const r=e.target.closest(".dr-row"); if(r){ e.preventDefault(); _drCopiarFila(r); } }
    else if(e.key==="Escape"){ inp.focus(); }
  };
  if(!window._drAtajo){
    window._drAtajo=true;
    document.addEventListener("keydown",e=>{
      const i=document.getElementById("dirSearch"); if(!i) return;
      const t=(e.target&&e.target.tagName)||"";
      if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(t)&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); i.focus(); i.select(); }
    });
  }
  pintarDir(true);
  if(!/Mobi|Android/i.test(navigator.userAgent||"")) inp.focus();
}

function _drMover(d,desdeBuscador){
  const rows=[...document.querySelectorAll("#dirList .dr-row")]; if(!rows.length) return;
  let i=rows.indexOf(document.activeElement);
  i = desdeBuscador ? 0 : Math.max(0,Math.min(rows.length-1,i+d));
  rows[i].focus(); rows[i].scrollIntoView({block:"nearest"});
}
async function _drCopiarFila(row){
  const clave=row.dataset.k; await _drCopiar(clave);
  const a=row.querySelector(".dr-act"); if(!a) return;
  row.classList.add("ok"); a.textContent="Copiada ✓";
  setTimeout(()=>{ row.classList.remove("ok"); a.textContent="Copiar clave"; },1100);
}

function pintarDir(animar){
  const q=($("#dirSearch").value||"").trim().toLowerCase(); let alms=almList();
  if(dirScope==="recurrentes") alms=alms.filter(a=>a.recurrente);
  if(q) alms=alms.filter(a=> a.clave.toLowerCase().includes(q)||(a.desc||"").toLowerCase().includes(q)||(a.centro_desc||"").toLowerCase().includes(q)||(a.centro||"").toLowerCase().includes(q));
  const byC={}; alms.forEach(a=> (byC[a.centro] ||= {desc:a.centro_desc,items:[]}).items.push(a));
  const nC=Object.keys(byC).length;
  $("#dirCount").textContent=`${alms.length} almacén${alms.length===1?"":"es"} · ${nC} centro${nC===1?"":"s"}`;
  const L=$("#dirList");
  L.innerHTML=Object.keys(byC).sort().map(c=>{ const g=byC[c];
    return `<div class="dr-grp">${_drHi(g.desc||c,q)} <code>${_drHi(c,q)}</code><i class="num">${g.items.length}</i></div>`+
      g.items.sort((x,y)=>(x.desc||"").localeCompare(y.desc||"")).map(a=>{ const dist=a.clave===DIST();
        const tag = dist ? '<span class="dr-tag pri">Distribuidor</span>'
                  : (a.recurrente&&dirScope==='todos' ? '<span class="dr-tag">Recurrente</span>' : '');
        return `<div class="dr-row" tabindex="-1" data-k="${_drEsc(a.clave)}">
          <span class="dr-key ${dist?'dist':''}">${_drHi(a.clave,q)}</span>
          <span class="dr-name">${_drHi(a.desc,q)}</span>${tag}<span class="dr-act">Copiar clave</span></div>`;}).join("");
  }).join("") || `<div class="dr-empty">Sin coincidencias${q?` para «${_drEsc(q)}»`:""}.${dirScope==="recurrentes"?`<br><button type="button" onclick="dirScope='todos';modDirectorio()">Buscar en todos los almacenes</button>`:""}</div>`;
  if(animar){ L.classList.remove("fade"); void L.offsetWidth; L.classList.add("fade"); }
}
