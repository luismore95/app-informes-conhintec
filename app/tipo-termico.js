/* Estrés térmico por calor (06): índice WBGT (ISO 7243) frente al TLV de ACGIH según metabolismo, ropa, aclimatación y ciclo de trabajo. */
(function () {
  const G = window.GEN, { num, esc, tabla, ec, pend, NB, nu } = G;
  const MET = { 'Ligero (180 W)': ['Ligero', 180], 'Moderado (300 W)': ['Moderado', 300], 'Pesado (415 W)': ['Pesado', 415], 'Muy pesado (520 W)': ['Muy pesado', 520] };
  const CICLO = ['75 % a 100 %', '50 % a 75 %', '25 % a 50 %', '0 % a 25 %'];
  const ROPA = { 'Uniforme u overol de tela': 0, 'Doble capa de tela': 3, 'Overol SMS': 0.5, 'Overol de poliolefina': 1, 'Barrera de vapor (capucha)': 11 };
  // ACGIH: filas = ciclo (de 75-100 % a 0-25 %), columnas = ligero, moderado, pesado, muy pesado; null = no se permite
  const TLV = [[31.0, 28.0, null, null], [31.0, 29.0, 27.5, null], [32.0, 30.0, 29.0, 28.0], [32.5, 31.5, 30.5, 30.0]];
  const ACC = [[28.0, 25.0, null, null], [28.5, 26.0, 24.0, null], [29.5, 27.0, 25.5, 24.5], [30.0, 29.0, 28.0, 27.0]];
  const U = 0.8;
  function calcET(it) {
    const tnw = nu(it.tnw), tg = nu(it.tg), ta = nu(it.ta); if (isNaN(tnw) || isNaN(tg) || (it.lugar === 'Exterior con sol' && isNaN(ta)) || !MET[it.met] || !it.ciclo) return null;
    const sol = it.lugar === 'Exterior con sol', wbgt = sol ? 0.7 * tnw + 0.2 * tg + 0.1 * ta : 0.7 * tnw + 0.3 * tg, aj = ROPA[it.ropa] ?? 0, ef = wbgt + aj;
    const fi = CICLO.indexOf(it.ciclo), ci = Object.keys(MET).indexOf(it.met), acl = it.acl !== 'No';
    const crit = (acl ? TLV : ACC)[fi][ci], accion = ACC[fi][ci];
    let de; if (crit == null) de = 'no'; else de = ef > crit ? 'no' : ef + U > crit ? 'ind' : acl && ef > accion ? 'acc' : 'ok';
    return { tnw, tg, ta, sol, wbgt, aj, ef, crit, accion, acl, de, met: MET[it.met], dif: crit == null ? null : ef - crit };
  }
  const DEC = { ok: 'Bajo el límite de acción', acc: 'Entre límite de acción y TLV', ind: 'Indeterminado (dentro de U)', no: 'Supera el criterio' };
  G.registrar('ET', {
    etiqueta: 'Estrés térmico', plantilla: 'PLANTILLA_ET', ic: 'sol', color: 'c4', pref: 'C-', unidad: ['puesto', 'puestos'], otro: 'Medir otro puesto',
    peligro: 'peligro físico por temperaturas extremas (calor)',
    objetivo: 'Evaluar la carga térmica por calor en los puestos evaluados con el índice WBGT, compararla con el TLV de ACGIH según la tasa metabólica, la ropa y la aclimatación, y definir el régimen de trabajo y descanso.',
    equipos: [{ tipo: 'Monitor de estrés térmico' }, { tipo: 'Anemómetro', opc: 1 }],
    sello: { ok: ['ok', 'Bajo límite de acción'], acc: ['bo', 'Entre acción y TLV'], ind: ['bo', 'Indeterminado'], no: ['no', 'Supera el TLV'] },
    pasos: [
      { tit: '¿Qué puesto mides?', sub: 'Mide en la hora y la tarea de mayor calor. Deja el monitor 25 minutos antes de leer.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: 'Ej.: Operario de horno', ops: a => [...new Set([...a.items.filter((x, i) => i !== a.t).map(x => x.ges).filter(Boolean), 'Operario de horno', 'Operario de caldera', 'Cocinero', 'Operario de draga', 'Auxiliar de patio'])].slice(0, 8) },
        { k: 'puesto', t: 'texto', l: 'Puesto o lugar', ph: 'Ej.: boca del horno 2' },
        { k: 'lugar', t: 'chips', l: '¿Dónde?', ops: ['Interior o sin sol', 'Exterior con sol'] },
        { k: 'inst', t: 'hora', l: 'Hora de instalación', mitad: 1 },
        { k: 'hora', t: 'hora', l: 'Hora de lectura', mitad: 1 }] },
      { tit: 'Lecturas del monitor', sub: 'Escribe lo que marca el monitor, ya estable.', campos: [
        { k: 'eq', t: 'eq', l: 'Monitor', tipo: 'Monitor de estrés térmico' },
        { k: 'tnw', t: 'num', l: 'Bulbo húmedo natural', u: '°C', ph: '27,5', mitad: 1 },
        { k: 'tg', t: 'num', l: 'Globo', u: '°C', ph: '34,0', mitad: 1 },
        { k: 'ta', t: 'num', l: 'Aire (bulbo seco)', u: '°C', ph: '31,0', mitad: 1, opc: 0, si: it => it.lugar === 'Exterior con sol' },
        { k: 'hr', t: 'num', l: 'Humedad relativa', u: '%', mitad: 1, opc: 1 },
        { k: 'va', t: 'num', l: 'Velocidad del aire', u: 'm/s', opc: 1 },
        { k: 'hetero', t: 'chips', l: '¿El calor cambia mucho entre cabeza y pies?', ops: ['No', 'Sí'], def: 'No' }] },
      { tit: 'El trabajador', sub: 'Esto define con qué valor se compara.', campos: [
        { k: 'act', t: 'texto', l: 'Qué hace en la hora más caliente', ph: 'Ej.: carga material al horno' },
        { k: 'met', t: 'chips', l: 'Tipo de trabajo', ops: Object.keys(MET) },
        { k: 'ciclo', t: 'chips', l: 'Tiempo trabajando en cada hora', ops: CICLO },
        { k: 'ropa', t: 'chips', l: 'Ropa', ops: Object.keys(ROPA), def: 'Uniforme u overol de tela' },
        { k: 'acl', t: 'chips', l: '¿Está aclimatado? (más de 1 semana en el calor)', ops: ['Sí', 'No'] },
        { k: 'agua', t: 'chips', l: '¿Tiene agua fresca cerca?', ops: ['Sí', 'No'], opc: 1 },
        { k: 'fotos', t: 'foto', l: 'Foto del montaje', max: 2 }] },
    ],
    obs: {
      'Sin sombra ni zona fresca': ['Controles de ingeniería', 'adecuar una zona de descanso a la sombra, ventilada y con agua, cerca del puesto.', 'Alta'],
      'Fuente de calor sin aislar': ['Controles de ingeniería', 'aislar o apantallar la fuente de calor radiante (pantallas reflectivas, aislamiento térmico).', 'Alta'],
      'Poca ventilación': ['Controles de ingeniería', 'aumentar la ventilación general o instalar ventilación localizada en el puesto.', 'Media'],
      'Sin agua fresca': ['Controles administrativos', 'garantizar agua fresca en el puesto y promover beber un vaso cada 15 a 20 minutos.', 'Alta'],
      'Ropa muy pesada': ['Elementos de protección personal', 'revisar la ropa de trabajo: escoger telas livianas y transpirables cuando el riesgo lo permita.', 'Media'],
      'Refiere mareo o cansancio': ['Controles administrativos', 'capacitar en signos de alarma por calor (mareo, calambres, confusión) y definir cómo actuar.', 'Alta'],
    },
    cond: ['El día no estaba caluroso', 'Hubo lluvia', 'El proceso no estaba normal', 'Faltó medir algún puesto'],
    gen: ['WBGT de cada puesto con ajuste por ropa', 'Comparación con el TLV según metabolismo y ciclo'],
    listo: it => !!calcET(it),
    calc(it) { const r = calcET(it); if (!r) return { de: 'ind', titulo: 'Sin datos' };
      return Object.assign(r, { v: r.ef, u: '°C', titulo: `WBGT efectivo de ${it.cod}`, lim: r.crit == null ? `No se permite ${r.met[0].toLowerCase()} con ${it.ciclo} de trabajo en cada hora` : `${r.acl ? 'TLV' : 'Límite de acción'} para ${r.met[0].toLowerCase()} con ${it.ciclo}: ${num(r.crit, 1)}\u00a0°C`,
        kpis: [[num(r.wbgt, 1), 'WBGT medido (°C)'], [(r.aj ? '+' : '') + num(r.aj, 1), 'Ajuste ropa (°C)'], [r.dif == null ? '—' : (r.dif > 0 ? '+' : '') + num(r.dif, 1), 'Frente al criterio']] }); },
    sub: (it, r) => `${esc(it.puesto || '')}${r ? ` · WBGT ${num(r.ef, 1)} °C` : ''}`,
    informe({ d, o, R, G: Gs }) {
      const peor = R.slice().sort((a, b) => (b.dif ?? 99) - (a.dif ?? 99))[0], mal = R.filter(r => r.de === 'no' || r.de === 'ind'), ej = R[0];
      const recs = [];
      R.forEach(r => { const nom = `${r.it.cod} · ${r.g} (${esc(r.it.puesto)})`;
        if (r.de === 'no') recs.push(['Controles de ingeniería', `${nom}: el WBGT efectivo (${num(r.ef, 1)} °C) ${r.crit == null ? 'corresponde a un trabajo que no se permite de forma continua' : `supera en ${num(r.dif, 1)} °C el ${r.acl ? 'TLV' : 'límite de acción'}`}; reducir el calor en la fuente (pantallas, aislamiento, ventilación) y bajar la carga física con ayudas mecánicas.`, 'Alta']);
        if (r.de === 'no' || r.de === 'ind') recs.push(['Controles administrativos', `${nom}: aplicar un régimen de trabajo y descanso que lleve el puesto a ${CICLO[Math.min(3, CICLO.indexOf(r.it.ciclo) + 1)]} de trabajo en cada hora, con descanso a la sombra, mientras se implementan los controles.`, 'Alta']);
        if (!r.acl) recs.push(['Controles administrativos', `${nom}: aplicar un plan de aclimatación de 7 a 14 días (20 % de exposición el primer día, subiendo 20 % por día) antes de la jornada completa.`, 'Media']); });
      if (mal.length) recs.push(['Controles administrativos', 'Hacer evaluación analítica (ISO 7933, sobrecarga térmica estimada) o fisiológica (ISO 9886) en los puestos que superan el criterio.', 'Media']);
      G.recsObs(recs, R, this);
      const concl = Gs.map(g => { const p = g.rs.slice().sort((a, b) => (b.dif ?? 99) - (a.dif ?? 99))[0];
        return `${g.cod} (${esc(g.nombre)}): WBGT efectivo más alto ${num(p.ef, 1)} °C frente a ${p.crit == null ? 'un trabajo que no se permite de forma continua' : `${num(p.crit, 1)} °C (${p.acl ? 'TLV' : 'límite de acción'}, ${p.met[0].toLowerCase()}, ${p.it.ciclo})`}. ${p.de === 'no' ? '<b>Supera el criterio.</b>' : p.de === 'ind' ? 'Zona de indeterminación: la diferencia es menor que la incertidumbre.' : p.de === 'acc' ? 'Está entre el límite de acción y el TLV.' : 'Está por debajo del límite de acción.'}`; })
        .concat(['El WBGT es un índice de tamizaje: si supera el criterio, la evaluación se debe completar con métodos analíticos o fisiológicos.', 'Ninguna conclusión se extiende a otros puestos, turnos ni a otras épocas del año.']);
      const limit = ['La tasa metabólica se estimó por observación de la actividad (ISO 8996, nivel 2); es la mayor fuente de incertidumbre.'].concat(R.some(r => r.it.hetero === 'Sí') ? ['En los puestos con ambiente heterogéneo se registró una sola altura; se recomienda medir a 0,1 m, 1,1 m y 1,7 m.'] : [], ['La medición corresponde a un solo día; el calor cambia con la época del año.']);
      const f = (r, c) => r.crit == null ? 'No se permite' : num(c, 1);
      const vals = R.flatMap(r => [r.ef, r.crit ?? r.ef]);
      const red = { unidad: ['puesto', 'puestos'], que: 'el índice de calor WBGT efectivo', u: '°C', dec: 1, desde: Math.floor(Math.min(...vals) - 4), hasta: Math.ceil(Math.max(...vals) + 2),
        filas: R.map(r => ({ cod: r.it.cod, nombre: r.it.puesto, v: r.ef, lim: r.crit ?? NaN, acc: r.acl ? r.accion : null, de: r.de, rs: [r],
          dato: `Es un trabajo ${r.met[0].toLowerCase()} con ${r.it.ciclo} del tiempo trabajando en cada hora${r.acl ? '' : ', con personal sin aclimatar'}${r.aj ? `, y la ropa suma ${num(r.aj, 1)} °C al calor` : ''}.`,
          mas: r.crit == null ? 'Con esa carga de trabajo y ese ciclo, la norma no permite trabajar de forma continua con ningún nivel de calor: hay que cambiar el ciclo de trabajo y descanso.' : '' })),
        titulo: '¿Cuánto calor hay en cada puesto frente a lo que se permite?', ejeNom: 'WBGT efectivo en °C', limNom: 'Límite para ese trabajo', accNom: 'Límite de acción',
        como: 'cada barra es el índice de calor del puesto (WBGT), que combina temperatura, humedad, sol y ropa. La raya negra es el máximo permitido para el esfuerzo y el ciclo de trabajo de ese puesto, por eso cambia de un puesto a otro. Si la barra pasa la raya, hay sobrecarga de calor.',
        sinCausa: 'En campo no se marcó ninguna condición que agrave el calor, así que el resultado viene del ambiente y del esfuerzo de la tarea: el control debe combinar menos calor en la fuente y más descanso.',
        extra: [R.some(r => r.de === 'no' || r.de === 'ind') ? 'El WBGT es una evaluación de tamizaje: en los puestos que superan el criterio conviene completar con una evaluación analítica o fisiológica antes de definir el control definitivo.' : ''],
        notas: ['Las conclusiones aplican solo a los puestos, la fecha y las condiciones medidos; en la época más calurosa del año el resultado puede ser mayor.'] };
      return { recs, concl, limit, red, filasGes: G.filasGes(Gs, r => r.it.act),
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${num(peor.ef, 1)} °C</b><span>WBGT efectivo más alto (${peor.it.cod}, ${esc(peor.it.puesto)})</span></div><div class="dato"><b>${mal.length} de ${R.length}</b><span>puestos superan el criterio o están en duda</span></div><div class="dato"><b>± ${num(U, 1)} °C</b><span>incertidumbre del WBGT (k = 2)</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay puestos donde el calor supera el valor permitido para el tipo de trabajo.</b> Se necesita un régimen de trabajo y descanso mientras se controlan las fuentes.' : R.some(r => r.de === 'ind') ? 'Hay puestos en zona de indeterminación frente al criterio.' : 'Todos los puestos evaluados están por debajo del criterio.'} El valor de comparación cambia con el tipo de trabajo, la ropa, el tiempo trabajando en cada hora y si la persona está aclimatada.</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'puesto', 'puestos')} evaluado${R.length === 1 ? '' : 's'} el ${d.fecha}, en ${esc(o.sede.toLowerCase())}, en la hora de mayor carga térmica de cada uno.</p>`,
          CRITERIOS: tabla(['Distribución de trabajo en el ciclo', 'Ligero (180 W)', 'Moderado (300 W)', 'Pesado (415 W)', 'Muy pesado (520 W)'], CICLO.map((c, i) => [c, ...TLV[i].map((v, j) => v == null ? 'No aplica' : `${num(v, 1)} / ${num(ACC[i][j], 1)}`)]),
              'TLV aclimatado / límite de acción no aclimatado (°C WBGT)', 'ACGIH, TLV de estrés térmico. Verificar valores en la edición 2026.')
            + '<p>El valor de comparación depende de si el trabajador está aclimatado. Un trabajador nuevo o que vuelve de vacaciones se compara con el límite de acción. «No aplica» significa que ese trabajo no se permite de forma continua por la carga fisiológica.</p>'
            + tabla(['Ropa', 'Ajuste (°C WBGT)'], Object.entries(ROPA).map(([k, v]) => [k, num(v, 1)]), 'Ajuste del WBGT por ropa', 'ACGIH, TLV de estrés térmico'),
          METODO: '<p><b>Norma.</b> ISO 7243:2017 (índice WBGT como tamizaje) y TLV de estrés térmico de ACGIH 2026. Marco legal: Resolución 2400 de 1979. Si el WBGT supera el criterio, se recomienda evaluación analítica (ISO 7933) o fisiológica (ISO 9886).</p>'
            + G.h4(1, 'Instalación y estabilización') + `<p>El monitor se instala y se espera al menos 25 minutos antes de registrar, porque el globo es el sensor más lento. ${R.map(r => `${r.it.cod}: instalación ${r.it.inst || '—'}, lectura ${r.it.hora || '—'}${G.minutos(r.it.inst, r.it.hora) < 25 ? ' (<b>menos de 25 min</b>)' : ''}`).join('; ')}.</p>`
            + G.h4(2, 'Alturas') + `<p>En ambiente heterogéneo se mide a la altura de cabeza, abdomen y tobillos (1,7 m, 1,1 m y 0,1 m de pie) y se pondera (1 × cabeza + 2 × abdomen + 1 × tobillos) / 4. ${R.some(r => r.it.hetero === 'Sí') ? `Puestos reportados como heterogéneos: ${R.filter(r => r.it.hetero === 'Sí').map(r => r.it.cod).join(', ')}; se midió a la altura del abdomen.` : 'Ningún puesto se reportó como heterogéneo: se midió a la altura del abdomen (1,1 m).'}</p>`
            + G.h4(3, 'Condición más desfavorable') + `<p>Se mide en la hora y la tarea de mayor carga. ${R.map(r => `${r.it.cod}: ${esc(r.it.lugar.toLowerCase())}, ${esc(r.it.act || '—')}`).join('; ')}.</p>`
            + G.h4(4, 'Metabolismo, ropa y aclimatación') + tabla(['GES', 'Puesto', 'Actividad', 'Tasa metabólica', 'Trabajo en cada hora', 'Ropa', 'Ajuste (°C)', 'Aclimatado'],
              R.map(r => [r.g, esc(r.it.puesto), esc(r.it.act || '—'), `${r.met[0]} (${r.met[1]} W)`, r.it.ciclo, esc(r.it.ropa), num(r.aj, 1), r.acl ? 'Sí' : 'No']), 'Variables personales por puesto', 'Observación en campo y entrevista (ISO 8996, nivel 2)'),
          RESULTADOS: tabla(['Puesto', 'GES', 'Lugar', 'Hora', 'tnw (°C)', 'tg (°C)', 'ta (°C)', 'HR (%)', 'va (m/s)', 'WBGT', 'WBGT efectivo', 'Criterio', 'Diferencia', 'Declaración'],
              R.map(r => [r.it.cod, r.g, esc(r.it.puesto), r.it.hora || '—', num(r.tnw, 1), num(r.tg, 1), isNaN(r.ta) ? '—' : num(r.ta, 1), G.ok(r.it.hr) ? num(nu(r.it.hr), 0) : '—', G.ok(r.it.va) ? num(nu(r.it.va), 1) : '—', num(r.wbgt, 1) + NB + '°C', num(r.ef, 1) + NB + '°C', f(r, r.crit) + (r.crit == null ? '' : NB + '°C'), r.dif == null ? '—' : (r.dif > 0 ? '+' : '') + num(r.dif, 1), DEC[r.de]]),
              `Resultados por puesto, ${d.fecha}`, 'Monitor de estrés térmico; registro de campo Conhintec'),
          GRAFICAS: (() => { const Rg = R.filter(r => r.crit != null), lo = Math.min(-4, Math.floor(Math.min(...Rg.map(r => r.dif - U)) - 1)), hi = Math.max(4, Math.ceil(Math.max(...Rg.map(r => r.dif + U)) + 1));
            return Rg.length ? G.barrasG(Rg.map(r => [r.it.cod, r.dif, U, `${r.dif > 0 ? '+' : ''}${num(r.dif, 1)} °C (${num(r.ef, 1)} de ${num(r.crit, 1)})`, `${r.it.cod} · ${esc(r.it.puesto)}`]), [[0, 'Criterio de cada puesto']], '°C',
              'Diferencia entre el WBGT efectivo y el criterio de cada puesto', 'Tabla de resultados', { tipo: 'max', desde: lo, hasta: hi, nota: 'Cero es el criterio propio de cada puesto (TLV si está aclimatado, límite de acción si no). A la derecha de cero, lo supera. La línea horizontal es la incertidumbre (± 0,8 °C).' + (R.some(r => r.crit == null) ? ' Los puestos con trabajo no permitido de forma continua no se grafican.' : '') }) : ''; })(),
          CALCULO: ec('WBGT<sub>interior</sub> = 0,7 t<sub>nw</sub> + 0,3 t<sub>g</sub> ; &nbsp; WBGT<sub>exterior con sol</sub> = 0,7 t<sub>nw</sub> + 0,2 t<sub>g</sub> + 0,1 t<sub>a</sub> ; &nbsp; WBGT<sub>efectivo</sub> = WBGT + ajuste por ropa', ['tnw, temperatura de bulbo húmedo natural (°C)', 'tg, temperatura de globo (°C)', 'ta, temperatura del aire (°C)'])
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> WBGT = ${ej.sol ? `0,7 × ${num(ej.tnw, 1)} + 0,2 × ${num(ej.tg, 1)} + 0,1 × ${num(ej.ta, 1)}` : `0,7 × ${num(ej.tnw, 1)} + 0,3 × ${num(ej.tg, 1)}`} = ${num(ej.wbgt, 1)} °C${ej.aj ? `; con ropa +${num(ej.aj, 1)} °C = ${num(ej.ef, 1)} °C` : ''}. ${ej.crit == null ? 'Ese tipo de trabajo no se permite de forma continua.' : `Para trabajo ${ej.met[0].toLowerCase()} con ${ej.it.ciclo} de trabajo y trabajador ${ej.acl ? 'aclimatado' : 'no aclimatado'}, el criterio es ${num(ej.crit, 1)} °C: ${ej.dif > 0 ? `lo supera en ${num(ej.dif, 1)} °C` : `queda ${num(-ej.dif, 1)} °C por debajo`}.`}</p>`,
          INCERT: '<p>Incertidumbre del WBGT combinando la exactitud de t<sub>nw</sub> y t<sub>g</sub> (±0,5 °C cada una): u(WBGT) = √[(0,7 × u<sub>tnw</sub>)² + (0,3 × u<sub>tg</sub>)²]; con sensores de ±0,5 °C, <b>U ≈ 0,8 °C (k = 2)</b>. La mayor fuente de incertidumbre es la tasa metabólica (ISO 8996).</p>',
          ESTADISTICA: '<p>El WBGT no se analiza con estadística lognormal: se compara el WBGT de la hora más crítica con el criterio. Categoría por GES:</p>'
            + tabla(['GES', 'Cargo', 'WBGT efectivo más alto', 'Categoría'], Gs.map(g => { const p = g.rs.slice().sort((a, b) => (b.dif ?? 99) - (a.dif ?? 99))[0]; return [g.cod, esc(g.nombre), num(p.ef, 1) + NB + '°C', p.de === 'no' ? 'Supera TLV' : p.de === 'ind' ? 'En duda frente al TLV' : p.de === 'acc' ? 'Entre límite de acción y TLV' : 'Bajo límite de acción']; }), 'Categoría por GES', 'Tabla de resultados'),
          PERIOD: `<p>Repetir en la temporada más caliente del año${mal.length ? ' y después de implementar los controles' : ''}.</p>`,
          MEDIC: '<p>Incluir a los GES en vigilancia de condiciones que aumentan la susceptibilidad al calor (cardiovasculares, renales, obesidad, medicamentos) y en exámenes periódicos con énfasis en hidratación (Resolución 2346 de 2007).</p>',
        },
        anexo: '<h4>Registro de cada puesto</h4>' + tabla(['Puesto', 'GES', 'Monitor', 'Instalación', 'Lectura', 'Agua cerca'], R.map(r => [r.it.cod, r.g, r.it.eq || '—', r.it.inst || '—', r.it.hora || '—', esc(r.it.agua || '—')]), 'Datos tomados en campo', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
    },
  });
})();
