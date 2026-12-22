/* Lectura directa de gases (08), calidad de aire interior (10) y termografía de tamizaje (11). Los tres son tamizaje: orientan, no declaran
   cumplimiento de un TLV-TWA. */
(function () {
  const G = window.GEN, { num, esc, tabla, ec, pend, NB, nu } = G;
  const gesOps = base => a => [...new Set([...a.items.filter((x, i) => i !== a.t).map(x => x.ges).filter(Boolean), ...base])].slice(0, 8);

  /* ================= 08 · LECTURA DIRECTA ================= */
  const GAS = {
    'CO': { u: 'ppm', ref: 25, tipo: 'TLV-TWA', stel: null, nom: 'Monóxido de carbono', dec: 0 },
    'H₂S': { u: 'ppm', ref: 1, tipo: 'TLV-TWA', stel: 5, nom: 'Sulfuro de hidrógeno', dec: 1 },
    'O₂': { u: '% vol', ref: 19.5, max: 23.5, tipo: 'Rango seguro', nom: 'Oxígeno', dec: 1, o2: 1 },
    'LIE': { u: '% LIE', ref: 10, tipo: 'Atmósfera peligrosa', nom: 'Gases inflamables', dec: 0 },
    'NH₃': { u: 'ppm', ref: 25, tipo: 'TLV-TWA', stel: 35, nom: 'Amoníaco', dec: 0 },
    'SO₂': { u: 'ppm', ref: 0.25, tipo: 'TLV-STEL', nom: 'Dióxido de azufre', dec: 2 },
    'NO₂': { u: 'ppm', ref: 0.2, tipo: 'TLV-TWA', nom: 'Dióxido de nitrógeno', dec: 2 },
    'Cl₂': { u: 'ppm', ref: 0.1, tipo: 'TLV-TWA', stel: 0.4, nom: 'Cloro', dec: 2 },
    'CO₂': { u: 'ppm', ref: 5000, tipo: 'TLV-TWA', stel: 30000, nom: 'Dióxido de carbono', dec: 0 },
    'COV (PID)': { u: 'ppm', ref: null, tipo: 'Según el compuesto', nom: 'Vapores orgánicos con PID', dec: 1, pid: 1 },
  };
  function calcLD(it) {
    const gd = GAS[it.gas], ls = G.nums(it.l); if (!gd || !ls.length) return null;
    const fr = gd.pid ? nu(it.fr) || 1 : 1, vals = ls.map(x => x * fr), max = Math.max(...vals), prom = vals.reduce((s, x) => s + x, 0) / vals.length;
    const ref = gd.pid ? nu(it.ref) : gd.ref, min = Math.min(...vals);
    let de; if (gd.o2) de = min < 19.5 || max > 23.5 ? 'no' : 'ok';
    else if (isNaN(ref) || ref == null) de = 'ind';
    else de = max > ref ? 'no' : max >= 0.5 * ref ? 'acc' : 'ok';
    return { gd, ls, vals, fr, max, min, prom, ref, de, pct: gd.o2 ? null : max / ref * 100 };
  }
  const DECLD = { ok: 'Bajo la mitad de la referencia', acc: 'Sobre la mitad de la referencia', ind: 'Sin referencia para comparar', no: 'Supera la referencia' };
  G.registrar('LD', {
    etiqueta: 'Gases (lectura directa)', plantilla: 'PLANTILLA_LD', ic: 'gas', color: 'c3', pref: 'L-', unidad: ['punto', 'puntos'], otro: 'Medir otro punto',
    peligro: 'peligro químico por gases y vapores',
    objetivo: 'Tamizaje: identificar con monitor de lectura directa si hay concentraciones de gases o vapores que justifiquen controles inmediatos o un muestreo con método de referencia. Las lecturas no se usan para declarar cumplimiento de un TLV-TWA.',
    equipos: [{ tipo: 'Monitor multigás' }],
    verif: { eq: 'Monitor multigás', modo: 'bump', tit: 'Prueba de gas (bump test)', sub: 'Expón el monitor al gas de prueba: todas las alarmas deben sonar.', u: '', tol: 0, texto: () => 'Cada monitor se probó con gas de prueba (bump test) antes y después de las lecturas.' },
    sello: { ok: ['ok', 'Bajo'], acc: ['bo', 'Sobre la mitad'], ind: ['bo', 'Sin referencia'], no: ['no', 'Supera la referencia'] },
    pasos: [
      { tit: '¿Dónde mides?', sub: 'Lecturas en la zona respiratoria, después de que el número se estabiliza.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES expuesto', ph: 'Ej.: Operario de PTAR', ops: gesOps(['Operario de PTAR', 'Auxiliar de laboratorio', 'Operario de tanques', 'Mantenimiento', 'Bodeguero']) },
        { k: 'lugar', t: 'texto', l: 'Lugar', ph: 'Ej.: cuarto de bombas' },
        { k: 'act', t: 'texto', l: 'Actividad durante la lectura', ph: 'Ej.: apertura de tanque' },
        { k: 'gas', t: 'chips', l: 'Gas medido', ops: Object.keys(GAS) },
        { k: 'comp', t: 'texto', l: 'Compuesto dominante', ph: 'Ej.: etanol', si: it => it.gas === 'COV (PID)' },
        { k: 'fr', t: 'num', l: 'Factor de respuesta del PID', ph: '12', mitad: 1, si: it => it.gas === 'COV (PID)', ayuda: 'De la nota técnica del fabricante, para la lámpara usada.' },
        { k: 'ref', t: 'num', l: 'Valor de referencia del compuesto', u: 'ppm', mitad: 1, si: it => it.gas === 'COV (PID)', opc: 1 }] },
      { tit: 'Lecturas', sub: 'Mínimo 5. Si tomas más, toca + (hasta 10).', campos: [
        { k: 'eq', t: 'eq', l: 'Monitor', tipo: 'Monitor multigás' },
        { k: 'hora', t: 'hora', l: 'Hora' },
        { k: 'l', t: 'nums', l: 'Lecturas estables', n: 5, max: 10, min: 5, u: it => it.gas === 'COV (PID)' ? 'ppm de isobutileno' : (GAS[it.gas] || {}).u || '', ph: '0' },
        { k: 'fotos', t: 'foto', l: 'Foto del punto', max: 2 }] },
    ],
    obs: { 'Espacio confinado': ['Controles administrativos', 'tratar el lugar como espacio confinado: permiso de trabajo, medición antes de entrar y durante la tarea, vigía y rescate (Resolución 491 de 2020).', 'Alta'],
      'Sin ventilación': ['Controles de ingeniería', 'instalar ventilación forzada o extracción en el punto antes de que entre personal.', 'Alta'],
      'Olor fuerte': ['Controles administrativos', 'identificar la fuente del olor y hacer muestreo con método de referencia.', 'Media'],
      'Sin monitor personal': ['Elementos de protección personal', 'entregar monitor personal de gases con alarma a quienes entran al área.', 'Alta'],
      'Fuga visible': ['Controles de ingeniería', 'reparar la fuga y verificar la hermeticidad de la línea o el tanque.', 'Alta'] },
    cond: ['El proceso no estaba normal', 'Faltó medir algún punto', 'Hubo viento fuerte'],
    gen: ['Promedio y máximo de las lecturas', 'Comparación con la referencia de cada gas'],
    listo: it => !!calcLD(it) && G.nums(it.l).length >= 5,
    calc(it) { const r = calcLD(it); if (!r) return { de: 'ind', titulo: 'Sin datos' }; const g = r.gd;
      return Object.assign(r, { v: g.o2 ? r.min : r.max, u: g.u, dec: g.dec, titulo: g.o2 ? `Oxígeno mínimo en ${it.cod}` : `Lectura máxima de ${it.gas === 'COV (PID)' ? esc(it.comp || 'COV') : it.gas}`,
        lim: g.o2 ? 'Rango seguro 19,5 % a 23,5 %' : r.ref ? `Referencia ${num(r.ref, g.dec)} ${g.u} (${g.tipo})` : 'Escribe el valor de referencia del compuesto para comparar',
        kpis: [[num(r.prom, g.dec), 'Promedio'], [num(r.min, g.dec), 'Mínimo'], [String(r.vals.length), 'Lecturas']] }); },
    sub: (it, r) => `${esc(it.lugar || '')} · ${it.gas || ''}${r ? ` · máx. ${num(r.max, r.gd.dec)} ${r.gd.u}` : ''}`,
    informe({ d, o, R, G: Gs }) {
      const gases = [...new Set(R.map(r => r.it.gas))], recs = [];
      R.forEach(r => { const nom = `${r.it.cod} · ${esc(r.it.lugar)}`;
        if (r.de === 'no') recs.push(['Controles de ingeniería', `${nom}: ${r.gd.o2 ? `oxígeno de ${num(r.min, 1)} % fuera del rango seguro; no entrar sin ventilar y sin equipo de respiración autónomo` : `la lectura máxima (${num(r.max, r.gd.dec)} ${r.gd.u}) supera la referencia; controlar la fuente y ventilar antes de permitir la tarea`}.`, 'Alta']);
        if (r.de === 'no' || r.de === 'acc') recs.push(['Controles administrativos', `${nom}: hacer muestreo personal con método de referencia para evaluar la exposición en la jornada.`, 'Media']);
        if (r.de === 'ind') recs.push(['Controles administrativos', `${nom}: definir el compuesto dominante y su valor de referencia; muestrear con método de referencia.`, 'Media']); });
      G.recsObs(recs, R, this);
      const pid = R.find(r => r.gd.pid), ej = R[0];
      const redLD = { unidad: ['lectura de gas', 'lecturas de gas'], que: 'la lectura máxima frente a la referencia', u: '%', dec: 0, desde: 0, hasta: Math.max(120, Math.ceil(Math.max(0, ...R.filter(r => r.pct != null && isFinite(r.pct)).map(r => r.pct)) / 20) * 20 + 10),
        filas: R.map(r => r.gd.o2 ? ({ cod: r.it.cod, nombre: `${r.gd.nom} · ${r.it.lugar}`, v: r.min, lim: 19.5, de: r.de, rs: [r], noGraf: 1, txtV: `entre ${num(r.min, 1)} % y ${num(r.max, 1)} % de oxígeno`,
            mas: r.de === 'no' ? (r.min < 19.5 ? 'Con menos de 19,5 % de oxígeno la atmósfera es deficiente y nadie debe entrar sin equipo de respiración con suministro de aire.' : 'Con más de 23,5 % de oxígeno hay riesgo de incendio.') : '' })
          : ({ cod: r.it.cod, corto: `${r.it.gas === 'COV (PID)' ? (r.it.comp || 'COV') : r.it.gas} · ${r.it.lugar}`, nombre: `${r.it.gas === 'COV (PID)' ? (r.it.comp || 'COV') : r.gd.nom} · ${r.it.lugar}`, v: r.pct ?? NaN, lim: 100, acc: 50, de: r.de, rs: [r],
            etiq: r.pct != null && isFinite(r.pct) ? `${num(r.pct, 0)} %` : `${num(r.max, r.gd.dec)} ${r.gd.u}`,
            txtV: `${num(r.max, r.gd.dec)} ${r.gd.u}${r.pct != null && isFinite(r.pct) ? ` (${num(r.pct, 0)} % de la referencia)` : ''}`, txtLim: isFinite(r.ref) && r.ref ? `${num(r.ref, r.gd.dec)} ${r.gd.u}` : 'sin referencia',
            dato: `El promedio de las ${r.vals.length} lecturas fue ${num(r.prom, r.gd.dec)} ${r.gd.u}${isFinite(r.ref) && r.ref ? ` y la referencia usada es el ${r.gd.tipo}` : ''}.`,
            mas: r.de === 'ind' ? 'Para este compuesto no se registró un valor de referencia, así que la lectura orienta pero no permite concluir.' : '' })),
        titulo: '¿Qué tan cerca de la referencia está cada gas?', ejeNom: '% de la referencia', limNom: 'Referencia (100 %)', accNom: 'Mitad de la referencia',
        como: 'cada barra es la lectura más alta del gas como porcentaje de su referencia. Si pasa la raya negra, se supera la referencia; desde la punteada (50 %) conviene controlar y repetir. El oxígeno no aparece aquí porque se evalúa como rango seguro (entre 19,5 % y 23,5 %).',
        txt: { no: n => `${n} ${n === 1 ? 'supera' : 'superan'} la referencia`, ind: n => `${n} ${n === 1 ? 'no tiene' : 'no tienen'} un valor de referencia para comparar`, acc: n => `${n} ${n === 1 ? 'pasa' : 'pasan'} de la mitad de la referencia`, ok: n => `${n} ${n === 1 ? 'está' : 'están'} por debajo de la mitad de la referencia` },
        est: { acc: ', por encima de la mitad de la referencia', ind: ', sin referencia para comparar', no: ', por encima de la referencia' }, okTxt: 'está por debajo de la mitad de la referencia',
        uno: { acc: 'pasa de la mitad de la referencia', ok: 'está por debajo de la mitad de la referencia', ind: 'no tiene referencia para comparar' },
        etiq: { ok: 'Menos de la mitad de la referencia', acc: 'Más de la mitad de la referencia', ind: 'Sin referencia', no: 'Supera la referencia' },
        sinCausa: 'En campo no se marcó ninguna condición especial, así que la concentración viene del proceso normal: hay que ventilar o controlar la fuente.',
        extra: ['Son lecturas de tamizaje: muestran la condición del momento y orientan el control, pero no reemplazan una evaluación de exposición de la jornada.'],
        notas: ['Las conclusiones aplican solo a los puntos, la fecha y las condiciones medidos.'] };
      return { recs, red: redLD, filasGes: G.filasGes(Gs, r => `${r.it.lugar}: ${r.it.act || ''}`),
        concl: R.map(r => `${r.it.cod} (${esc(r.it.lugar)}), ${r.it.gas === 'COV (PID)' ? esc(r.it.comp || 'COV') : r.gd.nom}: ${r.gd.o2 ? `mínimo ${num(r.min, 1)} %, máximo ${num(r.max, 1)} %` : `promedio ${num(r.prom, r.gd.dec)} ${r.gd.u}, máximo ${num(r.max, r.gd.dec)} ${r.gd.u}`}. ${r.de === 'no' ? '<b>Supera la referencia.</b>' : DECLD[r.de] + '.'}`)
          .concat(['Son lecturas de tamizaje: no reemplazan el muestreo personal con método de referencia ni declaran cumplimiento de un TLV-TWA.']),
        limit: ['Lecturas instantáneas en un solo día; no representan la jornada completa.'].concat(pid ? ['El PID responde a casi todos los compuestos orgánicos; la lectura con factor de respuesta solo es válida para el compuesto dominante.'] : []),
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${R.length}</b><span>${R.length === 1 ? 'punto' : 'puntos'} de lectura directa · ${gases.join(', ')}</span></div><div class="dato"><b>${R.filter(r => r.de === 'no').length}</b><span>puntos que superan la referencia</span></div><div class="dato"><b>Tamizaje</b><span>orienta controles y muestreos; no declara cumplimiento</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay puntos con lecturas por encima de la referencia</b>: se requieren controles antes de seguir con la tarea.' : 'Ninguna lectura superó la referencia del gas medido.'} Las lecturas directas sirven para decidir si hace falta un muestreo con método de referencia.</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'punto', 'puntos')} de lectura directa el ${d.fecha}, en ${esc(o.sede.toLowerCase())}: ${gases.join(', ')}.</p>`,
          CRITERIOS: tabla(['Gas', 'Referencia', 'Tipo', 'TLV-STEL', 'Fuente'], gases.map(k => { const g = GAS[k], r = R.find(x => x.it.gas === k);
              return [g.pid ? `${esc(r.it.comp || 'Compuesto dominante')} (PID)` : `${g.nom} (${k})`, g.o2 ? '19,5 % a 23,5 %' : g.pid ? (isNaN(r.ref) ? pend('valor de referencia del compuesto') : `${num(r.ref, 0)} ppm`) : `${num(g.ref, g.dec)} ${g.u}`, g.tipo, g.stel ? `${num(g.stel, g.dec)} ${g.u}` : '—', g.o2 || k === 'LIE' ? 'Resolución 491 de 2020' : 'ACGIH 2026']; }),
              'Valores de referencia', 'ACGIH 2026; Resolución 491 de 2020. Verificar en la edición vigente.')
            + '<p>Los puntos de alarma del equipo son configurables y no son valores límite de higiene.</p>',
          METODO: `<p><b>Método.</b> Monitor de lectura directa con sensores electroquímicos, catalíticos o PID. Se registra cada lectura después de que se estabiliza (tiempo mayor que t90 del sensor, más el retardo de la manguera), en la zona respiratoria. ${R.map(r => `${r.it.cod}: ${r.vals.length} lecturas a las ${r.it.hora || '—'}`).join('; ')}.</p>`
            + (pid ? G.h4(1, 'Configuración del PID') + tabla(['Parámetro', 'Valor'], [['Gas de calibración', 'Isobutileno'], ['Compuesto de interés', esc(pid.it.comp || '—')], ['Factor de respuesta', num(pid.fr, 1)]], 'Configuración del sensor PID', 'Manual y nota técnica del fabricante')
              + '<p>Sensibilidades cruzadas: el PID responde a casi todos los compuestos orgánicos del área. Si hay varios, la lectura es una suma no selectiva.</p>' : ''),
          RESULTADOS: tabla(['Punto', 'GES', 'Lugar', 'Gas', 'Lecturas', 'Mínimo', 'Promedio', 'Máximo', 'Referencia', 'Resultado'],
            R.map(r => [r.it.cod, r.g, esc(r.it.lugar), r.it.gas === 'COV (PID)' ? esc(r.it.comp || 'COV') : r.it.gas, r.vals.map(x => num(x, r.gd.dec)).join('; '), num(r.min, r.gd.dec), num(r.prom, r.gd.dec), num(r.max, r.gd.dec) + NB + r.gd.u, r.gd.o2 ? '19,5–23,5 %' : isNaN(r.ref) || r.ref == null ? '—' : num(r.ref, r.gd.dec) + NB + r.gd.u, r.de === 'no' ? '<b>Supera</b>' : DECLD[r.de]]),
            `Lecturas por punto, ${d.fecha}`, 'Monitor multigás; registro de campo Conhintec'),
          GRAFICAS: R.some(r => r.pct != null && isFinite(r.pct)) ? G.barrasG(R.filter(r => r.pct != null && isFinite(r.pct)).map(r => [r.it.cod, r.pct, 0, `${num(r.max, r.gd.dec)} ${r.gd.u}`, `${r.it.cod} · ${esc(r.it.lugar)} · ${r.it.gas}`]), [[100, 'Referencia (100 %)'], [50, 'Mitad']], '%', 'Lectura máxima como porcentaje de la referencia', 'Tabla de resultados', { tipo: 'max', accion: 50, dec: 0 }) : '<p>No hay gases con referencia para graficar.</p>',
          CALCULO: (pid ? ec('C<sub>compuesto</sub> = C<sub>isobutileno</sub> × FR', ['C, concentración (ppm)', 'FR, factor de respuesta del compuesto para la lámpara usada']) : '')
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> Promedio = (${ej.ls.map(x => num(x, ej.gd.dec)).join(' + ')}) / ${ej.ls.length} = ${num(ej.prom / ej.fr, ej.gd.dec)}${ej.gd.pid ? ` ppm de isobutileno; como ${esc(ej.it.comp || 'compuesto')}: × ${num(ej.fr, 1)} = ${num(ej.prom, 1)} ppm` : ' ' + ej.gd.u}.</p>`,
          INCERT: `<p>${pid ? 'Para un PID con factor de respuesta, la incertidumbre es alta (del orden de ±25 % a ±50 %) por la exactitud del sensor y la variación del factor. ' : ''}Los sensores electroquímicos tienen una exactitud típica de ±5 % de la lectura o ±1 dígito. Por eso el resultado sirve como tamizaje.</p>`,
          ESTADISTICA: '<p>No se aplica estadística de exposición: son lecturas de tamizaje, no muestras de exposición.</p>',
          PERIOD: '<p>Medir siempre antes de entrar a espacios confinados. Repetir el tamizaje si cambia el proceso o los productos.</p>',
          MEDIC: `<p>${R.some(r => r.de === 'no') ? 'Hacer seguimiento médico a quienes trabajan en los puntos que superaron la referencia.' : 'No se requiere biomonitoreo por las concentraciones encontradas.'}</p>`,
        } };
    },
  });

  /* ================= 10 · CALIDAD DE AIRE INTERIOR ================= */
  function calcCA(it) {
    const prom = nu(it.co2p), mx = nu(it.co2m), ext = nu(it.ext) || 420, n = nu(it.ocup), T = nu(it.T), hr = nu(it.hr); if (isNaN(prom) || isNaN(mx)) return null;
    const dC = prom - ext, q = n > 0 && dC > 0 ? n * 0.0052 / (dC * 1e-6) : NaN, qp = q / n, pm = nu(it.pm);
    const al = []; if (!isNaN(T) && (T < 23 || T > 26)) al.push('temperatura'); if (!isNaN(hr) && (hr < 30 || hr > 60)) al.push('humedad'); if (pm > 15) al.push('PM2,5');
    const de = mx > 1000 || dC > 700 ? 'no' : al.length ? 'acc' : 'ok';
    return { prom, mx, mn: nu(it.co2n), ext, n, dC, q, qp, T, hr, pm, al, de };
  }
  G.registrar('CA', {
    etiqueta: 'Calidad de aire', plantilla: 'PLANTILLA_CA', ic: 'aire', color: 'c3', pref: 'R-', unidad: ['recinto', 'recintos'], otro: 'Instalar en otro recinto',
    peligro: 'peligro por calidad de aire interior',
    objetivo: 'Evaluar la ventilación y la calidad de aire interior de los recintos con indicadores (CO₂, temperatura, humedad y partículas) y orientar mejoras.',
    equipos: [{ tipo: 'Monitor de calidad de aire', multi: 1, pl: 'Monitores de calidad de aire' }],
    verif: { eq: 'Monitor de calidad de aire', u: 'ppm', ph: '420', tol: 50, dec: 0, tit: 'Lectura en aire exterior', sub: 'Pon cada monitor afuera 5 minutos y escribe el CO₂. Sirve de referencia y de verificación.',
      texto: () => 'Cada monitor se verificó leyendo el CO₂ del aire exterior al inicio y al final de la jornada.' },
    enCurso: ['monitor registrando', 'monitores registrando'], ayudaLista: 'Al final de la jornada toca cada recinto para retirar el monitor y escribir los valores.', retirar: 'Retirar',
    verbo1: 'Instaló el monitor en', verbo2: 'Retiró el monitor de', etiLista: 'Recintos de la visita', kpiOk: 'Bien ventilados', kpiNo: 'Con problemas',
    sello: { ok: ['ok', 'Ventilación adecuada'], acc: ['bo', 'Fuera de confort'], no: ['no', 'Ventilación insuficiente'] },
    pasos: [
      { tit: '¿Qué recinto?', sub: 'Monitor a 1,1 m de altura, lejos de ventanas, puertas y salidas de aire.', campos: [
        { k: 'ges', t: 'texto', l: 'Personal del recinto', ph: 'Ej.: Personal administrativo', ops: gesOps(['Personal administrativo', 'Call center', 'Sala de reuniones', 'Recepción']) },
        { k: 'lugar', t: 'texto', l: 'Recinto', ph: 'Ej.: oficina contabilidad piso 2' },
        { k: 'ocup', t: 'num', l: 'Personas en el recinto', ph: '12', mitad: 1 },
        { k: 'area', t: 'num', l: 'Área aproximada', u: 'm²', opc: 1, mitad: 1 },
        { k: 'vent', t: 'chips', l: 'Ventilación', ops: ['Aire acondicionado', 'Ventilación mecánica', 'Ventanas', 'Ninguna'] },
        { k: 'mon', t: 'eq', l: 'Monitor', tipo: 'Monitor de calidad de aire' },
        { k: 'ini', t: 'hora', l: 'Hora de instalación' },
        { k: 'fotos', t: 'foto', l: 'Foto del montaje', max: 2 }], boton: 'Ya está registrando' },
      { retiro: 1, tit: t => `Retira el monitor de <span class="nw">${t.cod}</span>`, sub: 'Escribe los valores del registro de la jornada.', campos: [
        { k: 'hfin', t: 'hora', l: 'Hora de retiro' },
        { k: 'co2n', t: 'num', l: 'CO₂ mínimo', u: 'ppm', mitad: 1, opc: 1 },
        { k: 'co2p', t: 'num', l: 'CO₂ promedio', u: 'ppm', mitad: 1 },
        { k: 'co2m', t: 'num', l: 'CO₂ máximo', u: 'ppm', mitad: 1 },
        { k: 'ext', t: 'num', l: 'CO₂ exterior', u: 'ppm', mitad: 1, def: '420' },
        { k: 'T', t: 'num', l: 'Temperatura promedio', u: '°C', mitad: 1 },
        { k: 'hr', t: 'num', l: 'Humedad promedio', u: '%', mitad: 1 },
        { k: 'pm', t: 'num', l: 'PM2,5 promedio', u: 'µg/m³', opc: 1 }] },
    ],
    obs: { 'Rejillas tapadas': ['Controles de ingeniería', 'destapar las rejillas de suministro y retorno de aire.', 'Media'],
      'Sin aire exterior': ['Controles de ingeniería', 'ajustar el sistema de ventilación para que entre aire exterior (8 a 10 L/s por persona).', 'Alta'],
      'Muchas personas': ['Controles administrativos', 'reducir la ocupación del recinto o redistribuir puestos.', 'Media'],
      'Humedad o moho': ['Controles de ingeniería', 'corregir filtraciones y limpiar el moho; mantener la humedad entre 30 % y 60 %.', 'Alta'],
      'Quejas de calor o cansancio': ['Controles administrativos', 'registrar las quejas y revisar la temperatura y la ventilación del recinto.', 'Media'] },
    cond: ['Hubo menos personas de lo normal', 'El aire acondicionado estaba apagado', 'Faltó medir algún recinto'],
    gen: ['Diferencia de CO₂ con el exterior', 'Aire exterior estimado por persona'],
    listo: it => !!calcCA(it),
    calc(it) { const r = calcCA(it); if (!r) return { de: 'pend', titulo: 'Registrando', vacio: 'Registrando' };
      return Object.assign(r, { v: r.mx, u: 'ppm', dec: 0, titulo: `CO₂ máximo en ${it.cod}`, lim: `Referencia: 1 000 ppm o 700 ppm sobre el exterior${r.al.length ? ` · fuera de confort: ${r.al.join(', ')}` : ''}`,
        kpis: [[num(r.dC, 0), 'Sobre exterior (ppm)'], [isNaN(r.qp) ? '—' : num(r.qp, 1), 'L/s por persona'], [isNaN(r.T) ? '—' : num(r.T, 1) + ' °C', 'Temperatura']] }); },
    sub: (it, r) => `${esc(it.lugar || '')} · ${r ? `CO₂ máx. ${num(r.mx, 0)} ppm` : it.ini ? 'desde las ' + it.ini : 'sin terminar'}`,
    informe({ d, o, R, G: Gs }) {
      const recs = [], ej = R[0];
      R.forEach(r => { const nom = `${r.it.cod} (${esc(r.it.lugar)})`;
        if (r.de === 'no') recs.push(['Controles de ingeniería', `${nom}: CO₂ hasta ${num(r.mx, 0)} ppm${isNaN(r.qp) ? '' : `, unos ${num(r.qp, 1)} L/s de aire exterior por persona`}; aumentar el aire exterior a 8 a 10 L/s por persona.`, 'Alta']);
        if (r.al.includes('temperatura')) recs.push(['Controles de ingeniería', `${nom}: temperatura de ${num(r.T, 1)} °C fuera del rango de confort (23 °C a 26 °C); ajustar la climatización.`, 'Media']);
        if (r.al.includes('humedad')) recs.push(['Controles de ingeniería', `${nom}: humedad de ${num(r.hr, 0)} % fuera del rango 30 % a 60 %.`, 'Media']);
        if (r.al.includes('PM2,5')) recs.push(['Controles de ingeniería', `${nom}: PM2,5 de ${num(r.pm, 0)} µg/m³ sobre la guía de la OMS (15 µg/m³); revisar filtros y fuentes.`, 'Media']); });
      G.recsObs(recs, R, this);
      const redCA = { unidad: ['recinto', 'recintos'], que: 'el CO₂ máximo', u: 'ppm', dec: 0, desde: 0, hasta: Math.max(1400, Math.ceil(Math.max(...R.map(r => r.mx)) / 200) * 200 + 100),
        filas: R.map(r => ({ cod: r.it.cod, nombre: r.it.lugar, v: r.mx, lim: 1000, de: r.de, rs: [r],
          dato: `El promedio fue ${num(r.prom, 0)} ppm, ${num(r.dC, 0)} ppm por encima del aire exterior${r.n ? `, con ${num(r.n, 0)} personas` : ''}${isFinite(r.qp) ? `; eso equivale a unos ${num(r.qp, 1)} L/s de aire fresco por persona` : ''}.`,
          mas: r.al.length ? `${window.RED.cap(window.RED.lista(r.al.map(x => ({ temperatura: 'la temperatura', humedad: 'la humedad', 'PM2,5': 'las partículas finas (PM2,5)' })[x] || x)))} ${r.al.length === 1 ? 'quedó' : 'quedaron'} fuera del rango de confort${!isNaN(r.T) ? ` (temperatura ${num(r.T, 1)} °C` : ''}${!isNaN(r.hr) ? `${!isNaN(r.T) ? ', ' : ' ('}humedad ${num(r.hr, 0)} %` : ''}${!isNaN(r.T) || !isNaN(r.hr) ? ')' : ''}.` : '' })),
        titulo: '¿Le entra suficiente aire fresco a cada recinto?', ejeNom: 'CO₂ máximo en ppm', limNom: 'Referencia 1 000 ppm',
        como: 'el CO₂ lo exhalamos las personas: si se acumula, el recinto no está renovando bien el aire. Cada barra es el valor más alto del día; si pasa la raya de 1 000 ppm, la ventilación no alcanza para la gente que hay.',
        txt: { no: n => `${n} ${n === 1 ? 'tiene' : 'tienen'} ventilación insuficiente`, acc: n => `${n} ${n === 1 ? 'tiene' : 'tienen'} buena ventilación pero temperatura, humedad o partículas fuera de confort`, ok: n => `${n} ${n === 1 ? 'está bien ventilado' : 'están bien ventilados'} y en confort` },
        est: { no: ', por encima de la referencia', acc: ', con buena ventilación pero fuera de confort' }, okTxt: 'está bien ventilado',
        uno: { no: 'la ventilación no alcanza', acc: 'la ventilación alcanza pero el confort no', ok: 'la ventilación alcanza' },
        etiq: { ok: 'Ventilación adecuada', acc: 'Ventilación bien, confort por fuera', no: 'Ventilación insuficiente' },
        sinCausa: 'En campo no se marcó ninguna falla en rejillas ni en la toma de aire, así que el problema está en el caudal del sistema frente a la ocupación.',
        notas: ['Las conclusiones aplican solo a los recintos, la fecha y la ocupación medidos.'] };
      return { recs, red: redCA, filasGes: G.filasGes(Gs, r => r.it.lugar),
        concl: R.map(r => `${r.it.cod} (${esc(r.it.lugar)}): CO₂ promedio ${num(r.prom, 0)} ppm y máximo ${num(r.mx, 0)} ppm (${num(r.dC, 0)} ppm sobre el exterior). ${r.de === 'no' ? '<b>Ventilación insuficiente.</b>' : 'Ventilación adecuada según el CO₂.'}${r.al.length ? ` Fuera de confort: ${r.al.join(', ')}.` : ''}`)
          .concat(['El CO₂ en oficinas es un indicador de ventilación, no un contaminante a esos niveles: el valor límite laboral es 5 000 ppm.']),
        limit: ['Los sensores son de tamizaje: no reemplazan métodos de referencia para formaldehído o compuestos orgánicos.', 'Una jornada por recinto.'],
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${num(Math.max(...R.map(r => r.mx)), 0)} ppm</b><span>CO₂ máximo de la visita</span></div><div class="dato"><b>${R.filter(r => r.de === 'no').length} de ${R.length}</b><span>recintos con ventilación insuficiente</span></div><div class="dato"><b>${num(R[0].ext, 0)} ppm</b><span>CO₂ exterior de referencia</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay recintos con poca entrada de aire exterior</b>: el CO₂ sube por encima de la referencia con la ocupación normal.' : 'La ventilación de los recintos evaluados es adecuada según el CO₂.'}</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'recinto', 'recintos')} con registro continuo el ${d.fecha}, en ${esc(o.sede.toLowerCase())}.</p>`,
          METODO: `<p>Registro continuo con monitores de sensores (lectura directa) ubicados a 1,1 m de altura, lejos de ventanas, puertas y salidas de aire, durante la jornada con ocupación normal. Se mide también el CO₂ exterior como referencia: ${num(R[0].ext, 0)} ppm. Ocupación: ${R.map(r => `${r.it.cod} ${isNaN(r.n) ? '—' : num(r.n, 0)} personas, de ${r.it.ini || '—'} a ${r.it.hfin || '—'}`).join('; ')}.</p><p>Los sensores de este tipo son de tamizaje: no reemplazan métodos de referencia para formaldehído o compuestos orgánicos.</p>`,
          RESULTADOS: tabla(['Recinto', 'Lugar', 'Ventilación', 'Personas', 'CO₂ mín.', 'CO₂ prom.', 'CO₂ máx.', 'Sobre exterior', 'T (°C)', 'HR (%)', 'PM2,5', 'Resultado'],
            R.map(r => [r.it.cod, esc(r.it.lugar), esc(r.it.vent || '—'), isNaN(r.n) ? '—' : num(r.n, 0), isNaN(r.mn) ? '—' : num(r.mn, 0), num(r.prom, 0), num(r.mx, 0), num(r.dC, 0), isNaN(r.T) ? '—' : num(r.T, 1), isNaN(r.hr) ? '—' : num(r.hr, 0), isNaN(r.pm) ? '—' : num(r.pm, 0), r.de === 'no' ? '<b>Ventilación insuficiente</b>' : r.de === 'acc' ? 'Fuera de confort' : 'Adecuado']),
            `Resultados por recinto, ${d.fecha} (CO₂ en ppm)`, 'Monitores de calidad de aire; registro de campo Conhintec'),
          GRAFICAS: G.barrasG(R.map(r => [r.it.cod, r.mx, 0, `${num(r.mx, 0)} ppm`, `${r.it.cod} · ${esc(r.it.lugar)}`]), [[1000, 'Referencia 1 000 ppm']], 'ppm', 'CO₂ máximo por recinto', 'Tabla de resultados', { tipo: 'max', dec: 0, desde: 300, hasta: Math.max(1400, Math.ceil(Math.max(...R.map(r => r.mx)) / 100) * 100 + 200) }),
          CALCULO: ec('Q<sub>ext</sub> ≈ N × G / (C<sub>int</sub> − C<sub>ext</sub>)', ['Qext, caudal de aire exterior (L/s)', 'N, ocupantes', 'G, generación de CO₂ por persona en oficina ≈ 0,0052 L/s', 'Cint y Cext, CO₂ interior y exterior en fracción (ppm × 10⁻⁶)'])
            + (isNaN(ej.q) ? '' : `<p><b>Ejemplo, ${ej.it.cod}.</b> Con ${num(ej.n, 0)} ocupantes y CO₂ exterior de ${num(ej.ext, 0)} ppm: Q<sub>ext</sub> ≈ ${num(ej.n, 0)} × 0,0052 / ((${num(ej.prom, 0)} − ${num(ej.ext, 0)}) × 10⁻⁶) ≈ ${num(ej.q, 0)} L/s, es decir, unos ${num(ej.qp, 1)} L/s por persona, frente a los 8 L/s a 10 L/s por persona que suelen recomendarse para oficinas.</p>`),
          INCERT: `<p>Exactitud típica de sensores NDIR de CO₂: ±(50 ppm + 3 % de la lectura). Con ${num(ej.mx, 0)} ppm, U ≈ ±${num(50 + 0.03 * ej.mx, 0)} ppm.</p>`,
          ESTADISTICA: '<p>No es una evaluación de exposición a un agente con valor límite; se analiza por recinto con mínimo, promedio y máximo.</p>',
          PERIOD: `<p>${R.some(r => r.de === 'no') ? 'Repetir después de ajustar la ventilación.' : 'Repetir cuando cambie la ocupación o el sistema de ventilación.'}</p>`,
          MEDIC: '<p>Registrar en los exámenes periódicos síntomas relacionados con el edificio (cefalea, irritación, somnolencia).</p>',
        } };
    },
  });

  /* ================= 11 · TERMOGRAFÍA DE TAMIZAJE ================= */
  function calcTG(it) {
    const n = nu(it.pers), al = nu(it.alert), cn = nu(it.cnL), cs = nu(it.cnC) || 35; if (isNaN(n) || isNaN(al) || isNaN(cn) || n <= 0) return null;
    const dcn = Math.abs(cn - cs), conf = nu(it.conf) || 0, rem = nu(it.rem) || 0;
    return { n, al, pct: al / n * 100, cn, cs, dcn, conf, rem, umbral: nu(it.umbral) || 37.5, de: dcn > 0.5 ? 'no' : 'ok' };
  }
  G.registrar('TG', {
    etiqueta: 'Termografía', plantilla: 'PLANTILLA_TG', ic: 'termo', color: 'c4', pref: 'J-', unidad: ['jornada de tamizaje', 'jornadas de tamizaje'], otro: 'Registrar otra jornada', ges: false, kpiOk: 'Válidas', kpiNo: 'Con falla',
    peligro: 'riesgo biológico (control de ingreso por temperatura)',
    objetivo: 'Detectar en el ingreso a personas con temperatura cutánea elevada para remitirlas a confirmación con termómetro clínico. Es un tamizaje, no un diagnóstico.',
    equipos: [{ tipo: 'Cámara termográfica' }, { tipo: 'Cuerpo negro' }],
    sello: { ok: ['ok', 'Tamizaje válido'], no: ['no', 'Cuerpo negro fuera de tolerancia'] },
    pasos: [
      { tit: '¿Qué punto de ingreso?', sub: 'Lectura en el canto interno del ojo, con el cuerpo negro en el campo de visión.', campos: [
        { k: 'ges', t: 'texto', l: 'Población', def: 'Personal que ingresa', si: () => false },
        { k: 'punto', t: 'texto', l: 'Punto de ingreso', ph: 'Ej.: portería principal' },
        { k: 'fecha', t: 'fecha', l: 'Fecha', def: a => a.fecha, mitad: 1 },
        { k: 'turno', t: 'chips', l: 'Turno', ops: ['Mañana', 'Tarde', 'Noche'] },
        { k: 'umbral', t: 'num', l: 'Umbral de alerta', u: '°C', def: '37,5', ayuda: 'Ajustado según el fabricante de la cámara.' },
        { k: 'Ta', t: 'num', l: 'Temperatura del punto', u: '°C', mitad: 1 },
        { k: 'Hr', t: 'num', l: 'Humedad del punto', u: '%', mitad: 1, opc: 1 }] },
      { tit: 'Resultados del turno', campos: [
        { k: 'cnC', t: 'num', l: 'Cuerpo negro: consigna', u: '°C', def: '35,0', mitad: 1 },
        { k: 'cnL', t: 'num', l: 'Cuerpo negro: lectura de la cámara', u: '°C', mitad: 1 },
        { k: 'pers', t: 'num', l: 'Personas tamizadas', ph: '250' },
        { k: 'alert', t: 'num', l: 'Alertas sobre el umbral', ph: '0', mitad: 1 },
        { k: 'conf', t: 'num', l: 'Confirmadas con termómetro', ph: '0', mitad: 1 },
        { k: 'rem', t: 'num', l: 'Remitidas a salud', ph: '0', opc: 1 },
        { k: 'fotos', t: 'foto', l: 'Foto del montaje (sin rostros)', max: 2 }] },
    ],
    obs: { 'Corriente de aire o sol': ['Controles de ingeniería', 'reubicar el punto lejos de corrientes de aire y sol directo.', 'Media'],
      'Personas sin esperar 2 minutos': ['Controles administrativos', 'hacer que las personas esperen al menos 2 minutos en el área antes de la lectura.', 'Media'],
      'Lentes o gorra': ['Controles administrativos', 'pedir retirar lentes y gorras antes de la lectura.', 'Baja'],
      'Sin termómetro clínico': ['Controles administrativos', 'tener termómetro clínico en el punto para confirmar cada alerta.', 'Alta'] },
    cond: ['Hubo menos ingreso de lo normal', 'La cámara se reinició', 'Faltó algún turno'],
    gen: ['Proporción de alertas por jornada', 'Verificación con el cuerpo negro'],
    listo: it => !!calcTG(it),
    calc(it) { const r = calcTG(it); if (!r) return { de: 'ind', titulo: 'Sin datos' };
      return Object.assign(r, { v: r.pct, u: '%', dec: 1, titulo: `Alertas en ${it.cod}`, lim: `Cuerpo negro: lectura ${num(r.cn, 1)} °C frente a ${num(r.cs, 1)} °C (diferencia ${num(r.dcn, 1)} °C; máximo 0,5)`,
        kpis: [[num(r.n, 0), 'Tamizadas'], [num(r.al, 0), 'Alertas'], [num(r.conf, 0), 'Confirmadas']] }); },
    sub: (it, r) => `${esc(it.punto || '')} · ${it.turno || ''}${r ? ` · ${num(r.al, 0)} de ${num(r.n, 0)}` : ''}`,
    informe({ d, o, R }) {
      const recs = [], tot = R.reduce((s, r) => s + r.n, 0), al = R.reduce((s, r) => s + r.al, 0), conf = R.reduce((s, r) => s + r.conf, 0), mal = R.filter(r => r.de === 'no');
      if (mal.length) recs.push(['Controles administrativos', `Ajustar o recalibrar la cámara y protegerla del sol y las corrientes de aire; en ${mal.map(r => r.it.cod).join(', ')} la lectura del cuerpo negro difirió más de 0,5 °C y esas lecturas no son confiables.`, 'Alta']);
      if (R.some(r => r.al > r.conf)) recs.push(['Controles administrativos', 'Confirmar siempre cada alerta con termómetro clínico antes de cualquier decisión sobre la persona.', 'Media']);
      G.recsObs(recs, R, this, r => `${r.it.cod} · ${esc(r.it.punto)}`);
      const umb = [...new Set(R.map(r => num(r.umbral, 1)))].join(' / ');
      const redTG = { unidad: ['jornada', 'jornadas'], que: 'la diferencia de la cámara con el cuerpo negro', u: '°C', dec: 1, desde: 0, hasta: Math.max(1, Math.max(...R.map(r => r.dcn)) * 1.3),
        filas: R.map(r => ({ cod: r.it.cod, corto: r.it.turno || r.it.punto, nombre: `${r.it.punto || ''}${r.it.turno ? ' · ' + r.it.turno.toLowerCase() : ''}`, v: r.dcn, lim: 0.5, de: r.de, rs: [r],
          dato: `Se tamizaron ${num(r.n, 0)} personas, con ${num(r.al, 0)} ${r.al === 1 ? 'alerta' : 'alertas'} (${num(r.pct, 1)} %) y ${num(r.conf, 0)} ${r.conf === 1 ? 'confirmada' : 'confirmadas'} con termómetro clínico.` })),
        titulo: '¿La cámara midió bien en cada jornada?', ejeNom: 'Diferencia con el cuerpo negro en °C', limNom: 'Tolerancia 0,5 °C',
        como: 'antes de cada jornada la cámara mide una fuente de temperatura conocida (cuerpo negro). Cada barra es cuánto se equivocó; si pasa la raya de 0,5 °C, las lecturas de esa jornada no son confiables.',
        txt: { no: n => `en ${n} la cámara se salió de la tolerancia`, ok: n => `en ${n} la cámara midió dentro de la tolerancia` }, est: { no: ', fuera de la tolerancia de 0,5 °C' }, okTxt: 'tuvo la cámara dentro de la tolerancia',
        uno: { no: 'la cámara se salió de la tolerancia', ok: 'la cámara midió bien' }, etiq: { ok: 'Cámara dentro de tolerancia', no: 'Cámara fuera de tolerancia' },
        sinCausa: 'En campo no se marcó ninguna condición del punto de control que explique la diferencia, así que hay que revisar o recalibrar la cámara.',
        extra: [`En total se tamizaron ${num(tot, 0)} ingresos, con ${num(al, 0)} alertas (${num(tot ? al / tot * 100 : 0, 1)} %); ${num(conf, 0)} se confirmaron con termómetro clínico${al > conf ? ` y ${num(al - conf, 0)} no se confirmaron, lo que muestra por qué toda alerta debe verificarse` : ''}.`,
          'La termografía es un tamizaje: la cámara mide la piel, no la temperatura del cuerpo, así que ninguna decisión sobre una persona se toma sin confirmar con termómetro clínico.'],
        notas: [] };
      return { recs, red: redTG, nomFoto: r => `${r.it.cod} · ${esc(r.it.punto)}`, filasGes: `<tr><td>GES-01</td><td>Personal que ingresa</td><td>Control de ingreso</td><td>${num(tot, 0)}</td><td>${R.length}</td></tr>`,
        pv: { '°C, ajustado según el fabricante#1': `${umb} °C, ajustado según el fabricante` },
        concl: [`Se tamizaron ${num(tot, 0)} ingresos en ${G.pl(R.length, 'jornada', 'jornadas')}; ${num(al, 0)} alertas (${num(al / tot * 100, 1)} %), de las cuales ${num(conf, 0)} se confirmaron con termómetro clínico.`,
          mal.length ? `<b>En ${G.pl(mal.length, 'jornada', 'jornadas')} el cuerpo negro difirió más de 0,5 °C</b>: esas lecturas no son válidas.` : 'En todas las jornadas la cámara leyó el cuerpo negro dentro de 0,5 °C.',
          'La termografía es un tamizaje: la temperatura de la piel no es la temperatura corporal y toda alerta se confirma con termómetro clínico.'],
        limit: ['La temperatura cutánea depende del ambiente, la actividad previa y el maquillaje o el sudor.'],
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${num(tot, 0)}</b><span>ingresos tamizados</span></div><div class="dato"><b>${num(al / tot * 100, 1)} %</b><span>de alertas sobre ${umb} °C</span></div><div class="dato"><b>${num(conf, 0)}</b><span>confirmadas con termómetro clínico</span></div></div>`
            + `<p>${mal.length ? '<b>La verificación con el cuerpo negro falló en algunas jornadas.</b> ' : ''}Es un tamizaje: detecta a quien debe confirmar su temperatura con termómetro clínico, no diagnostica fiebre.</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'jornada', 'jornadas')} de tamizaje en ${[...new Set(R.map(r => esc(r.it.punto)))].join(', ')}, ${esc(o.sede.toLowerCase())}.</p>`,
          METODO: '<p><b>Norma.</b> IEC 80601-2-59:2017 (termógrafos para tamizaje de temperatura febril) e ISO/TR 13154:2017 (guía de uso). Se mide en el canto interno del ojo, a la distancia indicada por el fabricante, con un cuerpo negro de referencia en el campo de visión.</p>'
            + `<p>Condiciones del punto: temperatura ambiente entre 18 °C y 24 °C, sin corrientes de aire ni sol directo; las personas esperan al menos 2 minutos en el área antes de la lectura. Registro: ${R.map(r => `${r.it.cod} ${G.ok(r.it.Ta) ? num(nu(r.it.Ta), 1) + ' °C' : '—'}${G.ok(r.it.Hr) ? ', ' + num(nu(r.it.Hr), 0) + ' %' : ''}`).join('; ')}.</p><p>Protección de datos: las lecturas se registran con código; las imágenes térmicas no se guardan o se guardan sin rostro, con consentimiento informado.</p>`,
          VERIF: '<p>La cámara se verificó en cada jornada con el cuerpo negro a temperatura conocida dentro del campo de visión. Criterio de aceptación: diferencia ≤ 0,5 °C.</p>'
            + tabla(['Jornada', 'Consigna (°C)', 'Lectura (°C)', 'Diferencia (°C)', '¿Acepta?'], R.map(r => [r.it.cod, num(r.cs, 1), num(r.cn, 1), num(r.dcn, 1), r.de === 'no' ? '<b>No</b>' : 'Sí']), 'Verificación con cuerpo negro', 'Registro de campo'),
          RESULTADOS: tabla(['Jornada', 'Fecha', 'Punto', 'Turno', 'Umbral (°C)', 'Tamizadas', 'Alertas', '% alertas', 'Confirmadas', 'Remitidas', 'Cuerpo negro'],
            R.map(r => [r.it.cod, r.it.fecha || d.fecha, esc(r.it.punto), esc(r.it.turno || '—'), num(r.umbral, 1), num(r.n, 0), num(r.al, 0), num(r.pct, 1) + NB + '%', num(r.conf, 0), num(r.rem, 0), r.de === 'no' ? '<b>Fuera de tolerancia</b>' : 'Válido']),
            'Resultados por jornada', 'Registro de campo Conhintec'),
          GRAFICAS: G.barrasG(R.map(r => [r.it.cod, r.dcn, 0, `${num(r.dcn, 1)} °C`, `${r.it.cod} · ${esc(r.it.punto)}`]), [[0.5, 'Tolerancia 0,5 °C']], '°C', 'Diferencia de la cámara con el cuerpo negro', 'Tabla de verificación', { tipo: 'max', dec: 1, hasta: Math.max(1, Math.max(...R.map(r => r.dcn)) * 1.3) }),
          CALCULO: ec('Proporción de alertas = lecturas sobre el umbral / personas tamizadas × 100 %', ['Resultado en porcentaje de las personas tamizadas en la jornada']) + `<p><b>Total.</b> ${num(al, 0)} / ${num(tot, 0)} × 100 % = ${num(al / tot * 100, 1)} %.</p>`,
          ESTADISTICA: '<p>Se reporta la proporción de alertas por jornada y su tendencia; no aplica estadística de exposición.</p>',
          PERIOD: '<p>Mientras la empresa mantenga el control de ingreso, con verificación del cuerpo negro en cada jornada.</p>',
          MEDIC: '<p>Las personas con fiebre confirmada se remiten al servicio de salud según el protocolo de la empresa.</p>',
          INCERT: `<p>Incertidumbre de la lectura de la cámara con cuerpo negro: la mayor diferencia observada fue ${num(Math.max(...R.map(r => r.dcn)), 1)} °C. Por la incertidumbre, toda alerta se confirma con termómetro clínico.</p>`,
        } };
    },
  });
})();
