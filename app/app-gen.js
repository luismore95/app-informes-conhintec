/* Pantallas de campo de los informes 03 a 12, armadas desde la definición de cada tipo (tipo-*.js).
   Recorrido: equipos → verificación inicial (si el tipo la usa) → por cada punto, trabajador o muestra: pantallas del tipo, resultado y
   observaciones → lista → verificación final → cierre común (condiciones, firma, resumen). Si el tipo tiene «retiro» (bomba, monitor),
   el punto queda «en curso» y se termina después desde la lista. */
const DEF = () => REG[A()?.tipo];
const IT = () => A().items[A().t];
const sv = s => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
Object.assign(IC, {
  gota: sv('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>'),
  polvo: sv('<circle cx="6" cy="8" r="1.6"/><circle cx="12" cy="6" r="1.2"/><circle cx="17" cy="9" r="1.8"/><circle cx="8" cy="15" r="1.3"/><circle cx="15" cy="16" r="1.5"/><circle cx="11" cy="20" r="1"/>'),
  sol: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  vibra: sv('<rect x="8" y="5" width="8" height="14" rx="2"/><path d="M4 8v8M20 8v8M2 10v4M22 10v4"/>'),
  mano: sv('<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V5.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L3.5 15a1.6 1.6 0 0 1 2.6-1.8L8 15"/>'),
  gas: sv('<path d="M8 21h8M10 21V9a2 2 0 0 1 4 0v12M7 9h10M9 5c0-1 1-2 3-2s3 1 3 2"/>'),
  aire: sv('<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>'),
  termo: sv('<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>'),
  diadema: sv('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="14" width="4" height="6" rx="1.5"/><rect x="17.5" y="14" width="4" height="6" rx="1.5"/><path d="M20 20c0 1-2 2-5 2"/>'),
});

/* los tipos registrados pasan a la lista de informes listos */
for (const [k, d] of Object.entries(REG)) { LISTOS[d.etiqueta] = k; NOMBRE[k] = d.etiqueta; d.equipos.forEach(e => TIPOS_EQ.includes(e.tipo) || TIPOS_EQ.push(e.tipo)); }

const SELLO_G = { ok: ['ok', 'Cumple'], acc: ['bo', 'Sobre nivel de acción'], ind: ['bo', 'Indeterminado'], no: ['no', 'No cumple'], pend: ['bo', 'Falta laboratorio'] };
const sello = (de, def = DEF()) => (def.sello && def.sello[de]) || SELLO_G[de] || SELLO_G.ind;
const fase2 = def => def.pasos.some(p => p.retiro);
const pasosDe = it => DEF().pasos.filter(p => !!p.retiro === !!(it.f1 && fase2(DEF())));
const vis = (c, it) => !c.si || c.si(it, A());
const camposDe = it => pasosDe(it)[A().pp].campos.filter(c => vis(c, it));
const campoK = k => DEF().pasos.flatMap(p => p.campos).find(c => c.k === k);
const terminado = it => it.fin && DEF().listo(it);

/* ---------- equipos ---------- */
P.gequipo = () => {
  const a = A(), def = DEF(); a.eqSel = a.eqSel || {};
  const falta = def.equipos.filter(g => !g.opc && !(a.eqSel[g.tipo] || []).length).length;
  const ficha = (e, on, fn) => { const vence = e.vence && e.vence < a.fecha;
    return `<button class="op fila-op ${on ? 'sel' : ''}" onclick="${fn}"><span class="ic ${on ? 'c2' : 'c5'}">${on ? IC.ok : IC.equipo}</span><span><b>${e.cod}</b><br><small>${esc(e.fab)} ${esc(e.modelo)} · serie ${esc(e.serie)}<br>${e.cert ? (vence ? '<span style="color:var(--bad)">Certificado vencido</span>' : 'Certificado vigente' + (e.vence ? ' hasta ' + e.vence : '')) : '<span style="color:var(--warn)">Sin certificado registrado</span>'}</small></span></button>`; };
  pinta({ flujo: 1, eti: 'Paso 2 · Los equipos', avance: avance(), atras: "ir('confirma')", cuerpo: `
 <h1>¿Qué equipos llevas hoy?</h1><p class="sub">Toca los que vas a usar. Sus datos y certificados pasan solos al informe.</p>
 ${def.equipos.map((g, gi) => { const sel = a.eqSel[g.tipo] || [];
    return `<h2>${g.multi ? g.pl : g.tipo} <small style="color:var(--mut);font-weight:600">· ${g.opc ? 'opcional' : g.multi ? sel.length + ' escogidos' : 'escoge uno'}</small></h2>
 <div class="opciones" style="grid-template-columns:1fr">${EQS().filter(e => e.tipo === g.tipo).map(e => ficha(e, sel.includes(e.cod), `togEq(${gi},'${e.cod}')`)).join('') || '<p class="sub">No hay equipos de este tipo registrados.</p>'}</div>`; }).join('')}
 <div class="opciones" style="grid-template-columns:1fr;margin-top:12px"><button class="op fila-op nuevo" onclick="ir('nuevoeq')"><span class="ic c2">${IC.mas}</span><span><b>Agregar equipo</b><br><small>Si el tuyo no está en la lista</small></span></button></div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Después esta lista sale sola de la app de instrumentación.</p>`,
    boton: { t: 'Seguir', fn: "ir(DEF().verif?'gverif':(A().items.length?'glista':'gnuevo'))", off: falta > 0 } });
};
function togEq(gi, cod) {
  const a = A(), g = DEF().equipos[gi], s = a.eqSel[g.tipo] || [];
  a.eqSel[g.tipo] = s.includes(cod) ? s.filter(x => x !== cod) : g.multi ? [...s, cod] : [cod];
  ir('gequipo');
}
function selEq(e) { const a = A(), g = DEF().equipos.find(x => x.tipo === e.tipo); if (!g) return; a.eqSel[e.tipo] = g.multi ? [...(a.eqSel[e.tipo] || []), e.cod] : [e.cod]; }
const eqsSel = (tipo, a = A()) => (a.eqSel?.[tipo] || []).filter(c => EQ(c));

/* ---------- verificación con referencia (inicial vi, final vf) ---------- */
function pantallaVerifG(clave) {
  const a = A(), v = DEF().verif, lista = eqsSel(v.eq);
  if (v.modo === 'bump') return pantallaBump(clave, lista);
  const lleno = () => lista.every(c => a[clave][c] && String(a[clave][c].n).trim());
  pinta({ flujo: 1, eti: clave === 'vi' ? 'Paso 3 · Verificación' : 'Cierre · Verificación final', avance: avance(), atras: clave === 'vi' ? "ir('gequipo')" : "ir('glista')", cuerpo: `
 <h1>${clave === 'vi' ? v.tit : 'Verificación final'}</h1><p class="sub">${clave === 'vi' ? v.sub : `Repite la verificación. La diferencia con la inicial no debe pasar de ${String(v.tol).replace('.', ',')} ${v.rel ? '%' : v.u}.`}</p>
 <div class="vidrio" style="padding:6px 16px">${lista.map(c => { const e = EQ(c), x = a[clave][c] || {}, ini = a.vi[c];
    return `<label class="campo verif-f"><span>${c} · ${esc(e.modelo)}${clave === 'vf' && ini ? ` <em>· inicial ${esc(String(ini.n).replace('.', ','))} ${v.u}</em>` : ''}</span><div class="in-u"><input inputmode="decimal" placeholder="${v.ph}" value="${esc(x.n || '')}" oninput="ponVerifG('${clave}','${c}',this.value)"><b>${v.u}</b></div><small id="dif-${c}"></small></label>`; }).join('')}</div>
 <p class="sub" style="font-size:13px;margin-top:10px">La hora se guarda sola al escribir la lectura.</p>`,
    boton: { t: 'Seguir', fn: clave === 'vi' ? "anotar('Verificó los equipos',A());ir(A().items.length?'glista':'gnuevo')" : "ir('ccond')", off: !lleno() },
    luego: () => clave === 'vf' && lista.forEach(c => a.vf[c] && ponVerifG('vf', c, a.vf[c].n, true)) });
}
function ponVerifG(clave, c, val, solo) {
  const a = A(), v = DEF().verif; if (!solo) { a[clave][c] = { n: val, h: a[clave][c]?.h || horaYa() }; guardar(); }
  const lista = eqsSel(v.eq); document.getElementById('sig').disabled = !lista.every(x => a[clave][x] && String(a[clave][x].n).trim());
  const ini = a.vi[c], el = document.getElementById('dif-' + c);
  if (clave === 'vf' && ini && el) { const p = parseFloat(String(ini.n).replace(',', '.')), q = parseFloat(String(val).replace(',', '.'));
    if (isNaN(p) || isNaN(q)) { el.innerHTML = ''; return; }
    const dl = v.rel ? Math.abs(q - p) / p * 100 : Math.abs(q - p), u = v.rel ? '%' : v.u;
    el.innerHTML = `<span class="${dl > v.tol ? 'mal' : 'bien'}">Diferencia ${f(dl, 1)} ${u} · ${dl > v.tol ? `pasa de ${String(v.tol).replace('.', ',')} ${u}: hay que repetir` : 'aceptable'}</span>`; }
}
function pantallaBump(clave, lista) {
  const a = A(), v = DEF().verif;
  pinta({ flujo: 1, eti: clave === 'vi' ? 'Paso 3 · Prueba de gas' : 'Cierre · Prueba de gas', avance: avance(), atras: clave === 'vi' ? "ir('gequipo')" : "ir('glista')", cuerpo: `
 <h1>${clave === 'vi' ? v.tit : 'Prueba de gas al final'}</h1><p class="sub">${v.sub}</p>
 ${lista.map(c => `<h2>${c} · ${esc(EQ(c).modelo)}</h2><div class="rapidas">${['Pasó', 'No pasó'].map(r => `<button class="${a[clave][c]?.n === r ? 'sel' : ''}" onclick="A().${clave}['${c}']={n:'${r}',h:horaYa()};ir('${clave === 'vi' ? 'gverif' : 'gverifF'}')">${r}</button>`).join('')}</div>`).join('')}`,
    boton: { t: 'Seguir', fn: clave === 'vi' ? "anotar('Verificó los equipos',A());ir(A().items.length?'glista':'gnuevo')" : "ir('ccond')", off: !lista.every(c => a[clave][c]) } });
}
P.gverif = () => pantallaVerifG('vi');
P.gverifF = () => pantallaVerifG('vf');

/* ---------- puntos, trabajadores o muestras ---------- */
P.gnuevo = () => {
  const a = A(), def = DEF(), n = a.items.length + 1, it = { cod: def.pref + String(n).padStart(2, '0'), fotos: [], rap: [], obs: '' };
  def.pasos.flatMap(p => p.campos).forEach(c => { if (c.def != null) it[c.k] = typeof c.def === 'function' ? c.def(a) : c.def; else if (c.t === 'nums' || c.t === 'multi') it[c.k] = []; });
  a.items.push(it); a.t = a.items.length - 1; a.pp = 0; ir('gp');
};
P.gp = () => {
  const a = A(), def = DEF(), it = IT(), pas = pasosDe(it), p = pas[a.pp], cs = p.campos.filter(c => vis(c, it));
  cs.forEach(c => { if (c.t === 'hora' && !it[c.k]) it[c.k] = horaYa(); if (c.t === 'eq' && !it[c.k]) { const l = eqsSel(c.tipo); if (l.length === 1) it[c.k] = l[0]; } });
  let html = '', mitad = [];
  const cerrar = () => { if (mitad.length) { html += `<div class="dos">${mitad.join('')}</div>`; mitad = []; } };
  cs.forEach(c => { const h = campoHtml(c, it); if (c.mitad) mitad.push(h); else { cerrar(); html += h; } }); cerrar();
  const atras = a.pp ? "A().pp--;ir('gp')" : it.f1 || a.items.length > 1 ? "ir('glista')" : def.verif ? "ir('gverif')" : "ir('gequipo')";
  pinta({ flujo: 1, eti: `${def.unidad[0][0].toUpperCase() + def.unidad[0].slice(1)} ${it.cod}${it.ges ? ' · ' + esc(it.ges) : ''}`, avance: avance(), atras, cuerpo: `
 <h1>${typeof p.tit === 'function' ? p.tit(it) : p.tit}</h1>${p.sub ? `<p class="sub">${p.sub}</p>` : ''}${html}`,
    boton: { t: a.pp < pas.length - 1 ? 'Seguir' : p.boton || 'Seguir', fn: 'sigPaso()', off: !pasoOk() } });
};
function campoHtml(c, it) {
  if (typeof c.u === 'function') c = Object.assign({}, c, { u: c.u(it) });
  const v = it[c.k] ?? '', lab = `<span>${c.l}${c.opc ? ' <em style="text-transform:none;letter-spacing:0;font-weight:600">· opcional</em>' : ''}</span>`;
  const chips = (ops, sel, fn) => `<div class="rapidas">${ops.map((o, i) => `<button class="${sel(o) ? 'sel' : ''}" onclick="${fn}('${c.k}',${i})">${esc(o)}</button>`).join('')}</div>`;
  const ops = c.ops ? (typeof c.ops === 'function' ? c.ops(A()) : c.ops) : [];
  switch (c.t) {
    case 'texto': return `<label class="campo">${lab}<input autocomplete="off" placeholder="${esc(c.ph || '')}" value="${esc(v)}" oninput="setC('${c.k}',this.value)"></label>`
      + (ops.length ? chips(ops, o => o === v, 'chipT') : '');
    case 'area': return `<label class="campo">${lab}<textarea placeholder="${esc(c.ph || '')}" oninput="setC('${c.k}',this.value)">${esc(v)}</textarea></label>`;
    case 'num': return `<label class="campo">${lab}<div class="in-u"><input inputmode="decimal" placeholder="${esc(c.ph || '')}" value="${esc(v)}" oninput="setC('${c.k}',this.value)">${c.u ? `<b>${c.u}</b>` : ''}</div>${c.ayuda ? `<small class="ayuda">${c.ayuda}</small>` : ''}</label>`;
    case 'fecha': return `<label class="campo">${lab}<input type="date" value="${esc(v)}" onchange="setC('${c.k}',this.value)"></label>`;
    case 'hora': return `<label class="campo">${lab}<input type="time" value="${esc(v)}" onchange="setC('${c.k}',this.value)"></label>`;
    case 'nums': { const n = Math.max(c.n, (v || []).length, it['_n' + c.k] || 0);
      return `<div class="campo">${lab}<div class="nums" data-k="${c.k}">${Array.from({ length: n }, (_, i) => `<label><small>${i + 1}</small><input inputmode="decimal" placeholder="${esc(c.ph || '')}" value="${esc((v || [])[i] ?? '')}" oninput="setN('${c.k}',${i},this.value)"></label>`).join('')}${c.max && n < c.max ? `<button class="mas-n" onclick="masN('${c.k}')" aria-label="Otra lectura">${IC.mas}</button>` : ''}</div><b class="u">${c.u || ''}</b>${c.ayuda ? `<small class="ayuda">${c.ayuda}</small>` : ''}</div>`; }
    case 'chips': return `<div class="campo">${lab}${chips(ops, o => o === v, 'chipC')}</div>`;
    case 'multi': return `<div class="campo">${lab}${chips(ops, o => (v || []).includes(o), 'chipM')}</div>`;
    case 'eq': { const a = A(), l = eqsSel(c.tipo).filter(cod => !a.items.some((x, i) => i !== a.t && x[c.k] === cod && !x.fin)); if (!l.length) return `<div class="campo">${lab}<p class="sub nota-g">Todos los equipos de este tipo están en uso. Retira uno o agrega otro en «Los equipos».</p></div>`; return `<div class="campo">${lab}<div class="rapidas">${l.map(cod => `<button class="${v === cod ? 'sel' : ''}" onclick="setC('${c.k}','${cod}');ir('gp')">${cod} · ${esc(EQ(cod).modelo)}</button>`).join('')}</div></div>`; }
    case 'foto': return `<h2>${c.l} <small style="color:var(--mut);font-weight:600">· opcional</small></h2><div class="fotos">${(it.fotos || []).map((u, i) => `<div class="ft"><img src="${u}" alt=""><button onclick="IT().fotos.splice(${i},1);ir('gp')" aria-label="Quitar">${IC.no}</button></div>`).join('')}
 ${(it.fotos || []).length < (c.max || 2) ? `<label class="ft mas">${IC.cam.replace(/30/g, '22')}<span>Foto</span><input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{IT().fotos.push(u);ir('gp')})"></label>` : ''}</div>`;
    case 'nota': return `<p class="sub nota-g">${typeof c.l === 'function' ? c.l(it, A()) : c.l}</p>`;
  }
  return '';
}
function valido(c, it) {
  if (c.opc || c.t === 'foto' || c.t === 'nota') return true;
  const v = it[c.k];
  if (c.t === 'num') return !isNaN(parseFloat(String(v ?? '').replace(',', '.')));
  if (c.t === 'nums') return (v || []).filter(x => !isNaN(parseFloat(String(x).replace(',', '.')))).length >= (c.min || 1);
  if (c.t === 'multi') return (v || []).length > 0;
  return v != null && String(v).trim() !== '';
}
const pasoOk = () => camposDe(IT()).every(c => valido(c, IT()));
const chkSig = () => { const b = document.getElementById('sig'); if (b) b.disabled = !pasoOk(); };
function setC(k, v) { IT()[k] = v; guardar(); chkSig(); }
function setN(k, i, v) { const it = IT(); it[k] = it[k] || []; it[k][i] = v; guardar(); chkSig(); }
/* botón «+»: agrega una casilla de lectura y la deja lista para escribir */
function masN(k) { const it = IT(), n = document.querySelectorAll(`[data-k="${k}"] input`).length; it['_n' + k] = n + 1; const y = scrollY; ir('gp'); scrollTo(0, y); const ins = document.querySelectorAll(`[data-k="${k}"] input`); ins[n] && ins[n].focus(); }
const opsK = k => { const c = campoK(k); return typeof c.ops === 'function' ? c.ops(A()) : c.ops; };
function chipT(k, i) { IT()[k] = opsK(k)[i]; const c = campoK(k); c.alElegir && c.alElegir(IT(), opsK(k)[i]); ir('gp'); }
function chipC(k, i) { const o = opsK(k)[i], it = IT(); it[k] = it[k] === o && campoK(k).opc ? '' : o; const c = campoK(k); c.alElegir && c.alElegir(it, o); ir('gp'); }
function chipM(k, i) { const o = opsK(k)[i], it = IT(); it[k] = (it[k] || []).includes(o) ? it[k].filter(x => x !== o) : [...(it[k] || []), o]; ir('gp'); }
function sigPaso() {
  const a = A(), it = IT(), pas = pasosDe(it), def = DEF();
  if (a.pp < pas.length - 1) { a.pp++; return ir('gp'); }
  a.pp = 0;
  if (fase2(def) && !it.f1) { it.f1 = true; anotar(`${def.verbo1 || 'Instaló'} ${it.cod}`, a); return ir('glista'); }
  if (!it.fin) { it.fin = true; anotar(`${def.verbo2 || 'Terminó'} ${it.cod}`, a); }
  ir('gres');
}

/* ---------- resultado del punto ---------- */
P.gres = () => {
  const a = A(), def = DEF(), it = IT(), r = def.calc(it, a), s = sello(r.de), dec = r.dec ?? 1;
  const atrasP = () => `A().pp=${pasosDe(it).length - 1};ir('gp')`;
  pinta({ flujo: 1, eti: `${it.cod}${it.ges ? ' · ' + esc(it.ges) : ''}`, avance: avance(), atras: atrasP(), cuerpo: `
 <div class="resultado vidrio"><small class="mini">${r.titulo}</small>${r.v == null ? `<div class="grande" style="font-size:34px;line-height:1.2;margin:12px 0">${r.vacio || 'Pendiente'}</div>` : `<div class="grande" id="cuenta">0<small>${r.u}</small></div>`}
  <div class="sello ${s[0]}">${r.de === 'ok' ? IC.ok : r.de === 'no' ? IC.no : IC.alerta} ${s[1]}</div>
  ${r.lim ? `<p style="color:var(--mut);margin:12px 0 0;font-weight:600">${r.lim}</p>` : ''}</div>
 ${r.kpis ? `<div class="kpis" style="margin-top:12px">${r.kpis.map(([v, t]) => `<div class="kpi vidrio"><b>${v}</b><span>${t}</span></div>`).join('')}</div>` : ''}
 ${r.nota ? `<p class="sub" style="margin-top:12px;text-align:center">${r.nota}</p>` : ''}
 <div class="acciones"><button onclick="A().pp=0;ir('gp')">Corregir datos</button></div>`,
    boton: { t: 'Seguir', fn: "ir('gobs')" },
    luego: () => { const e = document.getElementById('cuenta'); if (!e) return; const fin = r.v, t0 = performance.now(); (function paso(tt) { const k = Math.min(1, (tt - t0) / 700), v = fin * (1 - Math.pow(1 - k, 3)); e.innerHTML = f(v, dec) + `<small>${r.u}</small>`; if (k < 1) requestAnimationFrame(paso); })(t0); } });
};
P.gobs = () => { const def = DEF(), it = IT(), ops = Object.keys(def.obs);
  pinta({ flujo: 1, eti: `${it.cod}${it.ges ? ' · ' + esc(it.ges) : ''}`, avance: avance(), atras: "pararDictado();ir('gres')", cuerpo: `
 <h1>¿Qué viste aquí?</h1><p class="sub">Toca lo que aplique o díctalo. Cada cosa sale como recomendación en el informe.</p>
 <div class="rapidas">${ops.map((r, k) => `<button class="${it.rap.includes(r) ? 'sel' : ''}" onclick="togRapG(${k})">${r}</button>`).join('')}</div>
 <button class="mic" id="mic" onclick="dictar()" aria-label="Dictar">${IC.mic}</button><p style="text-align:center;color:var(--mut);font-weight:700;margin:0 0 12px" id="micT">Toca y habla</p>
 <label class="campo"><span>Observaciones y recomendaciones</span><textarea id="obs" placeholder="${esc(def.phObs || 'Escribe o dicta lo que viste')}" oninput="IT().obs=this.value">${esc(it.obs)}</textarea></label>`,
    boton: { t: 'Guardar', fn: "pararDictado();ir('glista')" } }); };
function togRapG(k) { const it = IT(), r = Object.keys(DEF().obs)[k]; it.rap = it.rap.includes(r) ? it.rap.filter(x => x !== r) : [...it.rap, r]; guardar(); document.querySelectorAll('.rapidas button').forEach(b => b.classList.toggle('sel', it.rap.includes(b.textContent))); }

/* ---------- lista de la visita ---------- */
function filaItem(it, i, edit = true) {
  const def = DEF(), listo = terminado(it), r = listo ? def.calc(it, A()) : null, s = r ? sello(r.de) : null;
  const ir_ = !it.f1 && fase2(def) || !it.fin ? (it.f1 && !it.fin ? 'retiro' : 'gp') : 'gres';
  return `<button class="fila" ${edit ? `onclick="A().t=${i};A().pp=0;ir('${ir_ === 'retiro' ? 'gp' : ir_}')"` : ''}><span class="ic ${listo ? 'c3' : 'c2'}">${IC[def.ic]}</span><span class="t"><b>${it.cod}${it.ges ? ' · ' + esc(it.ges) : ''}</b><small>${def.sub(it, r, A())}</small></span>${s ? `<span class="chip ${s[0]}">${s[1]}</span>` : `<span class="chip">${it.f1 && !it.fin ? def.retirar || 'Retirar' : 'Seguir'}</span>`}</button>`;
}
P.glista = () => {
  const a = A(), def = DEF(), curso = a.items.filter(it => !terminado(it)), listos = a.items.filter(terminado), f2 = fase2(def);
  pinta({ flujo: 1, eti: def.etiLista || 'La visita', avance: avance(), atras: def.verif ? "ir('gverif')" : "ir('gequipo')", cuerpo: `
 <h1>${curso.length ? (f2 ? `${G_pl(curso.length, def.enCurso[0], def.enCurso[1])}` : `${G_pl(listos.length, def.unidad[0] + ' listo', def.unidad[1] + ' listos')}`) : `${G_pl(listos.length, def.unidad[0] + ' listo', def.unidad[1] + ' listos')}`}</h1>
 <p class="sub">${curso.length && f2 ? def.ayudaLista : listos.length ? 'Agrega otro o termina la visita.' : 'Empieza con el primero.'}</p>
 <div class="kpis"><div class="kpi vidrio"><b>${a.items.length}</b><span>${def.unidad[1][0].toUpperCase() + def.unidad[1].slice(1)}</span></div><div class="kpi vidrio"><b style="color:var(--n2)">${curso.length}</b><span>${f2 ? 'En curso' : 'Sin terminar'}</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${listos.length}</b><span>Listos</span></div></div>
 ${a.items.length ? `<div class="vidrio" style="margin-top:14px">${a.items.map((it, i) => filaItem(it, i)).join('')}</div>` : ''}
 <div class="opciones" style="margin-top:16px"><button class="op" onclick="ir('gnuevo')"><span class="ic c2">${IC.mas}</span><span><b>${def.otro}</b><br><small>${def.unidad[0][0].toUpperCase() + def.unidad[0].slice(1)} ${a.items.length + 1}</small></span></button>
 <button class="op ${listos.length && !curso.length ? '' : 'off'}" onclick="${listos.length && !curso.length ? `ir('${def.verif ? 'gverifF' : 'ccond'}')` : `alert('${curso.length ? 'Primero termina los que están en curso.' : 'Aún no hay nada medido.'}')`}"><span class="ic c1">${IC.ok}</span><span><b>Terminé</b><br><small>${def.verif ? 'Verificación final' : 'Cerrar la visita'}</small></span></button></div>` });
};
const G_pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;

/* ---------- resumen antes de generar ---------- */
const resumenAnt = P.resumen;
P.resumen = () => {
  const a = A(), def = DEF(); if (!def) return resumenAnt();
  const L = a.items.filter(terminado), R = L.map(it => [it, def.calc(it, a)]), al = [];
  const ok = R.filter(([, r]) => r.de === 'ok' || r.de === 'acc').length, pend = R.filter(([, r]) => r.de === 'pend').length;
  a.items.filter(it => !terminado(it)).forEach(it => al.push(`${it.cod}: está sin terminar y no entra al informe.`));
  if (def.verif) eqsSel(def.verif.eq).forEach(c => { if (def.verif.modo === 'bump') { if (a.vi[c]?.n === 'No pasó' || a.vf[c]?.n === 'No pasó') al.push(`${c}: no pasó la prueba de gas.`); }
    else { const p = parseFloat(String(a.vi[c]?.n).replace(',', '.')), q = parseFloat(String(a.vf[c]?.n).replace(',', '.')); if (!isNaN(p) && !isNaN(q) && (def.verif.rel ? Math.abs(q - p) / p * 100 : Math.abs(q - p)) > def.verif.tol) al.push(`${c}: la verificación final difiere más de lo permitido.`); } });
  if (!a.firma) al.push('Falta la firma de quien acompañó.');
  Object.values(a.eqSel || {}).flat().map(EQ).forEach(e => { if (e && e.vence && e.vence < a.fecha) al.push(`El certificado del ${e.cod} estaba vencido el día de la medición.`); });
  (def.alertas ? def.alertas(a, R) : []).forEach(t => al.push(t));
  pinta({ flujo: 1, eti: 'Resumen', avance: avance(), atras: "ir('cfirma')", cuerpo: `
 <h1>Todo listo para el informe</h1><p class="sub">${esc(a.orden.empresa)} · <span class="nw">${a.num}</span></p>
 <div class="kpis"><div class="kpi vidrio"><b>${R.length}</b><span>${def.unidad[1][0].toUpperCase() + def.unidad[1].slice(1)}</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${ok}</b><span>${def.kpiOk || 'Cumplen'}</span></div><div class="kpi vidrio"><b style="color:${pend ? 'var(--warn)' : 'var(--bad)'}">${pend ? pend : R.length - ok}</b><span>${pend ? 'Esperan laboratorio' : def.kpiNo || 'No cumplen o en duda'}</span></div></div>
 ${al.length ? `<h2>Para tener en cuenta</h2><div class="vidrio">${al.map(t => `<div class="dato"><span style="color:var(--warn);font-weight:700">${t}</span></div>`).join('')}</div><p class="sub" style="font-size:13.5px;margin-top:8px">Puedes generar igual: quedará anotado en el informe.</p>` : ''}
 <h2>${def.unidad[1][0].toUpperCase() + def.unidad[1].slice(1)}</h2><div class="vidrio">${a.items.map((it, i) => terminado(it) ? filaItem(it, i) : '').join('')}</div>`,
    boton: { t: 'Generar informe', fn: "ir('generando')", cls: 'verde', off: !R.length } });
};

/* ---------- resultados del laboratorio (químicos y particulado): se ponen después, sobre el borrador ---------- */
P.glab = () => {
  const i = S.informes.find(x => x.id === S.x), d = i.datos, def = REG[d.tipo];
  pinta({ flujo: 1, eti: `${i.num} · Laboratorio`, avance: 95, atras: `ir('ver','${i.id}')`, cuerpo: `
 <h1>Resultados del laboratorio</h1><p class="sub">Copia del informe del laboratorio la masa de cada analito, ya restado el blanco. Si no cuantificó, escribe solo el LOQ.</p>
 <label class="campo"><span>Fecha de análisis</span><input type="date" value="${esc(d.fLab || '')}" onchange="labDato('${i.id}',null,null,'fLab',this.value)"></label>
 ${d.items.filter(it => def.listo(it)).map((it, k) => `<h2>${it.cod}${it.ges ? ' · ' + esc(it.ges) : ''}</h2><div class="vidrio" style="padding:6px 16px">${(it.analitos || []).map(an => { const l = (it.lab || {})[an] || {};
    return `<div class="campo"><span>${esc(an)}</span><div class="dos"><label class="campo"><span>Masa <i class="nt">(µg)</i></span><input inputmode="decimal" value="${esc(l.masa || '')}" oninput="labDato('${i.id}',${d.items.indexOf(it)},'${esc(an).replace(/'/g, "\\'")}','masa',this.value)"></label><label class="campo"><span>LOQ <i class="nt">(µg)</i></span><input inputmode="decimal" value="${esc(l.loq || '')}" oninput="labDato('${i.id}',${d.items.indexOf(it)},'${esc(an).replace(/'/g, "\\'")}','loq',this.value)"></label></div></div>`; }).join('')}</div>`).join('')}`,
    boton: { t: 'Guardar y ver el informe', fn: `anotar('Puso resultados de laboratorio',S.informes.find(x=>x.id==='${i.id}'));ir('ver','${i.id}')` } });
};
function labDato(id, k, an, campo, v) {
  const d = S.informes.find(x => x.id === id).datos;
  if (k == null) d[campo] = v; else { const it = d.items[k]; it.lab = it.lab || {}; it.lab[an] = Object.assign(it.lab[an] || {}, { [campo]: v }); }
  guardar();
}
const faltaLab = i => { const def = REG[i.datos?.tipo]; return def && def.lab && (i.datos.items || []).some(it => def.listo(it) && (it.analitos || []).some(an => { const l = (it.lab || {})[an] || {}; return !String(l.masa || '').trim() && !String(l.loq || '').trim(); })); };

function avanceGen() {
  const a = A(), n = a.items.length;
  return { gequipo: 12, gverif: 18, glista: 62, gverifF: 86 }[S.p] || Math.min(84, 22 + n * 8 + (a.pp || 0) * 2 + ({ gres: 3, gobs: 5 }[S.p] || 0));
}
