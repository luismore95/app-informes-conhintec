/* Cierre del informe: completar los datos en amarillo, firma guardada del que revisa y aprueba, y PDF.
   Va después de app.js y app-gen.js: reemplaza P.ver, revisar() e imprimir(). */

/* ---------- datos «por completar» ---------- */
// los que vienen del laboratorio o de campo tienen su propia pantalla; aquí no se escriben
const PEND_NO = /laboratorio|^masa$|verificación final|prueba final|categoría con/i;
// datos de la empresa: se escriben una vez y quedan para todos los informes
const PEND_FIJO = /ONAC|acreditación y alcance|GATI-HNIR/i;
const AYUDA_PEND = {
  'declaración de acreditación ONAC': 'ONAC (o-nac) es el Organismo Nacional de Acreditación de Colombia. El informe debe decir si estas mediciones están acreditadas (y con qué certificado) o que no lo están.',
  'n.º de contrato': 'El número del contrato con el cliente. Si la orden no tiene contrato, escribe «No aplica».',
  'confirmar el nivel de acción vigente en la GATI-HNIR': 'La GATI-HNIR (ga-ti) es la guía del Ministerio para ruido. Alguien técnico confirma una vez que el nivel de acción de 80 dB sigue vigente.',
  'temperatura y humedad del sitio': 'Lo que marcó el termohigrómetro en la visita. Ejemplo: 24 °C y 60 % de humedad relativa.',
  'n.º de certificado, laboratorio y fecha': 'Del certificado de calibración del equipo: número, laboratorio que lo calibró y fecha.',
  'n.º de acreditación y alcance que cubre cada analito': 'Lo dice el informe del laboratorio: su número de acreditación ISO/IEC 17025 y qué sustancias cubre.',
};
const OPC_PEND = {
  'declaración de acreditación ONAC': ['Ningún resultado de este informe está cubierto por acreditación ONAC.', 'Ensayo acreditado ante ONAC, certificado n.º ____, alcance ____.'],
  'n.º de contrato': ['No aplica'],
  'confirmar el nivel de acción vigente en la GATI-HNIR': ['Nivel de acción confirmado con la GATI-HNIR vigente.'],
};
const reEsc = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SPAN_PEND = /<span class="pend" title="Dato por completar">Por completar: ([^<]*)<\/span>/g;
const desEsc = t => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const valorPend = (i, t) => { const v = (i.completa || {})[t]; return v != null && String(v).trim() ? v : (PEND_FIJO.test(t) ? (S.fijos || {})[t] : '') || ''; };
function conCompletos(i, html) {
  return html.replace(SPAN_PEND, (m, t) => { const v = valorPend(i, desEsc(t)); return v ? esc(v) : m; });
}
const pendientes = html => [...new Set([...html.matchAll(SPAN_PEND)].map(m => desEsc(m[1])))].filter(t => !PEND_NO.test(t));

/* el informe ya armado, con logos, datos completados y firmas */
function htmlInforme(i) {
  const base = REG[i.datos.tipo] ? GEN.armar(i) : i.datos.tipo === 'DR' ? window.armarInformeDR(i) : window.armarInformeIL(i, calc);
  return conCompletos(i, conLogos(base));
}

P.completar = () => {
  const i = S.informes.find(x => x.id === S.x), html = conLogos(REG[i.datos.tipo] ? GEN.armar(i) : i.datos.tipo === 'DR' ? window.armarInformeDR(i) : window.armarInformeIL(i, calc));
  const ps = pendientes(html);
  pinta({ flujo: 1, eti: `${i.num} · Datos por completar`, avance: 95, atras: `ir('ver','${i.id}')`, cuerpo: `
 <h1>Datos por completar</h1><p class="sub">Son los que salen en amarillo en el informe. Los de Conhintec se escriben una vez y quedan para todos los informes.</p>
 ${ps.length ? ps.map((t, k) => { const v = valorPend(i, t), fijo = PEND_FIJO.test(t);
    return `<div class="campo"><span>${esc(t)}${fijo ? ' <i class="nt">· queda para todos</i>' : ''}</span>
   ${AYUDA_PEND[t] ? `<p class="sub nota-g" style="margin:2px 0 8px">${esc(AYUDA_PEND[t])}</p>` : ''}
   ${(OPC_PEND[t] || []).length ? `<div class="rapidas" style="margin-bottom:8px">${OPC_PEND[t].map(o => `<button onclick="ponPend('${i.id}',${k},this.textContent)">${esc(o)}</button>`).join('')}</div>` : ''}
   <textarea id="pd${k}" style="min-height:${fijo ? 120 : 58}px" oninput="datoPend('${i.id}',${k},this.value)" placeholder="Escribe aquí">${esc(v)}</textarea></div>`; }).join('')
    : `<div class="vidrio" style="padding:18px">No queda ningún dato por completar.</div>`}`,
    boton: { t: 'Guardar y ver el informe', fn: `anotar('Completó datos del informe',S.informes.find(x=>x.id==='${i.id}'));ir('ver','${i.id}')` } });
  window._ps = ps;
};
function datoPend(id, k, v) {
  const i = S.informes.find(x => x.id === id), t = window._ps[k];
  if (PEND_FIJO.test(t)) { S.fijos = S.fijos || {}; S.fijos[t] = v; } else { i.completa = i.completa || {}; i.completa[t] = v; }
  guardar();
}
function ponPend(id, k, v) { const c = document.getElementById('pd' + k); c.value = v; c.focus(); datoPend(id, k, v); }

/* ---------- firma guardada de quien revisa o aprueba ---------- */
P.mifirma = () => {
  const i = S.informes.find(x => x.id === S.x), q = S.qFirma || 'revisar', ya = (S.firmas || {})[S.u];
  pinta({ flujo: 1, eti: 'Tu firma', avance: 98, atras: `ir('ver','${i.id}')`, cuerpo: `
 <h1>${ya ? 'Tu firma' : 'Guarda tu firma una vez'}</h1><p class="sub">Queda guardada. Desde ahora, cada vez que ${q === 'aprobar' ? 'apruebes' : 'marques revisado'} un informe, se firma solo.</p>
 <canvas class="firma" id="cv"></canvas><p style="text-align:right;margin:8px 4px"><button class="link" onclick="S.firmaTmp=null;ir('mifirma')">Borrar firma</button></p>`,
    boton: { t: q === 'aprobar' ? 'Guardar y aprobar' : 'Guardar y firmar', fn: `guardaFirma('${i.id}')` }, luego: lienzoFirma });
};
function lienzoFirma() {
  const c = document.getElementById('cv'), r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 2.6; g.lineCap = 'round'; g.strokeStyle = '#0C2340';
  const prev = S.firmaTmp === undefined ? (S.firmas || {})[S.u] : S.firmaTmp;
  if (prev) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, r.width, r.height); im.src = prev; } else { g.fillStyle = '#8A9AAC'; g.font = '600 15px Manrope,sans-serif'; g.fillText('Firma aquí con el dedo', 16, 28); }
  let on = false, lim = !prev; const pt = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.onpointerdown = e => { if (lim) { g.clearRect(0, 0, r.width, r.height); lim = false; } on = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...pt(e)); };
  c.onpointermove = e => { if (on) { g.lineTo(...pt(e)); g.stroke(); } };
  c.onpointerup = () => { on = false; S.firmaTmp = c.toDataURL('image/png'); };
  const b = document.getElementById('sig'); if (b && !prev) b.disabled = true;
  c.addEventListener('pointerup', () => { if (b) b.disabled = false; });
}
function guardaFirma(id) {
  const f = S.firmaTmp || (S.firmas || {})[S.u]; if (!f) return alert('Primero firma en el recuadro.');
  S.firmas = S.firmas || {}; S.firmas[S.u] = f; delete S.firmaTmp; guardar();
  (S.qFirma === 'aprobar' ? aprobar : revisar)(id);
}
const selloFirma = y => ({ uid: y.id, nombre: y.nombre, profesion: y.profesion, licencia: y.licencia, cuando: new Date().toISOString(), firma: S.firmas[y.id] });
function revisar(id) {
  if (!(S.firmas || {})[S.u]) { S.qFirma = 'revisar'; delete S.firmaTmp; return ir('mifirma', id); }
  const i = S.informes.find(x => x.id === id); i.revisado = selloFirma(yo()); anotar('Revisó el informe', i); ir('ver', id);
}
function aprobar(id) {
  if (!(S.firmas || {})[S.u]) { S.qFirma = 'aprobar'; delete S.firmaTmp; return ir('mifirma', id); }
  const i = S.informes.find(x => x.id === id); i.aprobado = selloFirma(yo()); anotar('Aprobó el informe', i); ir('ver', id);
}
VERBO['Aprobó el informe'] = 'Aprobó'; VERBO['Completó datos del informe'] = 'Completó datos';

/* ---------- ver el informe ---------- */
P.ver = () => {
  const i = S.informes.find(x => x.id === S.x); if (!i) return ir(jefe() ? 'cinf' : 'mis');
  const coord = jefe(), propio = i.u === S.u, admin = yo().rol === 'admin';
  const html = htmlInforme(i), ps = pendientes(html); window._htmlInf = html; window._numInf = i.num;
  const btnPend = ps.length && (propio || coord) && !i.aprobado ? `<button class="btn sec lab-pie falta" onclick="ir('completar','${i.id}')">Completar ${ps.length} dato${ps.length > 1 ? 's' : ''} en amarillo</button>` : '';
  let boton = null, extraPie = btnPend;
  if (i.estado === 'Borrador' && propio) { extraPie += `<label class="check-pie"><input type="checkbox" onchange="document.getElementById('sig').disabled=!this.checked">Lo leí completo y está bien</label>`; boton = { t: 'Finalizar', fn: `finalizar('${i.id}')`, off: true, cls: 'verde' }; }
  else if (coord && i.estado === 'Finalizado' && !i.revisado) boton = ps.length ? { t: 'Revisar y firmar', fn: `alert('Primero completa los datos en amarillo.')`, off: true } : { t: 'Revisar y firmar', fn: `revisar('${i.id}')`, cls: 'verde' };
  else if (admin && i.revisado && !i.aprobado) boton = ps.length ? { t: 'Aprobar y firmar', fn: '', off: true } : { t: 'Aprobar y firmar', fn: `aprobar('${i.id}')`, cls: 'verde' };
  else boton = { t: 'Descargar PDF', fn: 'imprimir()' };
  if (REG[i.datos.tipo]?.lab && i.estado === 'Borrador' && propio) extraPie = `<button class="btn sec lab-pie${faltaLab(i) ? ' falta' : ''}" onclick="ir('glab','${i.id}')">${faltaLab(i) ? 'Poner resultados del laboratorio' : 'Laboratorio'}</button>` + extraPie;
  const est = i.aprobado ? ['ok', 'Aprobado'] : i.revisado ? ['ok', 'Revisado'] : i.estado === 'Borrador' ? ['bo', 'Borrador'] : ['ok', 'Finalizado'];
  pinta({ flujo: 1, eti: `${i.num} · ${esc(i.empresa)}`, avance: i.estado === 'Borrador' ? 90 : 100, atras: `ir('${coord ? 'cinf' : 'mis'}')`, cls: 'visor-main',
    derecha: `<span class="chip ${est[0]}">${est[1]}</span>`,
    cuerpo: `<iframe id="doc" class="visor" title="Informe ${i.num}"></iframe>`,
    boton, extraPie, boton2: i.estado === 'Borrador' && propio ? { t: 'Corregir', fn: `corregir('${i.id}')` } : (boton.t !== 'Descargar PDF' ? { t: 'PDF', fn: 'imprimir()' } : null),
    luego: () => { const fr = document.getElementById('doc'); fr.onload = () => navegaInforme(fr); fr.srcdoc = html; ajustaVisor(); } });
};

/* ---------- PDF ---------- */
// dentro de la vista de Claude no se pueden descargar archivos: se avisa
const enVisorClaude = () => { try { return window.top !== window && !window.top.location.href; } catch (e) { return true; } };
function imprimir() {
  if (enVisorClaude()) return alert('Dentro de Claude no se pueden descargar archivos. En la app instalada este botón saca el PDF.');
  const html = window._htmlInf; if (!html) return;
  // abre el informe solo, en otra pestaña, y lanza «Imprimir → Guardar como PDF» (en iPhone: Compartir → Guardar en Archivos)
  const doc = html.replace('</head>', `<title>${esc(window._numInf || 'Informe')}</title></head>`).replace('</body>', '<script>addEventListener("load",()=>setTimeout(()=>print(),400))<\/script></body>');
  const u = URL.createObjectURL(new Blob([doc], { type: 'text/html' }));
  const w = window.open(u, '_blank');
  if (!w) { const f = document.getElementById('doc'); f && f.contentWindow.print(); }
  setTimeout(() => URL.revokeObjectURL(u), 60000);
}
