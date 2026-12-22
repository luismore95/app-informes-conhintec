/* Arma el informe completo de iluminación con la plantilla oficial (plantilla-iluminacion.js, salida del motor de los informes modelo).
   Entrada: el informe guardado por la app (datos de campo + orden + técnico + equipo). Salida: HTML del documento listo para ver o imprimir.
   Lo común (portada, firmas, gráficas, recomendaciones) está en informe-comun.js. */
(function () {
  const { NB, num, esc, tabla, ec, fechaL, ESTADOS, barras, recsFinales, htmlRecs, htmlPrio, completar, anexoFotos, anexoCierre, pend } = window.INF;

  const OBS_REC = {
    'Luminaria dañada': ['Controles administrativos', 'reparar o cambiar las luminarias dañadas y verificar que queden encendidas.', 'Alta'],
    'Luminaria sucia': ['Controles administrativos', 'limpiar las luminarias e incluirlas en el programa de mantenimiento.', 'Media'],
    'Reflejos en pantalla': ['Controles de ingeniería', 'reubicar las pantallas en ángulo recto con las ventanas y luminarias, o usar difusores para evitar reflejos.', 'Media'],
    'Hay luz natural': ['Controles de ingeniería', 'instalar persianas o cortinas regulables para controlar la luz natural directa.', 'Baja'],
    'Sombras en el puesto': ['Controles de ingeniería', 'reubicar la luminaria o el puesto para que la luz llegue de lado y no desde atrás.', 'Media'],
    'Quejas por la luz': ['Controles administrativos', 'hacer seguimiento a las quejas visuales e incluir valoración visual en los exámenes periódicos.', 'Media'],
  };
  const minus = t => t ? t[0].toLowerCase() + t.slice(1) : '';
  function descObs(z) {
    const o = z.ob || {}; if (!o.tipo) return '';
    const TIPO = { 'LED': 'LED', 'Fluorescente': 'fluorescentes', 'Halógena o incandescente': 'halógenas o incandescentes', 'Sodio o metal halide': 'de sodio o metal halide' };
    const MONT = { 'Sobrepuesta en el techo': 'sobrepuestas en el techo', 'Empotrada en el techo': 'empotradas en el techo', 'Suspendida': 'suspendidas', 'En la pared': 'instaladas en la pared', 'Lámpara de escritorio': 'de escritorio' };
    const EST = e => /^Buen/.test(e) ? 'en buen estado' : /^Regular/.test(e) ? 'en estado regular (prenden con fallas o están sucias)' : /^Mal/.test(e) ? 'en mal estado (quemadas o dañadas)' : '';
    let t = `Luminarias ${TIPO[o.tipo] || minus(o.tipo)} ${MONT[o.montaje] || minus(o.montaje)}, ubicadas ${minus(o.ubic)}, ${EST(o.estado || '')}. `;
    t += o.natural === 'No hay luz natural' ? 'No hay entrada de luz natural.' : `Entra luz natural por ${minus(o.natural)}.`;
    if ((o.area || []).length) t += ` ${o.area.join('; ')}.`;
    return t;
  }
  const OB_REC = z => { const o = z.ob || {}, r = [];
    if (/^Mal estado/.test(o.estado || '')) r.push(OBS_REC['Luminaria dañada']);
    if (/^Regular/.test(o.estado || '')) r.push(['Controles administrativos', 'revisar y limpiar las luminarias e incluirlas en el programa de mantenimiento.', 'Media']);
    if (o.natural === 'Ventanas sin persiana') r.push(OBS_REC['Hay luz natural']);
    (o.area || []).forEach(a => { if (/Columnas/.test(a)) r.push(['Controles de ingeniería', 'reubicar el puesto o las luminarias para que las columnas u obstáculos no tapen la luz.', 'Media']);
      if (a === 'Paredes oscuras') r.push(['Controles de ingeniería', 'pintar paredes y techos en colores claros para aprovechar mejor la luz.', 'Baja']);
      if (a === 'Reflejos en pantallas') r.push(OBS_REC['Reflejos en pantalla']); if (a === 'Quejas por la luz') r.push(OBS_REC['Quejas por la luz']); });
    return r; };
  function listaRecs(R) {
    const recs = [];
    R.forEach(r => {
      if (r.de === 'no') recs.push(['Controles de ingeniería', `${r.cod} · ${esc(r.z.nombre)}: aumentar la iluminación en el plano de trabajo hasta alcanzar al menos ${num(r.req)} lx (hoy ${num(r.em)} lx), con luminarias adicionales o de mayor flujo.`, 'Alta']);
      else if (r.de === 'ind') recs.push(['Controles de ingeniería', `${r.cod} · ${esc(r.z.nombre)}: el promedio está en el límite (${num(r.em)} lx frente a ${num(r.req)} lx); mejorar la iluminación para tener margen.`, 'Media']);
      if (r.du === 'no') recs.push(['Controles de ingeniería', `${r.cod} · ${esc(r.z.nombre)}: mejorar la uniformidad (${num(r.uo, 2)} frente a ${num(r.uoReq, 2)}) redistribuyendo las luminarias sobre el área.`, 'Media']);
      (r.z.rap || []).forEach(t => { const o = OBS_REC[t]; if (o) recs.push([o[0], `${r.cod} · ${esc(r.z.nombre)}: ${o[1]}`, o[2]]); });
      OB_REC(r.z).forEach(o => recs.push([o[0], `${r.cod} · ${esc(r.z.nombre)}: ${o[1]}`, o[2]]));
      if (r.z.obs && r.z.obs.trim()) recs.push(['Controles administrativos', `${r.cod} · ${esc(r.z.nombre)} (observación de campo): ${esc(r.z.obs.trim())}`, 'Media']);
    });
    if (R.some(r => r.de !== 'ok' || r.du === 'no')) recs.push(['Controles administrativos', 'Si se hacen mejoras, medir de nuevo los puntos intervenidos para confirmar Em y Uo.', 'Media']);
    return recsFinales(recs);
  }

  /* Ajustes pedidos en la revisión con Isa (15-dic-2026): iluminación se informa por puntos, sin GES, jornada,
     proceso, contrato, laboratorio ni aprobación; condiciones del día tomadas de campo y textos más cortos. */
  function ajustar(html, { R, d, o, nublado }) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const H = t => [...doc.querySelectorAll('h2,h3,h4')].find(x => x.textContent.trim().replace(/^[\d.]+\s*/, '').startsWith(t));
    const quitaSec = t => { const h = H(t); if (!h) return; const nivel = +h.tagName[1]; let n = h.nextElementSibling; while (n && !(/^H[1-4]$/.test(n.tagName) && +n.tagName[1] <= nivel)) { const x = n; n = n.nextElementSibling; x.remove(); } h.remove(); };
    const ponTexto = (t, htmlNuevo) => { const h = H(t); if (!h) return; let n = h.nextElementSibling; while (n && !/^H[1-4]$/.test(n.tagName)) { const x = n; n = n.nextElementSibling; x.remove(); } h.insertAdjacentHTML('afterend', htmlNuevo); };
    const fila = (lab, fn) => { const td = [...doc.querySelectorAll('td')].find(c => c.textContent.trim() === lab); if (td) fn(td, td.nextElementSibling); };
    const hora = d.inicio ? new Date(d.inicio).getHours() : 12, jornada = d.jornadaLuz || (hora >= 6 && hora < 18 ? 'diurna' : 'nocturna');
    // datos de la evaluación
    fila('Puntos o trabajadores monitoreados', (a, b) => { a.textContent = 'Puntos evaluados'; b.textContent = String(R.length); });
    fila('Áreas o puestos evaluados', (a, b) => { a.textContent = 'Puntos'; b.textContent = R.map(r => `${r.cod}: ${r.z.nombre}`).join(' · '); });
    fila('Fechas', (a, b) => { a.textContent = 'Fecha de medición'; b.textContent = fechaL(d.fecha); });
    // portada: sin contrato
    doc.querySelectorAll('p,div,span').forEach(e => { if (e.childElementCount === 0 && /·\s*Contrato\s*$/.test(e.textContent)) e.textContent = e.textContent.replace(/\s*·\s*Contrato\s*$/, ''); });
    [...doc.querySelectorAll('*')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && /·\s*Contrato\s*$/.test(n.textContent))).forEach(e => e.childNodes.forEach(n => { if (n.nodeType === 3) n.textContent = n.textContent.replace(/\s*·\s*Contrato\s*$/, ''); }));
    // alcance: sin proceso, jornada en una línea, sin GES ni representatividad ni datos personales
    quitaSec('Descripción del proceso');
    ponTexto('Jornada laboral', `<p>Medición en jornada <b>${jornada}</b>${jornada === 'diurna' ? ', con aporte de luz natural donde la hay' : ', solo con luz artificial'}.</p>`);
    const hj = H('Jornada laboral'); if (hj) hj.textContent = '0.0. Jornada de la medición';
    quitaSec('Grupos de exposición similar'); quitaSec('Representatividad de las condiciones'); quitaSec('Protección de datos personales');
    // equipo de trabajo: solo Conhintec (quien midió y quien revisó)
    const eqp = doc.querySelector('.equipo');
    if (eqp) { [...eqp.children].forEach(c => { if (!/Conhintec/.test(c.querySelector('b')?.textContent || '')) c.remove(); });
      eqp.querySelectorAll('p').forEach(p => { p.innerHTML = p.innerHTML.split('<br>').filter(l => !/^\s*Aprobación/.test(l)).join('<br>'); }); }
    // metodología
    const h511 = H('Puntos por puesto'); if (h511) { h511.textContent = '0.0.0. Lecturas en cada punto'; h511.nextElementSibling.textContent = h511.nextElementSibling.textContent.replace('En cada puesto', 'En cada punto'); }
    const h512 = H('Malla en recintos'); if (h512) h512.insertAdjacentHTML('afterend', '<p>Solo se usa cuando un área grande se mide por cuadrícula, en vez de un punto por puesto.</p>');
    const obsTxt = R.filter(r => descObs(r.z) || (r.z.obs || '').trim() || (r.z.rap || []).length).map(r => `<b>${r.cod}, ${esc(r.z.nombre)}.</b> ${esc(descObs(r.z))} ${[...(r.z.rap || []), (r.z.obs || '').trim()].filter(Boolean).map(esc).join('; ')}`.trim());
    ponTexto('Condiciones de medición', `<p>Condiciones del día: ${d.cielo ? esc(d.cielo.toLowerCase()) : nublado ? 'día muy nublado' : 'sin novedad reportada por el técnico'}. Jornada ${jornada}.${(d.cond || []).filter(c => c !== 'Día muy nublado').length ? ' Otras novedades: ' + d.cond.filter(c => c !== 'Día muy nublado').map(esc).join('; ') + '.' : ''}</p>` + (obsTxt.length ? '<p>Lo observado en campo:</p>' + obsTxt.map(t => `<p>${t}</p>`).join('') : ''));
    ponTexto('Número de puntos', `<p>Se ${R.length === 1 ? 'evaluó 1 punto' : `evaluaron ${R.length} puntos`}, indicados por la empresa: ${R.map(r => `${r.cod} (${esc(r.z.nombre)})`).join(', ')}.</p>`);
    // equipo: sin clase, rango, resolución ni exactitud
    const tEq = H('Equipo utilizado')?.nextElementSibling?.querySelector('table');
    if (tEq) { const cab = [...tEq.rows[0].cells].map(c => c.textContent.trim()); const fuera = cab.map((c, k) => /Clase|Rango|Resolución|Exactitud/.test(c) ? k : -1).filter(k => k >= 0).reverse(); [...tEq.rows].forEach(r => fuera.forEach(k => r.cells[k] && r.cells[k].remove())); }
    quitaSec('Rango y condiciones de operación');
    // resultados: sin análisis por GES
    quitaSec('Análisis y hallazgos por GES');
    const pc = H('Conclusiones')?.nextElementSibling; if (pc && pc.tagName === 'P') pc.textContent = 'Las conclusiones se refieren solo a los puntos, la fecha y las condiciones medidos.';
    // cuándo volver a medir: lo decide la empresa
    doc.querySelectorAll('.rec-dos > div, .rec-dos > *').forEach(c => { if (/Cuándo volver a medir/.test(c.textContent)) { const p = c.querySelector('p') || c.lastElementChild; if (p) p.textContent = 'La empresa decide cuándo volver a medir, según su sistema de vigilancia y los cambios que haga en luminarias o puestos. Ninguna norma colombiana fija una periodicidad.'; } });
    // firmas: solo Elaboró y Revisó
    doc.querySelectorAll('.firma').forEach(f => { if (/Aprobó/.test(f.querySelector('b')?.textContent || '')) f.remove(); });
    // numeración de subtítulos, tablas y gráficas en orden
    let n2 = 0, n3 = 0, n4 = 0;
    doc.querySelectorAll('h2,h3,h4').forEach(h => { const m = h.textContent.match(/^(\d+)\.\s/); if (h.tagName === 'H2') { if (m) { n2 = +m[1]; n3 = 0; } else n2 = 0; return; }
      if (!n2 || !/^\d+\.\d/.test(h.textContent.trim())) return; const t = h.textContent.trim().replace(/^[\d.]+\s*/, '');
      if (h.tagName === 'H3') { n3++; n4 = 0; h.textContent = `${n2}.${n3}. ${t}`; } else { n4++; h.textContent = `${n2}.${n3}.${n4}. ${t}`; } });
    let nt = 0, ng = 0;
    doc.querySelectorAll('caption, .graf-tit, figcaption, h5').forEach(c => { c.childNodes.forEach(x => { if (x.nodeType === 3) x.textContent = x.textContent.replace(/^(\s*)Tabla \d+\./, (_, e) => `${e}Tabla ${++nt}.`).replace(/^(\s*)Gráfica \d+\./, (_, e) => `${e}Gráfica ${++ng}.`); }); const b = c.querySelector('b'); if (b) b.textContent = b.textContent.replace(/^Tabla \d+\./, () => `Tabla ${++nt}.`).replace(/^Gráfica \d+\./, () => `Gráfica ${++ng}.`); });
    doc.head.insertAdjacentHTML('beforeend', window.IL_RED.CSS);
    return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
  }

  window.armarInformeIL = function (inf, calc) {
    const P = window.PLANTILLA_IL, d = inf.datos, o = d.orden, eq = d.eq, tec = d.tec, cli = o.cliente;
    const R = d.zonas.filter(z => z.lect.length).map((z, i) => Object.assign({ z, cod: 'Punto ' + (i + 1) }, calc(z, eq)));
    const nOk = R.filter(r => r.de === 'ok' && r.du === 'ok').length, nLect = R.reduce((s, r) => s + r.z.lect.length, 0);
    const peor = R.slice().sort((a, b) => a.em / a.req - b.em / b.req)[0];
    const nublado = (d.cond || []).includes('Día muy nublado') || /nublado/i.test(d.cielo || '');
    const recs = window.IL_RED.recomendaciones(R);
    const verifTxt = v => v === 'ok' ? 'marcó 0 lx con el sensor tapado' : v === 'no' ? '<b>no marcó 0 lx</b> con el sensor tapado' : 'no se registró';
    const grupos = {}; R.forEach(r => { (grupos[r.t.k] = grupos[r.t.k] || []).push(r); });
    const G = Object.values(grupos);
    const ej = R.find(r => r.de !== 'ok') || R[0];

    const val = {
      JUSTIF: `<p>La evaluación responde a la solicitud de ${esc(cli.nombre)} (orden de servicio ${d.os}) y a la priorización del peligro físico de iluminación en la matriz de peligros de la empresa (GTC 45).</p>`,
      RESUMEN: `<div class="resumen"><div class="dato"><b>${R.length}</b><span>${R.length === 1 ? 'punto evaluado' : 'puntos evaluados'}</span></div>`
        + `<div class="dato"><b>${nOk} de ${R.length}</b><span>${R.length === 1 ? 'alcanza' : 'alcanzan'} iluminancia y uniformidad</span></div>`
        + `<div class="dato"><b>${num(peor.em)} lx</b><span>en ${esc(peor.z.nombre)}, frente a ${num(peor.req)} lx exigidos</span></div></div>`
        + `<p>${nOk === R.length ? (R.length === 1 ? 'El punto evaluado alcanza' : 'Todos los puntos evaluados alcanzan') + ' el nivel de iluminación exigido por el RETILAP.' : `La condición más crítica está en <b>${esc(peor.z.nombre)}</b>, con una iluminancia promedio de ${num(peor.em)} lx frente a ${num(peor.req)} lx exigidos.`} La uniformidad se calculó como Emin/Em.</p>`,
      ALCANCE: `<p>Se midió la iluminación en ${R.length} ${R.length === 1 ? 'punto' : 'puntos'} de ${esc(o.sede)}: ${R.map(r => `${esc(r.z.nombre)} (${r.t.n.toLowerCase()})`).join(', ')}. En cada punto se tomaron varias lecturas sobre el plano de trabajo y se promediaron. No incluye diseño de iluminación, luminancias ni deslumbramiento.</p>`,
      EQ_FAB: esc(eq.fab), EQ_MOD: esc(eq.modelo), EQ_SERIE: `${esc(eq.serie)} (${eq.cod})`, EQ_CLASE: esc(eq.clase || 'Corrección de coseno y de color'),
      EQ_RANGO: esc(eq.rango), EQ_RES: esc(eq.resol), EQ_EXACT: `±${num(eq.exact, eq.exact % 1 ? 1 : 0)} % de la lectura`,
      EQ_CERT: eq.cert ? `${esc(eq.cert)}${eq.vence ? ', vigente hasta ' + eq.vence : ''}` : pend('n.º de certificado, laboratorio y fecha'),
      VERIF: `<p>Antes de medir, el luxómetro ${verifTxt(d.verifA)}; al terminar, ${verifTxt(d.verifD)}.${d.verifA === 'no' || d.verifD === 'no' ? ' <b>Se recomienda revisar el equipo antes de usar estos resultados para decidir.</b>' : ' La verificación es aceptable.'}</p>`,
      RESULTADOS: tabla(['Punto', 'Lugar', 'Tarea visual', 'Lecturas (lx)', 'Em (lx)', 'Emin (lx)', 'Uo', 'U, k = 2 (lx)', 'Exigido: Em (lx) · Uo', 'Iluminancia', 'Uniformidad'],
        R.map(r => [r.cod, esc(r.z.nombre), r.t.n, r.z.lect.map(v => num(v)).join(', '), num(r.em), num(r.mn), num(r.uo, 2), '± ' + num(r.U, r.U < 10 ? 1 : 0),
          `${num(r.req)} · ${num(r.uoReq, 2)}`, ESTADOS[r.de][0], r.du === 'ok' ? 'Cumple' : 'No cumple']),
        'Resultados de iluminancia y uniformidad por punto', `Registro de campo Conhintec, ${fechaL(d.fecha)}. Lecturas en el centro y las 4 esquinas del plano de trabajo.`)
        + '<p>Valores de iluminancia en números enteros y uniformidad con 2 decimales.</p>',
      GRAFICAS: window.IL_RED.graficas(R),
      CALCULO: ec('E<sub>m</sub> = (E<sub>1</sub> + E<sub>2</sub> + … + E<sub>n</sub>) / n ; &nbsp; U<sub>o</sub> = E<sub>min</sub> / E<sub>m</sub>',
          ['Em, iluminancia promedio (lx)', 'Ei, cada lectura (lx)', 'n, número de lecturas', 'Emin, menor lectura (lx)', 'Uo, uniformidad (sin unidad)'])
        + `<p><b>Ejemplo, ${ej.cod} (${esc(ej.z.nombre)}).</b> Em = (${ej.z.lect.map(v => num(v)).join(' + ')}) / ${ej.z.lect.length} = ${num(ej.em)}${NB}lx. Uo = ${num(ej.mn)} / ${num(ej.em)} = ${num(ej.uo, 2)}. `
        + `Frente a ${num(ej.req)}${NB}lx exigidos, la iluminancia <b>${ESTADOS[ej.de][0].toLowerCase()}</b>; la uniformidad ${ej.du === 'ok' ? 'cumple' : 'no cumple'} (${num(ej.uo, 2)} frente a ${num(ej.uoReq, 2)}).</p>`,
      INCERT: `<p>Se toma la exactitud del luxómetro (±${num(eq.exact, eq.exact % 1 ? 1 : 0)} % de la lectura) como distribución rectangular: u = ${num(eq.exact, 1)} % / √3 = ${num(eq.exact / Math.sqrt(3), 1)} %. La incertidumbre expandida es U = 2 × ${num(eq.exact / Math.sqrt(3), 1)} % ≈ ${num(2 * eq.exact / Math.sqrt(3), 1)} % de Em (k = 2, nivel de confianza aproximado de 95 %). No incluye la variación por posición del sensor ni por luz natural.</p>`,
      ESTADISTICA: '<p>La iluminación no es una exposición a un agente con valor límite de exposición. Por eso no se calculan media geométrica, percentil 95 ni categoría AIHA: el análisis se hace por grupo de recintos y tarea.</p>'
        + tabla(['Grupo', 'Zonas', 'Cumplen Em', 'Cumplen Uo', 'Lectura'], G.map((g, i) => {
          const ce = g.filter(r => r.de === 'ok').length, cu = g.filter(r => r.du === 'ok').length;
          return [`R-${String(i + 1).padStart(2, '0')} ${g[0].t.n}`, g.length, ce, cu, ce === g.length ? 'Nivel adecuado en todas las zonas del grupo.' : `${g.length - ce} ${g.length - ce === 1 ? 'zona' : 'zonas'} por debajo de ${num(g[0].req)} lx.`];
        }), 'Cumplimiento por grupo de recintos', 'Tabla de resultados'),
      NPUNTOS: `${R.length} ${R.length === 1 ? 'punto' : 'puntos'}`,
      PRIO: htmlPrio(recs, 11), RECOMS: htmlRecs(recs),
    };
    const filasGes = G.map((g, i) => `<tr><td>R-${String(i + 1).padStart(2, '0')}</td><td>${g[0].t.n}</td><td>${g[0].t.d}</td><td>${g.map(r => esc(r.z.nombre)).join(', ')}</td><td>${g.reduce((s, r) => s + r.z.lect.length, 0)}</td></tr>`).join('');
    const concl = window.IL_RED.conclusiones(R, d);
    const fotos = [];
    R.forEach(r => { (r.z.fotosArea || []).forEach((u, k) => fotos.push([u, `${r.cod} · ${esc(r.z.nombre)}${k ? ' (' + (k + 1) + ')' : ''}`])); (r.z.fotos || []).forEach(u => fotos.push([u, `${r.cod} · detalle`])); });
    const anexo = anexoFotos(fotos)
      + '<h4>Lecturas de campo</h4>' + tabla(['Punto', 'Área (m²)', 'Centro', 'Esq. 1', 'Esq. 2', 'Esq. 3', 'Esq. 4', 'Extra'],
        R.map(r => { const ar = (+String(r.z.largo).replace(',', '.') || 0) * (+String(r.z.ancho).replace(',', '.') || 0); const L = r.z.lect.map(v => num(v)); return [r.cod, ar ? `${r.z.largo} × ${r.z.ancho} = ${num(ar, ar < 10 ? 1 : 0)}` : '—', L[0] || '', L[1] || '', L[2] || '', L[3] || '', L[4] || '', L.slice(5).join(', ')]; }),
        'Lecturas tomadas en campo (lx)', `App de campo Conhintec · ${esc(tec.nombre)}`)
      + anexoCierre(d);
    return ajustar(completar(P, { inf, val, filas: { GES: filasGes }, concl, anexo, pv: { 'despejado / parcial / cubierto, por punto#1': nublado ? 'cubierto' : 'sin novedad reportada', 'n.º de contrato#1': '' } }), { R, d, o, nublado });
  };
})();
