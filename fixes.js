/* Recepción: métodos de pago nuevos, botones de método, referencias, recibo, y pantalla que no salta hacia arriba */
MET.cashea=['Cashea','$'];MET.pfiscal=['Punto fiscal','Bs'];
const REF_OBL=['pm','zelle','binance'];
/* La pantalla conserva su posición y el campo activo al actualizarse */
let VKEY='';
const _renderF=render;
render=function(){const k=[role,tab,A.tab,A.sub||'',A.prev?1:0,A.cr?1:0,A.load?1:0,A.pl?A.pl.fase+A.pl.i:'',A.B?1:0,A.who?A.who.t:'',A.ob?A.ob.step:'',A.tut==null?'':A.tut,HD||''].join('|'),same=k===VKEY,y=window.scrollY,ov=document.querySelector('.ov'),oy=ov?ov.scrollTop:0,a=document.activeElement,id=a&&a.id,ss=a&&typeof a.selectionStart==='number'?a.selectionStart:null,se=a&&typeof a.selectionEnd==='number'?a.selectionEnd:null;
  _renderF();VKEY=k;if(!same)return;window.scrollTo(0,y);const o2=document.querySelector('.ov');if(o2&&ov)o2.scrollTop=oy;
  if(id){const n=document.getElementById(id);if(n&&n!==document.activeElement){try{n.focus({preventScroll:true});if(ss!=null&&n.setSelectionRange)n.setSelectionRange(ss,se)}catch(e){}}}};
/* Botones grandes para elegir el método de pago */
const metBtns=(act,pre,cur)=>'<div class="f" style="flex:1 1 100%"><span class="flab">Método de pago</span><div class="mets">'+Object.keys(MET).map(k=>'<button type="button" class="met" data-act="'+act+'" data-id="'+pre+k+'" aria-pressed="'+(cur===k)+'">'+MET[k][0]+'<small>'+(MET[k][1]==='Bs'?'bolívares':'dólares')+'</small></button>').join('')+'</div></div>';
const _vCobF=views.cobrar,_vVenF=views.ventas;
views.cobrar=()=>_vCobF().replace(/<div class="f"><label for="pm(\d+)">Método<\/label><select[\s\S]*?<\/select><\/div>/g,(m0,i)=>metBtns('pMet',i+'|',(F.partes[+i]||{}).m)).replace(/placeholder="Nº de referencia"/g,'placeholder="Obligatoria en pago móvil, Zelle y Binance"');
views.ventas=()=>_vVenF().replace(/<div class="f"><label for="v-m">Método de pago<\/label><select[\s\S]*?<\/select><\/div>/,()=>metBtns('vMet','',V.m));
acts.pMet=x=>{const[i,k]=x.split('|');if(F.partes[+i]){F.partes[+i].m=k;render()}};
acts.vMet=k=>{V.m=k;render()};
/* Referencia obligatoria y recibo al registrar el pago */
let REC=null;
const _gp=acts.guardarPago;
acts.guardarPago=async function(){const falta=F.partes.find(p=>num(p.monto)>0&&REF_OBL.includes(p.m)&&!String(p.ref||'').trim());if(falta){toast('Escribe la referencia del '+MET[falta.m][0]+'.');const i=F.partes.indexOf(falta),e=$('#pr'+i);if(e)e.focus();return}
  const c=cli(F.cid),t=totalCobro(),tz=tasa(),antes={plan:F.plan,cant:t.cant,total:t.total,desc:t.desc,motivo:t.desc?F.motivo:'',partes:F.partes.filter(p=>num(p.monto)>0).map(p=>({m:p.m,monto:num(p.monto),ref:(p.ref||'').trim()})),tasa:tz};
  await _gp();if(c&&!F.cid){REC=Object.assign({c,fecha:new Date(),por:quien},antes);setTimeout(()=>{const cc=cli(c.id);if(REC&&cc)REC.vence=cc.vence;render()},700)}};
function recHtml(r){const pl=PLAN[r.plan].n+(r.cant>1?' × '+r.cant:'');return '<table><tr><th>Cliente</th><td>'+esc(r.c.nombre)+' · C.I. '+esc(r.c.cedula)+'</td></tr><tr><th>Plan</th><td>'+esc(pl)+'</td></tr>'+(r.desc?'<tr><th>Descuento</th><td>'+esc(r.motivo)+' · '+usd(r.desc)+'</td></tr>':'')+'<tr><th>Total</th><td>'+usd(r.total)+(r.tasa?' ('+bs(r.total*r.tasa)+' a tasa BCV '+bs(r.tasa)+')':'')+'</td></tr>'+r.partes.map(p=>'<tr><th>'+esc(MET[p.m][0])+'</th><td>'+(MET[p.m][1]==='Bs'?bs(p.monto):usd(p.monto))+(p.ref?' · Ref. '+esc(p.ref):'')+'</td></tr>').join('')+(r.vence?'<tr><th>Activo hasta</th><td>'+fdate(r.vence)+'</td></tr>':'')+'<tr><th>Fecha</th><td>'+r.fecha.toLocaleString('es-VE')+'</td></tr><tr><th>Atendió</th><td>'+esc(r.por)+'</td></tr></table>'}
const _vHoyF=views.hoy;
views.hoy=()=>(REC?'<section class="panel det"><div class="row" style="align-items:center"><div class="who" style="flex:1"><h2>Pago registrado</h2><small class="mut">'+esc(REC.c.nombre)+' · '+usd(REC.total)+'</small></div><button class="btn p" data-act="recPrint">Imprimir recibo</button>'+(wa(REC.c,'x')?'<button class="btn" data-act="recWa">Enviar recibo por WhatsApp</button>':'')+'<button class="btn" data-act="recOk">Cerrar</button></div></section>':'')+_vHoyF();
Object.assign(acts,{
  recOk(){REC=null;render()},
  recPrint(){if(REC)printDoc('Recibo de pago','BC Fitness · '+REC.fecha.toLocaleDateString('es-VE'),recHtml(REC)+'<p>Gracias por entrenar con nosotros.</p>')},
  recWa(){if(!REC)return;const r=REC,l=wa(r.c,'BC Fitness · Recibo de pago\nCliente: '+r.c.nombre+'\nPlan: '+PLAN[r.plan].n+(r.cant>1?' × '+r.cant:'')+'\nTotal: '+usd(r.total)+'\n'+r.partes.map(p=>MET[p.m][0]+': '+(MET[p.m][1]==='Bs'?bs(p.monto):usd(p.monto))+(p.ref?' (Ref. '+p.ref+')':'')).join('\n')+(r.vence?'\nActivo hasta: '+fdate(r.vence):'')+'\n¡Gracias!');if(l)window.open(l,'_blank','noopener')}
});
/* Inscripción: cédula y teléfono con formato correcto */
document.addEventListener('submit',e=>{if(e.target.id!=='fCli')return;const f=e.target,ced=f.querySelector('[name=cedula]'),tel=f.querySelector('[name=telefono]');
  if(ced&&dig(ced.value).length<6){e.preventDefault();e.stopImmediatePropagation();toast('La cédula debe tener al menos 6 números.');ced.focus();return}
  if(tel){const t=dig(tel.value);if(t.length<10||t.length>12){e.preventDefault();e.stopImmediatePropagation();toast('Revisa el teléfono: escribe el número completo, por ejemplo 0414 1234567.');tel.focus();return}}},true);
render();
