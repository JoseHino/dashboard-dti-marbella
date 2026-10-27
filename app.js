/* ============ Panel DTI Marbella ============ */
const D = window.DTI_DATA;
const nf = new Intl.NumberFormat('es-ES');
const fmt = n => (n==null||isNaN(n))?'—':nf.format(Math.round(n));
const fmt1 = n => (n==null||isNaN(n))?'—':nf.format(Math.round(n*10)/10);
const eur = n => (n==null)?'—':(n>=1e6? (Math.round(n/1e5)/10)+' M€' : nf.format(Math.round(n))+' €');
const pct = n => (n==null)?'—':fmt1(n)+' %';

/* ---- Chart.js global look ---- */
Chart.defaults.color = '#8ea6c8';
Chart.defaults.font.family = "'Segoe UI',system-ui,sans-serif";
Chart.defaults.font.size = 11.5;
const GRID = 'rgba(90,140,200,.10)';
const C = {cyan:'#22d3ee',teal:'#2dd4bf',blue:'#3b82f6',gold:'#fbbf24',green:'#34d399',
  violet:'#a78bfa',pink:'#f472b6',red:'#fb7185',orange:'#fb923c',slate:'#94a3b8'};

function grad(ctx,hex,a1=0.42,a2=0){
  const {ctx:c,chartArea}=ctx.chart; if(!chartArea) return hexA(hex,a1);
  const g=c.createLinearGradient(0,chartArea.top,0,chartArea.bottom);
  g.addColorStop(0,hexA(hex,a1)); g.addColorStop(1,hexA(hex,a2)); return g;
}
function hexA(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

const baseOpts=(extra={})=>({
  responsive:true,maintainAspectRatio:false,
  interaction:{intersect:false,mode:'index'},
  plugins:{
    legend:{labels:{usePointStyle:true,pointStyle:'circle',boxWidth:8,padding:16,font:{size:12}}},
    tooltip:{backgroundColor:'rgba(6,11,22,.94)',borderColor:'rgba(90,140,200,.35)',borderWidth:1,
      padding:11,cornerRadius:9,titleColor:'#eaf2ff',bodyColor:'#cfe0f5',usePointStyle:true,boxPadding:5}
  },
  scales:{
    x:{grid:{color:GRID,drawBorder:false},ticks:{maxRotation:0,autoSkipPadding:14}},
    y:{grid:{color:GRID,drawBorder:false},ticks:{padding:8},beginAtZero:false}
  },
  ...extra
});
const charts=[];
function line(id,labels,ds,opts={}){const el=document.getElementById(id);if(!el)return;
  charts.push(new Chart(el,{type:'line',data:{labels,datasets:ds},options:baseOpts(opts)}));}
function bar(id,labels,ds,opts={}){const el=document.getElementById(id);if(!el)return;
  charts.push(new Chart(el,{type:'bar',data:{labels,datasets:ds},options:baseOpts(opts)}));}

function lineDS(label,data,hex,fill=true){return{
  label,data,borderColor:hex,backgroundColor:fill?(c=>grad(c,hex)):'transparent',
  borderWidth:2.4,tension:.38,fill,pointRadius:2.5,pointHoverRadius:6,
  pointBackgroundColor:hex,pointBorderColor:'#050a16',pointBorderWidth:1.5};}
function barDS(label,data,hex,stack){return{label,data,backgroundColor:hexA(hex,.82),
  hoverBackgroundColor:hex,borderRadius:5,borderSkipped:false,maxBarThickness:46,stack};}

/* helper trend */
function trend(arr){const a=arr.filter(x=>x!=null);if(a.length<2)return null;
  const d=(a[a.length-1]-a[a.length-2]);const p=a[a.length-2]?d/a[a.length-2]*100:0;return{d,p};}
function trHtml(arr,inv=false,unit=''){const t=trend(arr);if(!t)return'';
  const up=t.d>=0;const good=inv?!up:up;const cl=Math.abs(t.p)<0.05?'flat':(good?'up':'down');
  const ar=up?'▲':'▼';return`<span class="trend ${cl}">${ar} ${fmt1(Math.abs(t.p))}%</span> <span style="color:var(--muted2)">vs. año ant.</span>`;}

function kpi(title,icon,val,sub,accent){return`<div class="kpi" style="--accent:${accent}">
  <div class="kt"><span>${icon}</span>${title}</div>
  <div class="kv">${val}</div><div class="ks">${sub}</div></div>`;}

/* ============ AREA CONFIG ============ */
const AREAS=[
  {id:'resumen',label:'Resumen Ejecutivo',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',title:'Resumen Ejecutivo',
   sub:'Visión global del Destino Turístico Inteligente de Marbella'},
  {id:'turismo',label:'Turismo',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',title:'Turismo',
   sub:'Demanda hotelera, oferta de alojamiento, oficinas de turismo y presencia digital'},
  {id:'movilidad',label:'Movilidad',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M4 11h16M8 16v2M16 16v2M8 5V4h8v1"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/></svg>',title:'Movilidad y Transporte',
   sub:'Transporte público, accesibilidad y huella de carbono de la flota'},
  {id:'seguridad',label:'Seguridad',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/></svg>',title:'Seguridad Ciudadana',
   sub:'Criminalidad, formación policial e innovación de la Policía Local'},
  {id:'medioambiente',label:'Medio Ambiente',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6"/></svg>',title:'Medio Ambiente',
   sub:'Recursos hídricos, pluviometría y calidad ambiental del destino'},
  {id:'residuos',label:'Residuos',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>',title:'Limpieza y Residuos',
   sub:'Generación de residuos urbanos y evolución del reciclaje'},
  {id:'deportes',label:'Deportes',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M12 12v6M9.5 14.5l5 1M14.5 14.5l-5 1"/><path d="M8 3l2 6M16 3l-2 6"/></svg>',title:'Deportes',
   sub:'Eventos deportivos, participación e impacto económico'},
  {id:'empleo',label:'Empleo',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg>',title:'Empleo y Actividad',
   sub:'Afiliación a la Seguridad Social y evolución del desempleo'},
  {id:'cultura',label:'Cultura',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 21V10h16v11M12 3 3 8h18z"/><path d="M7 10v11M12 10v11M17 10v11"/></svg>',title:'Cultura y Patrimonio',
   sub:'Visitas a recursos patrimoniales y actividad cultural'},
  {id:'otras',label:'Otras áreas',icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>',title:'Otras Áreas Monitorizadas',
   sub:'Cobertura del resto de delegaciones del cuadro de indicadores DTI'},
];

/* ============ BUILD NAV ============ */
const nav=document.getElementById('nav');
AREAS.forEach((a,i)=>{const el=document.createElement('a');el.dataset.id=a.id;
  el.innerHTML=`<span class="ic">${a.icon}</span> ${a.label}`;
  if(i===0)el.classList.add('active');nav.appendChild(el);});

/* ============ VIEW BUILDERS ============ */
function sect(t,tag){return`<div class="sect-h"><span class="bar"></span><h3>${t}</h3>${tag?`<small>${tag}</small>`:''}</div>`;}
function card(title,sub,cid,cls='',tall=''){return`<div class="card ${cls}"><h4>${title}</h4><div class="sub">${sub}</div><div class="cbox ${tall}"><canvas id="${cid}"></canvas></div></div>`;}

function BUILD_resumen(){
  const m=D.meta;const t=D.turismo;const cov=Math.round(m.total_si/(m.total_si+m.total_no)*100);
  const inv=Object.entries(D.inventario).filter(([k,v])=>v.si>0).sort((a,b)=>b[1].si-a[1].si);
  const maxSi=Math.max(...inv.map(x=>x[1].si));
  const rows=inv.map(([k,v])=>`<div class="invrow"><span class="nm">${k.trim()}</span>
    <div class="track"><div class="fill" style="width:${v.si/maxSi*100}%"></div></div>
    <span class="vv">${v.si}</span></div>`).join('');
  return sect('Indicadores del destino en un vistazo')+
  `<div class="kpis">
    ${kpi('Áreas monitorizadas','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h6l2 2h8v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7z"/><path d="M2 11h20"/></svg>',m.total_areas,'Delegaciones y organismos con indicadores DTI',C.cyan)}
    ${kpi('Indicadores activos','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 5-6"/><path d="M18 7h-3M18 7v3"/></svg>',m.total_si,`de ${m.total_si+m.total_no} definidos · con datos actualizados`,C.teal)}
    ${kpi('Cobertura de datos','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',cov+' %',`${m.total_no} indicadores pendientes de fuente`,C.green)}
    ${kpi('Viajeros 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5M4 20h16"/></svg>',fmt(t.viajeros.total.at(-1)),trHtml(t.viajeros.total),C.gold)}
  </div>`+
  sect('Cobertura por área','indicadores con datos')+
  `<div class="charts">
     <div class="card"><h4><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 9h6M9 13h6M9 17h4"/><rect x="9" y="2" width="6" height="3" rx="1"/></svg> Indicadores con datos por área</h4><div class="sub">Nº de indicadores operativos en cada delegación</div><div class="invbar">${rows}</div></div>
     <div style="display:flex;flex-direction:column;gap:16px">
       ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5M4 20h16"/></svg> Viajeros alojados','Total anual de turistas en hoteles · 2010–2025','rVia')}
       ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg> Tasa de reciclaje','% de residuos reciclados sobre el total · 2018–2025','rRec')}
     </div>
   </div>`+
  sect('Impacto del destino')+
  `<div class="charts">
     ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M12 12v6M9.5 14.5l5 1M14.5 14.5l-5 1"/><path d="M8 3l2 6M16 3l-2 6"/></svg> Impacto económico del deporte','Retorno económico de los eventos deportivos (€) · 2023–2025','rDep')}
     ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/></svg> Tasa de criminalidad','Infracciones penales por cada 1.000 habitantes · 2017–2024','rSeg')}
   </div>`;
}

function BUILD_turismo(){const t=D.turismo;
  return sect('Indicadores clave','Turismo')+
  `<div class="kpis">
    ${kpi('Viajeros 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5M4 20h16"/></svg>',fmt(t.viajeros.total.at(-1)),trHtml(t.viajeros.total),C.cyan)}
    ${kpi('Pernoctaciones 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',fmt(t.pernoctaciones.total.at(-1)),trHtml(t.pernoctaciones.total),C.blue)}
    ${kpi('Plazas de alojamiento','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M14 9h6a1 1 0 0 1 1 1v11M2 21h20"/><path d="M6 8h1M10 8h1M6 12h1M10 12h1M6 16h1M10 16h1M17 13h1M17 17h1"/></svg>',fmt(t.plazas.total.at(-1)),trHtml(t.plazas.total),C.gold)}
    ${kpi('Satisfacción del turista','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.4 19.5l1.1-6L3.1 9.3l6-.8z"/></svg>',fmt1(t.satisfaccion.media.at(-1))+' / 5',trHtml(t.satisfaccion.media),C.green)}
  </div>`+
  sect('Demanda turística','EOH · INE')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="7" width="12" height="13" rx="2"/><path d="M9 7V4h6v3M9 11v5M15 11v5M4 20h16"/></svg> Viajeros: nacionales vs. extranjeros','Turistas alojados en hoteles · 2010–2025','tVia','wide')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg> Pernoctaciones hoteleras','Total de noches contratadas · 2010–2025','tPern')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.4 19.5l1.1-6L3.1 9.3l6-.8z"/></svg> Satisfacción media del turista','Media de la encuesta a visitantes (escala 1–5) · 2021–2025','tSat')}
  </div>`+
  sect('Oferta y presencia digital')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M14 9h6a1 1 0 0 1 1 1v11M2 21h20"/><path d="M6 8h1M10 8h1M6 12h1M10 12h1M6 16h1M10 16h1M17 13h1M17 17h1"/></svg> Plazas de alojamiento por tipología','Viviendas turísticas (VFT), hoteles y apartamentos · 2021–2025','tPlz')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg> Seguidores en redes sociales','Comunidad digital "Turismo Marbella" · 2021–2025','tRRSS')}
    ${card('ℹ️ Visitas a Oficinas de Turismo','Atenciones presenciales en las OIT · 2022–2025','tOIT')}
  </div>
  <p class="src">Fuente: Encuesta de Ocupación Hotelera (INE), Registro de Turismo de Andalucía y datos de la Delegación de Turismo.</p>`;
}

function BUILD_movilidad(){const m=D.movilidad;
  return sect('Indicadores clave','Movilidad')+
  `<div class="kpis">
    ${kpi('Tarjetas transporte gratuito','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z"/><path d="M13 6v2M13 12v2"/></svg>',fmt(m.tarjetas_residente.at(-1)),trHtml(m.tarjetas_residente),C.cyan)}
    ${kpi('Autobuses urbanos','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M4 11h16M8 16v2M16 16v2M8 5V4h8v1"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/></svg>',fmt(m.buses.at(-1)),'unidades en servicio',C.blue)}
    ${kpi('Flota de taxis','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l1.4-4.2A2 2 0 0 1 8.3 7.5h7.4a2 2 0 0 1 1.9 1.3L19 13v4h-2v-2H7v2H5z"/><path d="M9 7.5V6h6v1.5"/><circle cx="7.5" cy="15" r="1"/><circle cx="16.5" cy="15" r="1"/></svg>',fmt(m.taxis.at(-1)),'licencias activas',C.gold)}
    ${kpi('Huella CO₂ flota 2024','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',fmt(Math.round(m.co2.huella_kg.at(-1)/1000))+' t',trHtml(m.co2.huella_kg,true),C.green)}
  </div>`+
  sect('Transporte público')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 2 2 0 0 0 0-4Z"/><path d="M13 6v2M13 12v2"/></svg> Tarjetas de transporte gratuito','Residentes con transporte urbano gratuito · 2019–2025','mTar','wide')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="11" rx="2"/><path d="M4 11h16M8 16v2M16 16v2M8 5V4h8v1"/><circle cx="8" cy="13.5" r="1"/><circle cx="16" cy="13.5" r="1"/></svg> Flota de transporte público','Autobuses urbanos y taxis en servicio · 2019–2025','mFlota')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg> Huella de carbono de la flota','Emisiones de CO₂ del transporte municipal (t) · 2018–2024','mCO2')}
  </div>
  <p class="src">Fuente: Delegación de Movilidad. La huella de CO₂ se calcula a partir del consumo de combustible y los km recorridos.</p>`;
}

function BUILD_seguridad(){const s=D.seguridad;
  return sect('Indicadores clave','Seguridad Ciudadana')+
  `<div class="kpis">
    ${kpi('Tasa de criminalidad 2024','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/></svg>',fmt1(s.tasa.valor.at(-1)),trHtml(s.tasa.valor,true)+' · por 1.000 hab.',C.cyan)}
    ${kpi('Infracciones penales '+s.delitos.years.at(-1),'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M6 7h12M6 7 3 13a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/></svg>',fmt(s.delitos.total.at(-1)),trHtml(s.delitos.total,true),C.violet)}
    ${kpi('Serie histórica','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>',s.tasa.years[0]+'–'+s.tasa.years.at(-1),s.tasa.years.length+' años de seguimiento',C.blue)}
    ${kpi('Mínimo histórico','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 9l3 4 3-2 5 6"/><path d="M18 17h-3M18 17v-3"/></svg>',fmt1(Math.min(...s.tasa.valor)),'tasa más baja (año 2020)',C.green)}
  </div>`+
  sect('Evolución de la seguridad','Ministerio del Interior')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/></svg> Tasa de criminalidad','Infracciones penales por 1.000 habitantes · 2017–2024','sTasa','wide')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M6 7h12M6 7 3 13a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/></svg> Infracciones penales totales','Balance anual de criminalidad · 2017–2025','sDel')}
  </div>
  <p class="src">Fuente: Portal Estadístico de Criminalidad del Ministerio del Interior. Tasa por cada 1.000 habitantes.</p>`;
}

function BUILD_medioambiente(){const p=D.medioambiente.pluviometria;
  const avg=p.litros.reduce((a,b)=>a+b,0)/p.litros.length;
  return sect('Indicadores clave','Medio Ambiente')+
  `<div class="kpis">
    ${kpi('Pluviometría '+p.years.at(-1),'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/></svg>',fmt(p.litros.at(-1))+' l/m²','acumulado del año hidrológico',C.cyan)}
    ${kpi('Media histórica','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>',fmt(avg)+' l/m²',p.years[0]+'–'+p.years.at(-1)+' · '+p.years.length+' años',C.blue)}
    ${kpi('Máximo registrado','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.3A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 .5 8.97"/><path d="m13 12-3 5h4l-3 5"/></svg>',fmt(Math.max(...p.litros))+' l/m²','año más lluvioso',C.teal)}
    ${kpi('Mínimo registrado','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M12 1v1M12 14v1M5 8H4M20 8h-1M6.3 2.3l.7.7M17 2.3l-.7.7M3 20h18M6 20c0-2 1.5-3 3-3M15 20c0-3 2-4 4-4"/></svg>',fmt(Math.min(...p.litros))+' l/m²','año más seco',C.gold)}
  </div>`+
  sect('Recursos hídricos','Embalse de La Concepción')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/></svg> Pluviometría anual','Precipitación acumulada en la cuenca del embalse de La Concepción (l/m²)','maPlu','wide','tall')}
  </div>
  <p class="src">Fuente: Red Hidrosur / estación pluviométrica del embalse de La Concepción, principal reserva de agua del destino.</p>`;
}

function BUILD_residuos(){const r=D.residuos;
  return sect('Indicadores clave','Limpieza y Residuos')+
  `<div class="kpis">
    ${kpi('Tasa de reciclaje 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg>',pct(r.pct_reciclado.at(-1)),trHtml(r.pct_reciclado),C.green)}
    ${kpi('Residuos urbanos 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M10 11v6M14 11v6"/></svg>',fmt(r.urbanos_t.at(-1))+' t',trHtml(r.urbanos_t,true),C.gold)}
    ${kpi('Total gestionado 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',fmt(r.total_t.at(-1))+' t','todas las fracciones',C.blue)}
    ${kpi('Mejora del reciclaje','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 5-6"/><path d="M18 7h-3M18 7v3"/></svg>','+'+fmt1(r.pct_reciclado.at(-1)-r.pct_reciclado[0])+' pts','desde 2018',C.teal)}
  </div>`+
  sect('Evolución de residuos','Centro Ambiental Costa del Sol')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/></svg> Tasa de reciclaje','% de residuos reciclados sobre el total · 2018–2025','rePct','wide')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13M10 11v6M14 11v6"/></svg> Residuos urbanos generados','Toneladas de residuos urbanos (fracción resto) · 2018–2025','reUrb')}
  </div>
  <p class="src">Fuente: Centro Ambiental Costa del Sol. Incluye envases ligeros, papel-cartón y vidrio en la fracción reciclada.</p>`;
}

function BUILD_deportes(){const d=D.deportes;
  return sect('Indicadores clave','Deportes')+
  `<div class="kpis">
    ${kpi('Eventos deportivos 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M12 12v6M9.5 14.5l5 1M14.5 14.5l-5 1"/><path d="M8 3l2 6M16 3l-2 6"/></svg>',fmt(d.total.at(-1)),trHtml(d.total),C.cyan)}
    ${kpi('Participantes 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="5" r="2"/><path d="M14 9l-3 2 2 3 1 5M11 11l-4-1-2 3M13 14l4 1 1 4"/></svg>',fmt(d.participantes.at(-1)),trHtml(d.participantes),C.blue)}
    ${kpi('Impacto económico 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><path d="M12 10v6M10.5 11.5h2.5a1.25 1.25 0 0 1 0 2.5h-2a1.25 1.25 0 0 0 0 2.5H13M8 6l2-2h4l2 2"/></svg>',eur(d.impacto.at(-1)),'retorno de los eventos',C.gold)}
    ${kpi('Eventos internacionales','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>',fmt(d.internacionales.at(-1)),'de proyección global',C.violet)}
  </div>`+
  sect('Actividad deportiva','Delegación de Deportes')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M12 12v6M9.5 14.5l5 1M14.5 14.5l-5 1"/><path d="M8 3l2 6M16 3l-2 6"/></svg> Eventos por ámbito','Internacionales, nacionales, regionales y provinciales · 2023–2025','dEv','wide')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="15" cy="5" r="2"/><path d="M14 9l-3 2 2 3 1 5M11 11l-4-1-2 3M13 14l4 1 1 4"/></svg> Participantes','Deportistas participantes en eventos · 2023–2025','dPart')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7"/><path d="M12 10v6M10.5 11.5h2.5a1.25 1.25 0 0 1 0 2.5h-2a1.25 1.25 0 0 0 0 2.5H13M8 6l2-2h4l2 2"/></svg> Impacto económico','Retorno económico generado (€) · 2023–2025','dImp')}
  </div>
  <p class="src">Fuente: Delegación de Deportes del Ayuntamiento de Marbella.</p>`;
}

function BUILD_empleo(){const e=D.empleo;
  return sect('Indicadores clave','Empleo y Actividad')+
  `<div class="kpis">
    ${kpi('Afiliados a la S. Social','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg>',fmt(e.afiliados.total.at(-1)),trHtml(e.afiliados.total)+' · dic. '+e.afiliados.years.at(-1),C.cyan)}
    ${kpi('Tasa de paro','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 9l3 4 3-2 5 6"/><path d="M18 17h-3M18 17v-3"/></svg>',pct(e.paro.tasa.at(-1)),'último dato: '+e.paro.years.at(-1),C.gold)}
    ${kpi('Máximo de afiliación','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 5-6"/><path d="M18 7h-3M18 7v3"/></svg>',fmt(Math.max(...e.afiliados.total)),'trabajadores en alta',C.green)}
    ${kpi('Reducción del paro','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',fmt1(Math.max(...e.paro.tasa)-e.paro.tasa.at(-1))+' pts','desde el máximo',C.teal)}
  </div>`+
  sect('Mercado de trabajo','Seguridad Social · SEPE/IECA')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></svg> Afiliación a la Seguridad Social','Trabajadores afiliados en Marbella (dic.) · 2019–2025','eAfi')}
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 9l3 4 3-2 5 6"/><path d="M18 17h-3M18 17v-3"/></svg> Tasa de paro registrado','Evolución del desempleo · '+e.paro.years[0]+'–'+e.paro.years.at(-1),'ePar')}
  </div>
  <p class="src">Fuente: Tesorería General de la Seguridad Social e IECA. Afiliación media a diciembre de cada año.</p>`;
}

function BUILD_cultura(){const c=D.cultura.patrimonio;const tot=c.villa_romana.map((v,i)=>(v||0)+(c.basilica[i]||0)+(c.termas[i]||0));
  return sect('Indicadores clave','Cultura y Patrimonio')+
  `<div class="kpis">
    ${kpi('Visitas a patrimonio 2025','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 21V10h16v11M12 3 3 8h18z"/><path d="M7 10v11M12 10v11M17 10v11"/></svg>',fmt(tot.at(-1)),trHtml(tot),C.cyan)}
    ${kpi('Villa Romana Río Verde','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8M9 3c0 2 3 3 3 5s-4 2-4 6a4 4 0 0 0 8 0c0-4-4-4-4-6s3-3 3-5"/></svg>',fmt(c.villa_romana.at(-1)),trHtml(c.villa_romana),C.gold)}
    ${kpi('Yacimientos monitorizados','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>','3','Villa Romana, Basílica y Termas',C.violet)}
    ${kpi('Serie histórica','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>',c.years[0]+'–'+c.years.at(-1),'visitas registradas',C.blue)}
  </div>`+
  sect('Visitas a recursos patrimoniales','Delegación de Cultura')+
  `<div class="charts">
    ${card('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 21V10h16v11M12 3 3 8h18z"/><path d="M7 10v11M12 10v11M17 10v11"/></svg> Visitas a yacimientos arqueológicos','Villa Romana, Basílica Paleocristiana y Termas Romanas · 2023–2025','cPat','wide')}
  </div>
  <p class="src">Fuente: Delegación de Cultura y Enseñanza. Algunos recursos incorporan conteo desde 2023.</p>`;
}

function BUILD_otras(){
  const covered=['Turismo','Movilidad','Deportes','Empleo','Cultura y Enseñanza','Limpieza y Residuos','Medio Ambiente','Policía Local'];
  const icons={'Administración':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>','Bomberos':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 17h20M4 17V9h9l3 3h4v5M4 9V7h9v2"/><circle cx="7" cy="17" r="1.5"/><circle cx="17" cy="17" r="1.5"/><path d="M16 5h4"/></svg>','CENSO':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0M16 5.5a3 3 0 0 1 0 5M21 20a6 6 0 0 0-5-5.9"/></svg>','Comunicación':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 12h6M7 15h4M16 9h2v6h-2z"/></svg>','Contratación':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5M9 13h6M9 17h6M10 21v-4M14 21v-4"/></svg>',
    'DDSS':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17 2 2a1 1 0 0 0 1.5 0l2.5-2.5M6 10l4-4 4 4 3-3M3 12l3-3M13 15l2.5 2.5a1 1 0 0 0 1.5-1.5"/></svg>','Extranjeros':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/></svg>','Juventud':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>','Obras':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21h16M6 21V7l12-3v3M6 11l12-3M6 15l12-3"/><path d="M18 4v17"/></svg>','Parques y Jardines':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22v-6"/><path d="M9 16a5 5 0 1 1 6 0 4 4 0 0 1-6 0Z"/><path d="M12 10a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z"/></svg>',
    'Participación Ciudadana':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10 12 3l8 7v11H4z"/><path d="M9 21v-6h6v6M9.5 8.5l1.5 1.5 3-3"/></svg>','SITMA':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 4-6 2.5v15L9 18l6 2.5 6-2.5v-15L15 5.5 9 3z"/><path d="M9 3v15M15 5.5v15"/></svg>','Acosol':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7Z"/></svg>','Hidralia':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h6a5 5 0 0 1 5 5M6 6v10a2 2 0 0 0 2 2h2M17 13c-1.2 1.5-2 2.6-2 3.5a2 2 0 0 0 4 0c0-.9-.8-2-2-3.5Z"/></svg>','Igualdad':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M7 21h10M6 7h12M6 7 3 13a3 3 0 0 0 6 0zM18 7l-3 6a3 3 0 0 0 6 0z"/></svg>',
    'Innovación y NNTT':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19a9 9 0 0 1 9-9M5 15a5 5 0 0 1 5 5"/><circle cx="5" cy="19" r="1.5"/><path d="M13 5l6 6-4 4-6-6a2 2 0 0 1 0-2.8L11 4a2 2 0 0 1 2 1Z"/></svg>','Playas y Puertos':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="7" r="3"/><path d="M8 7 20 4M8 7l9 4M8 7v13M4 20h16"/></svg>','Sanidad':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V7l9-4 9 4v14M2 21h20"/><path d="M12 9v6M9 12h6"/></svg>'};
  const items=Object.entries(D.inventario).filter(([k])=>!covered.includes(k.trim())).sort((a,b)=>b[1].si-a[1].si);
  const cards=items.map(([k,v])=>`<div class="ocard">
    <div class="oh"><div class="oi">${icons[k.trim()]||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><rect x="7" y="11" width="3" height="6"/><rect x="12" y="7" width="3" height="10"/><rect x="17" y="13" width="3" height="4"/></svg>'}</div>${k.trim()}</div>
    <div class="ostat">
      <div>Con datos<b style="color:var(--green)">${v.si}</b></div>
      <div class="s2">Pendientes<b>${v.no}</b></div>
    </div></div>`).join('');
  return sect('Resto de delegaciones','cuadro de indicadores DTI')+
  `<p style="color:var(--muted);font-size:13px;margin-bottom:16px;max-width:760px">
    Todas las delegaciones del Ayuntamiento están integradas en el cuadro de indicadores del Destino Turístico Inteligente.
    Estas áreas reportan sus datos periódicamente y se incorporarán con gráficas propias a medida que se consolide su histórico.</p>
  <div class="ogrid">${cards}</div>`;
}

const BUILD={resumen:BUILD_resumen,turismo:BUILD_turismo,movilidad:BUILD_movilidad,
  seguridad:BUILD_seguridad,medioambiente:BUILD_medioambiente,residuos:BUILD_residuos,
  deportes:BUILD_deportes,empleo:BUILD_empleo,cultura:BUILD_cultura,otras:BUILD_otras};

/* ============ BUILD VIEWS INTO DOM ============ */
const views=document.getElementById('views');
AREAS.forEach((a,i)=>{const v=document.createElement('section');v.className='view'+(i===0?' on':'');
  v.id='v-'+a.id;v.innerHTML=BUILD[a.id]();views.appendChild(v);});

/* ============ RENDER CHARTS PER AREA ============ */
const RENDER={
  resumen(){const t=D.turismo,r=D.residuos,d=D.deportes,s=D.seguridad;
    line('rVia',t.viajeros.years,[lineDS('Viajeros',t.viajeros.total,C.cyan)],{plugins:{legend:{display:false}}});
    line('rRec',r.years,[lineDS('% reciclaje',r.pct_reciclado,C.green)],{plugins:{legend:{display:false}}});
    bar('rDep',d.years,[barDS('Impacto (€)',d.impacto,C.gold)],{plugins:{legend:{display:false}},
      scales:{x:{grid:{color:GRID}},y:{grid:{color:GRID},ticks:{callback:v=>(v/1e6)+' M€'}}}});
    line('rSeg',s.tasa.years,[lineDS('Tasa',s.tasa.valor,C.violet)],{plugins:{legend:{display:false}}});
  },
  turismo(){const t=D.turismo;
    line('tVia',t.viajeros.years,[
      lineDS('Extranjeros',t.viajeros.ext,C.cyan),
      lineDS('Nacionales',t.viajeros.esp,C.gold),
    ],{scales:{y:{stacked:false,grid:{color:GRID}},x:{grid:{color:GRID}}}});
    line('tPern',t.pernoctaciones.years,[lineDS('Pernoctaciones',t.pernoctaciones.total,C.blue)],{plugins:{legend:{display:false}}});
    line('tSat',t.satisfaccion.years,[lineDS('Satisfacción (1-5)',t.satisfaccion.media,C.green)],
      {plugins:{legend:{display:false}},scales:{y:{min:3,max:4.5,grid:{color:GRID}},x:{grid:{color:GRID}}}});
    bar('tPlz',t.plazas.years,[
      barDS('Viviendas turísticas','vft' in t.plazas?t.plazas.vft:[],C.gold,'s'),
      barDS('Hoteles',t.plazas.hoteles,C.cyan,'s'),
      barDS('Apartamentos',t.plazas.at,C.teal,'s'),
    ],{scales:{x:{stacked:true,grid:{color:GRID}},y:{stacked:true,grid:{color:GRID}}}});
    line('tRRSS',t.rrss.years,[
      lineDS('Instagram',t.rrss.instagram,C.pink,false),
      lineDS('Facebook',t.rrss.facebook,C.blue,false),
    ]);
    bar('tOIT',t.oit.years,[barDS('Visitas OIT',t.oit.total,C.violet)],{plugins:{legend:{display:false}}});
  },
  movilidad(){const m=D.movilidad;
    line('mTar',m.years,[lineDS('Tarjetas gratuitas',m.tarjetas_residente,C.cyan)],{plugins:{legend:{display:false}}});
    bar('mFlota',m.years,[barDS('Autobuses',m.buses,C.blue),barDS('Taxis',m.taxis,C.gold)]);
    line('mCO2',m.co2.years,[lineDS('CO₂ (kg)',m.co2.huella_kg,C.green)],{plugins:{legend:{display:false}}});
  },
  seguridad(){const s=D.seguridad;
    line('sTasa',s.tasa.years,[lineDS('Tasa criminalidad',s.tasa.valor,C.cyan)],{plugins:{legend:{display:false}}});
    bar('sDel',s.delitos.years,[barDS('Infracciones penales',s.delitos.total,C.violet)],{plugins:{legend:{display:false}}});
  },
  medioambiente(){const p=D.medioambiente.pluviometria;const avg=p.litros.reduce((a,b)=>a+b,0)/p.litros.length;
    bar('maPlu',p.years,[barDS('Pluviometría (l/m²)',p.litros,C.cyan)],
      {plugins:{legend:{display:false},tooltip:{callbacks:{afterBody:()=>'Media: '+fmt(avg)+' l/m²'}}}});
  },
  residuos(){const r=D.residuos;
    line('rePct',r.years,[lineDS('% reciclaje',r.pct_reciclado,C.green)],{plugins:{legend:{display:false}}});
    bar('reUrb',r.years,[barDS('Residuos urbanos (t)',r.urbanos_t,C.gold)],{plugins:{legend:{display:false}}});
  },
  deportes(){const d=D.deportes;
    bar('dEv',d.years,[
      barDS('Internacionales',d.internacionales,C.cyan,'s'),
      barDS('Nacionales',d.nacionales,C.blue,'s'),
      barDS('Regionales',d.regionales,C.teal,'s'),
      barDS('Provinciales',d.provinciales,C.gold,'s'),
    ],{scales:{x:{stacked:true,grid:{color:GRID}},y:{stacked:true,grid:{color:GRID}}}});
    bar('dPart',d.years,[barDS('Participantes',d.participantes,C.violet)],{plugins:{legend:{display:false}}});
    bar('dImp',d.years,[barDS('Impacto (€)',d.impacto,C.gold)],
      {plugins:{legend:{display:false}},scales:{x:{grid:{color:GRID}},y:{grid:{color:GRID},ticks:{callback:v=>(v/1e6)+' M€'}}}});
  },
  empleo(){const e=D.empleo;
    line('eAfi',e.afiliados.years,[lineDS('Afiliados',e.afiliados.total,C.cyan)],{plugins:{legend:{display:false}}});
    line('ePar',e.paro.years,[lineDS('Tasa de paro',e.paro.tasa,C.gold)],{plugins:{legend:{display:false}}});
  },
  cultura(){const c=D.cultura.patrimonio;
    line('cPat',c.years,[
      lineDS('Villa Romana',c.villa_romana,C.gold),
      lineDS('Basílica Paleocristiana',c.basilica,C.cyan),
      lineDS('Termas Romanas',c.termas,C.teal),
    ]);
  },
  otras(){},
};
const rendered={};
function renderArea(id){if(rendered[id])return;if(RENDER[id]){RENDER[id]();rendered[id]=true;}}
renderArea('resumen');

/* ============ NAVIGATION ============ */
const side=document.getElementById('side');
function show(id){
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+id));
  document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('active',a.dataset.id===id));
  const A=AREAS.find(x=>x.id===id);
  document.getElementById('vTitle').textContent=A.title;
  document.getElementById('vSub').textContent=A.sub;
  renderArea(id);
  side.classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
}
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>show(a.dataset.id)));
document.getElementById('menuBtn').addEventListener('click',()=>side.classList.toggle('open'));

/* ============ CLOCK ============ */
function tick(){const n=new Date();
  document.getElementById('clock').textContent=n.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
  document.getElementById('today').textContent=n.toLocaleDateString('es-ES',{day:'2-digit',month:'short',year:'numeric'});}
tick();setInterval(tick,1000*30);
