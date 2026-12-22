/* Agentes químicos (04) y material particulado (05): muestreo personal con bomba y análisis de laboratorio (programa/quim.py, t04, t05).
   En campo: se monta la bomba (caudal inicial, hora), se retira (caudal final, hora). El resultado llega días después del laboratorio:
   se escribe sobre el borrador (pantalla «Resultados del laboratorio»). C = masa / volumen; µg/L = mg/m³.
   Valor límite: TLV-TWA de ACGIH (editable en la definición), ajustado por jornada con Brief y Scala. Decisión con U = 30 % (EN 482). */
(function () {
  const G = window.GEN, { num, esc, tabla, ec, pend, NB, nu } = G;
  const mg = (ppm, pm) => ppm * pm / 24.45;
  const QU = {
    'Tolueno': { cas: '108-88-3', ppm: 20, pm: 92.14, met: 'NIOSH 1501, tubo de carbón activado', bei: 'tolueno en sangre u o-cresol en orina', org: 'sistema nervioso' },
    'Acetona': { cas: '67-64-1', ppm: 250, pm: 58.08, met: 'NIOSH 1300, tubo de carbón activado', bei: 'acetona en orina', org: 'sistema nervioso' },
    'n-Hexano': { cas: '110-54-3', ppm: 50, pm: 86.18, met: 'NIOSH 1500, tubo de carbón activado', bei: '2,5-hexanodiona en orina', org: 'nervio periférico' },
    'Metiletilcetona': { cas: '78-93-3', ppm: 200, pm: 72.11, met: 'NIOSH 2500, tubo adsorbente', bei: 'metiletilcetona en orina', org: 'sistema nervioso' },
    'Acetato de etilo': { cas: '141-78-6', ppm: 400, pm: 88.11, met: 'NIOSH 1457, tubo de carbón activado', org: 'vías respiratorias' },
    'Alcohol isopropílico': { cas: '67-63-0', ppm: 200, pm: 60.10, met: 'NIOSH 1400, tubo de carbón activado', org: 'vías respiratorias' },
    'Metanol': { cas: '67-56-1', ppm: 200, pm: 32.04, met: 'NIOSH 2000, tubo de sílica gel', bei: 'metanol en orina', org: 'sistema nervioso' },
    'Formaldehído': { cas: '50-00-0', ppm: 0.1, pm: 30.03, met: 'NIOSH 2016, cartucho con DNPH', org: 'vías respiratorias' },
    'Ácido fluorhídrico (como F)': { cas: '7664-39-3', ppm: 0.5, pm: 20.01, met: 'NIOSH 7906, filtro impregnado con carbonato', bei: 'fluoruro en orina', org: 'vías respiratorias' },
    'Amoníaco': { cas: '7664-41-7', ppm: 25, pm: 17.03, met: 'NIOSH 6015, tubo de sílica gel tratada', org: 'vías respiratorias' },
    'Ácido sulfúrico (torácica)': { cas: '7664-93-9', vl: 0.2, met: 'NIOSH 7908, filtro', org: 'vías respiratorias' },
  };
  const MP = {
    'Partículas respirables (PNOS)': { cas: '—', vl: 3, frac: 'Respirable', met: 'NIOSH 0600, ciclón y filtro de PVC, gravimetría', org: 'pulmón' },
    'Partículas inhalables (PNOS)': { cas: '—', vl: 10, frac: 'Inhalable', met: 'Muestreador IOM y gravimetría (NIOSH 0500 como referencia)', org: 'vías respiratorias' },
    'Sílice cristalina respirable': { cas: '14808-60-7', vl: 0.025, frac: 'Respirable', met: 'NIOSH 7500, ciclón y difracción de rayos X', org: 'pulmón' },
    'Manganeso (inhalable)': { cas: '7439-96-5', vl: 0.1, frac: 'Inhalable', met: 'NIOSH 7303, ICP', org: 'sistema nervioso' },
    'Manganeso (respirable)': { cas: '7439-96-5', vl: 0.02, frac: 'Respirable', met: 'NIOSH 7303 con ciclón, ICP', org: 'sistema nervioso' },
    'Plomo': { cas: '7439-92-1', vl: 0.05, frac: 'Inhalable', met: 'NIOSH 7303, ICP', bei: 'plomo en sangre', org: 'sistema nervioso y sangre' },
    'Cobalto': { cas: '7440-48-4', vl: 0.02, frac: 'Inhalable', met: 'NIOSH 7303, ICP', bei: 'cobalto en orina', org: 'pulmón' },
    'Cromo metálico': { cas: '7440-47-3', vl: 0.5, frac: 'Inhalable', met: 'NIOSH 7303, ICP', org: 'vías respiratorias' },
    'Níquel (insoluble)': { cas: '7440-02-0', vl: 0.2, frac: 'Inhalable', met: 'NIOSH 7303, ICP', org: 'pulmón' },
    'Cobre (humos)': { cas: '7440-50-8', vl: 0.2, frac: 'Humos', met: 'NIOSH 7303, ICP', org: 'vías respiratorias' },
    'Óxido de zinc (respirable)': { cas: '1314-13-2', vl: 2, frac: 'Respirable', met: 'NIOSH 7303, ICP', org: 'vías respiratorias' },
    'Óxido de hierro (respirable)': { cas: '1309-37-1', vl: 5, frac: 'Respirable', met: 'NIOSH 7303, ICP', org: 'pulmón' },
  };
  const OBS = {
    'Sin extracción localizada': ['Controles de ingeniería', 'instalar extracción localizada en el punto de emisión, con velocidad de captura adecuada (ACGIH, Industrial Ventilation), y verificar su caudal cada año.', 'Alta'],
    'Recipientes abiertos': ['Controles administrativos', 'mantener tapados los recipientes cuando no se usan y trasvasar en sitio ventilado.', 'Media'],
    'No usa respirador': ['Elementos de protección personal', 'usar el respirador definido en el programa de protección respiratoria durante toda la tarea.', 'Alta'],
    'Filtro no adecuado': ['Elementos de protección personal', 'cambiar el filtro o cartucho por uno adecuado al contaminante y definir su frecuencia de cambio.', 'Alta'],
    'Derrames o mal almacenamiento': ['Controles administrativos', 'corregir el almacenamiento (compatibilidad, rotulado SGA) y tener kit de derrames en el área.', 'Media'],
    'Sin fichas de seguridad': ['Controles administrativos', 'tener en el área las fichas de datos de seguridad (FDS) actualizadas de todos los productos, según el Decreto 1496 de 2018.', 'Media'],
  };
  const RESP = ['Ninguna', 'Respirador desechable N95', 'Media cara con filtro', 'Cara completa'];

  function muestra(it, cat) {
    const qi = nu(it.qi), qf = nu(it.qf), t = G.minutos(it.ini, it.hfin); if (isNaN(qi) || isNaN(qf) || isNaN(t)) return null;
    const q = (qi + qf) / 2, dq = Math.abs(qf - qi) / qi * 100, V = q * t, h = nu(it.jornada) || 8, FR = h > 8 ? (8 / h) * (24 - h) / 16 : 1;
    const ans = (it.analitos || []).map(n => {
      const nom = n === 'Otro' ? (it.otro || 'Otro analito') : n, c = cat[n] || { cas: it.otroCas || '—', vl: nu(it.otroVl), met: 'método del laboratorio', frac: '—' };
      const vl = c.vl ?? mg(c.ppm, c.pm), vla = vl * FR, l = (it.lab || {})[n] || {}, m = nu(l.masa), lq = nu(l.loq);
      let C = NaN, menor = false, de = 'pend';
      if (!isNaN(m)) { C = m / V; de = C > vla ? 'no' : C * 1.3 > vla ? 'ind' : C / vla >= 0.5 ? 'acc' : 'ok'; }
      else if (!isNaN(lq)) { C = lq / V; menor = true; de = C <= vla ? 'ok' : 'ind'; }
      return { n, nom, c, vl, vla, C, menor, de, idx: C / vla, loqMax: 0.1 * vla * V };
    });
    const anul = dq > 5, peso = { no: 5, ind: 4, pend: 3, acc: 2, ok: 1 };
    const de = anul ? 'anul' : ans.reduce((w, a) => peso[a.de] > peso[w] ? a.de : w, 'ok');
    return { qi, qf, q, dq, t, V, h, FR, ans, anul, de };
  }
  const SELLO = { pend: ['bo', 'Falta laboratorio'], anul: ['no', 'Muestra anulada'], ok: ['ok', 'Cumple'], acc: ['bo', 'Sobre nivel de acción'], ind: ['bo', 'Indeterminado'], no: ['no', 'No cumple'] };
  const DEC = { ok: 'Cumple', acc: 'Cumple (sobre 50 % del VL)', ind: 'Indeterminado', no: 'No cumple', pend: pend('resultado del laboratorio'), anul: 'Anulada (caudal)' };
  const cTxt = a => isNaN(a.C) ? pend('resultado del laboratorio') : (a.menor ? '&lt; ' : '') + G.sig(a.C, 2);

  function definir(cod, cat, extra) {
    const esMP = cod === 'MP';
    G.registrar(cod, Object.assign({
      ic: esMP ? 'polvo' : 'gota', color: esMP ? 'c4' : 'c3', pref: 'M-', unidad: ['muestra', 'muestras'], otro: 'Montar otra muestra', lab: true,
      equipos: [{ tipo: 'Bomba de muestreo personal', multi: 1, pl: 'Bombas de muestreo personal' }, { tipo: 'Calibrador de caudal' }],
      verif: null, enCurso: ['bomba muestreando', 'bombas muestreando'], ayudaLista: 'Al final de la jornada toca cada muestra para retirar la bomba y anotar el caudal final.', retirar: 'Retirar',
      verbo1: 'Montó la bomba de', verbo2: 'Retiró la bomba de', etiLista: 'Muestras de la visita', kpiOk: 'Cumplen',
      sello: SELLO,
      pasos: [
        { tit: t => `<span class="nw">${t.cod}</span>: ¿a quién muestreas?`, sub: 'Muestra personal en la zona respiratoria. No escribas el nombre: el informe usa el código.', campos: [
          { k: 'trab', t: 'texto', l: 'Código del trabajador', def: a => 'T-' + String(a.items.length + 1).padStart(2, '0') },
          { k: 'ges', t: 'texto', l: 'Cargo o GES', ph: esMP ? 'Ej.: Pulidor' : 'Ej.: Operario de pintura', ops: a => [...new Set([...a.items.filter((x, i) => i !== a.t).map(x => x.ges).filter(Boolean), ...(esMP ? ['Pulidor', 'Soldador', 'Operario de molienda', 'Operario de corte'] : ['Operario de pintura', 'Operario de mezclas', 'Auxiliar de laboratorio', 'Operario de limpieza'])])].slice(0, 8) },
          { k: 'tareas', t: 'texto', l: 'Tareas durante el muestreo', ph: esMP ? 'Ej.: pulido de piezas de acero' : 'Ej.: pintura con pistola' },
          { k: 'jornada', t: 'num', l: 'Jornada real', u: 'h', def: '8' }] },
        { tit: '¿Qué se va a analizar?', sub: 'Toca uno o varios. El valor límite de cada uno ya está en la app.', campos: [
          { k: 'analitos', t: 'multi', l: esMP ? 'Analitos o fracción' : 'Sustancias', ops: Object.keys(cat).concat('Otro') },
          { k: 'otro', t: 'texto', l: 'Nombre del otro analito', si: it => (it.analitos || []).includes('Otro') },
          { k: 'otroVl', t: 'num', l: 'Valor límite del otro (TLV-TWA)', u: 'mg/m³', si: it => (it.analitos || []).includes('Otro') },
          { k: 'medio', t: 'chips', l: 'Medio de captación', ops: esMP ? ['Casete 37 mm', 'Muestreador IOM', 'Ciclón + filtro'] : ['Tubo de carbón activado', 'Tubo de sílica gel', 'Cartucho DNPH', 'Filtro impregnado', 'Otro medio'] },
          { k: 'codMedio', t: 'texto', l: 'Código o lote del medio', opc: 1 }] },
        { tit: 'Arranca la bomba', sub: 'Calibra el caudal con el tren completo (el medio puesto) antes de empezar.', campos: [
          { k: 'bomba', t: 'eq', l: 'Bomba', tipo: 'Bomba de muestreo personal' },
          { k: 'qi', t: 'num', l: 'Caudal inicial', u: 'L/min', ph: esMP ? '2,000' : '0,200', mitad: 1 },
          { k: 'ini', t: 'hora', l: 'Hora de inicio', mitad: 1 },
          { k: 'fotos', t: 'foto', l: 'Foto del montaje', max: 2 }], boton: 'Ya está muestreando' },
        { retiro: 1, tit: t => `Retira la bomba de <span class="nw">${t.cod}</span>`, sub: 'Vuelve a medir el caudal con el tren completo, sin quitar el medio.', campos: [
          { k: 'hfin', t: 'hora', l: 'Hora de retiro', mitad: 1 },
          { k: 'qf', t: 'num', l: 'Caudal final', u: 'L/min', mitad: 1 },
          { k: 'resp', t: 'chips', l: 'Protección respiratoria usada', ops: RESP },
          { k: 'nota', t: 'nota', l: 'Rotula y sella el medio. El resultado del laboratorio se escribe después, sobre el borrador del informe.' }] },
      ],
      obs: OBS, cond: ['El proceso no estaba normal', 'Hubo paradas de producción', 'Un trabajador se quitó la bomba', 'Faltó muestrear algún GES'],
      gen: ['Volumen de cada muestra y valor límite ajustado', 'Concentraciones con los datos del laboratorio'],
      listo: it => !!muestra(it, cat),
      calc(it) {
        const m = muestra(it, cat); if (!m) return { de: 'pend', titulo: 'Sin datos' };
        const conLab = m.ans.filter(a => !isNaN(a.C)), peor = conLab.slice().sort((a, b) => b.idx - a.idx)[0];
        return Object.assign(m, peor && !m.anul ? { v: peor.idx * 100, u: '%', dec: 0, titulo: `${esc(peor.nom)}: concentración frente al valor límite`, lim: `${peor.menor ? '&lt; ' : ''}${G.sig(peor.C, 2)} mg/m³ frente a ${G.sig(peor.vla, 2)} mg/m³` }
          : { v: m.V, u: 'L', dec: 0, titulo: 'Volumen muestreado', lim: m.anul ? `El caudal cambió ${num(m.dq, 1)} % (máximo 5 %): la muestra se anula y se repite.` : 'El resultado llega del laboratorio y se escribe sobre el borrador.',
            nota: m.anul ? '' : 'Para que el laboratorio pueda concluir, su LOQ debe ser menor o igual a: ' + m.ans.map(a => `${esc(a.nom)} ${G.sig(a.loqMax * 1000 / 1000, 2)} µg`).join(' · ') + '.' },
          { kpis: [[num(m.t, 0) + ' min', 'Tiempo'], [num(m.q, 3), 'Caudal prom. (L/min)'], [num(m.dq, 1) + ' %', 'Cambio de caudal']] });
      },
      sub: (it, r) => `${esc(it.trab || '')}${it.bomba ? ' · ' + it.bomba : ''} · ${r ? `${num(r.V, 0)} L · ${(it.analitos || []).length} ${(it.analitos || []).length === 1 ? 'analito' : 'analitos'}` : it.ini ? 'desde las ' + it.ini : 'sin terminar'}`,
      alertas: (a, R) => R.filter(([, r]) => r.anul).map(([it, r]) => `${it.cod}: el caudal cambió ${num(r.dq, 1)} %; la muestra se anula y hay que repetirla.`),
      informe({ d, o, R, G: Gs }) {
        const filas = [], items = [];
        R.forEach(r => r.ans.forEach(a => { filas.push({ r, a }); }));
        const vale = filas.filter(x => !x.r.anul), conLab = vale.filter(x => !isNaN(x.a.C)), sinLab = vale.filter(x => isNaN(x.a.C));
        const nombres = [...new Set(filas.map(x => x.a.nom))], pocas = Gs.some(g => g.rs.length < 3);
        const cal = G.eqs(d, 'Calibrador de caudal')[0];
        // estadística por GES y analito (EN 689: con 3 o más muestras; < LOQ se toma como LOQ/2)
        const est = []; Gs.forEach(g => nombres.forEach(n => { const v = conLab.filter(x => x.r.g === g.cod && x.a.nom === n); if (!v.length) return;
          const cs = v.map(x => x.a.menor ? x.a.C / 2 : x.a.C), vla = v[0].a.vla;
          if (cs.length >= 3) { const ln = cs.map(Math.log), mu = ln.reduce((s, y) => s + y, 0) / ln.length, sd = Math.sqrt(ln.reduce((s, y) => s + (y - mu) ** 2, 0) / (ln.length - 1)), gm = Math.exp(mu), gsd = Math.exp(sd), p95 = gm * Math.pow(gsd, 1.645);
            est.push([`${g.cod} · ${esc(n)}`, cs.length, G.sig(gm, 2), num(gsd, 2), G.sig(p95, 2), G.sig(vla, 2), `${G.AIHA(p95 / vla * 100)[0]} (${G.AIHA(p95 / vla * 100)[1]})`]); }
          else { const mx = Math.max(...cs); est.push([`${g.cod} · ${esc(n)}`, cs.length, '—', '—', '—', G.sig(vla, 2), `${G.AIHA(mx / vla * 100)[0]} preliminar (${G.AIHA(mx / vla * 100)[1]})`]); } }));
        // recomendaciones
        const recs = [];
        vale.forEach(({ r, a }) => { const nom = `${r.it.cod} · ${r.g} (${esc(a.nom)})`;
          if (a.de === 'no') recs.push(['Controles de ingeniería', `${nom}: la concentración supera el valor límite (${G.sig(a.C, 2)} frente a ${G.sig(a.vla, 2)} mg/m³); instalar o mejorar la extracción localizada o encerrar el proceso.`, 'Alta']);
          else if (a.de === 'ind') recs.push(['Controles de ingeniería', `${nom}: ${a.menor ? 'el límite de cuantificación del laboratorio no permite concluir; repetir con mayor volumen o un método más sensible' : 'resultado cercano al valor límite; mejorar la ventilación del puesto y repetir el muestreo'}.`, 'Media']);
          else if (a.de === 'acc') recs.push(['Controles administrativos', `${nom}: supera el 50 % del valor límite; incluir al GES en vigilancia y reevaluar en 1 año.`, 'Media']); });
        if (vale.some(x => x.a.de === 'no' || x.a.de === 'ind')) recs.push(['Elementos de protección personal', 'Mientras se implementan los controles: respirador con factor de protección asignado (APF) suficiente, filtro adecuado al contaminante y programa de protección respiratoria con prueba de ajuste.', 'Alta']);
        G.recsObs(recs, R, this);
        if (R.some(r => r.anul)) recs.push(['Controles administrativos', `Repetir las muestras anuladas por cambio de caudal mayor que 5 % (${R.filter(r => r.anul).map(r => r.it.cod).join(', ')}).`, 'Alta']);
        if (pocas) recs.push(['Controles administrativos', 'Completar al menos 3 muestras por GES en jornadas distintas para la prueba preliminar de EN 689.', 'Media']);
        const ej = conLab[0] || vale[0];
        const concl = [];
        Gs.forEach(g => { const v = vale.filter(x => x.r.g === g.cod); if (!v.length) return;
          const peor = v.filter(x => !isNaN(x.a.C)).sort((a, b) => b.a.idx - a.a.idx)[0];
          concl.push(`${g.cod} (${esc(g.nombre)}): ${peor ? `${esc(peor.a.nom)} ${peor.a.menor ? 'por debajo del límite de cuantificación' : `con ${G.sig(peor.a.C, 2)} mg/m³`} (${num(peor.a.idx * 100, 0)} % del valor límite ajustado). ${peor.a.de === 'no' ? '<b>Supera el valor límite.</b>' : peor.a.de === 'ind' ? (peor.a.menor ? 'El LOQ no permite concluir.' : 'Zona de indeterminación.') : peor.a.de === 'acc' ? 'Cumple, pero supera el 50 % del valor límite.' : 'Cumple.'}` : 'pendiente del resultado del laboratorio.'}`); });
        if (sinLab.length) concl.push(`Faltan los resultados del laboratorio de ${G.pl(new Set(sinLab.map(x => x.r.it.cod)).size, 'muestra', 'muestras')}: la conclusión de cumplimiento se completa cuando lleguen.`);
        concl.push('Un resultado «menor que el LOQ» solo prueba cumplimiento si LOQ/V es menor que el valor límite.');
        const limit = (pocas ? ['Menos de 3 muestras por GES: no hay estadística (EN 689).'] : []).concat(R.some(r => r.anul) ? ['Hay muestras anuladas por cambio de caudal.'] : [], sinLab.length ? ['Resultados de laboratorio pendientes.'] : [],
          esMP && R.some(r => r.it.medio === 'Casete 37 mm') ? ['El casete cerrado de 37 mm no separa fracción inhalable ni respirable: el resultado se reporta como «total».'] : [], ['La acreditación del laboratorio por analito se anexa con su informe.']);
        const et = x => x.r.ans.length > 1 ? x.r.it.cod + 'abcdefgh'[x.r.ans.indexOf(x.a)] : x.r.it.cod;
        const graf = conLab.length ? G.barrasG(conLab.map(x => [et(x), x.a.idx * 100, x.a.idx * 30, `${x.a.menor ? '&lt; ' : ''}${num(x.a.idx * 100, 0)} %`, `${x.r.it.cod} · ${esc(x.a.nom)}`]), [[100, 'Valor límite ajustado (100 %)'], [50, 'Acción 50 %']], '%',
          'Concentración como porcentaje del valor límite ajustado', 'Tabla de resultados', { tipo: 'max', accion: 50, dec: 0, nota: 'Porcentaje = concentración ÷ valor límite ajustado a la jornada. La línea es la incertidumbre de 30 % (EN 482). ' + conLab.map(x => `${et(x)}: ${esc(x.a.nom)}`).join('; ') + '.' })
          : `<div class="graf"><div class="g-tit">Gráfica §. Concentración frente al valor límite</div><p class="g-nota">La gráfica se genera cuando el laboratorio entregue los resultados.</p></div>`;
        const tablaCrit = tabla(['Agente', 'CAS', 'TLV-TWA', esMP ? 'Fracción' : 'Equivalente', 'Método de muestreo y análisis', 'Fuente'],
          nombres.map(n => { const a = filas.find(x => x.a.nom === n).a; return [esc(n), a.c.cas || '—', a.c.ppm ? `${num(a.c.ppm, a.c.ppm < 1 ? 1 : 0)} ppm` : `${G.sig(a.vl, 2)} mg/m³`, esMP ? (a.c.frac || '—') : a.c.ppm ? `${G.sig(a.vl, 2)} mg/m³` : '—', esc(a.c.met), 'ACGIH 2026'] }),
          'Valores límite aplicados', 'ACGIH 2026. Conversión ppm a mg/m³ a 25 °C y 101,325 kPa. Verificar valores en la edición vigente.');
        const jorn = [...new Set(R.map(r => r.h))];
        const red = { unidad: ['resultado', 'resultados'], que: 'la concentración frente al valor límite', u: '%', dec: 0, desde: 0, hasta: Math.max(120, Math.ceil(Math.max(0, ...conLab.map(x => x.a.idx * 100)) / 20) * 20 + 10),
          filas: vale.map(x => ({ cod: et(x), nombre: `${x.a.nom} · ${x.r.g}`, v: isNaN(x.a.C) ? NaN : x.a.idx * 100, lim: 100, acc: 50, de: isNaN(x.a.C) ? 'pend' : x.a.de, rs: [x.r],
            txtV: isNaN(x.a.C) ? '' : `${x.a.menor ? '&lt; ' : ''}${num(x.a.idx * 100, 0)} %`,
            dato: isNaN(x.a.C) ? '' : `${x.a.menor ? 'El laboratorio no lo detectó por encima de su límite de cuantificación' : `Se midieron ${G.sig(x.a.C, 2)} mg/m³ de ${esc(x.a.nom)}`}, frente a ${G.sig(x.a.vla, 2)} mg/m³ permitidos para la jornada.` })),
          titulo: '¿Qué tan cerca del límite está cada sustancia?', ejeNom: '% del valor límite ajustado a la jornada', limNom: 'Valor límite (100 %)', accNom: 'Nivel de acción (50 %)',
          como: 'cada barra es la concentración medida como porcentaje de lo máximo permitido para la jornada. Si la barra pasa la raya negra (100 %), se supera el límite; desde la punteada (50 %) hay que vigilar y volver a medir.',
          sinCausa: 'En campo no se marcó ninguna falla de control, así que la concentración viene del proceso tal como opera hoy: hay que controlarla en la fuente.',
          vacia: `<div class="graf"><div class="g-tit">Gráfica §. ¿Qué tan cerca del límite está cada sustancia?</div><p class="g-nota">La gráfica se genera cuando el laboratorio entregue los resultados.</p></div>`,
          extra: [sinLab.length ? `Faltan los resultados del laboratorio de ${G.pl(new Set(sinLab.map(x => x.r.it.cod)).size, 'muestra', 'muestras')}: la conclusión se completa cuando lleguen.` : '',
            R.some(r => r.anul) ? `${G.pl(R.filter(r => r.anul).length, 'muestra se anuló', 'muestras se anularon')} porque el caudal de la bomba cambió más de 5 % (${R.filter(r => r.anul).map(r => r.it.cod).join(', ')}); hay que repetirlas.` : '',
            conLab.some(x => x.a.menor) ? 'Un resultado «menor que el límite de cuantificación» solo demuestra que se está por debajo del límite cuando ese valor es más bajo que el permitido; así se revisó en cada caso.' : '',
            pocas ? 'Hay menos de 3 muestras por grupo: el resultado es preliminar según EN 689.' : ''],
          notas: ['Las conclusiones aplican solo a los grupos, la fecha y las condiciones medidos.'] };
        return { recs, concl, limit, red, filasGes: G.filasGes(Gs, r => r.it.tareas),
          val: {
            RESUMEN: `<div class="resumen"><div class="dato"><b>${R.length}</b><span>${R.length === 1 ? 'muestra personal' : 'muestras personales'} · ${G.pl(nombres.length, 'analito', 'analitos')}</span></div>`
              + (conLab.length ? (() => { const p = conLab.slice().sort((a, b) => b.a.idx - a.a.idx)[0]; return `<div class="dato"><b>${num(p.a.idx * 100, 0)} %</b><span>del valor límite: el más alto (${esc(p.a.nom)}, ${p.r.it.cod})</span></div>`; })() : `<div class="dato"><b>Pendiente</b><span>resultados del laboratorio</span></div>`)
              + `<div class="dato"><b>${num(R.reduce((s, r) => s + r.V, 0) / R.length, 0)} L</b><span>volumen promedio por muestra</span></div></div>`
              + `<p>${vale.some(x => x.a.de === 'no') ? '<b>Hay muestras que superan el valor límite.</b> ' : vale.some(x => x.a.de === 'ind') ? 'Hay resultados que no permiten concluir o están cerca del valor límite. ' : conLab.length ? 'Los resultados con datos de laboratorio cumplen con el valor límite. ' : ''}${sinLab.length ? 'Faltan resultados del laboratorio; el informe se completa cuando lleguen. ' : ''}Un resultado por debajo del límite de cuantificación solo prueba cumplimiento si ese límite, dividido por el volumen, es menor que el valor límite.</p>`,
            ALCANCE: `<p>${G.pl(R.length, 'muestra personal', 'muestras personales')} el ${d.fecha}, en ${esc(o.sede.toLowerCase())}, para ${G.pl(Gs.length, 'GES', 'GES')}: ${nombres.map(esc).join(', ')}.</p>`,
            CRITERIOS: tablaCrit + `<p><b>Ajuste por jornada.</b> Modelo de Brief y Scala: FR = (8/h) × (24 − h)/16, con h = jornada real. ${jorn.some(h => h > 8) ? `Jornadas de esta visita: ${jorn.map(h => `${num(h, 0)} h (FR = ${num(h > 8 ? (8 / h) * (24 - h) / 16 : 1, 3)})`).join(', ')}.` : 'Todas las jornadas de esta visita son de 8 h o menos: FR = 1.'} El ajuste solo puede bajar el valor límite.</p>`,
            METODO: `<p><b>Método.</b> Muestreo personal activo en la zona respiratoria con bomba de caudal constante y análisis en laboratorio con el método normalizado de cada analito (tabla de valores límite). El caudal y el volumen deben estar dentro de lo que pide el método.</p>`
              + (esMP ? G.h4(1, 'Fracción de partículas') + `<p>Para comparar con valores límite de fracción inhalable se usa un muestreador inhalable (por ejemplo IOM a 2,0 L/min); para la fracción respirable, un ciclón a su caudal nominal. El casete cerrado de 37 mm no reproduce la fracción inhalable: con él el resultado se reporta como «total». Medios usados: ${[...new Set(R.map(r => esc(r.it.medio)))].join(', ')}.</p>` : '')
              + G.h4(esMP ? 2 : 1, 'Estrategia') + `<p>Muestras personales que cubren las tareas con exposición de la jornada: ${R.map(r => `${r.it.cod} (${r.it.trab}), ${num(r.t, 0)} min de ${num(r.h, 0)} h`).join('; ')}.${R.some(r => r.t < 0.7 * r.h * 60) ? ' Las muestras que cubren menos del 70 % de la jornada suponen que el resto del tiempo no hay exposición; si la hay, se debe muestrear.' : ''}</p>`
              + G.h4(esMP ? 3 : 2, 'Número de muestras') + `<p>${R.length === 1 ? '1 muestra' : R.length + ' muestras'} en ${G.pl(Gs.length, 'GES', 'GES')}. EN 689 pide mínimo 3 por GES para una prueba preliminar${pocas ? ': se recomienda completar.' : '.'}</p>`
              + G.h4(esMP ? 4 : 3, 'Volumen mínimo') + `<p>Para que el método cubra desde 0,1 veces el valor límite (EN 482), la masa mínima cuantificable del laboratorio debe ser ≤ 0,1 × VL × V: ${filas.map(x => `${x.r.it.cod} · ${esc(x.a.nom)} ≤ ${G.sig(x.a.loqMax, 2)} µg`).join('; ')}.</p>`
              + G.h4(esMP ? 5 : 4, 'Laboratorio') + `<p><b>Laboratorio.</b> Acreditación ISO/IEC 17025 vigente para el analito y la matriz: ${pend('n.º de acreditación y alcance que cubre cada analito')}. El informe del laboratorio se anexa con LOD, LOQ y recuperación.</p><p><b>Blancos de campo.</b> La masa del blanco se resta de cada muestra antes de reportarla.</p><p><b>Cadena de custodia.</b> Muestras rotuladas, selladas y refrigeradas si el método lo pide, con tiempo entre muestreo y análisis dentro de la estabilidad del método.</p>`,
            VERIF: `<p>Cada bomba se calibró con el tren de muestreo completo (medio representativo puesto) usando el ${cal ? `calibrador ${esc(cal.fab)} ${esc(cal.modelo)}` : 'calibrador de caudal'}, antes y después de cada muestra. Criterio de aceptación: diferencia entre caudal inicial y final ≤ 5 %. Si la supera, la muestra se anula. El volumen se calcula con el promedio de los dos caudales.</p>`
              + tabla(['Muestra', 'Bomba', 'Caudal inicial (L/min)', 'Caudal final (L/min)', 'Diferencia', 'Caudal promedio (L/min)', '¿Acepta?'], R.map(r => [r.it.cod, r.it.bomba || '—', num(r.qi, 3), num(r.qf, 3), num(r.dq, 1) + NB + '%', num(r.q, 3), r.anul ? '<b>No</b>' : 'Sí']), 'Calibración del caudal', 'Registro de campo'),
            RESULTADOS: tabla(['Muestra', 'Trab.', 'GES', 'Analito', 'Tiempo (min)', 'Volumen (L)', 'Masa (µg)', 'C (mg/m³)', 'VL ajustado (mg/m³)', 'Índice C/VL', 'Declaración'],
                filas.map(({ r, a }) => { const l = (r.it.lab || {})[a.n] || {}; return [r.it.cod, esc(r.it.trab), r.g, esc(a.nom), num(r.t, 0), num(r.V, 1), !isNaN(nu(l.masa)) ? G.sig(nu(l.masa), 2) : !isNaN(nu(l.loq)) ? `&lt; ${G.sig(nu(l.loq), 2)}` : pend('masa'), cTxt(a), G.sig(a.vla, 2), isNaN(a.C) ? '—' : (a.menor ? '&lt; ' : '') + G.sig(a.idx, 2), r.anul ? DEC.anul : DEC[a.de]]; }),
                `Resultados del muestreo, ${d.fecha}`, 'Informe del laboratorio y registro de campo')
              + '<p>Los resultados menores que el límite de cuantificación se escriben «&lt; valor» (LOQ del laboratorio dividido por el volumen muestreado). No se reemplazan por cero. Un resultado «&lt; LOQ» solo permite concluir que cumple si ese valor es menor que el valor límite.</p>'
              + (() => { const mz = R.filter(r => r.ans.filter(a => !isNaN(a.C) && !a.menor).length > 1).map(r => { const by = {}; r.ans.filter(a => !isNaN(a.C) && !a.menor).forEach(a => { (by[a.c.org] = by[a.c.org] || []).push(a); }); return Object.entries(by).filter(([, v]) => v.length > 1).map(([org, v]) => `${r.it.cod}, ${org}: Σ C/VL = ${G.sig(v.reduce((s, a) => s + a.idx, 0), 2)}${v.reduce((s, a) => s + a.idx, 0) > 1 ? ' (supera 1)' : ''}`); }).flat();
                return `<p><b>Mezcla.</b> Cuando varias sustancias afectan el mismo órgano, se evalúa el índice aditivo Σ(Ci/VLi) ≤ 1. ${mz.length ? 'Resultado: ' + mz.join('; ') + '.' : 'En esta visita no hay muestras con dos o más sustancias cuantificadas sobre el mismo órgano.'}</p>`; })(),
            GRAFICAS: graf,
            CALCULO: ec('C = (m<sub>muestra</sub> − m<sub>blanco</sub>) / V ; &nbsp; V = q̄ × t ; &nbsp; C<sub>ppm</sub> = C<sub>mg/m³</sub> × V<sub>m</sub> / PM',
                ['C, concentración (mg/m³)', 'm, masa del analito reportada por el laboratorio (µg)', 'V, volumen muestreado (L); µg/L equivale a mg/m³', 'q̄, caudal promedio (L/min)', 't, tiempo de muestreo (min)', 'Vm, volumen molar: 24,45 L/mol a 25 °C y 101,325 kPa', 'PM, masa molar (g/mol)'])
              + (ej ? `<p><b>Ejemplo, ${ej.r.it.cod}.</b> V = ${num(ej.r.q, 3)} L/min × ${num(ej.r.t, 0)} min = ${num(ej.r.V, 1)} L. ${!isNaN(ej.a.C) ? `C = ${ej.a.menor ? '&lt; ' : ''}${G.sig(ej.a.C * ej.r.V, 2)} µg / ${num(ej.r.V, 1)} L = ${ej.a.menor ? '&lt; ' : ''}${G.sig(ej.a.C, 2)} mg/m³; índice = ${G.sig(ej.a.C, 2)} / ${G.sig(ej.a.vla, 2)} = ${G.sig(ej.a.idx, 2)}.` : 'La concentración se calcula al recibir la masa del laboratorio.'}</p>` : ''),
            INCERT: `<p>Se toma una incertidumbre expandida de 30 % (k = 2), el máximo que admite EN 482 para muestreo y análisis, mientras el laboratorio reporta la suya. Con ella, un resultado «cumple» solo si C × 1,3 ≤ VL; entre ese valor y el VL queda en zona de indeterminación.</p>`,
            ESTADISTICA: `<p>${pocas ? 'Con menos de 3 muestras por GES no hay estadística (EN 689); la categoría AIHA se asigna de forma preliminar con el resultado más alto.' : 'Con 3 o más muestras se calcula la media geométrica (MG), la desviación geométrica (DSG) y el percentil 95 (P95); los resultados menores que el LOQ se toman como LOQ/2.'}</p>`
              + (est.length ? tabla(['GES · analito', 'Muestras', 'MG (mg/m³)', 'DSG', 'P95 (mg/m³)', 'VL ajustado', 'Categoría AIHA'], est, 'Categoría de exposición por GES', 'EN 689; AIHA (2015)') : `<p>${pend('categoría con los resultados del laboratorio')}</p>`),
            PERIOD: `<p>${conLab.some(x => x.a.idx >= 0.5) ? 'GES con índice ≥ 0,5: reevaluar cada año o al cambiar productos o controles.' : ''} GES con índice < 0,5: cada 2 a 3 años o al cambiar el proceso.${sinLab.length ? ' Repetir cuando se tengan los resultados del laboratorio y las 3 muestras por GES.' : ''}</p>`,
            MEDIC: (() => { const b = nombres.map(n => filas.find(x => x.a.nom === n).a).filter(a => a.c.bei); return `<p>${b.length ? `Indicadores biológicos (BEI de ACGIH) para lo evaluado: ${b.map(a => `${esc(a.nom)}, ${a.c.bei}`).join('; ')}. Se recomienda biomonitoreo en los GES con índice mayor que 0,5, articulado con el programa de vigilancia de la empresa.` : 'Las sustancias evaluadas no tienen indicador biológico de rutina.'} Exámenes periódicos con énfasis en ${[...new Set(nombres.map(n => filas.find(x => x.a.nom === n).a.c.org).filter(Boolean))].join(', ')} (Resolución 2346 de 2007).</p>`; })(),
          },
          anexo: '<h4>Registro de cada muestra</h4>' + tabla(['Muestra', 'Trab.', 'GES', 'Medio', 'Código del medio', 'Bomba', 'Inicio', 'Fin', 'Protección respiratoria'],
            R.map(r => [r.it.cod, esc(r.it.trab), r.g, esc(r.it.medio || '—'), esc(r.it.codMedio || '—'), r.it.bomba || '—', r.it.ini, r.it.hfin, esc(r.it.resp || '—')]), 'Datos tomados en campo por muestra', `App de campo Conhintec · ${esc(d.tec.nombre)}`) };
      },
    }, extra));
  }
  definir('QU', QU, { etiqueta: 'Agentes químicos', plantilla: 'PLANTILLA_QU', peligro: 'peligro químico por gases, vapores y nieblas',
    objetivo: 'Verificar el cumplimiento de los valores límite de las sustancias químicas priorizadas en los GES evaluados, con muestreo personal y análisis de laboratorio.' });
  definir('MP', MP, { etiqueta: 'Material particulado', plantilla: 'PLANTILLA_MP', peligro: 'peligro químico por material particulado y metales',
    objetivo: 'Verificar el cumplimiento de los valores límite de material particulado y metales en los GES evaluados, con muestreo personal de la fracción que corresponde y análisis de laboratorio.' });
})();
