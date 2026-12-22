/* Vibración de cuerpo entero (07, ISO 2631-1) y mano-brazo (09, ISO 5349). A(8) frente a valor de acción y valor límite (Directiva 2002/44/CE).
   Incertidumbre 30 %: si A(8) está a menos de 30 % de un criterio, es zona de indeterminación. */
(function () {
  const G = window.GEN, { num, esc, tabla, ec, NB, nu } = G;
  const decide = (a8, acc, lim) => a8 > lim ? 'no' : a8 * 1.3 > lim ? 'ind' : a8 >= acc ? 'acc' : 'ok';
  const DEC = { ok: 'Bajo valor de acción', acc: 'Sobre valor de acción', ind: 'Indeterminado (cerca del límite)', no: 'Supera el valor límite' };
  const SELLO = { ok: ['ok', 'Bajo valor de acción'], acc: ['bo', 'Sobre valor de acción'], ind: ['bo', 'Cerca del límite'], no: ['no', 'Supera el límite'] };
  const verifV = eq => ({ eq, u: 'm/s²', ph: '10,00', tol: 3, rel: true, dec: 2, tit: 'Verifica con el calibrador', sub: 'Pon el acelerómetro en el calibrador de vibraciones y escribe lo que marca.',
    texto: d => { const c = G.eqs(d, 'Calibrador de vibraciones')[0]; return `Cada acelerómetro se verificó con el ${c ? `calibrador ${esc(c.fab)} ${esc(c.modelo)}` : 'calibrador de vibraciones'} antes y después de las mediciones.`; } });
  const s2 = x => G.sig(x, 2);
  const gesOps = base => a => [...new Set([...a.items.filter((x, i) => i !== a.t).map(x => x.ges).filter(Boolean), ...base])].slice(0, 8);
  const comunes = (R, Gs, def, acc, lim, kind) => {
    const recs = [];
    R.forEach(r => { const nom = `${r.it.cod} · ${r.g} (${esc(r.it.equipo)})`;
      if (r.de === 'no') recs.push([kind === 'ce' ? 'Controles de ingeniería' : 'Eliminación o sustitución', `${nom}: A(8) = ${s2(r.a8)} m/s² supera el valor límite de ${num(lim, kind === 'ce' ? 2 : 1)} m/s²; ${kind === 'ce' ? 'mejorar la suspensión del asiento y el estado de la vía, y reducir la velocidad en terreno irregular' : 'cambiar la herramienta por una de menor vibración o con sistema antivibración'}.`, 'Alta']);
      if (r.de === 'no' || r.de === 'ind') recs.push(['Controles administrativos', `${nom}: limitar el tiempo de exposición a ${num(r.tMax, 1)} h/día para quedar bajo el valor límite, con rotación entre tareas.`, 'Alta']);
      else if (r.de === 'acc') recs.push(['Controles administrativos', `${nom}: supera el valor de acción; aplicar un programa de control de vibraciones (mantenimiento, rotación) y vigilancia médica.`, 'Media']); });
    G.recsObs(recs, R, def);
    return recs;
  };

  /* ================= 07 · CUERPO ENTERO ================= */
  function calcVC(it) {
    const x = nu(it.ax), y = nu(it.ay), z = nu(it.az), T = nu(it.T); if ([x, y, z, T].some(isNaN)) return null;
    const ej = [['x', 1.4 * x], ['y', 1.4 * y], ['z', z]].sort((a, b) => b[1] - a[1])[0], a8 = ej[1] * Math.sqrt(T / 8);
    return { x, y, z, T, eje: ej[0], aw: ej[1], a8, de: decide(a8, 0.5, 1.15), tMax: 8 * Math.pow(1.15 / ej[1], 2), fc: nu(it.fc), vdv: nu(it.vdv) };
  }

  /* redacción con lo de campo (redaccion.js) */
  const redVib = (R, lim, acc, mano) => ({ unidad: mano ? ['herramienta', 'herramientas'] : ['equipo', 'equipos'], que: 'la exposición diaria a vibración A(8)', u: 'm/s²', dec: 2, desde: 0, hasta: Math.max(lim * 1.3, Math.max(...R.map(r => r.a8)) * 1.15),
    filas: R.map(r => ({ cod: r.it.cod, nombre: r.it.equipo, v: r.a8, lim, acc, de: r.de, rs: [r], txtV: `${s2(r.a8)} m/s²`, txtLim: `${s2(lim)} m/s²`,
      dato: `Se usa ${num(r.T, r.T % 1 ? 1 : 0)} h al día${r.de === 'no' || r.de === 'ind' ? `; para quedar bajo el límite no debería pasar de ${num(r.tMax, 1)} h` : ''}.` })),
    titulo: mano ? '¿Cuánta vibración reciben las manos con cada herramienta?' : '¿Cuánta vibración recibe el cuerpo en cada equipo?',
    ejeNom: 'A(8) en m/s²', limNom: `Límite ${s2(lim)} m/s²`, accNom: `Nivel de acción ${s2(acc)} m/s²`,
    como: `cada barra es la vibración promedio que recibe ${mano ? 'la mano y el brazo' : 'el cuerpo'} en una jornada de 8 horas con ese ${mano ? 'equipo o herramienta' : 'equipo'}. La raya negra es el límite y la punteada el nivel de acción, desde el que hay que reducir la exposición y vigilar la salud.`,
    sinCausa: mano ? 'En campo no se marcó ninguna falla de la herramienta ni de la forma de uso, así que la vibración viene de la herramienta misma: la solución pasa por cambiarla o reducir el tiempo de uso.' : 'En campo no se marcó ninguna falla del equipo ni de las vías, así que la vibración viene del equipo y del terreno habituales: hay que revisar la suspensión, el asiento y el tiempo de uso.',
    notas: ['Las conclusiones aplican solo a los equipos, la fecha y las condiciones medidos.'] });
  G.registrar('VC', {
    etiqueta: 'Vibración cuerpo entero', plantilla: 'PLANTILLA_VC', ic: 'vibra', color: 'c5', pref: 'T-', unidad: ['equipo', 'equipos'], otro: 'Medir otro equipo',
    peligro: 'peligro físico de vibración de cuerpo entero',
    objetivo: 'Determinar la exposición diaria A(8) a vibración de cuerpo entero de los operadores de equipos móviles y compararla con los valores de acción y límite.',
    equipos: [{ tipo: 'Analizador de vibraciones' }, { tipo: 'Acelerómetro de asiento' }, { tipo: 'Calibrador de vibraciones' }],
    verif: verifV('Acelerómetro de asiento'), sello: SELLO,
    pasos: [
      { tit: '¿Qué equipo mides?', sub: 'Acelerómetro en el asiento, bajo las nalgas del operador. Al menos 20 minutos con arranques, frenadas y giros.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: 'Ej.: Montacarguista', ops: gesOps(['Montacarguista', 'Operador de cargador', 'Conductor de volqueta', 'Operador de retroexcavadora', 'Tractorista']) },
        { k: 'equipo', t: 'texto', l: 'Máquina', ph: 'Ej.: montacargas Toyota 2,5 t' },
        { k: 'terreno', t: 'chips', l: 'Terreno', ops: ['Pavimento liso', 'Pavimento con huecos', 'Destapado', 'Mixto'] },
        { k: 'T', t: 'num', l: 'Horas al día sentado en el equipo en movimiento', u: 'h', ph: '5', ayuda: 'Tiempo real en movimiento, no el turno.' },
        { k: 'tMet', t: 'chips', l: '¿Cómo sabes ese tiempo?', ops: ['Observación', 'Horómetro', 'Entrevista'] }] },
      { tit: 'Resultado del analizador', sub: 'Aceleración eficaz ponderada de cada eje, sin multiplicar por k: la app lo hace.', campos: [
        { k: 'eq', t: 'eq', l: 'Analizador', tipo: 'Analizador de vibraciones' },
        { k: 'hora', t: 'hora', l: 'Hora de inicio', mitad: 1 },
        { k: 'dur', t: 'num', l: 'Duración', u: 'min', ph: '20', mitad: 1 },
        { k: 'ax', t: 'num', l: 'Eje x (adelante-atrás)', u: 'm/s²', ph: '0,45' },
        { k: 'ay', t: 'num', l: 'Eje y (lado a lado)', u: 'm/s²', ph: '0,40' },
        { k: 'az', t: 'num', l: 'Eje z (vertical)', u: 'm/s²', ph: '0,70' },
        { k: 'fc', t: 'num', l: 'Factor de cresta', opc: 1, mitad: 1 },
        { k: 'vdv', t: 'num', l: 'VDV', u: 'm/s¹·⁷⁵', opc: 1, mitad: 1 },
        { k: 'fotos', t: 'foto', l: 'Foto del montaje con los ejes', max: 2 }] },
    ],
    obs: { 'Asiento en mal estado': ['Controles de ingeniería', 'cambiar o reparar el asiento y ajustar su suspensión al peso del operador.', 'Alta'],
      'Vías con huecos': ['Controles de ingeniería', 'mantener las vías y pisos de circulación (huecos, juntas, rampas).', 'Media'],
      'Llantas o suspensión gastadas': ['Controles de ingeniería', 'hacer mantenimiento a llantas y suspensión del equipo.', 'Media'],
      'Va muy rápido': ['Controles administrativos', 'fijar y controlar la velocidad máxima en terreno irregular.', 'Media'],
      'Refiere dolor lumbar': ['Controles administrativos', 'remitir a valoración osteomuscular y hacer seguimiento.', 'Alta'] },
    cond: ['El equipo trabajó poco', 'El terreno no era el habitual', 'Faltó medir algún equipo'],
    gen: ['Aceleración ponderada por eje', 'A(8) y comparación con 0,5 y 1,15 m/s²'],
    listo: it => !!calcVC(it),
    calc(it) { const r = calcVC(it); if (!r) return { de: 'ind', titulo: 'Sin datos' };
      return Object.assign(r, { v: r.a8, u: 'm/s²', dec: 2, titulo: `A(8) de ${it.cod}`, lim: 'Valor de acción 0,5 m/s² · valor límite 1,15 m/s²', kpis: [[`Eje ${r.eje}`, 'Eje dominante'], [s2(r.aw), 'k × aw (m/s²)'], [num(r.T, 1) + ' h', 'Exposición']] }); },
    sub: (it, r) => `${esc(it.equipo || '')}${r ? ` · A(8) ${s2(r.a8)} m/s²` : ''}`,
    informe({ d, o, R, G: Gs }) {
      const peor = R.slice().sort((a, b) => b.a8 - a.a8)[0], ej = R[0], recs = comunes(R, Gs, this, 0.5, 1.15, 'ce');
      if (R.some(r => r.fc > 9)) recs.push(['Controles de ingeniería', `Factor de cresta mayor que 9 en ${R.filter(r => r.fc > 9).map(r => r.it.cod).join(', ')}: hay golpes; evaluar con VDV (valor límite 21 m/s¹·⁷⁵).`, 'Media']);
      return { recs, red: redVib(R, 1.15, 0.5), filasGes: G.filasGes(Gs, r => r.it.equipo),
        concl: Gs.map(g => { const p = g.rs.slice().sort((a, b) => b.a8 - a.a8)[0]; return `${g.cod} (${esc(g.nombre)}): A(8) = ${s2(p.a8)} m/s² en ${esc(p.it.equipo)}. ${p.de === 'no' ? '<b>Supera el valor límite de 1,15 m/s².</b>' : p.de === 'ind' ? 'Está a menos de 30 % del valor límite: zona de indeterminación.' : p.de === 'acc' ? 'Supera el valor de acción (0,5 m/s²).' : 'Está bajo el valor de acción.'}`; })
          .concat(['El resultado depende del tiempo real sentado en movimiento; si cambia, cambia A(8).', 'Ninguna conclusión se extiende a otros equipos ni operadores.']),
        limit: ['Una medición por equipo: no hay estadística.', 'El tiempo de exposición se estimó por ' + [...new Set(R.map(r => (r.it.tMet || 'entrevista').toLowerCase()))].join(' y ') + '.'],
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${s2(peor.a8)} m/s²</b><span>A(8) más alto (${peor.it.cod}, ${esc(peor.it.equipo)})</span></div><div class="dato"><b>${R.filter(r => r.de !== 'ok').length} de ${R.length}</b><span>equipos sobre el valor de acción</span></div><div class="dato"><b>± 30 %</b><span>incertidumbre típica</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay operadores que superan el valor límite de 1,15 m/s².</b>' : R.some(r => r.de !== 'ok') ? 'Hay operadores sobre el valor de acción: se requiere un programa de control.' : 'Todos los operadores evaluados están bajo el valor de acción.'}</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'equipo móvil', 'equipos móviles')} medidos el ${d.fecha}, en ${esc(o.sede.toLowerCase())}.</p>`,
          METODO: '<p><b>Norma.</b> ISO 2631-1:1997. Acelerómetro triaxial de asiento entre el asiento y las nalgas del operador, sistema basicéntrico: x adelante-atrás, y lado a lado, z vertical. La foto del montaje está en el anexo.</p>'
            + G.h4(1, 'Tiempo de exposición') + `<p>Tiempo real sentado en el equipo en movimiento, no tiempo del turno: ${R.map(r => `${r.it.cod} ${num(r.T, 1)} h (${(r.it.tMet || 'entrevista').toLowerCase()})`).join('; ')}.</p>`
            + G.h4(2, 'Duración de la medición') + `<p>Al menos 20 minutos por tarea representativa, cubriendo arranques, frenadas y giros: ${R.map(r => `${r.it.cod} ${G.ok(r.it.dur) ? num(nu(r.it.dur), 0) + ' min' : '—'}${nu(r.it.dur) < 20 ? ' (<b>menos de 20 min</b>)' : ''}`).join('; ')}.</p>`,
          RESULTADOS: tabla(['Código', 'GES', 'Equipo', 'Terreno', 'awx', 'awy', 'awz', 'k × aw dominante', 'T (h)', 'A(8)', 'FC', 'Declaración'],
            R.map(r => [r.it.cod, r.g, esc(r.it.equipo), esc(r.it.terreno || '—'), s2(r.x), s2(r.y), s2(r.z), `${s2(r.aw)} (${r.eje})`, num(r.T, 1), s2(r.a8) + NB + 'm/s²', isNaN(r.fc) ? '—' : num(r.fc, 1), DEC[r.de]]),
            `Resultados por equipo, ${d.fecha} (m/s²)`, 'Analizador de vibraciones; registro de campo Conhintec'),
          GRAFICAS: G.barrasG(R.map(r => [r.it.cod, r.a8, r.a8 * 0.3, `${s2(r.a8)} m/s²`, `${r.it.cod} · ${esc(r.it.equipo)}`]), [[1.15, 'Límite 1,15'], [0.5, 'Acción 0,5']], 'm/s²', 'Exposición diaria A(8) por equipo', 'Tabla de resultados', { tipo: 'max', accion: 0.5, dec: 2, nota: 'La línea horizontal es la incertidumbre de 30 %.' }),
          CALCULO: ec('A(8) = max(k<sub>x</sub> a<sub>wx</sub> , k<sub>y</sub> a<sub>wy</sub> , a<sub>wz</sub>) × √(T / T<sub>0</sub>)', ['awx, awy, awz, aceleraciones eficaces ponderadas por eje (m/s²)', 'kx = ky = 1,4 (Wd); kz = 1 (Wk)', 'T, tiempo diario de exposición (h); T0 = 8 h'])
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> 1,4 × ${s2(ej.x)} = ${s2(1.4 * ej.x)}; 1,4 × ${s2(ej.y)} = ${s2(1.4 * ej.y)}; z = ${s2(ej.z)}. El mayor es el eje ${ej.eje}. A(8) = ${s2(ej.aw)} × √(${num(ej.T, 1)}/8) = <b>${s2(ej.a8)} m/s²</b>.</p>`,
          INCERT: '<p>La incertidumbre de una evaluación de vibraciones suele estar entre 20 % y 40 %, sobre todo por la variación entre operaciones, el tiempo de exposición y la posición del sensor. Se informa A(8) con 2 cifras significativas. Si A(8) está a menos de 30 % de un criterio, se trata como zona de indeterminación.</p>',
          ESTADISTICA: '<p>Con 1 medición por equipo no hay estadística. Categoría por GES: ' + Gs.map(g => { const p = g.rs.slice().sort((a, b) => b.a8 - a.a8)[0]; return `${g.cod}, «${DEC[p.de].toLowerCase()}»`; }).join('; ') + '.</p>',
          PERIOD: `<p>${R.some(r => r.de !== 'ok') ? 'Como hay equipos sobre el valor de acción: reevaluar en 1 año o al cambiar equipo, asiento o piso.' : 'Reevaluar al cambiar equipo, asiento o piso.'}</p>`,
          MEDIC: `<p>${R.some(r => r.de !== 'ok') ? `Incluir a ${[...new Set(R.filter(r => r.de !== 'ok').map(r => r.g))].join(', ')} en vigilancia de trastornos lumbares (valoración osteomuscular en exámenes periódicos).` : 'Seguir con los exámenes periódicos de la empresa, con énfasis osteomuscular.'}</p>`,
        },
        anexo: '<h4>Registro de cada medición</h4>' + tabla(['Código', 'Analizador', 'Hora', 'Duración (min)', 'VDV'], R.map(r => [r.it.cod, r.it.eq || '—', r.it.hora || '—', esc(r.it.dur || '—'), isNaN(r.vdv) ? '—' : num(r.vdv, 1)]), 'Datos tomados en campo', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
    },
  });

  /* ================= 09 · MANO-BRAZO ================= */
  function calcVM(it) {
    const x = nu(it.hx), y = nu(it.hy), z = nu(it.hz), m = nu(it.min); if ([x, y, z, m].some(isNaN)) return null;
    const ahv = Math.sqrt(x * x + y * y + z * z), T = m / 60, a8 = ahv * Math.sqrt(T / 8);
    return { x, y, z, m, T, ahv, a8, de: decide(a8, 2.5, 5), tMax: 8 * Math.pow(5 / ahv, 2) };
  }
  G.registrar('VM', {
    etiqueta: 'Vibración mano-brazo', plantilla: 'PLANTILLA_VM', ic: 'mano', color: 'c5', pref: 'H-', unidad: ['herramienta', 'herramientas'], otro: 'Medir otra herramienta',
    peligro: 'peligro físico de vibración mano-brazo',
    objetivo: 'Determinar la exposición diaria A(8) a vibración mano-brazo del personal que usa herramientas manuales motorizadas y compararla con los valores de acción y límite.',
    equipos: [{ tipo: 'Analizador de vibraciones' }, { tipo: 'Acelerómetro triaxial' }, { tipo: 'Calibrador de vibraciones' }],
    verif: verifV('Acelerómetro triaxial'), sello: SELLO,
    pasos: [
      { tit: '¿Qué herramienta mides?', sub: 'Acelerómetro en el punto de agarre. Al menos 3 muestras que sumen 1 minuto o más.', campos: [
        { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: 'Ej.: Pulidor', ops: gesOps(['Pulidor', 'Operario de mantenimiento', 'Albañil', 'Operario de ensamble', 'Carpintero']) },
        { k: 'equipo', t: 'texto', l: 'Herramienta', ph: 'Ej.: pulidora angular 4½"' },
        { k: 'oper', t: 'texto', l: 'Operación', ph: 'Ej.: desbaste de soldadura' },
        { k: 'mano', t: 'chips', l: 'Mano medida', ops: ['Derecha', 'Izquierda'] },
        { k: 'min', t: 'num', l: 'Minutos de gatillo al día', u: 'min', ph: '20', ayuda: 'Solo el tiempo con la herramienta vibrando en la mano.' },
        { k: 'tMet', t: 'chips', l: '¿Cómo sabes ese tiempo?', ops: ['Cronómetro', 'Observación', 'Entrevista'] }] },
      { tit: 'Resultado del analizador', sub: 'Aceleración ponderada Wh de cada eje, promedio de las muestras.', campos: [
        { k: 'eq', t: 'eq', l: 'Analizador', tipo: 'Analizador de vibraciones' },
        { k: 'hora', t: 'hora', l: 'Hora', mitad: 1 },
        { k: 'nm', t: 'num', l: 'Número de muestras', ph: '3', mitad: 1 },
        { k: 'hx', t: 'num', l: 'Eje x', u: 'm/s²', ph: '4,50' },
        { k: 'hy', t: 'num', l: 'Eje y', u: 'm/s²', ph: '2,80' },
        { k: 'hz', t: 'num', l: 'Eje z', u: 'm/s²', ph: '3,90' },
        { k: 'fotos', t: 'foto', l: 'Foto del montaje', max: 2 }] },
    ],
    obs: { 'Herramienta sin antivibración': ['Eliminación o sustitución', 'cambiar por una herramienta con sistema antivibración o de menor emisión declarada por el fabricante.', 'Media'],
      'Disco o broca gastada': ['Controles de ingeniería', 'cambiar discos, brocas y accesorios gastados o desbalanceados.', 'Media'],
      'Agarre con mucha fuerza': ['Controles administrativos', 'capacitar en agarre con la fuerza mínima necesaria y uso de soportes.', 'Baja'],
      'Manos frías': ['Elementos de protección personal', 'usar guantes que mantengan las manos calientes y secas (los guantes antivibración protegen poco).', 'Media'],
      'Refiere hormigueo o dedos blancos': ['Controles administrativos', 'remitir a valoración médica por síntomas vasculares o neurosensitivos.', 'Alta'] },
    cond: ['La herramienta se usó poco', 'La operación no era la habitual', 'Faltó medir alguna herramienta'],
    gen: ['Valor total de vibración por herramienta', 'A(8) y comparación con 2,5 y 5 m/s²'],
    listo: it => !!calcVM(it),
    calc(it) { const r = calcVM(it); if (!r) return { de: 'ind', titulo: 'Sin datos' };
      return Object.assign(r, { v: r.a8, u: 'm/s²', dec: 2, titulo: `A(8) de ${it.cod}`, lim: 'Valor de acción 2,5 m/s² · valor límite 5 m/s²', kpis: [[s2(r.ahv), 'ahv (m/s²)'], [num(r.m, 0) + ' min', 'De gatillo'], [num(r.tMax, 1) + ' h', 'Tiempo máximo']] }); },
    sub: (it, r) => `${esc(it.equipo || '')}${r ? ` · A(8) ${s2(r.a8)} m/s²` : ''}`,
    informe({ d, o, R, G: Gs }) {
      const peor = R.slice().sort((a, b) => b.a8 - a.a8)[0], ej = R[0], recs = comunes(R, Gs, this, 2.5, 5, 'mb');
      if (R.some(r => nu(r.it.nm) < 3)) recs.push(['Controles administrativos', 'Completar al menos 3 muestras por herramienta y operación.', 'Media']);
      return { recs, red: redVib(R, 5, 2.5, 1), filasGes: G.filasGes(Gs, r => `${r.it.equipo}: ${r.it.oper || ''}`),
        concl: Gs.map(g => { const p = g.rs.slice().sort((a, b) => b.a8 - a.a8)[0]; return `${g.cod} (${esc(g.nombre)}): A(8) = ${s2(p.a8)} m/s² con ${esc(p.it.equipo)}. ${p.de === 'no' ? '<b>Supera el valor límite de 5 m/s².</b>' : p.de === 'ind' ? 'Está a menos de 30 % del valor límite: zona de indeterminación.' : p.de === 'acc' ? 'Supera el valor de acción (2,5 m/s²).' : 'Está bajo el valor de acción.'}`; })
          .concat(['A(8) depende del tiempo de gatillo, no del tiempo de la tarea; si cambia, cambia el resultado.', 'Si una persona usa varias herramientas, su A(8) total combina todas: A(8) = √Σ A(8)i².']),
        limit: ['Una medición por herramienta: no hay estadística.', 'El tiempo de gatillo se estimó por ' + [...new Set(R.map(r => (r.it.tMet || 'entrevista').toLowerCase()))].join(' y ') + '.'],
        val: {
          RESUMEN: `<div class="resumen"><div class="dato"><b>${s2(peor.a8)} m/s²</b><span>A(8) más alto (${peor.it.cod}, ${esc(peor.it.equipo)})</span></div><div class="dato"><b>${R.filter(r => r.de !== 'ok').length} de ${R.length}</b><span>herramientas sobre el valor de acción</span></div><div class="dato"><b>± 30 %</b><span>incertidumbre típica</span></div></div>`
            + `<p>${R.some(r => r.de === 'no') ? '<b>Hay herramientas que llevan la exposición por encima del valor límite de 5 m/s².</b>' : R.some(r => r.de !== 'ok') ? 'Hay exposiciones sobre el valor de acción: se requiere un programa de control.' : 'Todas las exposiciones evaluadas están bajo el valor de acción.'}</p>`,
          ALCANCE: `<p>${G.pl(R.length, 'herramienta', 'herramientas')} medidas el ${d.fecha}, en ${esc(o.sede.toLowerCase())}.</p>`,
          METODO: '<p><b>Norma.</b> ISO 5349-1:2001 e ISO 5349-2:2001. Acelerómetro triaxial en el punto de agarre, con adaptador que no altere la vibración. Ejes según el sistema biodinámico de la mano. La foto del montaje está en el anexo.</p>'
            + G.h4(1, 'Tiempo de exposición') + `<p>Se mide el tiempo de gatillo (herramienta vibrando en la mano), no el tiempo de la tarea: ${R.map(r => `${r.it.cod} ${num(r.m, 0)} min/día (${(r.it.tMet || 'entrevista').toLowerCase()})`).join('; ')}.</p>`
            + G.h4(2, 'Número de mediciones') + `<p>Al menos 3 muestras por herramienta y operación, con duración total de al menos 1 minuto: ${R.map(r => `${r.it.cod} ${G.ok(r.it.nm) ? num(nu(r.it.nm), 0) : '—'} muestras`).join('; ')}.</p>`,
          RESULTADOS: tabla(['Código', 'GES', 'Herramienta', 'Operación', 'Mano', 'ahwx', 'ahwy', 'ahwz', 'ahv', 'Gatillo (min/día)', 'A(8)', 'Declaración'],
            R.map(r => [r.it.cod, r.g, esc(r.it.equipo), esc(r.it.oper || '—'), esc(r.it.mano || '—'), s2(r.x), s2(r.y), s2(r.z), s2(r.ahv), num(r.m, 0), s2(r.a8) + NB + 'm/s²', DEC[r.de]]),
            `Resultados por herramienta, ${d.fecha} (m/s²)`, 'Analizador de vibraciones; registro de campo Conhintec'),
          GRAFICAS: G.barrasG(R.map(r => [r.it.cod, r.a8, r.a8 * 0.3, `${s2(r.a8)} m/s²`, `${r.it.cod} · ${esc(r.it.equipo)}`]), [[5, 'Límite 5'], [2.5, 'Acción 2,5']], 'm/s²', 'Exposición diaria A(8) por herramienta', 'Tabla de resultados', { tipo: 'max', accion: 2.5, dec: 2, nota: 'La línea horizontal es la incertidumbre de 30 %.' }),
          CALCULO: ec('a<sub>hv</sub> = √(a<sub>hwx</sub>² + a<sub>hwy</sub>² + a<sub>hwz</sub>²) ; &nbsp; A(8) = a<sub>hv</sub> × √(T / T<sub>0</sub>)', ['ahw, aceleración eficaz ponderada Wh por eje (m/s²)', 'T, tiempo diario de gatillo (h); T0 = 8 h'])
            + `<p><b>Ejemplo, ${ej.it.cod}.</b> a<sub>hv</sub> = √(${s2(ej.x)}² + ${s2(ej.y)}² + ${s2(ej.z)}²) = ${s2(ej.ahv)} m/s². A(8) = ${s2(ej.ahv)} × √(${num(ej.T, 3)}/8) = <b>${s2(ej.a8)} m/s²</b>.</p>`,
          INCERT: '<p>La incertidumbre de una evaluación de vibraciones suele estar entre 20 % y 40 %, sobre todo por la variación entre operaciones, el tiempo de exposición y la posición del sensor. Se informa A(8) con 2 cifras significativas. Si A(8) está a menos de 30 % de un criterio, se trata como zona de indeterminación.</p>',
          ESTADISTICA: '<p>Con 1 medición por herramienta no hay estadística. Categoría: ' + R.map(r => `${r.it.cod}, «${DEC[r.de].toLowerCase()}»`).join('; ') + ', sujeta a confirmar el tiempo de gatillo.</p>',
          PERIOD: '<p>Reevaluar cuando cambie la herramienta o la frecuencia de la tarea' + (R.some(r => r.de !== 'ok') ? ', y en 1 año para las que superan el valor de acción' : '') + '.</p>',
          MEDIC: '<p>Preguntar en los exámenes periódicos por síntomas vasculares (dedos blancos) y neurosensitivos (hormigueo, adormecimiento).</p>',
        },
        anexo: '<h4>Registro de cada medición</h4>' + tabla(['Código', 'Analizador', 'Hora', 'Muestras'], R.map(r => [r.it.cod, r.it.eq || '—', r.it.hora || '—', esc(r.it.nm || '—')]), 'Datos tomados en campo', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
    },
  });
})();
