/* Pantallas de campo de la dosimetría de ruido. Usa el estado y las piezas de app.js (A, ir, pinta, teclado, foto…).
   Recorrido: equipos → verificación con calibrador → por trabajador (qué hace, montaje, protección) → lista de dosímetros puestos
   → retirar cada uno (hora, LAeq, LCpeak, resultado, eventos) → verificación final → cierre común (condiciones, firma, resumen). */
const TR = () => A().trab[A().t];
const SELLO_DR = { ok: ['ok', 'Cumple'], acc: ['bo', 'Sobre nivel de acción'], ind: ['bo', 'Indeterminado'], no: ['no', 'No cumple'] };
const GES_RAPIDOS = ['Operario de producción', 'Mantenimiento', 'Montacarguista', 'Soldador', 'Operario de corte', 'Auxiliar de bodega'];
const PROTECTORES = ['Ninguno', 'Tapón de espuma', 'Tapón premoldeado', 'Orejera', 'Doble protección'];
const OTOTOXICOS = ['Solventes (tolueno, xileno)', 'Plomo o mercurio', 'Monóxido de carbono', 'Humos metálicos'];
const RAPIDAS_DR = ['Máquina sin mantenimiento', 'Fuente sin encerramiento', 'No usa el protector', 'Protector en mal estado', 'Ruido de impacto', 'Refiere molestias auditivas'];
const horaYa = () => new Date().toTimeString().slice(0, 5);
const etiTrab = () => `${TR().cod}${TR().ges ? ' · ' + esc(TR().ges) : ''}`;
const libres = (yo = -1) => A().dos.filter(c => !A().trab.some((t, i) => i !== yo && t.dos === c && !t.fin));   // dosímetros sin trabajador

/* ---------- equipos ---------- */
P.dequipo = () => {
  const a = A(), dos = EQS().filter(e => e.tipo === 'Dosímetro'), cals = EQS().filter(e => e.tipo === 'Calibrador acústico');
  const ficha = (e, on, fn) => { const vence = e.vence && e.vence < a.fecha;
    return `<button class="op fila-op ${on ? 'sel' : ''}" onclick="${fn}"><span class="ic ${on ? 'c2' : 'c5'}">${on ? IC.ok : IC.equipo}</span><span><b>${e.cod}</b><br><small>${esc(e.fab)} ${esc(e.modelo)} · serie ${esc(e.serie)}<br>${e.cert ? (vence ? '<span style="color:var(--bad)">Certificado vencido</span>' : 'Certificado vigente' + (e.vence ? ' hasta ' + e.vence : '')) : '<span style="color:var(--warn)">Sin certificado registrado</span>'}</small></span></button>`; };
  pinta({ flujo: 1, eti: 'Paso 2 · Los equipos', avance: avance(), atras: "ir('confirma')", cuerpo: `
 <h1>¿Qué equipos llevas hoy?</h1><p class="sub">Toca los dosímetros que vas a usar y el calibrador. Sus datos pasan solos al informe.</p>
 <h2>Dosímetros <small style="color:var(--mut);font-weight:600">· ${a.dos.length} escogidos</small></h2>
 <div class="opciones" style="grid-template-columns:1fr">${dos.map(e => ficha(e, a.dos.includes(e.cod), `togDos('${e.cod}')`)).join('')}</div>
 <h2>Calibrador acústico</h2>
 <div class="opciones" style="grid-template-columns:1fr">${cals.map(e => ficha(e, a.cal === e.cod, `A().cal='${e.cod}';ir('dequipo')`)).join('')}
 <button class="op fila-op nuevo" onclick="ir('nuevoeq')"><span class="ic c2">${IC.mas}</span><span><b>Agregar equipo</b><br><small>Si el tuyo no está en la lista</small></span></button></div>
 <h2>Umbral del dosímetro</h2><div class="rapidas">${['0 dB', '80 dB'].map(u => `<button class="${a.umbral === u ? 'sel' : ''}" onclick="A().umbral='${u}';ir('dequipo')">${u}</button>`).join('')}</div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Después esta lista sale sola de la app de instrumentación.</p>`,
    boton: { t: 'Seguir', fn: "ir('dverif')", off: !a.dos.length || !a.cal } });
};
function togDos(c) { const a = A(); a.dos = a.dos.includes(c) ? a.dos.filter(x => x !== c) : [...a.dos, c]; ir('dequipo'); }

/* verificación con el calibrador: inicial (vi) o final (vf) */
function pantallaVerif(clave, titulo, sub, atras, sigFn) {
  const a = A(), lista = clave === 'vi' ? a.dos : [...new Set(a.trab.map(t => t.dos).filter(Boolean))];
  const lleno = () => lista.every(c => a[clave][c] && String(a[clave][c].n).trim());
  pinta({ flujo: 1, eti: clave === 'vi' ? 'Paso 3 · Verificación' : 'Cierre · Verificación final', avance: avance(), atras, cuerpo: `
 <h1>${titulo}</h1><p class="sub">${sub}</p>
 <div class="vidrio" style="padding:6px 16px">${lista.map(c => { const e = EQ(c), v = a[clave][c] || {}, ini = a.vi[c];
    const dl = clave === 'vf' && v.n && ini ? Math.abs(num(v.n) - num(ini.n)) : null;
    return `<label class="campo verif-f"><span>${c} · ${esc(e.modelo)}${clave === 'vf' && ini ? ` <em>· inicial ${esc(ini.n)} dB</em>` : ''}</span><div class="in-u"><input inputmode="decimal" placeholder="114,0" value="${esc(v.n || '')}" oninput="ponVerif('${clave}','${c}',this.value)"><b>dB</b></div><small id="dif-${c}">${dl != null ? difTxt(dl) : ''}</small></label>`; }).join('')}</div>
 <p class="sub" style="font-size:13px;margin-top:10px">La hora se guarda sola al escribir el nivel.</p>`,
    boton: { t: 'Seguir', fn: sigFn, off: !lleno() } });
}
const difTxt = dl => `<span class="${dl > 0.5 ? 'mal' : 'bien'}">Diferencia ${f(dl, 1)} dB · ${dl > 0.5 ? 'pasa de 0,5 dB: hay que repetir' : 'aceptable'}</span>`;
function ponVerif(clave, c, v) {
  const a = A(); a[clave][c] = { n: v, h: a[clave][c]?.h || horaYa() }; guardar();
  const lista = clave === 'vi' ? a.dos : [...new Set(a.trab.map(t => t.dos).filter(Boolean))];
  document.getElementById('sig').disabled = !lista.every(x => a[clave][x] && String(a[clave][x].n).trim());
  if (clave === 'vf' && a.vi[c]) document.getElementById('dif-' + c).innerHTML = String(v).trim() ? difTxt(Math.abs(num(v) - num(a.vi[c].n))) : '';
}
P.dverif = () => pantallaVerif('vi', 'Verifica cada dosímetro', 'Pon el calibrador en cada dosímetro y escribe el nivel que marca.', "ir('dequipo')", 'trasVerif()');
function trasVerif() { anotar('Verificó los dosímetros', A()); A().trab.length ? ir('dlista') : nuevoTrab(); }

/* ---------- trabajador: qué hace, montaje, protección ---------- */
function nuevoTrab() {
  const a = A(); if (!libres().length && a.trab.length) { alert('Todos los dosímetros están puestos. Retira uno o agrega otro equipo.'); return; }
  a.trab.push({ cod: 'T-' + String(a.trab.length + 1).padStart(2, '0'), ges: '', tareas: '', jornada: '8', dos: '', ini: '', fin: '', laeq: '', lcpeak: '', dosis: '', protector: '', nrr: '', oto: '', otoCuales: [], eventos: '', obs: '', rap: [], fotos: [] });
  a.t = a.trab.length - 1; ir('dt1');
}
P.dt1 = () => { const t = TR(), a = A(), previos = [...new Set(a.trab.map(x => x.ges).filter(Boolean))];
  pinta({ flujo: 1, eti: `Trabajador ${t.cod}`, avance: avance(), atras: a.trab.length > 1 || t.ini ? "ir('dlista')" : "ir('dverif')", cuerpo: `
 <h1>${t.cod}: ¿qué hace?</h1><p class="sub">No escribas el nombre: el informe usa el código ${t.cod}.</p>
 <label class="campo"><span>Cargo o GES</span><input autocomplete="off" placeholder="Ej.: Operario de corte" value="${esc(t.ges)}" oninput="TR().ges=this.value;document.getElementById('sig').disabled=!this.value.trim()"></label>
 <div class="rapidas">${[...new Set([...previos, ...GES_RAPIDOS])].slice(0, 8).map(r => `<button class="${t.ges === r ? 'sel' : ''}" onclick="TR().ges='${esc(r)}';ir('dt1')">${esc(r)}</button>`).join('')}</div>
 <label class="campo"><span>Tareas que hará hoy</span><textarea placeholder="Ej.: corte con pulidora y orden y aseo" oninput="TR().tareas=this.value">${esc(t.tareas)}</textarea></label>
 <label class="campo"><span>Jornada real (horas)</span><input inputmode="decimal" value="${esc(t.jornada)}" oninput="TR().jornada=this.value"></label>`,
    boton: { t: 'Seguir', fn: "ir('dt2')", off: !t.ges.trim() } }); };
P.dt2 = () => { const t = TR(), L = libres(A().t); if (!t.dos && L.length === 1) t.dos = L[0];
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras: "ir('dt1')", cuerpo: `
 <h1>Pon el dosímetro</h1><p class="sub">Micrófono en el hombro del lado más expuesto, con cortavientos.</p>
 <div class="rapidas">${L.map(c => `<button class="${t.dos === c ? 'sel' : ''}" onclick="TR().dos='${c}';ir('dt2')">${c} · ${esc(EQ(c).modelo)}</button>`).join('')}</div>
 <label class="campo"><span>Hora de inicio</span><input type="time" value="${t.ini || horaYa()}" onchange="TR().ini=this.value"></label>
 <h2>Foto del montaje <small style="color:var(--mut);font-weight:600">· opcional</small></h2>
 <div class="fotos">${t.fotos.map((u, i) => `<div class="ft"><img src="${u}" alt=""><button onclick="TR().fotos.splice(${i},1);ir('dt2')" aria-label="Quitar">${IC.no}</button></div>`).join('')}
 ${t.fotos.length < 2 ? `<label class="ft mas">${IC.cam.replace(/30/g, '22')}<span>Foto</span><input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{TR().fotos.push(u);ir('dt2')})"></label>` : ''}</div>`,
    boton: { t: 'Empezar a medir', fn: "if(!TR().ini)TR().ini=horaYa();ir('dt3')", off: !t.dos } }); };
P.dt3 = () => { const t = TR();
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras: "ir('dt2')", cuerpo: `
 <h1>¿Usa protector auditivo?</h1>
 <div class="rapidas">${PROTECTORES.map(p => `<button class="${t.protector === p ? 'sel' : ''}" onclick="TR().protector='${p}';ir('dt3')">${p}</button>`).join('')}</div>
 ${t.protector && t.protector !== 'Ninguno' ? `<label class="campo"><span>NRR del protector</span><input inputmode="decimal" placeholder="Está en el empaque, ej.: 29" value="${esc(t.nrr)}" oninput="TR().nrr=this.value"></label>` : ''}
 <h2>¿Trabaja con ototóxicos?</h2><p class="sub" style="margin-top:-4px">Sustancias que también dañan el oído.</p>
 <div class="rapidas">${['No', 'Sí'].map(p => `<button class="${t.oto === p ? 'sel' : ''}" onclick="TR().oto='${p}';ir('dt3')">${p}</button>`).join('')}</div>
 ${t.oto === 'Sí' ? `<div class="rapidas">${OTOTOXICOS.map((p, k) => `<button class="${t.otoCuales.includes(p) ? 'sel' : ''}" onclick="togOto(${k})">${p}</button>`).join('')}</div>` : ''}`,
    boton: { t: 'Listo, ya está midiendo', fn: "anotar('Puso el dosímetro a '+TR().cod,A());ir('dlista')", off: !t.protector || !t.oto } }); };
function togOto(k) { const t = TR(), p = OTOTOXICOS[k]; t.otoCuales = t.otoCuales.includes(p) ? t.otoCuales.filter(x => x !== p) : [...t.otoCuales, p]; ir('dt3'); }

/* ---------- dosímetros puestos ---------- */
P.dlista = () => {
  const a = A(), mid = a.trab.filter(t => !t.fin), ret = a.trab.filter(t => t.fin);
  const fila = (t, i) => { const r = t.fin ? window.calcDR(t) : null, s = r ? SELLO_DR[r.de] : null;
    return `<button class="fila" onclick="A().t=${i};ir('${t.fin ? 'dres' : t.protector ? 'dfin' : 'dt1'}')"><span class="ic ${t.fin ? 'c3' : 'c2'}">${IC.ruido}</span><span class="t"><b>${t.cod} · ${esc(t.ges || 'Sin GES')}</b><small>${t.dos || 'sin dosímetro'} · ${t.fin ? `${t.ini} a ${t.fin}${r ? ` · LEX ${f(r.lex, 1)} dB` : ''}` : t.ini ? 'midiendo desde las ' + t.ini : 'sin terminar de llenar'}</small></span>${s ? `<span class="chip ${s[0]}">${s[1]}</span>` : `<span class="chip">${t.protector ? 'Retirar' : 'Seguir'}</span>`}</button>`; };
  pinta({ flujo: 1, eti: 'Dosímetros puestos', avance: avance(), atras: "ir('dverif')", cuerpo: `
 <h1>${mid.length ? `${mid.length} ${mid.length === 1 ? 'dosímetro midiendo' : 'dosímetros midiendo'}` : 'Todos retirados'}</h1><p class="sub">${mid.length ? 'Al final de la jornada toca cada trabajador para retirar el dosímetro y anotar los resultados.' : 'Ya puedes hacer la verificación final.'}</p>
 <div class="kpis"><div class="kpi vidrio"><b>${a.trab.length}</b><span>Trabajadores</span></div><div class="kpi vidrio"><b style="color:var(--n2)">${mid.length}</b><span>Midiendo</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${ret.length}</b><span>Retirados</span></div></div>
 ${a.trab.length ? `<div class="vidrio" style="margin-top:14px">${a.trab.map(fila).join('')}</div>` : ''}
 <div class="opciones" style="margin-top:16px">${libres().length ? `<button class="op" onclick="nuevoTrab()"><span class="ic c2">${IC.mas}</span><span><b>Poner otro dosímetro</b><br><small>${libres().length} ${libres().length === 1 ? 'libre' : 'libres'}</small></span></button>` : ''}
 <button class="op ${ret.length && !mid.length ? '' : 'off'}" onclick="${ret.length && !mid.length ? "ir('dverifF')" : "alert('Primero retira todos los dosímetros.')"}"><span class="ic c1">${IC.ok}</span><span><b>Terminé</b><br><small>Verificación final</small></span></button></div>` });
};

/* ---------- retirar: hora, LAeq, LCpeak, resultado, eventos ---------- */
P.dfin = () => { const t = TR();
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras: "ir('dlista')", cuerpo: `
 <h1>Retira el dosímetro de ${t.cod}</h1><p class="sub">${t.dos} · midiendo desde las ${t.ini}.</p>
 <label class="campo"><span>Hora de retiro</span><input type="time" value="${t.finTmp || horaYa()}" onchange="TR().finTmp=this.value"></label>
 <label class="campo"><span>Dosis que muestra el equipo (%) · opcional</span><input inputmode="decimal" placeholder="Ej.: 89,1" value="${esc(t.dosis)}" oninput="TR().dosis=this.value"></label>`,
    boton: { t: 'Seguir', fn: "TR().finTmp=TR().finTmp||document.querySelector('input[type=time]').value;if(TR().fin)TR().fin=TR().finTmp;ir('dlaeq')" } }); };
function teclaDR(campo, titulo, unidad, ayuda, atras, sig, boton2) {
  const t = TR(); TK = { v: String(t[campo] || '').replace('.', ','), max: 5, dec: true, cambio: v => { document.getElementById('sig').disabled = !v; } };
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras, cuerpo: `
 <h1 style="margin-bottom:6px">${titulo}</h1><p class="sub">${ayuda}</p>
 <div class="pantalla-num"><div class="v ${TK.v ? '' : 'vacio'}" id="pv">${TK.v || '0'}</div><div class="u">${unidad}</div></div>${teclado()}`,
    boton: { t: 'Guardar', fn: `TR().${campo}=TK.v;${sig}`, off: !TK.v }, boton2 });
}
P.dlaeq = () => teclaDR('laeq', 'LAeq de la jornada', 'decibeles, dB(A)', 'Nivel equivalente que muestra el dosímetro al terminar.', "ir('dfin')", "ir('dpico')");
P.dpico = () => teclaDR('lcpeak', 'Nivel pico LCpeak', 'decibeles, dB(C)', 'El pico más alto de la jornada. Si el equipo no lo da, toca «No lo tengo».', "ir('dlaeq')", "ir('dres')",
  { t: 'No lo tengo', fn: "TR().lcpeak='';ir('dres')" });
P.dres = () => {
  const t = TR(); if (!t.fin) { t.fin = t.finTmp || horaYa(); anotar('Retiró el dosímetro de ' + t.cod, A()); }
  const r = window.calcDR(t), s = SELLO_DR[r.de];
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras: "ir('dpico')", cuerpo: `
 <div class="resultado vidrio"><small class="mini">Exposición diaria de ${t.cod}</small><div class="grande" id="cuenta">0<small>dB</small></div>
  <div class="sello ${s[0]}">${r.de === 'ok' ? IC.ok : r.de === 'no' ? IC.no : IC.alerta} ${s[1]}</div>
  <p style="color:var(--mut);margin:12px 0 0;font-weight:600">Valor límite 85 dB · acción 80 dB${r.de === 'ind' ? ' · con la incertidumbre (± ' + f(r.U, 1) + ' dB) podría superar 85' : ''}${r.picoMal ? ' · el pico supera 140 dB(C)' : ''}</p></div>
 <div class="kpis" style="margin-top:12px"><div class="kpi vidrio"><b>${f(r.dosis, 0)}\u00a0%</b><span>Dosis</span></div><div class="kpi vidrio"><b>${f(r.la, 1)}</b><span>LAeq (dB)</span></div><div class="kpi vidrio"><b>${isNaN(r.pico) ? '—' : f(r.pico, 1)}</b><span>Pico (dB C)</span></div></div>
 ${r.efectivo != null ? `<p class="sub" style="margin-top:12px;text-align:center">Con el ${esc(t.protector.toLowerCase())} le llegan unos <b>${f(r.efectivo, 1)} dB</b>.</p>` : ''}
 <div class="acciones"><button onclick="ir('dlaeq')">Corregir LAeq</button><button onclick="ir('dfin')">Corregir hora</button></div>`,
    boton: { t: 'Seguir', fn: "ir('dobs')" },
    luego: () => { const e = document.getElementById('cuenta'), fin = r.lex, t0 = performance.now(); (function paso(tt) { const k = Math.min(1, (tt - t0) / 700), v = fin * (1 - Math.pow(1 - k, 3)); e.innerHTML = f(v, 1) + '<small>dB</small>'; if (k < 1) requestAnimationFrame(paso); })(t0); } });
};
P.dobs = () => { const t = TR();
  pinta({ flujo: 1, eti: etiTrab(), avance: avance(), atras: "pararDictado();ir('dres')", cuerpo: `
 <h1>¿Qué viste en este puesto?</h1><p class="sub">Toca lo que aplique o díctalo. Cada cosa sale como recomendación en el informe.</p>
 <div class="rapidas">${RAPIDAS_DR.map((r, k) => `<button class="${t.rap.includes(r) ? 'sel' : ''}" onclick="togRapDR(${k})">${r}</button>`).join('')}</div>
 <label class="campo"><span>Eventos ajenos (golpes al micrófono, gritos…)</span><input autocomplete="off" placeholder="Ej.: 10:20 golpe al micrófono" value="${esc(t.eventos)}" oninput="TR().eventos=this.value"></label>
 <button class="mic" id="mic" onclick="dictar()" aria-label="Dictar">${IC.mic}</button><p style="text-align:center;color:var(--mut);font-weight:700;margin:0 0 12px" id="micT">Toca y habla</p>
 <label class="campo"><span>Observaciones y recomendaciones</span><textarea id="obs" placeholder="Ej.: la pulidora no tiene guarda" oninput="TR().obs=this.value">${esc(t.obs)}</textarea></label>`,
    boton: { t: 'Guardar', fn: "pararDictado();ir('dlista')" } }); };
function togRapDR(k) { const t = TR(), r = RAPIDAS_DR[k]; t.rap = t.rap.includes(r) ? t.rap.filter(x => x !== r) : [...t.rap, r]; guardar(); document.querySelectorAll('.rapidas button').forEach(b => b.classList.toggle('sel', t.rap.includes(b.textContent))); }

/* ---------- verificación final ---------- */
P.dverifF = () => pantallaVerif('vf', 'Verificación final', 'Pon otra vez el calibrador en cada dosímetro. La diferencia con la inicial no debe pasar de 0,5 dB.', "ir('dlista')", "ir('ccond')");

/* ---------- resumen de dosimetría (el de iluminación sigue en app.js) ---------- */
const resumenIL = P.resumen;
P.resumen = () => {
  const a = A(); if (a.tipo !== 'DR') return resumenIL();
  const R = a.trab.filter(t => t.fin && t.laeq).map(t => [t, window.calcDR(t)]), ok = R.filter(([, r]) => r.de === 'ok' || r.de === 'acc').length, al = [];
  a.trab.filter(t => !t.fin || !t.laeq).forEach(t => al.push(`${t.cod}: falta retirar el dosímetro o anotar el LAeq.`));
  [...new Set(a.trab.map(t => t.dos))].forEach(c => { const i = a.vi[c], v = a.vf[c]; if (i && v && Math.abs(num(v.n) - num(i.n)) > 0.5) al.push(`${c}: la verificación final difiere más de 0,5 dB.`); });
  if (!a.firma) al.push('Falta la firma de quien acompañó.');
  [...a.dos, a.cal].map(EQ).forEach(e => { if (e && e.vence && e.vence < a.fecha) al.push(`El certificado del ${e.cod} estaba vencido el día de la medición.`); });
  R.forEach(([t, r]) => { if (t.protector && t.protector !== 'Ninguno' && !t.nrr) al.push(`${t.cod}: falta el NRR del protector.`); });
  pinta({ flujo: 1, eti: 'Resumen', avance: avance(), atras: "ir('cfirma')", cuerpo: `
 <h1>Todo listo para el informe</h1><p class="sub">${esc(a.orden.empresa)} · <span class="nw">${a.num}</span></p>
 <div class="kpis"><div class="kpi vidrio"><b>${R.length}</b><span>Trabajadores</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${ok}</b><span>Cumplen</span></div><div class="kpi vidrio"><b style="color:var(--bad)">${R.length - ok}</b><span>No cumplen o en duda</span></div></div>
 ${al.length ? `<h2>Para tener en cuenta</h2><div class="vidrio">${al.map(t => `<div class="dato"><span style="color:var(--warn);font-weight:700">${t}</span></div>`).join('')}</div><p class="sub" style="font-size:13.5px;margin-top:8px">Puedes generar igual: quedará anotado en el informe.</p>` : ''}
 <h2>Trabajadores</h2><div class="vidrio">${R.map(([t, r]) => { const s = SELLO_DR[r.de]; return `<button class="fila" onclick="A().t=${a.trab.indexOf(t)};ir('dres')"><span class="ic c2">${IC.ruido}</span><span class="t"><b>${t.cod} · ${esc(t.ges)}</b><small>LEX,8h ${f(r.lex, 1)} dB · dosis ${f(r.dosis, 0)} %</small></span><span class="chip ${s[0]}">${s[1]}</span></button>`; }).join('')}</div>`,
    boton: { t: 'Generar informe', fn: "ir('generando')", cls: 'verde', off: !R.length } });
};
