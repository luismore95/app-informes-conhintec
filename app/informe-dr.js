/* Arma el informe completo de dosimetría de ruido con la plantilla oficial (plantilla-dosimetria.js, salida del informe modelo 02).
   Cálculos iguales al modelo (programa/ruido.py y t02_dosimetria.py): LEX,8h, dosis con 85 dB y tasa de 3 dB, U mínima ISO 9612 (k = 1,65),
   nivel efectivo con protector por el método NIOSH con desrateo y categoría AIHA preliminar. */
(function () {
  const { NB, num, esc, tabla, ec, fechaL, ESTADOS, barras, recsFinales, htmlRecs, htmlPrio, completar, anexoFotos, anexoCierre, filaEquipo, pend } = window.INF;
  const U2 = 1.5, U3 = 1.0, UC = Math.sqrt(U2 * U2 + U3 * U3), UMIN = 1.65 * UC;          // ISO 9612: clase 2 y posición del micrófono
  const nu = v => parseFloat(String(v ?? '').replace(',', '.'));
  const DESRATEO = { 'Orejera': 0.75, 'Tapón de espuma': 0.5, 'Tapón premoldeado': 0.3, 'Doble protección': 0.75 };
  const minutos = (a, b) => { if (!a || !b) return NaN; const [h1, m1] = a.split(':').map(Number), [h2, m2] = b.split(':').map(Number); let m = (h2 * 60 + m2) - (h1 * 60 + m1); if (m < 0) m += 1440; return m; };

  /* cálculo de un trabajador (también lo usa la app para mostrar el resultado en campo) */
  window.calcDR = function (t) {
    const la = nu(t.laeq); if (isNaN(la)) return null;
    const te = nu(t.jornada) || 8, lex = la + 10 * Math.log10(te / 8), dosis = 100 * Math.pow(2, (lex - 85) / 3), U = UMIN;
    const pico = nu(t.lcpeak), picoMal = !isNaN(pico) && pico > 140;
    let de = lex > 85 ? 'no' : lex + U > 85 ? 'ind' : lex >= 80 ? 'acc' : 'ok';
    if (picoMal) de = 'no';
    const f = DESRATEO[t.protector], nrr = nu(t.nrr), efectivo = f && !isNaN(nrr) ? lex - (nrr - 7) * f : null;
    return { la, te, lex, dosis, U, pico, picoMal, de, f, nrr, efectivo, tm: minutos(t.ini, t.fin) };
  };
  const DEC = { ok: 'Cumple', acc: 'Cumple (sobre nivel de acción)', ind: 'Indeterminado', no: 'No cumple' };
  const AIHA = p => p < 1 ? ['0', 'menos de 1 % del valor límite'] : p < 10 ? ['1', 'entre 1 % y 10 % del valor límite'] : p < 50 ? ['2', 'entre 10 % y 50 % del valor límite'] : p <= 100 ? ['3', 'entre 50 % y 100 % del valor límite'] : ['4', 'más del 100 % del valor límite'];

  const OBS_REC = {
    'Máquina sin mantenimiento': ['Controles de ingeniería', 'hacer mantenimiento a la máquina o herramienta que genera el ruido (rodamientos, ajustes, lubricación).', 'Media'],
    'Fuente sin encerramiento': ['Controles de ingeniería', 'encerrar o apantallar la fuente de ruido, o separar el puesto con barreras acústicas.', 'Alta'],
    'No usa el protector': ['Elementos de protección personal', 'garantizar el uso permanente del protector auditivo en la tarea, con supervisión y capacitación en su colocación.', 'Alta'],
    'Protector en mal estado': ['Elementos de protección personal', 'cambiar el protector auditivo deteriorado y definir su frecuencia de reposición.', 'Alta'],
    'Ruido de impacto': ['Controles de ingeniería', 'reducir los golpes metal contra metal (materiales amortiguadores, herramientas de menor impacto).', 'Media'],
    'Refiere molestias auditivas': ['Controles administrativos', 'remitir al trabajador a valoración médica con audiometría y hacer seguimiento en el PVE auditivo.', 'Alta'],
  };

  window.armarInformeDR = function (inf) {
    const P = window.PLANTILLA_DR, d = inf.datos, o = d.orden, tec = d.tec, cli = o.cliente;
    const T = (d.trab || []).filter(t => !isNaN(nu(t.laeq))).map(t => Object.assign({ t }, window.calcDR(t)));
    // GES: se agrupan por el nombre que escribió el técnico
    const nomG = [...new Set(T.map(r => r.t.ges.trim()))];
    T.forEach(r => { r.g = 'GES-' + String(nomG.indexOf(r.t.ges.trim()) + 1).padStart(2, '0'); });
    const G = nomG.map((n, i) => { const rs = T.filter(r => r.t.ges.trim() === n); return { cod: 'GES-' + String(i + 1).padStart(2, '0'), nombre: n, rs, peor: rs.slice().sort((a, b) => b.lex - a.lex)[0] }; });
    const peor = T.slice().sort((a, b) => b.lex - a.lex)[0];
    const nOk = T.filter(r => r.de === 'ok' || r.de === 'acc').length, nNo = T.filter(r => r.de === 'no').length, nInd = T.filter(r => r.de === 'ind').length;
    const pocas = G.some(g => g.rs.length < 3);
    const eqDos = (d.eqs || []).filter(e => e.tipo === 'Dosímetro'), cal = (d.eqs || []).find(e => e.tipo === 'Calibrador acústico');
    const vi = d.vi || {}, vf = d.vf || {};

    // recomendaciones
    const recs = [];
    G.forEach(g => {
      const r = g.peor, nom = `${g.cod} (${esc(g.nombre)})`;
      if (r.de === 'no' || r.de === 'ind') {
        recs.push(['Controles de ingeniería', `${nom}: reducir el ruido en la fuente o en el medio (mantenimiento, encerramientos, barreras o herramientas de menor emisión) hasta llevar el LEX,8h por debajo de 85 dB; hoy ${num(r.lex, 1)} dB.`, r.de === 'no' ? 'Alta' : 'Media']);
        g.rs.forEach(x => {
          if (!x.f) recs.push(['Elementos de protección personal', `${x.t.cod} · ${nom}: suministrar protector auditivo con atenuación suficiente y verificar su uso durante toda la exposición.`, 'Alta']);
          else if (x.efectivo != null && x.efectivo >= 80) recs.push(['Elementos de protección personal', `${x.t.cod} · ${nom}: el protector actual deja un nivel efectivo de ${num(x.efectivo, 1)} dB; cambiar el protector por uno de mayor atenuación, escogido por bandas de octava (EN 458).`, 'Alta']);
          else recs.push(['Elementos de protección personal', `${x.t.cod} · ${nom}: mantener el uso permanente del ${esc(x.t.protector.toLowerCase())} durante la tarea, con verificación de ajuste.`, 'Media']);
        });
      } else if (r.de === 'acc') recs.push(['Controles administrativos', `${nom}: supera el nivel de acción (LEX,8h ${num(r.lex, 1)} dB); incluir al GES en el programa de conservación auditiva.`, 'Media']);
      if (g.rs.some(x => x.picoMal)) recs.push(['Controles de ingeniería', `${nom}: el nivel pico supera 140 dB(C); identificar y controlar los impactos que lo producen.`, 'Alta']);
    });
    if (T.some(r => r.de === 'no' || r.de === 'ind')) {
      recs.push(['Controles administrativos', 'Reducir el tiempo de exposición de los GES que superan 85 dB (rotación o pausas en zonas silenciosas) mientras se implementan los controles de ingeniería.', 'Media']);
      recs.push(['Controles de ingeniería', 'Medir bandas de octava en las tareas críticas para diseñar el control y escoger el protector por el método de bandas (EN 458).', 'Media']);
    }
    T.forEach(r => (r.t.rap || []).forEach(k => { const x = OBS_REC[k]; if (x) recs.push([x[0], x[1], x[2], { chip: k, donde: r.t.cod }]); }));
    if (pocas) recs.push(['Controles administrativos', 'Completar al menos 3 jornadas de dosimetría por GES para tener estadística (EN 689) y calcular la incertidumbre de muestreo.', 'Media']);
    recsFinales(recs);
    const recsT = window.RED.tarjetas(recs);
    const pagRec = (P.html.match(/<section class="hoja"[^>]*id="p(\d+)"(?:(?!<section).)*?<h2>8\. Recomendaciones/s) || [, 11])[1];

    const verifFilas = eqDos.map(e => { const a = nu(vi[e.cod]?.n), b = nu(vf[e.cod]?.n), dlt = Math.abs(b - a);
      return [`${esc(e.serie)} (${e.cod})`, vi[e.cod]?.h || '—', isNaN(a) ? '—' : num(a, 1), vf[e.cod]?.h || '—', isNaN(b) ? '—' : num(b, 1), isNaN(dlt) ? '—' : num(dlt, 1), isNaN(dlt) ? pend('verificación final') : dlt <= 0.5 ? 'Sí' : '<b>No</b>']; });
    const verifMal = eqDos.some(e => Math.abs(nu(vf[e.cod]?.n) - nu(vi[e.cod]?.n)) > 0.5);
    const ej = T.find(r => r.de !== 'ok') || T[0];
    const prot = T.filter(r => r.f);

    const red = window.GEN.redRuido(T.map(r => window.GEN.filaRuido(r.t.cod, r.t.ges, r.lex, r.de, [{ it: r.t }])),
      [T.some(r => r.picoMal) ? `En ${window.RED.lista(T.filter(r => r.picoMal).map(r => r.t.cod))} hubo picos de más de 140 dB(C), que pueden lesionar el oído de inmediato aunque el promedio de la jornada esté bien.` : '',
       T.some(r => r.t.oto === 'Sí') ? `${window.RED.cap(window.RED.lista(T.filter(r => r.t.oto === 'Sí').map(r => r.t.cod)))} también ${T.filter(r => r.t.oto === 'Sí').length === 1 ? 'trabaja' : 'trabajan'} con sustancias ototóxicas, que dañan el oído junto con el ruido: ${T.filter(r => r.t.oto === 'Sí').length === 1 ? 'entra' : 'entran'} a vigilancia auditiva aunque el nivel sea menor.` : '',
       pocas ? 'Hay menos de 3 jornadas medidas por grupo: los resultados son preliminares según ISO 9612.' : '']);
    const val = {
      JUSTIF: `<p>La evaluación responde a la solicitud de ${esc(cli.nombre)} (orden de servicio ${d.os}) y a la priorización del peligro físico de ruido en la matriz de peligros de la empresa (GTC 45).</p>`,
      RESUMEN: `<div class="resumen"><div class="dato"><b>${num(peor.lex, 1)} dB</b><span>LEX,8h más alto (${peor.t.cod}, ${esc(peor.t.ges)})</span></div>`
        + `<div class="dato"><b>${nOk} de ${T.length}</b><span>trabajadores por debajo de 85 dB con su incertidumbre</span></div>`
        + `<div class="dato"><b>± ${num(UMIN, 1)} dB</b><span>incertidumbre mínima (k = 1,65)</span></div></div>`
        + `<p>${nNo ? `<b>${nNo} ${nNo === 1 ? 'trabajador supera' : 'trabajadores superan'}</b> el valor límite de 85 dB. ` : ''}${nInd ? `${nInd} ${nInd === 1 ? 'queda' : 'quedan'} en <b>zona de indeterminación</b>: su LEX,8h es menor que 85 dB, pero con la incertidumbre podría superarlo; para efectos preventivos se trata como exposición que requiere control. ` : ''}${!nNo && !nInd ? 'Todos los trabajadores evaluados cumplen con el valor límite. ' : ''}Los GES con LEX,8h de 80 dB o más entran al programa de conservación auditiva.</p>`,
      ALCANCE: `<p>${T.length} ${T.length === 1 ? 'dosimetría' : 'dosimetrías'} de jornada completa el ${d.fecha}, en ${esc(o.sede.toLowerCase())}, para ${G.length} ${G.length === 1 ? 'GES' : 'GES'}. No incluye análisis de frecuencias ni mapa de ruido.</p>`,
      ANALISIS: tabla(['GES', 'Trabajador', 'Tareas', 'Jornada (h)', 'Validó'], T.map(r => [r.g, r.t.cod, esc(r.t.tareas || r.t.ges), num(r.te, r.te % 1 ? 1 : 0), esc(d.acomp)]),
        'Tareas y tiempos por GES', 'Entrevista en campo con el trabajador y el representante de la empresa'),
      NMED: `<p>ISO 9612 pide en jornada completa al menos 3 jornadas por GES. En esta visita se ${T.length === 1 ? 'midió' : 'midieron'} ${G.map(g => `${g.rs.length} ${g.rs.length === 1 ? 'jornada' : 'jornadas'} en ${g.cod}`).join(', ')}${pocas ? '; los GES con menos de 3 se informan de forma preliminar' : ''}. `
        + `${T.every(r => r.tm >= 0.95 * r.te * 60) ? 'Cada medición cubrió más del 95 % de la jornada.' : `La duración medida va de ${num(Math.min(...T.map(r => r.tm)), 0)} a ${num(Math.max(...T.map(r => r.tm)), 0)} minutos y se tomó como representativa de la jornada.`}</p>`,
      EVENTOS: (() => { const ev = T.filter(r => r.t.eventos && r.t.eventos.trim()); return ev.length ? ev.map(r => `${r.t.cod}: ${esc(r.t.eventos.trim())}`).join('; ') + '.' : 'no se reportaron eventos ajenos.'; })(),
      UMBRAL: esc(d.umbral || '0 dB'),
      VERIF: `<p>Cada equipo se verificó con el ${cal ? `calibrador ${esc(cal.fab)} ${esc(cal.modelo)}` : 'calibrador acústico'} antes y después de cada serie. Criterio de aceptación: la diferencia entre la verificación inicial y la final no supera 0,5 dB. Si la supera, los resultados de esa serie se descartan.</p>`
        + tabla(['Equipo', 'Hora inicial', 'Nivel inicial (dB)', 'Hora final', 'Nivel final (dB)', 'Diferencia (dB)', '¿Acepta?'], verifFilas, 'Verificación acústica en campo', 'Registro de campo'),
      RESULTADOS: tabla(['Trab.', 'GES', 'Tiempo medido (min)', 'LAeq,Te', 'LEX,8h', 'U (dB), k = 1,65', 'LCpeak', 'Dosis', 'Declaración'],
        T.map(r => [r.t.cod, r.g, isNaN(r.tm) ? '—' : num(r.tm, 0), num(r.la, 1) + NB + 'dB', num(r.lex, 1) + NB + 'dB', '± ' + num(r.U, 1), isNaN(r.pico) ? '—' : num(r.pico, 1) + NB + 'dB(C)', num(r.dosis, 0) + NB + '%', DEC[r.de]]),
        `Resultados de dosimetría personal, ${d.fecha}`, `Dosímetros ${eqDos.map(e => e.modelo).filter((v, i, a) => a.indexOf(v) === i).join(', ')}; registro de campo Conhintec`)
        + '<p>Niveles en dB con la ponderación en el símbolo de la magnitud (LAeq, LEX,8h, LCpeak) y una cifra decimal.</p>',
      EPP: '<div><b>Nivel efectivo bajo protector (método NIOSH con desrateo).</b> '
        + ec('L<sub>A,efectivo</sub> = L<sub>EX,8h</sub> − (NRR − 7) × f', ['NRR, índice de reducción de ruido del protector (dB)', 'f, factor de desrateo NIOSH: 0,75 orejeras, 0,5 tapones de espuma, 0,3 otros tapones'])
        + (prot.length ? tabla(['Trab.', 'Protector', 'NRR (dB)', 'f', 'LEX,8h', 'Nivel efectivo'], prot.map(r => [r.t.cod, esc(r.t.protector), isNaN(r.nrr) ? '—' : num(r.nrr, 0), num(r.f, 2), num(r.lex, 1) + NB + 'dB', r.efectivo == null ? pend('NRR del protector') : num(r.efectivo, 1) + NB + 'dB']),
          'Nivel efectivo con el protector usado', 'Registro de campo; NRR del fabricante') : '<p>Ningún trabajador evaluado usaba protector auditivo.</p>')
        + 'El NRR de laboratorio sobreestima la protección real; por eso se desratea. Para seleccionar protectores con más precisión se usan las bandas de octava (EN 458).</div>',
      GRAFICAS: window.RED.barras(red),
      CALCULO: ec('L<sub>EX,8h</sub> = L<sub>Aeq,Te</sub> + 10 lg(T<sub>e</sub> / T<sub>0</sub>) ; &nbsp; D = 100 × 2<sup>(L<sub>EX,8h</sub> − 85) / 3</sup>',
          ['LAeq,Te, nivel equivalente ponderado A durante la jornada (dB)', 'Te, duración de la jornada (h)', 'T0 = 8 h', 'D, dosis (%) con criterio 85 dB y tasa 3 dB'])
        + `<p><b>Ejemplo, ${ej.t.cod}.</b> La medición se toma como representativa de una jornada de ${num(ej.te, ej.te % 1 ? 1 : 0)} h, así que LEX,8h = ${num(ej.la, 1)} + 10 lg(${num(ej.te, ej.te % 1 ? 1 : 0)}/8) = `
        + `${num(ej.lex, 1)}${NB}dB. Dosis = 100 × 2<sup>(${num(ej.lex, 1)} − 85)/3</sup> = ${num(ej.dosis, 1)} %${ej.t.dosis ? `; el equipo reportó ${esc(ej.t.dosis)} %` : ''}.</p>`,
      INCERT: `<p>Según ISO 9612, la incertidumbre combina el muestreo (u1), el instrumento (u2 = ${num(U2, 1)} dB para clase 2) y la posición del micrófono (u3 = ${num(U3, 1)} dB). `
        + `${pocas ? 'Con menos de 3 mediciones por GES no se puede calcular u1, así que se informa la incertidumbre mínima' : 'Se informa la incertidumbre mínima del instrumento y la posición'}: u = √(${num(U2, 1)}² + ${num(U3, 1)}²) = ${num(UC, 2)} dB y U = 1,65 × ${num(UC, 2)} = <b>${num(UMIN, 1)} dB</b> (unilateral, 95 %).${pocas ? ' Con 3 jornadas por GES se agrega u1 y U será mayor.' : ''}</p>`,
      ESTADISTICA: `<p>${pocas ? 'Con menos de 3 mediciones por GES no se pueden calcular media geométrica, desviación geométrica ni percentil 95 (EN 689 pide mínimo 3). La categoría se asigna de forma preliminar:' : 'Categoría de exposición por GES según la fracción del valor límite:'}</p>`
        + tabla(['GES', 'LEX,8h más alto (dB)', 'Fracción del valor límite (dosis)', `Categoría AIHA${pocas ? ' preliminar' : ''}`],
          G.map(g => [`${g.cod} · ${esc(g.nombre)}`, num(g.peor.lex, 1), num(g.peor.dosis, 0) + NB + '%', `${AIHA(g.peor.dosis)[0]} (${AIHA(g.peor.dosis)[1]})`]), 'Categoría de exposición por GES', 'AIHA (2015)'),
      NPUNTOS: `${T.length} ${T.length === 1 ? 'trabajador' : 'trabajadores'}`,
      PERIOD: '<p>' + G.map(g => `${g.cod}: ${g.peor.de === 'no' || g.peor.de === 'ind' ? 'nueva evaluación en 1 año o al cambiar máquinas, herramientas o controles' : g.peor.de === 'acc' ? 'nueva evaluación en 2 años o al cambiar el proceso' : 'cada 3 años o al cambiar el proceso'}.`).join(' ') + '</p>',
      MEDIC: '<p>Los GES con LEX,8h ≥ 80 dB, o con ototóxicos, ingresan al programa de vigilancia epidemiológica auditiva: audiometría de ingreso, de seguimiento (anual para LEX,8h ≥ 85 dB) y de retiro, según la GATI-HNIR y la Resolución 2346 de 2007.</p>'
        + `<p>${G.map(g => `${g.cod} ${g.peor.lex >= 80 || g.rs.some(r => r.t.oto === 'Sí') ? 'ingresa al programa' : 'sigue con audiometría según el programa de la empresa'}`).join('. ')}.</p>`
        + `<p><b>Ototóxicos.</b> Se preguntó por exposición simultánea a solventes aromáticos (tolueno, xileno, estireno), metales (plomo, mercurio) o monóxido de carbono. Resultado: ${T.some(r => r.t.oto === 'Sí') ? T.filter(r => r.t.oto === 'Sí').map(r => `${r.t.cod} (${r.g}): sí${(r.t.otoCuales || []).length ? ', ' + r.t.otoCuales.map(esc).join(', ').toLowerCase() : ''}`).join('; ') : 'ningún trabajador reportó coexposición'}. Si hay coexposición, el GES entra al programa de conservación auditiva aunque esté por debajo de 80 dB.</p>`,
      PRIO: htmlPrio(recsT, pagRec), RECOMS: htmlRecs(recsT),
    };
    const filasGes = G.map(g => `<tr><td>${g.cod}</td><td>${esc(g.nombre)}</td><td>${[...new Set(g.rs.map(r => esc(r.t.tareas || '—')))].join('; ')}</td><td>${g.rs.length}</td><td>${g.rs.length}</td></tr>`).join('');
    const filasEq = eqDos.map(e => filaEquipo('Dosímetro', e, e.clase || 'IEC 61252; clase 2 IEC 61672-1', esc(e.exact || 'Clase 2')))
      .concat(cal ? [filaEquipo('Calibrador acústico', cal, cal.clase || 'IEC 60942 clase 2', esc(cal.exact || '±0,4 dB'))] : [])
      .map(f => '<tr>' + f.map(c => `<td>${c}</td>`).join('') + '</tr>').join('');
    const concl = window.RED.concluir(red, d, { verifMal }).concat(red.notas);
    const limit = [];
    if (pocas) limit.push('Menos de 3 jornadas por GES: no hay estadística ni u1.');
    if (T.some(r => isNaN(r.pico))) limit.push('No se registró LCpeak para todos los trabajadores.');
    limit.push('No se hizo análisis por bandas de octava.');
    // anexo de campo
    const fotos = [];
    T.forEach(r => (r.t.fotos || []).forEach((u, k) => fotos.push([u, `${r.t.cod} · ${esc(r.t.ges)}${k ? ' (' + (k + 1) + ')' : ''}`])));
    const anexo = anexoFotos(fotos)
      + '<h4>Registro de cada dosimetría</h4>' + tabla(['Trab.', 'GES', 'Dosímetro', 'Inicio', 'Fin', 'LAeq (dB)', 'LCpeak (dB)', 'Dosis del equipo', 'Protector', 'Ototóxicos'],
        T.map(r => [r.t.cod, r.g, r.t.dos || '—', r.t.ini || '—', r.t.fin || '—', num(r.la, 1), isNaN(r.pico) ? '—' : num(r.pico, 1), r.t.dosis ? esc(r.t.dosis) + ' %' : '—', esc(r.t.protector || 'Ninguno') + (r.t.nrr ? ` (NRR ${esc(r.t.nrr)})` : ''), r.t.oto === 'Sí' ? 'Sí' : 'No']),
        'Datos tomados en campo por trabajador', `App de campo Conhintec · ${esc(tec.nombre)}`)
      + anexoCierre(d);
    return window.RED.conCSS(completar(P, { inf, val, filas: { GES: filasGes, EQUIPOS: filasEq }, concl, limit, anexo }));
  };
})();
