/* Sonometría (03) y ruido en diademas, técnica de micrófono en oído real (12). Cálculos de programa/ruido.py y de los modelos t03 y t12:
   LEX,8h por GES con ISO 9612 (estrategia por tarea), U con k = 1,65, valor límite 85 dB con tasa de 3 dB, acción 80 dB, pico 140 dB(C). */
(function () {
  const G = window.GEN, { num, esc, tabla, ec, pend, NB, nu } = G;
  const PROT = ['Ninguno', 'Tapón de espuma', 'Tapón premoldeado', 'Orejera', 'Doble protección'];
  const gesOps = (base) => a => [...new Set([...a.items.filter((x, i) => i !== a.t).map(x => x.ges).filter(Boolean), ...base])].slice(0, 8);
  const OBS = {
    'Máquina sin mantenimiento': ['Controles de ingeniería', 'hacer mantenimiento a la máquina o herramienta que genera el ruido (rodamientos, ajustes, lubricación).', 'Media'],
    'Fuente sin encerramiento': ['Controles de ingeniería', 'encerrar o apantallar la fuente de ruido, o separar el puesto con barreras acústicas.', 'Alta'],
    'Puertas o cabina sin sellar': ['Controles de ingeniería', 'poner empaques y sellos en puertas, ventanas y pasos de la cabina o del cuarto de control.', 'Media'],
    'No usa el protector': ['Elementos de protección personal', 'garantizar el uso permanente del protector auditivo en la tarea, con supervisión y capacitación en su colocación.', 'Alta'],
    'Protector en mal estado': ['Elementos de protección personal', 'cambiar el protector auditivo deteriorado y definir su frecuencia de reposición.', 'Alta'],
    'Ruido de impacto': ['Controles de ingeniería', 'reducir los golpes metal contra metal (materiales amortiguadores, herramientas de menor impacto).', 'Media'],
    'Refiere molestias auditivas': ['Controles administrativos', 'remitir al trabajador a valoración médica con audiometría y hacer seguimiento en el PVE auditivo.', 'Alta'],
  };
  const DEC = { ok: 'Cumple', acc: 'Cumple (sobre nivel de acción)', ind: 'Indeterminado', no: 'No cumple' };
  const decide = (lex, U, picoMal) => picoMal ? 'no' : lex > 85 ? 'no' : lex + U > 85 ? 'ind' : lex >= 80 ? 'acc' : 'ok';
  const dosis = lex => 100 * Math.pow(2, (lex - 85) / 3);
  const verifAcus = eq => ({ eq, u: 'dB', ph: '114,0', tol: 0.5, tit: 'Verifica con el calibrador', sub: 'Pon el calibrador en cada equipo y escribe el nivel que marca.',
    texto: d => { const c = G.eqs(d, 'Calibrador acústico')[0]; return `Cada equipo se verificó con el ${c ? `calibrador ${esc(c.fab)} ${esc(c.modelo)}` : 'calibrador acústico'} antes y después de cada serie.`; } });
  const protCampos = [
    { k: 'protector', t: 'chips', l: '¿Usa protector auditivo?', ops: PROT },
    { k: 'nrr', t: 'num', l: 'NRR del protector', u: 'dB', ph: 'Está en el empaque, ej.: 29', si: it => it.protector && it.protector !== 'Ninguno' },
    { k: 'oto', t: 'chips', l: '¿Trabaja con ototóxicos (solventes, plomo, monóxido)?', ops: ['No', 'Sí'] },
  ];
  const eppFilas = R => R.filter(r => G.DESRATEO[r.it.protector]).map(r => { const f = G.DESRATEO[r.it.protector], n = nu(r.it.nrr), lx = r.lexG ?? r.lex;
    return [r.it.cod, esc(r.it.protector), isNaN(n) ? '—' : num(n, 0), num(f, 2), num(lx, 1) + NB + 'dB', isNaN(n) ? pend('NRR del protector') : num(lx - (n - 7) * f, 1) + NB + 'dB']; });
  const recsRuido = (recs, Gs, R) => {
    Gs.forEach(g => { const nom = `${g.cod} (${esc(g.nombre)})`;
      if (g.de === 'no' || g.de === 'ind') {
        if (g.lex >= 82) recs.push(['Controles de ingeniería', `${nom}: reducir el ruido en la fuente o en el medio (mantenimiento, encerramientos, barreras o equipos de menor emisión) hasta llevar el LEX,8h por debajo de 85 dB; hoy ${num(g.lex, 1)} dB.`, g.de === 'no' ? 'Alta' : 'Media']);
        g.rs.forEach(r => { const f = G.DESRATEO[r.it.protector], n = nu(r.it.nrr);
          if (!f) recs.push(['Elementos de protección personal', `${r.it.cod} · ${nom}: suministrar protector auditivo con atenuación suficiente y verificar su uso durante toda la exposición.`, 'Alta']);
          else if (!isNaN(n) && g.lex - (n - 7) * f >= 80) recs.push(['Elementos de protección personal', `${r.it.cod} · ${nom}: el protector actual deja un nivel efectivo de ${num(g.lex - (n - 7) * f, 1)} dB; cambiar el protector por uno de mayor atenuación, escogido por bandas de octava (EN 458).`, 'Alta']); });
      } else if (g.de === 'acc') recs.push(['Controles administrativos', `${nom}: supera el nivel de acción (LEX,8h ${num(g.lex, 1)} dB); incluir al GES en el programa de conservación auditiva.`, 'Media']);
      if (g.picoMal) recs.push(['Controles de ingeniería', `${nom}: identificar y controlar los golpes o impactos que producen los picos; el nivel pico supera 140 dB(C).`, 'Alta']);
    });
    if (Gs.some(g => g.de === 'no' || g.de === 'ind')) recs.push(['Controles administrativos', 'Reducir el tiempo de exposición de los GES que superan 85 dB (rotación o pausas en zonas silenciosas) mientras se implementan los controles de ingeniería.', 'Media']);
  };
  const conclRuido = Gs => Gs.map(g => `${g.cod} (${esc(g.nombre)}): LEX,8h = ${num(g.lex, 1)} dB ± ${num(g.U, 1)} dB. ${g.de === 'no' ? '<b>Supera el valor límite de 85 dB.</b>' : g.de === 'ind' ? 'Zona de indeterminación frente a 85 dB' + (g.lex >= 80 ? ' y por encima del nivel de acción (80 dB).' : '.') : g.de === 'acc' ? 'Cumple, pero está sobre el nivel de acción (80 dB).' : 'Cumple.'}${g.picoMal ? ' El nivel pico supera 140 dB(C).' : ''}`);

  /* redacción con lo de campo (redaccion.js): filas por GES o por trabajador */
  const dosisTxt = lex => { const D = dosis(lex); return D > 100 ? `Equivale a ${num(D, 0)} % de la dosis diaria permitida: en su jornada recibe ${num(D / 100, 1)} veces el ruido que se considera seguro.` : D >= 50 ? `Equivale a ${num(D, 0)} % de la dosis diaria permitida.` : ''; };
  const protTxt = (rs, lex) => { const p = rs.map(r => r.it || r.t).filter(x => G.DESRATEO[x.protector]); if (!p.length) return rs.some(r => (r.it || r.t).protector === 'Ninguno') ? 'No usa protector auditivo.' : '';
    return p.map(x => { const n = nu(x.nrr); if (isNaN(n)) return `Usa ${x.protector.toLowerCase()}, sin NRR registrado.`; const ef = lex - (n - 7) * G.DESRATEO[x.protector];
      return `Con ${/^Orejera/.test(x.protector) ? 'la' : 'el'} ${x.protector.toLowerCase()} (NRR ${num(n, 0)}) le llegan unos ${num(ef, 1)} dB, ${ef < 80 ? 'así que la protección alcanza mientras lo use toda la jornada' : 'que no es suficiente: hace falta un protector de mayor atenuación'}.`; }).filter((v, i, a) => a.indexOf(v) === i).join(' '); };
  G.redRuido = (filas, extra = [], unidad = ['trabajador', 'trabajadores']) => ({ unidad, decLim: 0,
    que: 'la exposición diaria al ruido (LEX,8h)', u: 'dB', dec: 1, desde: 60, hasta: Math.max(95, Math.ceil(Math.max(...filas.map(f => f.v)) / 5) * 5 + 5), filas,
    titulo: '¿Cuánto ruido recibe cada uno en su jornada?', ejeNom: 'LEX,8h en dB(A)', limNom: 'Límite 85 dB', accNom: 'Nivel de acción 80 dB',
    como: 'cada barra es el ruido promedio que recibe la persona en una jornada de 8 horas. La raya negra es el límite de 85 dB y la punteada el nivel de acción de 80 dB, desde el que hay que vigilar la audición. Cada 3 dB de más es el doble de energía sonora.',
    sinCausa: 'En campo no se marcó ninguna falla en la fuente ni en la protección, así que el nivel viene de la operación normal: el control debe pensarse desde la máquina o el proceso.',
    extra, notas: ['Las conclusiones aplican solo a los grupos, la fecha y las condiciones medidos.'] });
  const filaRuido = (cod, nombre, lex, de, rs) => ({ cod, nombre, v: lex, lim: 85, acc: 80, de, rs, estTxt: de === 'no' && lex < 85 ? ', por debajo de 85 dB en promedio, pero con picos de más de 140 dB(C)' : '', dato: dosisTxt(lex), mas: de === 'ok' ? '' : protTxt(rs, lex) });
  const picosTxt = (Fs) => { const m = Fs.filter(x => x.picoMal); return m.length ? `En ${RED_lista(m.map(x => x.cod))} hubo picos de más de 140 dB(C), que pueden lesionar el oído de inmediato aunque el promedio de la jornada esté bien.` : ''; };
  const RED_lista = a => window.RED.lista(a);
  G.filaRuido = filaRuido;
  const periodRuido = Gs => '<p>' + Gs.map(g => `${g.cod}: ${g.de === 'no' || g.de === 'ind' ? 'nueva evaluación en 1 año o al cambiar máquinas, herramientas o controles' : g.de === 'acc' ? 'nueva evaluación en 2 años o al cambiar el proceso' : 'cada 3 años o al cambiar el proceso'}.`).join(' ') + '</p>';
  const estadRuido = (Gs, pocas, col) => `<p>${pocas ? 'Con menos de 3 mediciones por tarea o GES la categoría se asigna de forma preliminar:' : 'Categoría de exposición por GES según la fracción del valor límite:'}</p>`
    + tabla(['GES', col, 'LEX,8h (dB)', 'U (k = 1,65)', 'Valor límite', 'Declaración', `Categoría AIHA${pocas ? ' preliminar' : ''}`],
      Gs.map(g => [g.cod, esc(g.nombre), num(g.lex, 1), '± ' + num(g.U, 1), '85,0 dB (8 h)', DEC[g.de], `${G.AIHA(dosis(g.lex))[0]} (${G.AIHA(dosis(g.lex))[1]})`]), 'Exposición diaria por GES', 'Cálculo ISO 9612 con los tiempos validados en campo');

  /* ================= 03 · SONOMETRÍA (estrategia por tarea) ================= */
  const U2 = 2.0, U3 = 1.0;
  function tarea(x) { const ls = G.nums(x.m); if (!ls.length || !G.ok(x.th)) return null;
    const n = ls.length, L = G.energia(ls), me = ls.reduce((s, y) => s + y, 0) / n, sd = n > 1 ? Math.sqrt(ls.reduce((s, y) => s + (y - me) ** 2, 0) / (n - 1)) : 0;
    return { ls, n, L, u1a: n >= 3 ? sd / Math.sqrt(n) : 0, th: nu(x.th), aporte: L + 10 * Math.log10(nu(x.th) / 8), pico: nu(x.pico) }; }
  function gesSO(items, ges) {
    const ts = items.filter(x => (x.ges || '').trim() === (ges || '').trim()).map(x => Object.assign({ x }, tarea(x))).filter(t => t.L != null);
    if (!ts.length) return null;
    const lex = 10 * Math.log10(ts.reduce((s, t) => s + (t.th / 8) * Math.pow(10, t.L / 10), 0));
    const u = Math.sqrt(ts.reduce((s, t) => { const c = (t.th / 8) * Math.pow(10, (t.L - lex) / 10); return s + c * c * (t.u1a ** 2 + U2 ** 2 + U3 ** 2); }, 0));
    const picoMal = ts.some(t => t.pico > 140), U = 1.65 * u;
    return { ts, lex, U, de: decide(lex, U, picoMal), picoMal, pocas: ts.some(t => t.n < 3), horas: ts.reduce((s, t) => s + t.th, 0) };
  }
  G.registrar('SO', { dondeObs: r => r.g,
    etiqueta: 'Sonometría', plantilla: 'PLANTILLA_SO', ic: 'ruido', color: 'c2', pref: 'S-', unidad: ['punto', 'puntos'], otro: 'Medir otra tarea',
    peligro: 'peligro físico de ruido',
    objetivo: 'Caracterizar el nivel de presión sonora de las tareas de cada GES y estimar su exposición diaria (LEX,8h) con la estrategia por tarea de ISO 9612, para priorizar controles.',
    equipos: [{ tipo: 'Sonómetro integrador' }, { tipo: 'Calibrador acústico' }],
    verif: verifAcus('Sonómetro integrador'),
    pasos: [
      { tit: '¿Qué tarea mides?', sub: 'Un punto por tarea. El informe combina las tareas de cada GES con su tiempo.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: 'Ej.: Operario de corte', ops: gesOps(['Operario de producción', 'Mantenimiento', 'Montacarguista', 'Soldador', 'Operario de corte', 'Auxiliar de bodega']) },
        { k: 'lugar', t: 'texto', l: 'Tarea o lugar', ph: 'Ej.: corte con sierra circular' },
        { k: 'th', t: 'num', l: 'Horas al día en esta tarea', u: 'h', ph: '3', mitad: 1 },
        { k: 'jornada', t: 'num', l: 'Jornada del GES', u: 'h', def: '8', mitad: 1 }] },
      { tit: 'Mide el nivel', sub: 'Al menos 3 mediciones de 5 minutos o un ciclo completo, a la altura del oído más expuesto.', campos: [
        { k: 'eq', t: 'eq', l: 'Sonómetro', tipo: 'Sonómetro integrador' },
        { k: 'hora', t: 'hora', l: 'Hora de inicio' },
        { k: 'm', t: 'nums', l: 'LAeq de cada medición', n: 3, max: 6, min: 1, u: 'dB(A)', ph: '85,0' },
        { k: 'pico', t: 'num', l: 'LCpeak más alto', u: 'dB(C)', opc: 1 }] },
      { tit: 'Protección y foto', campos: protCampos.concat([{ k: 'fotos', t: 'foto', l: 'Foto del punto', max: 2 }]) },
    ],
    obs: OBS, cond: ['El proceso no estaba normal', 'Hubo paradas de máquinas', 'Faltó medir alguna tarea', 'Mucho ruido de fondo ajeno'],
    gen: ['LAeq de cada tarea y aporte a la jornada', 'LEX,8h e incertidumbre por GES'],
    listo: it => !!tarea(it),
    calc(it, d) {
      const t = tarea(it); if (!t) return { de: 'ind', titulo: 'Sin datos' };
      const g = gesSO(d.items.filter(x => x.fin && tarea(x)), it.ges);
      return { v: t.L, u: 'dB', titulo: `LAeq de la tarea (${G.pl(t.n, 'medición', 'mediciones')})`, de: g ? g.de : 'ind', L: t.L, n: t.n, aporte: t.aporte, pico: t.pico, ges: g,
        lim: g ? `Sello del GES con lo medido hasta ahora: LEX,8h ${num(g.lex, 1)} dB ± ${num(g.U, 1)} · límite 85 dB` : '',
        kpis: [[num(t.aporte, 1), 'Aporte a LEX,8h (dB)'], [num(t.th, 1) + ' h', 'En la tarea'], [isNaN(t.pico) ? '—' : num(t.pico, 1), 'Pico (dB C)']] };
    },
    sub: (it, r) => `${esc(it.lugar || '')}${r ? ` · LAeq ${num(r.L, 1)} dB · ${num(nu(it.th), 1)} h` : ''}`,
    informe({ d, o, R, G: Gs }) {
      Gs.forEach(g => Object.assign(g, gesSO(g.rs.map(r => r.it), g.nombre)));
      R.forEach(r => { r.lexG = Gs.find(g => g.cod === r.g).lex; });
      const pocas = Gs.some(g => g.pocas), peor = Gs.slice().sort((a, b) => b.lex - a.lex)[0], son = G.eqs(d, 'Sonómetro integrador');
      const recs = []; recsRuido(recs, Gs, R); G.recsObs(recs, R, this);
      if (pocas) recs.push(['Controles administrativos', 'Completar al menos 3 mediciones por tarea para calcular la incertidumbre de muestreo y cerrar el LEX,8h de cada GES.', 'Media']);
      recs.push(['Controles de ingeniería', 'Medir bandas de octava en las tareas de mayor nivel para diseñar el control y escoger el protector por el método de bandas (EN 458).', 'Media']);
      const ej = R[0];
      const limit = []; if (pocas) limit.push('Menos de 3 mediciones en algunas tareas: la incertidumbre de muestreo no se pudo calcular y los resultados son preliminares.');
      if (R.some(r => isNaN(r.pico))) limit.push('No se registró LCpeak en todos los puntos.'); limit.push('No se hizo análisis por bandas de octava.');
      if (Gs.some(g => g.horas < nu(g.rs[0].it.jornada || 8) - 0.01)) limit.push('En algunos GES las tareas medidas no cubren toda la jornada; el tiempo restante se toma como sin exposición relevante.');
      return { recs, limit, red: G.redRuido(Gs.map(g => filaRuido(g.cod, g.nombre, g.lex, g.de, g.rs)), [picosTxt(Gs), pocas ? 'Algunas tareas tienen menos de 3 mediciones: el LEX,8h es preliminar y puede cambiar al completar las mediciones.' : ''], ['grupo de exposición', 'grupos de exposición']),
        concl: conclRuido(Gs).concat(['El nivel de un punto describe la tarea, no a la persona: el riesgo se decide con el LEX,8h de cada GES.', 'Ninguna conclusión se extiende a otros cargos, turnos ni a otras áreas de la empresa.']),
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${R.length}</b><span>${R.length === 1 ? 'punto medido' : 'puntos medidos'} por tarea</span></div><div class="dato"><b>${num(peor.lex, 1)} dB</b><span>LEX,8h más alto (${peor.cod}, ${esc(peor.nombre)})</span></div><div class="dato"><b>Por tarea</b><span>estrategia ISO 9612: el resultado final es el LEX,8h de cada GES</span></div></div>`
            + `<p>Una sonometría mide el ruido de un lugar o una tarea, no la exposición de la persona. Por eso el informe no califica el riesgo con el nivel del punto: lo combina con el tiempo que el GES pasa en cada tarea para obtener el LEX,8h. ${Gs.filter(g => g.de === 'no').length ? `<b>${G.pl(Gs.filter(g => g.de === 'no').length, 'GES supera', 'GES superan')}</b> el valor límite de 85 dB.` : Gs.some(g => g.de === 'ind') ? 'Hay GES en zona de indeterminación frente a 85 dB.' : 'Todos los GES evaluados cumplen con el valor límite.'}</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'punto', 'puntos')} de medición por tarea el ${d.fecha}, en ${esc(o.sede.toLowerCase())}, para ${G.pl(Gs.length, 'GES', 'GES')}. No incluye análisis de frecuencias ni mapa de ruido.</p>`,
          METODO: '<p><b>Norma.</b> ISO 9612:2025, estrategia <b>por tarea</b>: se mide el LAeq de cada tarea y se combina con su duración. Se escogió porque las tareas están bien definidas y se repiten.</p>'
            + G.h4(1, 'Análisis de trabajo') + tabla(['GES', 'Tarea o lugar', 'Duración (h/día)', 'Jornada (h)', 'Validó'], R.map(r => [r.g, esc(r.it.lugar), num(nu(r.it.th), 1), esc(r.it.jornada || '8'), esc(d.acomp)]), 'Tareas y tiempos por GES', 'Entrevista en campo con el supervisor y el trabajador')
            + G.h4(2, 'Número y duración de mediciones') + `<p>Por cada tarea se toman al menos 3 mediciones de al menos 5 minutos, o que cubran un ciclo completo. En esta visita: ${R.map(r => `${r.it.cod}, ${G.pl(r.n, 'medición', 'mediciones')}`).join('; ')}.${pocas ? ' Las tareas con menos de 3 se informan de forma preliminar.' : ''}</p>`
            + G.h4(3, 'Posición') + '<p>Sonómetro a 0,1 m a 0,4 m del oído más expuesto del trabajador o, sin trabajador, a la altura de la cabeza (1,55 m de pie, 0,80 m sentado). Con cortavientos. Se anotan eventos ajenos y se excluyen.</p>'
            + G.h4(4, 'Configuración') + G.configRuido(),
          RESULTADOS: tabla(['Punto', 'GES', 'Tarea o lugar', 'Mediciones LAeq (dB)', 'LAeq de la tarea', 'LCpeak', 'Tiempo en la tarea', 'Aporte a LEX,8h'],
              R.map(r => [r.it.cod, r.g, esc(r.it.lugar), G.nums(r.it.m).map(x => num(x, 1)).join('; '), num(r.L, 1) + NB + 'dB', isNaN(r.pico) ? '—' : num(r.pico, 1) + NB + 'dB(C)', num(nu(r.it.th), 1) + NB + 'h', num(r.aporte, 1) + NB + 'dB']),
              `Niveles por tarea, ${d.fecha}`, `Sonómetro ${son.map(e => e.modelo).filter((v, i, a) => a.indexOf(v) === i).join(', ')}; registro de campo Conhintec`)
            + '<p>El nivel de un punto no se clasifica como «riesgo bajo, medio o alto». El riesgo se decide con el LEX,8h del GES (sección 6.4). Niveles en dB con la ponderación en el símbolo de la magnitud y una cifra decimal.</p>'
            + G.eppRuido(eppFilas(R)),
          GRAFICAS: G.barrasG(Gs.map(g => [g.cod, g.lex, g.U, null, `${g.cod} · ${esc(g.nombre)}`]), [[85, 'Valor límite 85 dB'], [80, 'Acción 80 dB']], 'dB', 'Exposición diaria LEX,8h por GES, con su incertidumbre', 'Sección 6.4 y tabla de resultados',
              { tipo: 'max', accion: 80, desde: 60, hasta: Math.max(95, Math.ceil(Math.max(...Gs.map(g => g.lex + g.U)) + 2)), nota: 'El punto es el LEX,8h y la línea horizontal su incertidumbre U. Si la línea cruza el valor límite, el resultado es indeterminado.' }),
          CALCULO: ec('L<sub>EX,8h</sub> = 10 lg [ Σ (T<sub>m</sub> / T<sub>0</sub>) × 10<sup>0,1 L<sub>Aeq,m</sub></sup> ]', ['Tm, duración diaria de la tarea m (h)', 'LAeq,m, promedio energético de las mediciones de la tarea m (dB)', 'T0 = 8 h'])
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> El GES pasa ${num(nu(ej.it.th), 1)} h en la tarea a ${num(ej.L, 1)} dB. Su aporte es ${num(ej.L, 1)} + 10 lg(${num(nu(ej.it.th), 1)}/8) = ${num(ej.aporte, 1)}${NB}dB. El LEX,8h del GES suma el aporte de todas sus tareas: ${num(Gs.find(g => g.cod === ej.g).lex, 1)}${NB}dB.</p>`
            + '<p>Los niveles de cada tarea se promedian en energía, no aritméticamente, y se redondea solo el resultado final.</p>',
          INCERT: `<p>Con la estrategia por tarea, U combina la variación entre las mediciones de cada tarea (u1a), el instrumento (u2 = ${num(U2, 1)} dB, clase 2) y la posición (u3 = ${num(U3, 1)} dB), ponderados por el aporte de cada tarea al LEX,8h, con k = 1,65 (unilateral, 95 %). ${pocas ? 'En las tareas con menos de 3 mediciones u1a no se pudo calcular y U es la mínima.' : ''} Resultado por GES: ${Gs.map(g => `${g.cod} ± ${num(g.U, 1)} dB`).join('; ')}.</p>`,
          ESTADISTICA: estadRuido(Gs, pocas, 'Tareas'),
          PERIOD: periodRuido(Gs), MEDIC: G.medicRuido(Gs, R),
        },
        anexo: '<h4>Registro de cada punto</h4>' + tabla(['Punto', 'GES', 'Sonómetro', 'Hora', 'Mediciones (dB)', 'LCpeak (dB)', 'Protector', 'Ototóxicos'],
          R.map(r => [r.it.cod, r.g, r.it.eq || '—', r.it.hora || '—', G.nums(r.it.m).map(x => num(x, 1)).join('; '), isNaN(r.pico) ? '—' : num(r.pico, 1), esc(r.it.protector || 'Ninguno') + (r.it.nrr ? ` (NRR ${esc(r.it.nrr)})` : ''), r.it.oto === 'Sí' ? 'Sí' : 'No']),
          'Datos tomados en campo por punto', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
    },
  });

  /* ================= 12 · RUIDO EN DIADEMAS (micrófono en oído real) ================= */
  const UD = 1.65 * Math.sqrt(1.5 ** 2 + 1.0 ** 2);
  function calcDI(it) {
    const lo = nu(it.loido), dl = nu(it.dl), tc = nu(it.tc), te = nu(it.jornada) || 8, amb = nu(it.amb); if ([lo, dl, tc].some(isNaN)) return null;
    const lfd = lo - dl, e = (tc / 8) * Math.pow(10, lfd / 10) + (!isNaN(amb) && te > tc ? ((te - tc) / 8) * Math.pow(10, amb / 10) : 0), lex = 10 * Math.log10(e);
    const pico = nu(it.pico), picoMal = pico > 140;
    return { lfd, lex, U: UD, tc, te, amb, pico, picoMal, de: decide(lex, UD, picoMal), dosis: dosis(lex) };
  }
  G.registrar('DI', {
    etiqueta: 'Ruido en diademas', plantilla: 'PLANTILLA_DI', ic: 'diadema', color: 'c2', pref: 'T-', unidad: ['trabajador', 'trabajadores'], otro: 'Evaluar otro trabajador',
    peligro: 'peligro físico de ruido por uso de diademas y audífonos',
    objetivo: 'Determinar el LEX,8h equivalente en campo difuso de los usuarios de diadema y verificar el cumplimiento de 85 dB.',
    equipos: [{ tipo: 'Sistema de medición en oído (MIRE)' }, { tipo: 'Dosímetro', opc: 1 }, { tipo: 'Calibrador acústico' }],
    verif: verifAcus('Sistema de medición en oído (MIRE)'),
    pasos: [
      { tit: t => `${t.cod}: ¿quién se evalúa?`, sub: 'No escribas el nombre: el informe usa el código. Pide su consentimiento antes de poner la sonda.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: 'Ej.: Agente de servicio', ops: gesOps(['Agente de servicio', 'Agente de ventas', 'Supervisor de línea', 'Despachador']) },
        { k: 'diadema', t: 'texto', l: 'Diadema (marca y modelo)', ph: 'Ej.: Jabra Biz 1500' },
        { k: 'limit', t: 'chips', l: '¿Tiene limitador de volumen?', ops: ['Sí', 'No', 'No sabe'] },
        { k: 'jornada', t: 'num', l: 'Jornada real', u: 'h', def: '8' }] },
      { tit: 'Medición en el oído', sub: 'Sonda en el conducto auditivo, bajo la diadema. El otro oído con dosímetro para el ruido del puesto.', campos: [
        { k: 'eq', t: 'eq', l: 'Sistema MIRE', tipo: 'Sistema de medición en oído (MIRE)' },
        { k: 'hora', t: 'hora', l: 'Hora de inicio' },
        { k: 'loido', t: 'num', l: 'Nivel en el oído', u: 'dB', ph: '82,0', mitad: 1 },
        { k: 'dl', t: 'num', l: 'Corrección a campo difuso', u: 'dB', ph: '6,0', mitad: 1, ayuda: 'La da el software del sistema (función de transferencia ISO 11904-1).' },
        { k: 'tc', t: 'num', l: 'Horas en llamada al día', u: 'h', ph: '6', mitad: 1 },
        { k: 'amb', t: 'num', l: 'Ruido del puesto (LAeq)', u: 'dB(A)', opc: 1, mitad: 1 },
        { k: 'pico', t: 'num', l: 'LCpeak más alto', u: 'dB(C)', opc: 1 }] },
      { tit: 'Ototóxicos y foto', campos: [protCampos[2], { k: 'fotos', t: 'foto', l: 'Foto del montaje', max: 2 }] },
    ],
    obs: { 'Volumen muy alto': ['Controles de ingeniería', 'configurar un limitador de volumen en las diademas y en el software de telefonía.', 'Alta'],
      'Diadema sin limitador': ['Eliminación o sustitución', 'cambiar las diademas sin limitador por modelos con limitación acústica (protección contra picos y nivel máximo).', 'Alta'],
      'Puesto ruidoso': ['Controles de ingeniería', 'reducir el ruido del puesto (paneles absorbentes, separación entre puestos) para que el trabajador no suba el volumen.', 'Media'],
      'Llamadas seguidas sin pausa': ['Controles administrativos', 'programar pausas sin diadema y rotación entre llamadas y tareas sin audio.', 'Media'],
      'Refiere molestias auditivas': OBS['Refiere molestias auditivas'] },
    cond: ['La operación no estaba normal', 'Hubo pocas llamadas', 'Un trabajador se quitó la sonda', 'Faltó evaluar algún GES'],
    gen: ['Nivel en campo difuso y LEX,8h de cada trabajador', 'Incertidumbre y comparación con 85 dB'],
    listo: it => !!calcDI(it),
    calc(it) { const r = calcDI(it); if (!r) return { de: 'ind', titulo: 'Sin datos' };
      return Object.assign(r, { v: r.lex, u: 'dB', titulo: `LEX,8h de ${it.cod}`, lim: `Valor límite 85 dB · acción 80 dB${r.de === 'ind' ? ` · con la incertidumbre (± ${num(UD, 1)} dB) podría superar 85` : ''}`,
        kpis: [[num(r.lfd, 1), 'Campo difuso (dB)'], [num(r.tc, 1) + ' h', 'En llamada'], [num(r.dosis, 0) + NB + '%', 'Dosis']] }); },
    sub: (it, r) => `${esc(it.diadema || '')}${r ? ` · LEX,8h ${num(r.lex, 1)} dB` : ''}`,
    informe({ d, o, R, G: Gs }) {
      Gs.forEach(g => { const p = g.rs.slice().sort((a, b) => b.lex - a.lex)[0]; Object.assign(g, { lex: p.lex, U: p.U, de: p.de, picoMal: g.rs.some(r => r.picoMal) }); });
      const pocas = Gs.some(g => g.rs.length < 3), peor = R.slice().sort((a, b) => b.lex - a.lex)[0];
      const recs = []; recsRuido(recs, Gs, R); G.recsObs(recs, R, this);
      if (R.some(r => r.it.limit !== 'Sí')) recs.push(['Eliminación o sustitución', 'Usar solo diademas con limitador acústico y verificar su configuración en cada cambio de equipo o software.', 'Media']);
      if (pocas) recs.push(['Controles administrativos', 'Completar 3 jornadas por GES para tener estadística (EN 689) e incertidumbre de muestreo.', 'Media']);
      const ej = R[0];
      return { recs, red: G.redRuido(R.map(r => filaRuido(r.it.cod, r.it.ges, r.lex, r.de, [r])), [picosTxt(R.map(r => ({ cod: r.it.cod, picoMal: r.picoMal }))), R.some(r => r.it.limit === 'No') ? `${window.RED.cap(window.RED.lista(R.filter(r => r.it.limit === 'No').map(r => r.it.cod)))} ${R.filter(r => r.it.limit === 'No').length === 1 ? 'usa' : 'usan'} diademas sin limitador de volumen, así que nada impide que el nivel suba en una llamada fuerte.` : '']), concl: conclRuido(Gs).concat(['El nivel en el oído se convirtió a campo difuso antes de compararlo con 85 dB, como pide ISO 11904-1.', 'Ninguna conclusión se extiende a otros cargos, turnos ni a otras áreas de la empresa.']),
        limit: (pocas ? ['Menos de 3 jornadas por GES: no hay estadística ni u1.'] : []).concat(R.some(r => isNaN(r.amb)) ? ['No se midió el ruido del puesto en todos los trabajadores; el tiempo sin llamada se toma como sin exposición relevante.'] : [], ['La corrección a campo difuso se tomó del software del sistema de medición.']),
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${num(peor.lex, 1)} dB</b><span>LEX,8h más alto (${peor.it.cod}, ${esc(peor.it.ges)})</span></div><div class="dato"><b>${R.filter(r => r.de === 'ok' || r.de === 'acc').length} de ${R.length}</b><span>usuarios por debajo de 85 dB con su incertidumbre</span></div><div class="dato"><b>± ${num(UD, 1)} dB</b><span>incertidumbre (k = 1,65)</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay usuarios de diadema que superan el valor límite de 85 dB.</b> ' : R.some(r => r.de === 'ind') ? 'Hay usuarios en zona de indeterminación frente a 85 dB. ' : 'Todos los usuarios evaluados cumplen con el valor límite. '}El nivel medido dentro del oído se convierte a campo difuso para poder compararlo con el valor límite.</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'usuario de diadema evaluado', 'usuarios de diadema evaluados')} el ${d.fecha}, en ${esc(o.sede.toLowerCase())}, con la técnica de micrófono en oído real.</p>`,
          METODO: '<p><b>Norma.</b> ISO 11904-1:2002 (micrófono en oído real, técnica MIRE), con ISO 9612:2025 para la estrategia. El nivel medido en el oído se convierte a nivel equivalente en campo difuso con la función de transferencia por bandas de tercio de octava de la norma.</p>'
            + G.h4(1, 'Estrategia') + `<p>Jornada completa, 3 jornadas por GES. Se registra el modelo de diadema, si tiene limitador y el tiempo en llamada: ${R.map(r => `${r.it.cod}, ${esc(r.it.diadema || 'diadema sin dato')}, limitador ${esc((r.it.limit || '—').toLowerCase())}, ${num(r.tc, 1)} h en llamada`).join('; ')}.</p>`
            + G.h4(2, 'Montaje') + '<p>Micrófono sonda en el conducto auditivo, bajo la diadema, sin tocar el tímpano; el otro oído con dosímetro convencional para el ruido ambiente. Consentimiento informado del trabajador.</p>'
            + G.h4(3, 'Configuración') + G.configRuido(),
          RESULTADOS: tabla(['Trab.', 'GES', 'L en oído (dB)', 'Corrección a campo difuso (dB)', 'LAeq campo difuso', 'Tiempo en llamada (h)', 'Ruido del puesto', 'LEX,8h', 'U', 'LCpeak', 'Declaración'],
            R.map(r => [r.it.cod, r.g, num(nu(r.it.loido), 1), num(nu(r.it.dl), 1), num(r.lfd, 1) + NB + 'dB', num(r.tc, 1), isNaN(r.amb) ? '—' : num(r.amb, 1) + NB + 'dB', num(r.lex, 1) + NB + 'dB', '± ' + num(r.U, 1), isNaN(r.pico) ? '—' : num(r.pico, 1) + NB + 'dB(C)', DEC[r.de]]),
            `Resultados por trabajador, ${d.fecha}`, 'Archivos del sistema MIRE y del dosímetro; registro de campo Conhintec'),
          GRAFICAS: G.barrasG(R.map(r => [r.it.cod, r.lex, r.U, null, `${r.it.cod} · ${esc(r.it.ges)}`]), [[85, 'Valor límite 85 dB'], [80, 'Acción 80 dB']], 'dB', 'Nivel de exposición diaria LEX,8h por usuario de diadema', 'Tabla de resultados',
            { tipo: 'max', accion: 80, desde: 60, hasta: Math.max(95, Math.ceil(Math.max(...R.map(r => r.lex + r.U)) + 2)), nota: 'El punto es el LEX,8h y la línea horizontal su incertidumbre U.' }),
          CALCULO: ec('L<sub>Aeq,FD</sub> = L<sub>oído</sub> − ΔL ; &nbsp; L<sub>EX,8h</sub> = 10 lg [ (T<sub>c</sub>/T<sub>0</sub>) 10<sup>0,1 L<sub>Aeq,FD</sub></sup> + (T<sub>r</sub>/T<sub>0</sub>) 10<sup>0,1 L<sub>puesto</sub></sup> ]',
              ['Loído, nivel medido en el oído (dB)', 'ΔL, función de transferencia de campo difuso al oído (ISO 11904-1), que entrega el software por bandas de tercio de octava', 'Tc, tiempo en llamada (h)', 'Tr, resto de la jornada (h)', 'Lpuesto, ruido ambiente del puesto (dB)', 'T0 = 8 h'])
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> L<sub>Aeq,FD</sub> = ${num(nu(ej.it.loido), 1)} − ${num(nu(ej.it.dl), 1)} = ${num(ej.lfd, 1)}${NB}dB durante ${num(ej.tc, 1)} h${isNaN(ej.amb) ? '' : `, más ${num(ej.te - ej.tc, 1)} h a ${num(ej.amb, 1)} dB del puesto`}. LEX,8h = ${num(ej.lex, 1)}${NB}dB.</p>`,
          INCERT: `<p>U según ISO 9612 (k = 1,65) sumando la incertidumbre de la función de transferencia de ISO 11904-1 (1,5 dB) y la del instrumento (1,0 dB): U = 1,65 × √(1,5² + 1,0²) = <b>${num(UD, 1)} dB</b>.${pocas ? ' Con 3 jornadas por GES se agrega u1 y U será mayor.' : ''}</p>`,
          ESTADISTICA: estadRuido(Gs, pocas, 'GES'),
          PERIOD: '<p>Cada 2 años o al cambiar diademas o software de telefonía; antes si algún GES supera 85 dB.</p>', MEDIC: G.medicRuido(Gs, R),
        },
        anexo: '<h4>Registro de cada usuario</h4>' + tabla(['Trab.', 'GES', 'Diadema', 'Limitador', 'Sistema', 'Hora', 'Ototóxicos'],
          R.map(r => [r.it.cod, r.g, esc(r.it.diadema || '—'), esc(r.it.limit || '—'), r.it.eq || '—', r.it.hora || '—', r.it.oto === 'Sí' ? 'Sí' : 'No']), 'Datos tomados en campo por trabajador', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
    },
  });
})();
