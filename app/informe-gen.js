/* Motor común de los informes 03 a 12. Cada tipo (tipo-*.js) se registra con GEN.registrar(código, definición):
   - lo de campo: equipos, verificación, pantallas por punto/trabajador/muestra, observaciones rápidas y cierre (lo usa app-gen.js);
   - calc(item, datos): el resultado de cada punto (lo usa la app en campo y el informe);
   - informe(ctx): las fichas propias del tipo ({{RESULTADOS}}, {{CALCULO}}…).
   Lo común (GES, equipos, verificación, recomendaciones, anexo, firmas) está aquí y en informe-comun.js. */
(function () {
  const { NB, num, esc, tabla, ec, pend, filaEquipo, completar, anexoFotos, anexoCierre, recsFinales, htmlRecs, htmlPrio } = window.INF;
  const REG = window.REG = window.REG || {};
  const nu = v => parseFloat(String(v ?? '').replace(',', '.'));
  const G = {
    REG, nu, num, esc, tabla, ec, pend, NB, barrasG: window.INF.barras,
    ok: v => !isNaN(nu(v)),
    sig(x, n = 2) { if (x == null || !isFinite(x)) return '—'; if (x === 0) return '0'; const d = Math.max(0, n - 1 - Math.floor(Math.log10(Math.abs(x)))); return num(x, d); },
    pl: (n, s, p) => `${n} ${n === 1 ? s : p}`,
    h4: (k, t) => `<h4>5.1.${k}. ${t}</h4>`,
    energia: ls => 10 * Math.log10(ls.reduce((s, l) => s + Math.pow(10, l / 10), 0) / ls.length),
    nums: arr => (arr || []).map(nu).filter(x => !isNaN(x)),
    minutos(a, b) { if (!a || !b) return NaN; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); let m = (h2 * 60 + m2) - (h1 * 60 + m1); if (m < 0) m += 1440; return m; },
    AIHA: p => p < 1 ? ['0', 'menos de 1 % del valor límite'] : p < 10 ? ['1', 'entre 1 % y 10 % del valor límite'] : p < 50 ? ['2', 'entre 10 % y 50 % del valor límite'] : p <= 100 ? ['3', 'entre 50 % y 100 % del valor límite'] : ['4', 'más del 100 % del valor límite'],
    registrar(k, def) { REG[k] = Object.assign({ cod: k, ges: true }, def); },
  };

  /* GES: se agrupan por el nombre que escribió el técnico */
  G.grupos = R => {
    const nom = [...new Set(R.map(r => (r.it.ges || 'Sin GES').trim()))];
    R.forEach(r => { r.g = 'GES-' + String(nom.indexOf((r.it.ges || 'Sin GES').trim()) + 1).padStart(2, '0'); });
    return nom.map((n, i) => ({ cod: 'GES-' + String(i + 1).padStart(2, '0'), nombre: n, rs: R.filter(r => (r.it.ges || 'Sin GES').trim() === n) }));
  };
  G.filasGes = (Gs, tareas) => Gs.map(g => `<tr><td>${g.cod}</td><td>${esc(g.nombre)}</td><td>${[...new Set(g.rs.map(r => esc(tareas(r) || '—')))].join('; ')}</td><td>${new Set(g.rs.map(r => r.it.trab || r.it.cod)).size}</td><td>${g.rs.length}</td></tr>`).join('');
  /* equipos de la visita: los que escogió el técnico, en el orden de la definición */
  G.eqs = (d, tipo) => (d.eqs || []).filter(e => e && (!tipo || e.tipo === tipo));
  G.filasEq = (d, def) => {
    const orden = def.equipos.map(x => x.tipo);
    return G.eqs(d).slice().sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo))
      .map(e => '<tr>' + filaEquipo(e.tipo, e, e.clase, esc(e.exact || '')).map(c => `<td>${c}</td>`).join('') + '</tr>').join('');
  };
  /* verificación con referencia (calibrador, cuerpo negro, aire exterior): tabla inicial/final por equipo */
  G.dif = (v, d, rel) => { const a = nu(d.vi?.[v]?.n), b = nu(d.vf?.[v]?.n); if (isNaN(a) || isNaN(b)) return NaN; return rel ? Math.abs(b - a) / a * 100 : Math.abs(b - a); };
  G.verifTabla = (d, def) => {
    const v = def.verif, eqs = G.eqs(d, v.eq), u = v.rel ? '%' : v.u;
    if (v.modo === 'bump') return `<p>${v.texto(d)} Criterio de aceptación: todas las alarmas responden al gas de prueba. Si no pasa, el equipo no se usa y las lecturas se descartan.</p>`
      + tabla(['Equipo', 'Hora inicial', 'Prueba inicial', 'Hora final', 'Prueba final', '¿Acepta?'], eqs.map(e => [`${esc(e.serie)} (${e.cod})`, d.vi?.[e.cod]?.h || '—', d.vi?.[e.cod]?.n || '—', d.vf?.[e.cod]?.h || '—', d.vf?.[e.cod]?.n || pend('prueba final'),
        d.vi?.[e.cod]?.n === 'Pasó' && d.vf?.[e.cod]?.n === 'Pasó' ? 'Sí' : '<b>No</b>']), 'Prueba de gas (bump test)', 'Registro de campo');
    const filas = eqs.map(e => { const a = nu(d.vi?.[e.cod]?.n), b = nu(d.vf?.[e.cod]?.n), x = G.dif(e.cod, d, v.rel);
      return [`${esc(e.serie)} (${e.cod})`, d.vi?.[e.cod]?.h || '—', isNaN(a) ? '—' : num(a, v.dec ?? 1), d.vf?.[e.cod]?.h || '—', isNaN(b) ? pend('verificación final') : num(b, v.dec ?? 1),
        isNaN(x) ? '—' : num(x, v.rel ? 1 : (v.dec ?? 1)) + (v.rel ? NB + '%' : ''), isNaN(x) ? '—' : x <= v.tol ? 'Sí' : '<b>No</b>']; });
    return `<p>${v.texto(d)} Criterio de aceptación: la diferencia entre la verificación inicial y la final no supera ${num(v.tol, v.tol % 1 ? 1 : 0)}${NB}${u}. Si la supera, los resultados de esa serie se descartan.</p>`
      + tabla(['Equipo', 'Hora inicial', `Lectura inicial (${v.u})`, 'Hora final', `Lectura final (${v.u})`, `Diferencia (${u})`, '¿Acepta?'], filas, v.titulo || 'Verificación en campo', 'Registro de campo');
  };
  G.verifMal = (d, def) => def.verif && def.verif.modo !== 'bump' && G.eqs(d, def.verif.eq).some(e => G.dif(e.cod, d, def.verif.rel) > def.verif.tol);

  /* recomendaciones que salen de los botones rápidos y de lo dictado */
  G.recsObs = (recs, R, def, nom = r => `${r.it.cod} · ${r.g}`) => R.forEach(r => {
    (r.it.rap || []).forEach(k => { const x = def.obs[k]; if (x) recs.push([x[0], x[1], x[2], { chip: k, donde: def.dondeObs ? def.dondeObs(r) : r.it.cod }]); });
  });
  G.pagRec = P => (P.html.match(/<section class="hoja"[^>]*id="p(\d+)"(?:(?!<section).)*?<h2>8\. Recomendaciones/s) || [, 11])[1];
  G.fotos = (R, nom) => { const f = []; R.forEach(r => (r.it.fotos || []).forEach((u, k) => f.push([u, `${nom(r)}${k ? ' (' + (k + 1) + ')' : ''}`]))); return f; };

  /* ruido: protector auditivo con desrateo NIOSH (lo usan sonometría y diademas) */
  G.DESRATEO = { 'Orejera': 0.75, 'Tapón de espuma': 0.5, 'Tapón premoldeado': 0.3, 'Doble protección': 0.75 };
  G.eppRuido = filas => '<div><b>Nivel efectivo bajo protector (método NIOSH con desrateo).</b> '
    + ec('L<sub>A,efectivo</sub> = L<sub>EX,8h</sub> − (NRR − 7) × f', ['NRR, índice de reducción de ruido del protector (dB)', 'f, factor de desrateo NIOSH: 0,75 orejeras, 0,5 tapones de espuma, 0,3 otros tapones'])
    + (filas.length ? tabla(['Código', 'Protector', 'NRR (dB)', 'f', 'LEX,8h', 'Nivel efectivo'], filas, 'Nivel efectivo con el protector usado', 'Registro de campo; NRR del fabricante') : '<p>Ningún trabajador evaluado usaba protector auditivo.</p>')
    + 'El NRR de laboratorio sobreestima la protección real; por eso se desratea. Para seleccionar protectores con más precisión se usan las bandas de octava (EN 458).</div>';
  G.medicRuido = (Gs, R) => '<p>Los GES con LEX,8h ≥ 80 dB, o con ototóxicos, ingresan al programa de vigilancia epidemiológica auditiva: audiometría de ingreso, de seguimiento (anual para LEX,8h ≥ 85 dB) y de retiro, según la GATI-HNIR y la Resolución 2346 de 2007.</p>'
    + `<p>${Gs.map(g => `${g.cod} ${g.lex >= 80 || g.rs.some(r => r.it.oto === 'Sí') ? 'ingresa al programa' : 'sigue con audiometría según el programa de la empresa'}`).join('. ')}.</p>`
    + `<p><b>Ototóxicos.</b> Se preguntó por exposición simultánea a solventes aromáticos (tolueno, xileno, estireno), metales (plomo, mercurio) o monóxido de carbono. Resultado: ${R.some(r => r.it.oto === 'Sí') ? R.filter(r => r.it.oto === 'Sí').map(r => `${r.it.cod} (${r.g}): sí`).join('; ') : 'ningún trabajador reportó coexposición'}. Si hay coexposición, el GES entra al programa de conservación auditiva aunque esté por debajo de 80 dB.</p>`;
  G.configRuido = () => tabla(['Parámetro', 'Configuración'], [['Ponderación para niveles equivalentes', 'A'], ['Ponderación para pico', 'C'], ['Nivel criterio', '85' + NB + 'dB'], ['Tasa de intercambio', '3' + NB + 'dB'],
    ['Ponderación temporal', 'Rápida (F) para registro; LAeq sin ponderación temporal']], 'Configuración del equipo', 'Archivo de configuración del equipo');

  /* arma el informe completo de cualquier tipo registrado */
  G.armar = inf => {
    const d = inf.datos, def = REG[d.tipo], P = window[def.plantilla], o = d.orden, cli = o.cliente;
    const R = (d.items || []).filter(it => def.listo(it)).map(it => Object.assign({ it }, def.calc(it, d)));
    const Gs = G.grupos(R);
    const out = def.informe({ inf, d, o, R, G: Gs, P });
    const recs = window.RED.tarjetas(recsFinales(out.recs || []));
    if (out.red) { out.concl = window.RED.concluir(out.red, d, { verifMal: G.verifMal(d, def) }).concat(out.red.notas || []); out.val = Object.assign({}, out.val, { GRAFICAS: window.RED.barras(out.red) + (out.red.grafExtra || '') }); }
    const fotos = G.fotos(R, out.nomFoto || (r => `${r.it.cod}${r.it.ges ? ' · ' + esc(r.it.ges) : ''}`));
    const val = Object.assign({
      JUSTIF: `<p>La evaluación responde a la solicitud de ${esc(cli.nombre)} (orden de servicio ${d.os}) y a la priorización del ${def.peligro} en la matriz de peligros de la empresa (GTC 45).</p>`,
      OBJETIVO: `<p>${def.objetivo}</p>`, NPUNTOS: G.pl(R.length, def.unidad[0], def.unidad[1]),
      VERIF: def.verif ? G.verifTabla(d, def) : '', F_LAB: d.fLab || pend('fecha de análisis del laboratorio'), F_REC: d.fLab || pend('fecha de recepción'),
      PRIO: htmlPrio(recs, G.pagRec(P)), RECOMS: htmlRecs(recs),
    }, out.val);
    return window.RED.conCSS(completar(P, { inf, val, filas: { GES: out.filasGes || G.filasGes(Gs, r => r.it.tareas || r.it.lugar), EQUIPOS: G.filasEq(d, def) }, concl: out.concl, limit: out.limit, pv: out.pv,
      anexo: anexoFotos(fotos) + (out.anexo || '') + anexoCierre(d) }));
  };
  window.GEN = G;
})();
