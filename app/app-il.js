/* Iluminación, cambios de la revisión con Isa (15-dic-2026):
   recintos del RETILAP por grupos, observación obligatoria por opciones, condiciones del día al cerrar
   y n.º de informe consecutivo configurable. Va después de app.js. */

/* ---------- recintos (valores medios de la tabla 410.1 del RETILAP; confirmar con la versión vigente) ---------- */
const GRUPOS_IL = [
  { g: 'Oficinas', ic: 'c1', r: [['of1', 'Oficina general y computador', 500, 0.6], ['of2', 'Dibujo técnico', 750, 0.7], ['of3', 'Sala de reuniones', 500, 0.6], ['of4', 'Recepción', 300, 0.6], ['of5', 'Archivo', 200, 0.4]] },
  { g: 'Áreas comunes', ic: 'c3', r: [['co1', 'Pasillos y circulación', 100, 0.4], ['co2', 'Escaleras', 150, 0.4], ['co3', 'Baños y vestidores', 150, 0.4], ['co4', 'Comedor o cafetería', 200, 0.4], ['co5', 'Parqueadero cubierto', 75, 0.4]] },
  { g: 'Industria y bodegas', ic: 'c5', r: [['in1', 'Bodega y almacenamiento', 200, 0.4], ['in2', 'Rampas y muelles de carga', 150, 0.4], ['in3', 'Trabajo grueso (ensamble burdo)', 300, 0.6], ['in4', 'Trabajo medio (máquinas, ensamble)', 500, 0.6], ['in5', 'Trabajo fino (inspección, ensamble fino)', 750, 0.7], ['in6', 'Trabajo muy fino', 1000, 0.7], ['in7', 'Taller de mantenimiento', 300, 0.6]] },
  { g: 'Comercio', ic: 'c2', r: [['cm1', 'Área de ventas', 300, 0.4], ['cm2', 'Cajas', 500, 0.6]] },
  { g: 'Educación', ic: 'c4', r: [['ed1', 'Aula de clase', 500, 0.6], ['ed2', 'Laboratorio', 500, 0.6], ['ed3', 'Biblioteca, sala de lectura', 500, 0.6]] },
  { g: 'Salud', ic: 'c6', r: [['sa1', 'Consultorio', 500, 0.6], ['sa2', 'Sala de espera', 200, 0.4], ['sa3', 'Habitación de pacientes', 100, 0.4]] },
  { g: 'Vivienda y hotel', ic: 'c2', r: [['vi1', 'Habitación', 100, 0.4], ['vi2', 'Cocina', 300, 0.4], ['vi3', 'Sala y comedor', 100, 0.4]] },
];
// se agregan a TAREAS (los códigos viejos A–X siguen sirviendo para los informes ya hechos)
GRUPOS_IL.forEach(G => G.r.forEach(([k, n, lx, uo]) => TAREAS.push({ k, n, d: G.g, lx, uo, c: G.ic })));
TAREAS.push({ k: 'otro', n: 'Otro recinto', d: 'Escribe cuál y cuántos lux exige', lx: 300, uo: 0.6, c: 'c6' });
const grupoDe = k => GRUPOS_IL.find(G => G.r.some(r => r[0] === k));

P.ztarea = () => {
  const z = Z(), G = GRUPOS_IL.find(x => x.g === S.grupoIL);
  if (!G) return pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "ir('znombre')", cuerpo: `
 <h1>¿Qué tipo de lugar es?</h1><p class="sub">Escoge el grupo y luego el recinto. Con eso sé cuántos lux exige el RETILAP.</p>
 <div class="opciones">${GRUPOS_IL.map(x => `<button class="op ${grupoDe(z.tarea) === x ? 'sel' : ''}" onclick="S.grupoIL='${x.g}';ir('ztarea')"><span class="ic ${x.ic}">${IC.foco}</span><span><b>${x.g}</b><br><small>${x.r.length} recintos</small></span></button>`).join('')}
  <button class="op ${z.tarea === 'otro' ? 'sel' : ''}" onclick="Z().tarea='otro';S.grupoIL=null;ir('zotroR')"><span class="ic c6">${IC.mas}</span><span><b>Otro</b><br><small>Escribes cuál es</small></span></button></div>` });
  pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "S.grupoIL=null;ir('ztarea')", cuerpo: `
 <h1>${G.g}</h1><p class="sub">¿Cuál de estos es?</p>
 <div class="opciones">${G.r.map(([k, n, lx]) => `<button class="op ${z.tarea === k ? 'sel' : ''}" onclick="Z().tarea='${k}';S.grupoIL=null;ir('zfoto')"><span class="arr"><span class="ic ${G.ic}">${IC.foco}</span><span class="lx">${lx} lx</span></span><span><b>${n}</b></span></button>`).join('')}</div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Valores medios de la tabla 410.1 del RETILAP. Se confirman con la versión vigente.</p>` });
};
// «Otro»: nombre del recinto y lux exigidos
P.zotroR = () => { const z = Z(); TK = { v: z.lxOtro || '', max: 4, dec: false, cambio: v => { Z().lxOtro = v; document.getElementById('sig').disabled = !v || !(Z().recOtro || '').trim(); } };
  pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "ir('ztarea')", cuerpo: `
 <h1>Otro recinto</h1><p class="sub">Escribe cuál es según el RETILAP y cuántos lux exige.</p>
 <label class="campo"><span>Recinto</span><input autocomplete="off" placeholder="Ej.: Laboratorio de control de calidad" value="${esc(z.recOtro || '')}" oninput="Z().recOtro=this.value;document.getElementById('sig').disabled=!this.value.trim()||!Z().lxOtro"></label>
 <div class="pantalla-num"><div class="v ${z.lxOtro ? '' : 'vacio'}" id="pv">${z.lxOtro || '0'}</div><div class="u">lux exigidos</div></div>${teclado()}`,
    boton: { t: 'Seguir', fn: "ir('zfoto')", off: !z.lxOtro || !(z.recOtro || '').trim() } }); };
// el cálculo usa el recinto escrito cuando es «Otro»
const calcAntIL = calc;
calc = function (z, eq) {
  const r = calcAntIL(z, eq); if (!r || z.tarea !== 'otro') return r;
  const lx = +z.lxOtro || 300, t = Object.assign({}, r.t, { n: z.recOtro || 'Otro recinto', lx });
  const de = r.em - r.U >= lx ? 'ok' : r.em >= lx ? 'ind' : 'no';
  return Object.assign(r, { t, req: lx, de });
};

/* ---------- observación obligatoria por punto ---------- */
const OB_IL = [
  { k: 'tipo', t: 'Tipo de luminaria', o: ['LED', 'Fluorescente', 'Halógena o incandescente', 'Sodio o metal halide'] },
  { k: 'montaje', t: 'Cómo está instalada', o: ['Sobrepuesta en el techo', 'Empotrada en el techo', 'Suspendida', 'En la pared', 'Lámpara de escritorio'] },
  { k: 'ubic', t: 'Dónde está frente al puesto', o: ['Encima del puesto', 'Delante del puesto', 'Detrás del puesto', 'A los lados'] },
  { k: 'estado', t: 'Estado de las luminarias', o: ['Buen estado', 'Regular: prende con fallas o está sucia', 'Mal estado: quemada o dañada'] },
  { k: 'natural', t: 'Entrada de luz natural', o: ['No hay luz natural', 'Ventanas sin persiana', 'Ventanas con persiana o cortina', 'Vidrio polarizado u oscuro'] },
  { k: 'area', t: 'Condiciones del área', multi: 1, opc: 1, o: ['Paredes claras', 'Paredes oscuras', 'Columnas u obstáculos que tapan la luz', 'Luminarias muy altas', 'Reflejos en pantallas', 'Quejas por la luz'] },
];
const obCompleta = z => OB_IL.every(c => c.opc || (z.ob || {})[c.k]);
function setOb(k, i) {
  const z = Z(), c = OB_IL.find(x => x.k === k), v = c.o[i]; z.ob = z.ob || {};
  if (c.multi) { const l = z.ob[k] || []; z.ob[k] = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; } else z.ob[k] = v;
  guardar();
  document.querySelectorAll(`[data-ob="${k}"] button`).forEach((b, j) => b.classList.toggle('sel', c.multi ? (z.ob[k] || []).includes(c.o[j]) : z.ob[k] === c.o[j]));
  const s = document.getElementById('sig'); if (s) s.disabled = !obCompleta(z);
}
P.zobs = () => { const z = Z(), ob = z.ob || {}; pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "pararDictado();ir('zres')", cuerpo: `
 <h1>¿Qué viste en este punto?</h1><p class="sub">Escoge una opción en cada grupo. Con esto se redacta la observación del informe.</p>
 ${OB_IL.map(c => `<div class="campo"><span>${c.t}${c.opc ? ' <i class="nt">· opcional, puedes marcar varias</i>' : ''}</span><div class="rapidas" data-ob="${c.k}">${c.o.map((o, j) => `<button class="${c.multi ? ((ob[c.k] || []).includes(o) ? 'sel' : '') : ob[c.k] === o ? 'sel' : ''}" onclick="setOb('${c.k}',${j})">${o}</button>`).join('')}</div></div>`).join('')}
 <h2>¿Algo más?</h2>
 <button class="mic" id="mic" onclick="dictar()" aria-label="Dictar">${IC.mic}</button><p style="text-align:center;color:var(--mut);font-weight:700;margin:0 0 12px" id="micT">Toca y habla</p>
 <label class="campo"><span>Nota libre · opcional</span><textarea id="obs" placeholder="Ej.: cambiar las dos luminarias del fondo" oninput="Z().obs=this.value">${esc(z.obs)}</textarea></label>
 <div class="fotos">${z.fotos.map((u, i) => `<div class="ft"><img src="${u}" alt=""><button onclick="Z().fotos.splice(${i},1);ir('zobs')" aria-label="Quitar">${IC.no}</button></div>`).join('')}
  <label class="ft mas">${IC.cam.replace(/30/g, '22')}<span>Foto de algo puntual</span><input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{Z().fotos.push(u);ir('zobs')})"></label></div>`,
  boton: { t: obCompleta(z) ? 'Seguir' : 'Escoge una opción en cada grupo', fn: "pararDictado();ir('zotra')", off: !obCompleta(z) },
  luego: () => { const s = document.getElementById('sig'); if (s) new MutationObserver(() => { s.textContent = s.disabled ? 'Escoge una opción en cada grupo' : 'Seguir'; }).observe(s, { attributes: true, attributeFilter: ['disabled'] }); } }); };

/* ---------- cierre: condiciones del día ---------- */
const CIELO = ['Soleado', 'Parcialmente nublado', 'Muy nublado', 'De noche'];
const esIL = () => { const a = A(); return a && !REG[a.tipo] && a.tipo !== 'DR'; };
const ccondAnt = P.ccond;
P.ccond = () => {
  if (!esIL()) return ccondAnt();
  const a = A(), lista = (v, k, ops) => `<div class="rapidas">${ops.map(o => `<button class="${a[k] === o ? 'sel' : ''}" onclick="A().${k}='${o}';${k === 'cielo' && o === 'De noche' ? "A().jornadaLuz='nocturna';" : ''}ir('ccond')">${o}</button>`).join('')}</div>`;
  pinta({ flujo: 1, eti: 'Cierre', avance: avance(), atras: "ir('cverif')", cuerpo: `
 <h1>Condiciones del día</h1><p class="sub">Para iluminación importa cómo estaba el cielo y si fue de día o de noche.</p>
 <div class="campo"><span>¿Cómo estaba el cielo?</span>${lista(0, 'cielo', CIELO)}</div>
 <div class="campo"><span>Jornada</span><div class="rapidas">${['diurna', 'nocturna'].map(o => `<button class="${a.jornadaLuz === o ? 'sel' : ''}" onclick="A().jornadaLuz='${o}';ir('ccond')">${o === 'diurna' ? 'Diurna' : 'Nocturna'}</button>`).join('')}</div></div>
 <div class="campo"><span>¿Faltó medir algún punto? <i class="nt">· opcional</i></span><div class="rapidas"><button class="${a.cond.includes('Faltó medir algún punto') ? 'sel' : ''}" onclick="const c=A().cond,t='Faltó medir algún punto';A().cond=c.includes(t)?c.filter(x=>x!==t):[...c,t];ir('ccond')">Sí, faltó alguno</button></div></div>
 <h2>Archivo del equipo</h2><p class="sub" style="margin-top:-4px">Si el equipo exporta los datos, súbelo aquí. Si no, sigue.</p>
 ${a.archivo ? `<div class="vidrio fila"><span class="ic c3">${IC.archivo}</span><span class="t"><b>${esc(a.archivo.nombre)}</b><small>${f(a.archivo.kb)} kB</small></span><button class="link" onclick="A().archivo=null;ir('ccond')">Quitar</button></div>`
    : `<label class="btn sec" style="width:100%">${IC.archivo} Subir archivo del equipo<input type="file" hidden onchange="const x=this.files[0];if(x){A().archivo={nombre:x.name,kb:Math.ceil(x.size/1024)};ir('ccond')}"></label>`}`,
    boton: { t: a.cielo && a.jornadaLuz ? 'Seguir' : 'Marca el cielo y la jornada', fn: "ir('cfirma')", off: !(a.cielo && a.jornadaLuz) } });
};

/* ---------- n.º de informe: dónde arranca (dirección técnica) ---------- */
P.consec = () => { const sig = siguienteNum('XX').split('-').pop();
  pinta({ flujo: 1, eti: 'Número de informe', avance: 100, atras: "ir('panel')", cuerpo: `
 <h1>Número de informe</h1><p class="sub">La app los asigna en orden cuando se genera cada borrador. Aquí dices desde qué número arranca, para dejar el Excel.</p>
 <div class="vidrio" style="padding:16px 18px;margin-bottom:14px"><small class="mini">El próximo informe será</small><div style="font:800 34px var(--fd);color:var(--navy)">${sig}</div></div>
 <label class="campo"><span>Arrancar en</span><input inputmode="numeric" id="cs" placeholder="${sig}" value="${esc(S.consec || '')}"></label>
 <p class="sub" style="font-size:13px">Si escribes un número menor que el último usado, la app sigue después del último para no repetir.</p>`,
    boton: { t: 'Guardar', fn: "S.consec=+document.getElementById('cs').value||'';guardar();ir('consec')" } }); };
const panelAnt = P.panel;
P.panel = () => { panelAnt(); const m = document.querySelector('main'); if (m) m.insertAdjacentHTML('beforeend', `<h2>Ajustes</h2><div class="vidrio"><button class="fila" onclick="ir('consec')"><span class="ic c1">${IC.doc}</span><span class="t"><b>Número de informe</b><small>Próximo: ${siguienteNum('XX').split('-').pop()}</small></span>${IC.sig}</button></div>`); };
