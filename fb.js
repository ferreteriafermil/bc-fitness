/* Conexión con Firebase: cuentas reales, roles y aprobaciones */
firebase.initializeApp({apiKey:"AIzaSyChqV_96uhgUHcIwm_9O-Xy_ovJKRVJkmY",authDomain:"bc-fitness-5b613.firebaseapp.com",projectId:"bc-fitness-5b613",storageBucket:"bc-fitness-5b613.firebasestorage.app",messagingSenderId:"986334772497",appId:"1:986334772497:web:b1f74efc1c0c19e131e0b0"});
const AU=firebase.auth(),FS=firebase.firestore();
let ME=null,BOOT=null,unsubs=[];S.solicitudes=[];S.staff=[];
const mailOf=(c,v)=>c+'.'+v+'@bcfitness.app';
async function accV(c){const s=await FS.doc('acc/'+c).get();return s.exists?(s.data().v||1):0}
async function accNew(c){const s=await FS.doc('acc/'+c).get();if(!s.exists)await FS.doc('acc/'+c).set({v:1})}
function subQ(col,q){unsubs.push(q.onSnapshot(s=>{S[col]=s.docs.map(d=>({id:d.id,...d.data()}));$('#status').textContent='Datos guardados en línea';soft()},()=>{$('#status').textContent='Sin conexión con los datos'}))}
function subDoc(col,path){unsubs.push(FS.doc(path).onSnapshot(s=>{S[col]=s.exists?[{id:s.id,...s.data()}]:[];soft()},()=>{}))}
function stopSubs(){unsubs.forEach(u=>u());unsubs=[];for(const k in S)S[k]=[]}
async function tasaAuto(){try{const s=await FS.doc('config/general').get(),d=s.exists?s.data():{};if(d.dia===today())return;const j=await (await fetch('https://ve.dolarapi.com/v1/dolares/oficial')).json(),t=+j.promedio||+j.venta;if(t>0)await FS.doc('config/general').set({tasa:Math.round(t*100)/100,dia:today(),auto:true})}catch(e){}}
function startRole(){db=FS;const c=ME.ced,foro=FS.collection('foro').orderBy('fecha','desc').limit(60);
  if(ME.rol==='admin'||ME.rol==='recepcion'){role='rec';tab='hoy';quien=ME.nombre||quien;$('#r-adm').style.display=ME.rol==='admin'?'':'none';
    ['clientes','productos','config','entrenadores','solicitudes'].forEach(x=>subQ(x,FS.collection(x)));subQ('foro',foro);
    subQ('pagos',FS.collection('pagos').orderBy('fecha','desc').limit(1000));subQ('ventas',FS.collection('ventas').orderBy('fecha','desc').limit(1000));
    subQ('asistencia',FS.collection('asistencia').where('d','>=',addDays(today(),-31)));subQ('cierres',FS.collection('cierres').where('dia','>=',addDays(today(),-8)));
    if(ME.rol==='admin')subQ('staff',FS.collection('staff'));tasaAuto();render()}
  else if(ME.rol==='entrenador'){role='cli';subQ('clientes',FS.collection('clientes').where('entrenador','==',c));subDoc('entrenadores','entrenadores/'+c);subQ('foro',foro);acts.entrar({t:'e',id:c})}
  else{role='cli';subDoc('clientes','clientes/'+c);subQ('foro',foro);acts.entrar({t:'c',id:c})}}
async function resolver(u){stopSubs();Object.assign(A,{who:null,me:null,ob:null,tut:null,crear:null,B:null,multi:null,cx:null,cxId:''});role='cli';
  if(!u){ME=null;render();return}
  const c=u.email.split('@')[0].split('.')[0],tg=async p=>{try{const s=await FS.doc(p).get();return s.exists?s.data():null}catch(e){return null}};
  ME={uid:u.uid,ced:c,rol:null};render();
  let d=await tg('staff/'+c);
  if(d&&d.uid===u.uid){ME.rol=d.rol;ME.nombre=d.nombre}
  else{d=await tg('entrenadores/'+c);
    if(d&&d.uid===u.uid){ME.rol='entrenador';S.entrenadores=[{id:c,...d}]}
    else{d=await tg('clientes/'+c);if(d&&d.uid===u.uid){ME.rol='cliente';S.clientes=[{id:c,...d}];if(d.entrenador){const t=await tg('entrenadores/'+d.entrenador);if(t)S.entrenadores=[{id:d.entrenador,...t}]}}}}
  if(AU.currentUser!==u)return;
  if(!ME.rol){pendiente(u,c);return}
  startRole()}
vLogin=function(){const L='<img src="logo.png" alt="BC Fitness">',big='style="font-size:16px;color:#ddd"';
  if(BOOT===null)return '<div class="lg">'+L+'<p class="hint" '+big+'>Conectando…</p></div>';
  if(BOOT==='error')return '<div class="lg">'+L+'<h1>Falta un paso</h1><p class="hint" '+big+'>No se pudo leer la base de datos. Publica las reglas de seguridad en Firebase y vuelve a abrir esta página.</p></div>';
  if(BOOT===true)return '<div class="lg">'+L+'<h1>Crea la cuenta de administración</h1><p class="hint">Se hace una sola vez. Esta cuenta controla todo el sistema.</p><label>Tu nombre<input data-a="bn" value="'+esc(A.f.bn||'')+'"></label><label>Tu cédula (será tu usuario)<input data-a="user" inputmode="numeric" value="'+esc(A.f.user||'')+'" autocomplete="off"></label><label>Clave (mínimo 6 caracteres)<input data-a="p1" type="password" value="'+esc(A.f.p1||'')+'"></label><label>Repite la clave<input data-a="p2" type="password" value="'+esc(A.f.p2||'')+'"></label><button class="ab" data-act="bootOk">Crear cuenta de administración</button></div>';
  if(ME&&ME.pend)return '<div class="lg">'+L+'<h1>Cuenta en espera</h1><p class="hint" '+big+'>Tu clave ya está creada. Falta que recepción apruebe tu acceso. Avísales y luego toca el botón.</p><button class="ab" data-act="aRecheck">Ya me aprobaron</button><button class="lk" data-act="aSalir">Salir</button></div>';
  if(ME)return '<div class="lg">'+L+'<p class="hint" '+big+'>Comprobando tu cuenta…</p></div>';
  if(A.crear)return '<div class="lg">'+L+'<h1>Crea tu clave</h1><p class="hint" '+big+'>Es tu primera vez en la app. Después de crearla, recepción aprueba tu acceso.</p><label>Nueva clave (mínimo 6 caracteres)<input data-a="p1" type="password" value="'+esc(A.f.p1||'')+'"></label><label>Repite la clave<input data-a="p2" type="password" value="'+esc(A.f.p2||'')+'"></label><button class="ab" data-act="aCrear">Crear mi clave</button><button class="lk" data-act="aCrearNo">Volver</button></div>';
  return '<div class="lg">'+L+'<h1>Tu lugar para entrenar</h1><label>Usuario (cédula)<input data-a="user" inputmode="numeric" value="'+esc(A.f.user||'')+'" autocomplete="off"></label><label>Clave<input data-a="pass" type="password" value="'+esc(A.f.pass||'')+'"></label><button class="ab" data-act="aLogin">Entrar</button><button class="ab g" style="background:#262626;color:#fff;border-color:#333" data-act="aPrimera">Es mi primera vez: crear mi clave</button><p class="hint">Solo pueden entrar las personas que el gimnasio ya inscribió. Si olvidaste tu clave, pide en recepción que la restablezcan.</p></div>'};
mapSet=async function(id,campo,val){await FS.doc('foro/'+id).set({[campo]:{[uid()]:val}},{merge:true})};
const _eCobro=acts.eCobro;
Object.assign(acts,{
  aSalir(){AU.signOut()},
  aRecheck(){resolver(AU.currentUser)},
  async aLogin(){const c=dig(A.f.user),p=A.f.pass||'';if(!c||!p){toast('Escribe tu cédula y tu clave.');return}
    try{const v=await accV(c);if(!v){toast('Esa cédula no está registrada. Pide en recepción que te inscriban.');return}await AU.signInWithEmailAndPassword(mailOf(c,v),p);A.f={}}
    catch(e){toast(e&&e.code==='auth/network-request-failed'?'Sin conexión a internet.':'Cédula o clave incorrecta. Si es tu primera vez, toca “crear mi clave”.')}},
  async aPrimera(){const c=dig(A.f.user);if(!c){toast('Escribe primero tu cédula.');return}try{const v=await accV(c);if(!v){toast('Esa cédula no está registrada. Pide en recepción que te inscriban.');return}A.crear={ced:c,v};A.f.p1='';A.f.p2='';render()}catch(e){toast('No se pudo comprobar. Revisa tu conexión.')}},
  async aCrear(){const q=A.crear,a=A.f.p1||'',b=A.f.p2||'';if(a.length<6){toast('La clave debe tener al menos 6 caracteres.');return}if(a!==b){toast('Las dos claves no coinciden.');return}
    try{const r=await AU.createUserWithEmailAndPassword(mailOf(q.ced,q.v),a);A.f={};await FS.doc('solicitudes/'+q.ced).set({uid:r.user.uid,fecha:new Date().toISOString()});toast('Clave creada. Avisa en recepción para que aprueben tu acceso.')}
    catch(e){toast(e&&e.code==='auth/email-already-in-use'?'Ya tienes una clave. Escríbela para entrar; si la olvidaste, pide en recepción que la restablezcan.':'No se pudo crear la clave. Intenta de nuevo.')}},
  async bootOk(){const n=(A.f.bn||'').trim(),c=dig(A.f.user),a=A.f.p1||'';if(!n||c.length<5){toast('Escribe tu nombre y tu cédula.');return}if(a.length<6){toast('La clave debe tener al menos 6 caracteres.');return}if(a!==A.f.p2){toast('Las dos claves no coinciden.');return}
    try{const r=await AU.createUserWithEmailAndPassword(mailOf(c,1),a),b=FS.batch();b.set(FS.doc('acc/'+c),{v:1});b.set(FS.doc('staff/'+c),{rol:'admin',nombre:n,uid:r.user.uid});b.set(FS.doc('config/admin'),{uid:r.user.uid});await b.commit();BOOT=false;A.f={};toast('Cuenta de administración creada.');resolver(AU.currentUser)}
    catch(e){toast('No se pudo crear la cuenta: '+((e&&e.code)||'error')+'.')}},
  async solOk(c){const s=S.solicitudes.find(x=>x.id===c),col=['clientes','entrenadores','staff'].find(k=>S[k].some(y=>y.id===c));if(!s||!col)return;try{await FS.doc(col+'/'+c).update({uid:s.uid});await FS.doc('solicitudes/'+c).delete();toast('Acceso aprobado.')}catch(e){toast('No tienes permiso para aprobar a esta persona.')}},
  async solNo(c){try{await FS.doc('solicitudes/'+c).delete();toast('Solicitud rechazada.')}catch(e){toast('No se pudo rechazar.')}},
  async resetClave(x){const col={c:'clientes',e:'entrenadores',s:'staff'}[x[0]],id=x.slice(1);try{const v=await accV(id);await FS.doc('acc/'+id).set({v:(v||1)+1});await FS.doc(col+'/'+id).update({uid:''});toast('Clave restablecida. La persona crea una nueva y se aprueba otra vez.')}catch(e){toast('No se pudo restablecer.')}},
  async entAdd(){const n=$('#en-n').value.trim(),c=dig($('#en-c').value);if(!n||c.length<5){toast('Escribe el nombre y la cédula.');return}if(S.entrenadores.some(x=>x.id===c)){toast('Ya hay un entrenador con esa cédula.');return}try{await FS.doc('entrenadores/'+c).set({nombre:n,cedula:c,telefono:$('#en-t').value.trim(),creado:today(),uid:''});await accNew(c);toast('Entrenador registrado.');render()}catch(e){toast('No se pudo registrar.')}},
  async staffAdd(){const n=$('#st-n').value.trim(),c=dig($('#st-c').value);if(!n||c.length<5){toast('Escribe el nombre y la cédula.');return}if(S.staff.some(x=>x.id===c)){toast('Esa cédula ya está registrada.');return}try{await FS.doc('staff/'+c).set({rol:'recepcion',nombre:n,uid:''});await accNew(c);toast('Recepcionista registrada.');render()}catch(e){toast('No se pudo registrar.')}},
  async eAdd(){const c=dig(A.f.addced);if(!c){toast('Escribe la cédula del cliente.');return}try{const s=await FS.doc('clientes/'+c).get();if(!s.exists){toast('No hay ningún cliente inscrito con esa cédula.');return}const d=s.data();if(d.entrenador&&d.entrenador!==A.who.id){toast('Ese cliente ya tiene otro entrenador.');return}await FS.doc('clientes/'+c).update({entrenador:A.who.id});A.f.addced='';toast(d.nombre+' agregado a tus clientes.');render()}catch(e){toast('No se pudo agregar.')}},
  async eCobro(cid){await _eCobro(cid);const h=(A.cob.c[cid]||{}).hasta;if(h)FS.doc('clientes/'+cid).update({entHasta:h}).catch(()=>{})}
});
function solPanel(cols){const ls=S.solicitudes.map(s=>{for(const k of cols){const x=S[k].find(y=>y.id===s.id);if(x)return{s,n:x.nombre,k}}return null}).filter(Boolean);
  return ls.length?'<section class="panel"><h2>Solicitudes de acceso a la app</h2><p class="note">Estas personas ya crearon su clave. Aprueba solo si confirmas que es la persona.</p><div class="list">'+ls.map(x=>'<div class="item">'+av(x.n)+'<div class="who">'+esc(x.n)+'<small>C.I. '+esc(x.s.id)+' · '+({clientes:'Cliente',entrenadores:'Entrenador',staff:'Recepción'}[x.k])+'</small></div><button class="btn p" data-act="solOk" data-id="'+esc(x.s.id)+'">Aprobar</button><button class="btn" data-act="solNo" data-id="'+esc(x.s.id)+'">Rechazar</button></div>').join('')+'</div></section>':''}
const _vCli=views.clientes,_vEnt=views.entren;
views.clientes=()=>solPanel(['clientes'])+_vCli();
views.entren=()=>solPanel(['entrenadores','staff'])+_vEnt()+'<section class="panel"><h2>Recepcionistas</h2><div class="row"><div class="f"><label for="st-n">Nombre y apellido</label><input id="st-n"></div><div class="f"><label for="st-c">Cédula</label><input id="st-c" inputmode="numeric"></div><button class="btn p" data-act="staffAdd">Registrar</button></div><p class="note">Con “Poner clave nueva” le creas la clave tú y entra de inmediato. Si la crea la persona, apruebas su acceso arriba.</p>'+(S.staff.length?'<div class="list">'+S.staff.map(x=>'<div class="item">'+av(x.nombre)+'<div class="who">'+esc(x.nombre)+'<small>C.I. '+esc(x.id)+' · '+(x.rol==='admin'?'Administración':'Recepción')+'</small></div><span class="pill '+(x.uid?'ok':'warn')+'">'+(x.uid?'Con acceso':'Sin acceso todavía')+'</span>'+(x.rol==='admin'?'':'<button class="btn" data-act="resetClave" data-id="s'+esc(x.id)+'">Poner clave nueva</button>')+'</div>').join('')+'</div>':'')+'</section>';
const _te=TABS.adm.find(t=>t[0]==='entren');if(_te)_te[1]='Equipo';TIT.entren='Equipo';
AU.onAuthStateChanged(u=>resolver(u));
FS.doc('config/admin').get().then(s=>{BOOT=!s.exists;render()}).catch(()=>{BOOT='error';render()});

/* Avisos en rojo al entrar, clave puesta por recepción y solicitudes más visibles */
const _vLogin=vLogin;
vLogin=function(){let h=_vLogin();if(ME&&ME.pend&&ME.sol)h=h.replace('<button class="ab" data-act="aRecheck">','<p class="'+(ME.sol==='ok'?'hint':'lerr')+'" style="font-size:16px">'+(ME.sol==='ok'?'Solicitud enviada a recepción. Esta pantalla se actualiza sola cuando te aprueben.':ME.sol==='enviando'?'Enviando tu solicitud a recepción…':'No se pudo enviar la solicitud ('+esc(ME.sol)+'). Muestra este mensaje en recepción: pueden ponerte una clave nueva.')+'</p><button class="ab" data-act="aRecheck">');return A.err?h.replace('<button class="ab"','<p class="lerr" role="alert">'+esc(A.err)+'</p><button class="ab"'):h};
let pendT=null;
function pendiente(u,c){ME.pend=true;ME.sol='enviando';render();
  FS.doc('solicitudes/'+c).set({uid:u.uid,fecha:new Date().toISOString()}).then(()=>{if(ME&&ME.pend){ME.sol='ok';render()}}).catch(e=>{if(ME&&ME.pend){ME.sol=(e&&e.code)||'error';render()}});
  clearInterval(pendT);pendT=setInterval(async()=>{if(!ME||!ME.pend||AU.currentUser!==u){clearInterval(pendT);return}
    for(const k of ['clientes','entrenadores','staff']){try{const d=await FS.doc(k+'/'+c).get();if(d.exists&&d.data().uid===u.uid){clearInterval(pendT);resolver(u);return}}catch(e){}}},8000)}
const fallo=m=>{A.err=m;render()};
document.addEventListener('input',e=>{if(A.err&&e.target.dataset.a){A.err='';const p=document.querySelector('.lerr');if(p)p.remove()}});
let PW=null;
async function ponerClave(col,id,pass){let v=(await accV(id))||0;const aux=firebase.apps.find(a=>a.name==='aux')||firebase.initializeApp(firebase.app().options,'aux');let uid='';
  for(let i=0;i<4&&!uid;i++){v++;try{uid=(await aux.auth().createUserWithEmailAndPassword(mailOf(id,v),pass)).user.uid}catch(e){if(!e||e.code!=='auth/email-already-in-use')throw e}}
  if(!uid)throw new Error('sin cuenta');try{await aux.auth().signOut()}catch(e){}
  await FS.doc(col+'/'+id).update({uid});await FS.doc('acc/'+id).set({v});FS.doc('solicitudes/'+id).delete().catch(()=>{})}
function clavePanel(){return PW?'<section class="panel det"><h2>Clave nueva para '+esc(PW.nombre)+'</h2><p class="note">Escribe una clave de 6 caracteres o más y entrégasela a la persona. Podrá entrar de inmediato con su cédula y esa clave, sin esperar aprobación.</p><div class="row"><div class="f"><label for="pw-n">Clave nueva</label><input id="pw-n" autocomplete="off"></div><button class="btn p" data-act="pwOk">Guardar clave</button><button class="btn" data-act="pwNo">Cancelar</button></div></section>':''}
Object.assign(acts,{
  async aLogin(){const c=dig(A.f.user),p=A.f.pass||'';if(!c||!p){fallo('Escribe tu cédula y tu clave.');return}
    try{const v=await accV(c);if(!v){fallo('Esa cédula no está registrada. Pide en recepción que te inscriban.');return}await AU.signInWithEmailAndPassword(mailOf(c,v),p);A.f={};A.err=''}
    catch(e){fallo(e&&e.code==='auth/network-request-failed'?'No hay conexión a internet. Revisa tu conexión e intenta de nuevo.':e&&e.code==='auth/too-many-requests'?'Demasiados intentos. Espera unos minutos o pide una clave nueva en recepción.':'La cédula o la clave no son correctas. Si olvidaste tu clave, pide una nueva en recepción.')}},
  async aPrimera(){const c=dig(A.f.user);if(!c){fallo('Escribe primero tu cédula.');return}try{const v=await accV(c);if(!v){fallo('Esa cédula no está registrada. Pide en recepción que te inscriban.');return}A.err='';A.crear={ced:c,v};A.f.p1='';A.f.p2='';render()}catch(e){fallo('No se pudo comprobar. Revisa tu conexión.')}},
  async aCrear(){const q=A.crear,a=A.f.p1||'',b=A.f.p2||'';if(a.length<6){fallo('La clave debe tener al menos 6 caracteres.');return}if(a!==b){fallo('Las dos claves no coinciden.');return}
    try{const r=await AU.createUserWithEmailAndPassword(mailOf(q.ced,q.v),a);A.f={};A.err='';FS.doc('solicitudes/'+q.ced).set({uid:r.user.uid,fecha:new Date().toISOString()}).catch(()=>{});toast('Clave creada. Avisa en recepción para que aprueben tu acceso.')}
    catch(e){fallo(e&&e.code==='auth/email-already-in-use'?'Ya tienes una clave creada. Vuelve y escríbela para entrar; si la olvidaste, pide una nueva en recepción.':'No se pudo crear la clave. Intenta de nuevo.')}},
  resetClave(x){const col={c:'clientes',e:'entrenadores',s:'staff'}[x[0]],id=x.slice(1),p=(S[col]||[]).find(y=>y.id===id);if(!p)return;PW={col,id,nombre:p.nombre};if(col==='clientes'){role='rec';tab='clientes'}render();window.scrollTo(0,0)},
  pwNo(){PW=null;render()},
  async pwOk(){const p=$('#pw-n').value.trim();if(p.length<6){toast('La clave debe tener al menos 6 caracteres.');return}
    try{await ponerClave(PW.col,PW.id,p);toast('Clave guardada. '+PW.nombre+' ya puede entrar con su cédula y esa clave.');PW=null;render()}
    catch(e){toast(e&&e.code==='permission-denied'?'Solo administración puede cambiar la clave del equipo.':'No se pudo guardar la clave. Intenta de nuevo.')}}
});
const _vCli2=views.clientes,_vEnt2=views.entren,_vRes2=views.resumen;
views.clientes=()=>clavePanel()+_vCli2();
views.entren=()=>clavePanel()+_vEnt2();
views.resumen=()=>solPanel(['clientes','entrenadores','staff'])+_vRes2();
