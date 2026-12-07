/* Cardio, lesiones, cobro del entrenador, proyección, PDF y reportes */
GR.push('Cardio');
EX.push({id:'c01',n:'Caminadora',g:'Cardio',v:1,t:'Camina o trota a un ritmo que te permita hablar. Sube la velocidad poco a poco.'},{id:'c02',n:'Bicicleta estática',g:'Cardio',v:1,t:'Ajusta el asiento a la altura de la cadera y pedalea a ritmo constante.'},{id:'c03',n:'Elíptica',g:'Cardio',v:1,t:'Mantén la espalda recta y empuja con piernas y brazos a la vez.'},{id:'c04',n:'Escaladora',g:'Cardio',v:2,t:'Sube a paso constante sin apoyar todo el peso en las barandas.'},{id:'c05',n:'Saltar la cuerda',g:'Cardio',v:2,t:'Saltos cortos sobre la punta de los pies, girando la cuerda con las muñecas.'});
const LES={Rodilla:['e05','e06','e07','e08','e09','e10','c04','c05'],'Espalda baja':['e05','e11','e14','e15','e23','e38'],Hombro:['e16','e17','e18','e19','e20','e25','e26','e27','e28','e34'],'Muñeca':['e19','e30','e34','e35','plank'],Tobillo:['e08','e41','e42','c01','c05'],Cuello:['e36','e26']};
function setPlanOpts(p){EVITA=new Set((p.lesiones||[]).flatMap(z=>LES[z]||[]));CARDIO=+p.cardio||0}
/* Bienvenida: pantalla extra de cardio y lesiones, después de nivel y días */
const _vOnb=vOnb,_oNext=acts.oNext,_oBack=acts.oBack,_aWizOk=acts.aWizOk,_aSug=acts.aSug;
vOnb=function(c){const o=A.ob,d=o.d;if(!o.x)return _vOnb(c);if(!d.lesiones)d.lesiones=[];
  return '<div class="ob"><div class="obar"><i style="width:60%"></i></div><h1>Cardio y lesiones</h1><p class="ol">¿Quieres cardio al final de tu rutina?</p>'+[['0','Sin cardio'],['1','Suave','15 minutos a ritmo tranquilo'],['2','Moderado','25 minutos a ritmo medio'],['3','Intenso','20 minutos con intervalos fuertes']].map(x=>'<button class="oc" data-act="oSet" data-id="cardio|'+x[0]+'" aria-pressed="'+(String(d.cardio||0)===x[0])+'"><b>'+x[1]+'</b>'+(x[2]?'<span>'+x[2]+'</span>':'')+'</button>').join('')+'<p class="ol">¿Tienes alguna lesión o molestia? Marca las zonas</p><div class="pills" style="flex-wrap:wrap">'+Object.keys(LES).map(z=>pl(z,'oLes',z,d.lesiones.includes(z))).join('')+'</div><p class="amut">Tu plan evitará los ejercicios que cargan esas zonas. No reemplaza la indicación de tu médico o fisioterapeuta.</p><button class="ab" data-act="oNext">Continuar</button><button class="lk" data-act="oBack">Atrás</button></div>'};
acts.oLes=z=>{const l=A.ob.d.lesiones,i=l.indexOf(z);if(i<0)l.push(z);else l.splice(i,1);render()};
acts.oNext=function(sk){const o=A.ob;if(o.step===5&&!o.x){o.x=true;render();window.scrollTo(0,0);return}if(o.x){o.x=false;o.step=6;render();window.scrollTo(0,0);return}if(o.step===8)setPlanOpts(o.d);return _oNext(sk)};
acts.oBack=function(){const o=A.ob;if(o.x){o.x=false;render();return}if(o.step===6){o.x=true;render();return}return _oBack()};
acts.aWizOk=function(){setPlanOpts(A.me.per||{});return _aWizOk()};
acts.aSug=function(k){setPlanOpts(A.me.per||{});return _aSug(k)};
/* Cobro del entrenador: fecha, aviso y bloqueo */
acts.eAdd=async()=>{const c=dig(A.f.addced),f=A.f.addfecha||'';if(!c){toast('Escribe la cédula del cliente.');return}
  try{const s=await FS.doc('clientes/'+c).get();if(!s.exists){toast('No hay ningún cliente inscrito con esa cédula.');return}const d=s.data();if(d.entrenador&&d.entrenador!==A.who.id){toast('Ese cliente ya tiene otro entrenador.');return}
    const up={entrenador:A.who.id};if(f)up.entHasta=f;await FS.doc('clientes/'+c).update(up);if(f){A.cob.c[c]={hasta:f};saveDoc('entcobros/'+A.who.id,A.cob).catch(()=>{})}
    A.f.addced='';A.f.addfecha='';toast(d.nombre+' agregado a tus clientes.');render()}catch(e){toast('No se pudo agregar.')}};
acts.eFecha=async cid=>{const v=$('#fc-'+cid).value;if(!v){toast('Elige la fecha de cobro.');return}A.cob.c[cid]={hasta:v};try{await saveDoc('entcobros/'+A.who.id,A.cob);await FS.doc('clientes/'+cid).update({entHasta:v});toast('Fecha de cobro guardada: '+fdate(v)+'.');render()}catch(e){toast('No se pudo guardar.')}};
acts.eBaja=async()=>{const id=A.who.id;try{await FS.doc('clientes/'+id).update({entrenador:'',entHasta:'',rutPor:''});if(A.me&&A.me.rut&&A.me.rut.por){await FS.doc('rutinas/'+id).delete();A.me.rut=null;A.me.ses.hoy=null}S.entrenadores=[];toast('Ahora sigues por tu cuenta con el entrenador virtual.');render()}catch(e){toast('No se pudo completar. Intenta de nuevo.')}};
acts.aVerPago=()=>render();
const _vCl=vCliente;
vCliente=function(){const c=cli(A.who.id),h=today();if(c){A.cobMe=c.entrenador?(c.entHasta||''):'';
  if(c.entrenador&&c.entHasta&&c.entHasta<h&&c.vence&&c.vence>=h){const t=S.entrenadores.find(x=>x.id===c.entrenador);
    return '<div class="lg"><img src="logo.png" alt="BC Fitness"><h1>Pago del entrenador pendiente</h1><p class="hint" style="font-size:16px;color:#ddd">Tu pago a '+esc(t?t.nombre:'tu entrenador')+' venció el '+fdate(c.entHasta)+'. Cuando le pagues, tu entrenador lo marca y la app se desbloquea sola.</p><button class="ab" data-act="aVerPago">Ya pagué: comprobar</button><button class="ab g" style="background:#262626;color:#fff;border-color:#333" data-act="eBaja">Dejar a mi entrenador y seguir por mi cuenta</button><p class="hint">Si lo dejas, vuelves al plan general con el entrenador virtual hasta que tu entrenador te agregue otra vez.</p><button class="lk" data-act="aSalir">Salir</button></div>'}}
  return _vCl()};
/* Proyección hacia la meta */
function proy(m){const p=m.per||{},g=p.meta||{},ps=m.med.filter(x=>x.peso),u=ps[ps.length-1];if(!u||!g.pesoMeta)return '';const dif=g.pesoMeta-u.peso;
  if(Math.abs(dif)<0.5)return '<div class="ac"><span class="tag">Proyección</span><p>Ya estás en tu peso meta. Ahora toca mantenerlo.</p></div>';
  let rate=0,real=false;if(ps.length>1){const dd=(new Date(u.d)-new Date(ps[0].d))/864e5;if(dd>=7){const r=(u.peso-ps[0].peso)/(dd/7);if(r*dif>0&&Math.abs(r)>=0.05){rate=Math.abs(r);real=true}}}
  if(!rate)rate=dif<0?0.5:0.25;const mes=Math.max(1,Math.round(Math.abs(dif)/rate/4.3));
  return '<div class="ac"><span class="tag">Proyección</span><p>'+(real?'Al ritmo que llevas ('+rate.toFixed(1)+' kg por semana)':'A un ritmo saludable de unos '+rate+' kg por semana')+', alcanzarías tus '+g.pesoMeta+' kg en unos <b>'+mes+(mes===1?' mes':' meses')+'</b>'+(real?'.':' si cumples tus '+(p.dias||3)+' días de entrenamiento por semana.')+'</p><p class="amut">Es una estimación: también dependen la alimentación y el descanso.</p></div>'}
const _vMeta=vMeta;vMeta=function(m){return _vMeta(m)+proy(m)};
/* Impresión y PDF */
const PR=document.createElement('div');PR.id='print';document.body.appendChild(PR);
function printDoc(t,sub,html){PR.innerHTML='<div class="ph"><img src="logo.png" alt=""><div><h1>'+esc(t)+'</h1><p>'+esc(sub)+'</p></div></div>'+html;window.print()}
const tabla=(hd,rows)=>'<table><tr>'+hd.map(x=>'<th>'+x+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table>';
acts.cPdf=()=>{const ent=A.who.t==='e',m=ent?A.cx:A.me,c=cli(ent?A.cxId:A.who.id),p=m.per||{},g=p.meta||{},u=m.med[m.med.length-1]||{},p0=m.med[0]||{},comp=m.ses.comp||[],h=today(),ks=Object.keys(m.car).filter(exId);
  const im=u.peso&&u.altura?imcDe(u.peso,u.altura):null,pj=proy(m).replace(/<[^>]+>/g,' ').replace('Proyección','').trim();
  printDoc('Mis metas y logros',c.nombre+' · '+fdate(h),'<h2>Mi punto de partida y mi meta</h2>'+tabla(['Dato','Valor'],[['Objetivo',(OBJ2[p.objetivo]||[''])[0]],['Meta especial',g.nombre?g.nombre+' ('+fdate(g.fecha)+')':'Sin meta con fecha'],['Peso inicial',p0.peso?p0.peso+' kg ('+fdate(p0.d)+')':''],['Peso actual',u.peso?u.peso+' kg':''],['Peso meta',g.pesoMeta?g.pesoMeta+' kg':''],['IMC actual',im?im[0].toFixed(1)+' ('+im[1]+')':''],['Lesiones o molestias',(p.lesiones||[]).join(', ')||'Ninguna']])+(pj?'<p>'+esc(pj)+'</p>':'')+
    '<h2>Mis logros</h2>'+tabla(['Logro','Valor'],[['Rutinas terminadas',comp.length],['Entrenamientos en los últimos 30 días',comp.filter(d=>d>=addDays(h,-29)).length],['Entrenamientos esta semana',comp.filter(d=>d>=addDays(h,-6)).length]])+
    (ks.length?'<h2>Mis mejores marcas</h2>'+tabla(['Ejercicio','Primera carga','Mejor carga'],ks.map(k=>[exId(k).n,m.car[k][0].kg+' kg',Math.max(...m.car[k].map(x=>x.kg))+' kg'])):'')+
    (m.med.length?'<h2>Mis medidas</h2>'+tabla(['Fecha','Peso','Cintura','Cadera','Brazo'],m.med.slice(-10).map(x=>[fdate(x.d),x.peso||'',x.cintura||'',x.cadera||'',x.brazo||''])):''))};
const _vProg=vProg;vProg=function(m,c){return _vProg(m,c)+'<button class="ab g" data-act="cPdf">Imprimir o guardar en PDF mis metas y logros</button>'};
/* Reportes de caja para recepción y administración */
TABS.rec.push(['reportes','Reportes']);TABS.adm.push(['reportes','Reportes']);ICON.reportes='<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>';TIT.reportes='Reportes de caja';
const R={desde:today(),hasta:today()},r2=n=>Math.round(n*100)/100,natf=(k,n)=>MET[k][1]==='Bs'?bs(n):usd(n);
function repData(){const ms=[],met={},prod={},dias={};for(const k in MET)met[k]={n:0,nat:0,usd:0};
  for(const p of S.pagos){if(p.anulado||p.dia<R.desde||p.dia>R.hasta)continue;for(const x of p.partes||[])if(MET[x.m])ms.push({dia:p.dia,tipo:'Mensualidad',cliente:p.nombre,concepto:PLAN[p.plan].n+(p.cant>1?' × '+p.cant:''),m:x.m,nat:x.monto,usd:x.usd,ref:x.ref||'',por:p.por})}
  for(const v of S.ventas){if(v.dia<R.desde||v.dia>R.hasta||!MET[v.m])continue;ms.push({dia:v.dia,tipo:'Venta',cliente:v.cliente||'',concepto:v.cant+' × '+v.nombre,m:v.m,nat:v.nat,usd:v.total,ref:v.ref||'',por:v.por});prod[v.pid]=(prod[v.pid]||0)+v.cant}
  ms.sort((a,b)=>a.dia<b.dia?-1:a.dia>b.dia?1:0);let tu=0,tb=0;
  for(const x of ms){met[x.m].n++;met[x.m].nat+=x.nat;met[x.m].usd+=x.usd;tu+=x.usd;const d=dias[x.dia]||(dias[x.dia]={bs:0,usd:0});d.usd+=x.usd;if(MET[x.m][1]==='Bs'){d.bs+=x.nat;tb+=x.nat}}
  return{ms,met,usd:tu,bs:tb,dias:Object.keys(dias).sort().map(k=>[k,dias[k].bs,dias[k].usd]),prod:S.productos.map(p=>[p.nombre,prod[p.id]||0,p.stock])}}
function repHtml(d){return '<div class="tiles"><div class="tile"><b>'+usd(d.usd)+'</b><span>Total en dólares</span></div><div class="tile"><b>'+usd(d.met.usd.nat)+'</b><span>Efectivo $ que debe haber en caja</span></div><div class="tile"><b>'+bs(d.met.bs.nat)+'</b><span>Efectivo Bs que debe haber en caja</span></div><div class="tile"><b>'+bs(d.met.pm.nat)+'</b><span>Pago móvil · '+d.met.pm.n+' pagos</span></div><div class="tile"><b>'+bs(d.bs)+'</b><span>Total recibido en bolívares</span></div></div>'+
  '<section class="panel"><h2>Resumen por método de pago</h2><div class="scroll">'+tabla(['Método','Movimientos','Recibido','En dólares'],Object.keys(MET).map(k=>[MET[k][0],d.met[k].n,natf(k,d.met[k].nat),usd(d.met[k].usd)]))+'</div></section>'+
  Object.keys(MET).filter(k=>d.met[k].n).map(k=>'<section class="panel"><h2>'+MET[k][0]+' · '+natf(k,d.met[k].nat)+'</h2><div class="scroll">'+tabla(['Fecha','Cliente','Concepto','Monto','Referencia','Registró'],d.ms.filter(x=>x.m===k).map(x=>[fdate(x.dia),x.cliente,x.concepto,natf(k,x.nat),x.ref,x.por]))+'</div></section>').join('')+
  (d.ms.length?'':'<section class="panel"><p class="empty">No hay pagos ni ventas en estas fechas.</p></section>')+
  '<section class="panel"><h2>Productos</h2><div class="scroll">'+tabla(['Producto','Vendidos en el período','Deben quedar'],d.prod)+'</div></section>'+
  (d.dias.length>1?'<section class="panel"><h2>Ingresos por día</h2><div class="scroll">'+tabla(['Fecha','Bolívares','Total en dólares'],d.dias.map(x=>[fdate(x[0]),bs(x[1]),usd(x[2])]))+'</div></section>':'')}
views.reportes=()=>{const h=today(),mes=h.slice(0,8)+'01';return '<section class="panel"><div class="row"><button class="btn'+(R.desde===h&&R.hasta===h?' p':'')+'" data-act="rSet" data-id="hoy">Hoy</button><button class="btn'+(R.desde===mes&&R.hasta===h?' p':'')+'" data-act="rSet" data-id="mes">Este mes</button><div class="f"><label for="r-d">Desde</label><input id="r-d" type="date" value="'+R.desde+'"></div><div class="f"><label for="r-h">Hasta</label><input id="r-h" type="date" value="'+R.hasta+'"></div><button class="btn" data-act="rSet" data-id="rango">Ver esas fechas</button></div><div class="row"><button class="btn p" data-act="rXls">Descargar en Excel</button><button class="btn p" data-act="rPdf">Imprimir o guardar en PDF</button></div><p class="note">Recepción puede ver y descargar. Solo administración puede anular un pago.</p></section>'+repHtml(repData())};
Object.assign(acts,{
  rSet(x){const h=today();if(x==='hoy'){R.desde=R.hasta=h}else if(x==='mes'){R.desde=h.slice(0,8)+'01';R.hasta=h}else{const a=$('#r-d').value,b=$('#r-h').value;if(!a||!b||a>b){toast('Revisa las fechas: “Desde” debe ser anterior a “Hasta”.');return}R.desde=a;R.hasta=b}render()},
  rPdf(){printDoc('Reporte de caja','Del '+fdate(R.desde)+' al '+fdate(R.hasta)+' · generado por '+quien,repHtml(repData()))},
  rXls(){if(!window.XLSX){toast('No se pudo cargar el generador de Excel. Revisa la conexión y recarga la página.');return}const d=repData(),wb=XLSX.utils.book_new(),mon=k=>MET[k][1]==='Bs'?'Bs':'USD',add=(n,rows,w)=>{const ws=XLSX.utils.aoa_to_sheet(rows);ws['!cols']=w.map(x=>({wch:x}));XLSX.utils.book_append_sheet(wb,ws,n)},det=x=>[fdate(x.dia),x.tipo,x.cliente,x.concepto,MET[x.m][0],r2(x.nat),mon(x.m),r2(x.usd),x.ref,x.por],hd=['Fecha','Tipo','Cliente','Concepto','Método','Monto','Moneda','En dólares','Referencia','Registró'],w=[12,14,28,22,14,14,9,12,20,18];
    add('Resumen',[['BC Fitness · Reporte de caja'],['Desde',fdate(R.desde),'Hasta',fdate(R.hasta)],[],['Método','Movimientos','Recibido','Moneda','En dólares'],...Object.keys(MET).map(k=>[MET[k][0],d.met[k].n,r2(d.met[k].nat),mon(k),r2(d.met[k].usd)]),[],['Total en dólares','','','',r2(d.usd)],['Total recibido en bolívares','','','',r2(d.bs)],['Efectivo en dólares que debe haber en caja','','','',r2(d.met.usd.nat)],['Efectivo en bolívares que debe haber en caja','','','',r2(d.met.bs.nat)]],[42,14,16,10,14]);
    add('Movimientos',[hd,...d.ms.map(det)],w);
    for(const k in MET)if(d.met[k].n)add(MET[k][0].replace('$','USD'),[hd,...d.ms.filter(x=>x.m===k).map(det)],w);
    add('Productos',[['Producto','Vendidos en el período','Deben quedar'],...d.prod],[30,22,16]);
    add('Por día',[['Fecha','Bolívares','Total en dólares'],...d.dias.map(x=>[fdate(x[0]),r2(x[1]),r2(x[2])])],[14,18,18]);
    XLSX.writeFile(wb,'BC-Fitness-reporte-'+R.desde+'_'+R.hasta+'.xlsx')}
});
render();
