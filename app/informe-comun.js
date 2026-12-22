/* Piezas comunes a todos los informes de la app: formato de números, tablas, gráficas, recomendaciones,
   datos de portada y firmas. Cada tipo (informe-il.js, informe-dr.js…) arma lo suyo y llama a INF.completar(). */
(function () {
  const GR = '\u202f', NB = '\u00a0';
  const num = (x, d = 0) => {
    const s = Number(x).toFixed(d).split('.');
    return s[0].replace(/\B(?=(\d{3})+(?!\d))/g, GR) + (s[1] ? ',' + s[1] : '');
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tabla = (cab, filas, tit, fuente, cls = '') =>
    `<div class="tw"><table class="${cls}"${cab.length >= 9 ? ` style="font-size:${cab.length >= 11 ? 9 : 10}px"` : ''}>${tit ? `<caption>Tabla §. ${tit}</caption>` : ''}<thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>`
    + filas.map(f => '<tr>' + f.map(c => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table></div>'
    + (fuente ? `<p class="fuente">Fuente: ${fuente}</p>` : '');
  const ec = (f, donde) => `<div class="ec">${f}</div>` + (donde ? `<p class="donde">Donde: ${donde.join('; ')}.</p>` : '');
  const fechaL = iso => new Date(iso + 'T12:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
  const pend = t => `<span class="pend" title="Dato por completar">Por completar: ${esc(t)}</span>`;
  const filasHtml = filas => filas.map(f => '<tr>' + f.map(c => `<td>${c}</td>`).join('') + '</tr>').join('');

  /* ---- gráficas (misma lógica que programa/graficas.py) ---- */
  const ESTADOS = { ok: ['Cumple', '✓'], acc: ['Sobre nivel de acción', '!'], ind: ['Indeterminado', '?'], no: ['No cumple', '✕'] };
  const p_ = (x, a, b) => Math.max(0, Math.min(100, (x - a) / (b - a) * 100));
  function estado(v, u, lim, tipo, accion) {
    if (tipo === 'min') return v - u >= lim ? 'ok' : (v >= lim ? 'ind' : 'no');
    if (v > lim) return 'no';
    if (v + u > lim) return 'ind';
    if (accion != null && v >= accion) return 'acc';
    return 'ok';
  }
  /* items: [etiqueta, valor, U, texto, descripción]; lims: [[valor, etiqueta]], el primero decide.
     op: { tipo: 'min' | 'max', accion, desde, hasta, dec, nota } */
  function barras(items, lims, unidad, titulo, fuente, op = {}) {
    const tipo = op.tipo || 'min', dec = op.dec ?? 1, desde = op.desde;
    const a = desde ?? 0, b = op.hasta || Math.max(...items.map(i => i[1] + i[2]), ...lims.map(l => l[0])) * (desde != null ? 1.06 : 1.15);
    const lineas = lims.map(([l]) => `<i class="g-ref" style="left:${p_(l, a, b).toFixed(1)}%"></i>`).join('');
    const cab = lims.map(([l, t]) => `<span class="g-rl" style="left:${p_(l, a, b).toFixed(1)}%">${t}</span>`).join('');
    const usados = new Set(); let filas = '';
    for (const [e, v, u, t, desc] of items) {
      const txt = t || num(v, dec) + (unidad !== '%' ? ' ' + unidad : ' %');
      const st = estado(v, u, lims[0][0], tipo, op.accion); usados.add(st);
      const pv = p_(v, a, b);
      const marca = desde == null ? `<b class="g-bar ${st}" style="width:${pv.toFixed(1)}%"></b>` : `<b class="g-dot ${st}" style="left:${pv.toFixed(1)}%"></b>`;
      const big = u ? `<i class="g-u" style="left:${p_(v - u, a, b).toFixed(1)}%;width:${(p_(v + u, a, b) - p_(v - u, a, b)).toFixed(1)}%"></i>` : '';
      const lado = desde != null ? 'punto' : (pv > 72 ? 'izq ' + st : '');
      filas += `<div class="g-fila" title="${esc(desc || e)}: ${esc(txt)} · ${ESTADOS[st][0]}"><span class="g-lab">${e}</span><div class="g-pista">${lineas}${big}${marca}`
        + `<span class="g-val ${lado}" style="left:${(lado ? pv : Math.max(pv, p_(v + u, a, b))).toFixed(1)}%">${txt}</span></div>`
        + `<span class="g-est"><i class="${st}">${ESTADOS[st][1]}</i>${ESTADOS[st][0]}</span></div>`;
    }
    const eje = `<div class="g-fila g-eje"><span class="g-lab"></span><div class="g-pista"><span>${num(a, 0)}</span><span>${num(b, b >= 10 ? 0 : 1)} ${unidad}</span></div><span class="g-est"></span></div>`;
    const ley = '<div class="g-ley">' + Object.keys(ESTADOS).filter(k => usados.has(k)).map(k => `<span><i class="${k}">${ESTADOS[k][1]}</i>${ESTADOS[k][0]}</span>`).join('')
      + (items.some(i => i[2]) ? '<span><i class="g-lu"></i>Incertidumbre (U)</span>' : '') + '</div>';
    return `<div class="graf"><div class="g-tit">Gráfica §. ${titulo}</div><div class="g-barras"><div class="g-fila g-cab"><span class="g-lab"></span><div class="g-pista">${cab}</div><span class="g-est"></span></div>${filas}${eje}</div>${ley}`
      + (op.nota ? `<p class="g-nota">${op.nota}</p>` : '') + `<p class="fuente">Fuente: ${fuente}</p></div>`;
  }

  /* ---- recomendaciones (misma estructura que base.recomendaciones) ---- */
  const JER = ['Eliminación o sustitución', 'Controles de ingeniería', 'Controles administrativos', 'Elementos de protección personal'];
  const NIVEL = { 'Eliminación o sustitución': ['1', 'Quitar el peligro o cambiarlo por uno menor'], 'Controles de ingeniería': ['2', 'Aislar al trabajador del peligro en la fuente o en el medio'],
    'Controles administrativos': ['3', 'Cambiar la forma de trabajar: tiempos, rotación, procedimientos'], 'Elementos de protección personal': ['4', 'Proteger al trabajador cuando lo anterior no alcanza'] };
  const PLAZO = { Alta: '0 a 3 meses', Media: '3 a 6 meses', Baja: '6 a 12 meses' };
  /* las dos que van en todos los informes */
  function recsFinales(recs) {
    const mayor = recs.some(r => r[2] === 'Alta') ? 'Alta' : 'Media';
    recs.push(['Controles administrativos', 'Incluir estas acciones en el plan de trabajo anual del SG-SST, con responsable, fecha y verificación de su eficacia.', mayor]);
    recs.push(['Controles administrativos', 'Socializar los resultados con los trabajadores evaluados y con el COPASST.', 'Media']);
    return recs;
  }
  function htmlRecs(recs) {
    const cuenta = { Alta: 0, Media: 0, Baja: 0 }; recs.forEach(r => cuenta[r[2]]++);
    let pir = '<div class="pir">';
    JER.forEach((nv, i) => { const n = recs.filter(r => r[0] === nv).length; pir += `<div class="pir-n${n ? ' on' : ''}" style="width:${100 - i * 16}%"><span>${nv}</span><b>${n}</b></div>`; });
    pir += '<div class="pir-ley"><span>Más eficaz</span><span>Menos eficaz</span></div></div>';
    const res = `<div class="rec-res"><div><b>${recs.length}</b><span>acciones recomendadas</span></div>` + ['Alta', 'Media', 'Baja'].filter(p => cuenta[p]).map(p => `<div class="p-${p.toLowerCase()}"><b>${cuenta[p]}</b><span>prioridad ${p.toLowerCase()}</span></div>`).join('') + '</div>';
    let h = `<div class="rec-top">${res}${pir}</div>`, k = 0;
    JER.forEach(nv => {
      const its = recs.filter(r => r[0] === nv); if (!its.length) return;
      h += `<div class="rec-nivel"><div class="rec-cab"><span class="rec-ico">${NIVEL[nv][0]}</span><div><b>${nv}</b><small>${NIVEL[nv][1]}</small></div></div>`;
      its.forEach(([, t, p]) => { k++; h += `<div class="rec"><span class="rec-k">R${k}</span><div class="rec-t">${t}</div><div class="rec-m"><span class="pri ${p.toLowerCase()}">Prioridad ${p.toLowerCase()}</span><span class="plazo">Plazo sugerido: ${PLAZO[p]}</span></div></div>`; });
      h += '</div>';
    });
    return h;
  }
  function htmlPrio(recs, pag) {
    const orden = ['Alta', 'Media', 'Baja'].flatMap(p => recs.filter(r => r[2] === p)).slice(0, 3);
    return `<div class="prio"><div class="prio-cab"><b>Acciones prioritarias</b><a href="#p${pag}">Ver las ${recs.length} recomendaciones →</a></div><ol>`
      + orden.map(([, t, p]) => `<li><span class="pri ${p.toLowerCase()}">${p}</span><span>${t}</span></li>`).join('') + '</ol></div>';
  }

  const logoTexto = nom => {
    const ini = nom.replace(/S\.A\.S?\.?|S\.A\./g, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="60"><rect width="160" height="60" rx="10" fill="#244a66"/><text x="80" y="39" font-family="Arial" font-weight="700" font-size="24" fill="#fff" text-anchor="middle">${ini}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  /* datos de la orden que van en todos los informes */
  function valOrden(d) {
    const o = d.orden, cli = o.cliente;
    return { EMPRESA: esc(o.empresa), NIT: o.nit, ACTIVIDAD: esc(o.actividad), SEDE: esc(o.sede), MUNICIPIO: esc(o.mun), OC: o.oc, NUM: d.num,
      FECHA: d.fecha, CLIENTE: esc(cli.nombre), CLIENTE_RAZON: esc(cli.razon), LOGO_CLIENTE: cli.logo || logoTexto(cli.nombre), PROCESO: `<p>${esc(o.proceso)}</p>` };
  }
  const filasJornada = o => (o.jornada || []).map(f => '<tr>' + f.map(c => `<td>${esc(c)}</td>`).join('') + '</tr>').join('');
  /* fila de la tabla de equipos (5.2) */
  const filaEquipo = (tipo, e, clase, exact) => [tipo, `${esc(e.fab)} ${esc(e.modelo)}`, `${esc(e.serie)} (${e.cod})`, esc(clase || e.clase || ''), esc(e.rango || ''), esc(e.resol || ''), exact,
    e.cert ? `${esc(e.cert)}${e.vence ? ', vigente hasta ' + e.vence : ''}` : pend('n.º de certificado, laboratorio y fecha')];
  const condSitio = d => d.temp ? `${num(+String(d.temp).replace(',', '.'), 0)} °C y ${num(+String(d.hum || 0).replace(',', '.'), 0)} % de humedad relativa; zona no clasificada según lo reportado en campo` : pend('temperatura y humedad del sitio');

  /* llena la plantilla: datos de la orden, datos de campo (P1…), filas, conclusiones, anexo y firmas */
  function completar(P, ctx) {
    const { inf, val } = ctx, d = inf.datos, o = d.orden, cli = o.cliente, tec = d.tec, rev = inf.revisado, ap = inf.aprobado;
    const emision = (inf.finalizado || new Date().toISOString()).slice(0, 10);
    const anormal = (d.cond || []).includes('El proceso no estaba normal');
    // datos de campo comunes, por texto y vez que aparece (#1, #2…)
    const PV = Object.assign({
      'n.º de contrato#1': o.contrato || pend('n.º de contrato'), 'nombre del profesional#1': esc(tec.nombre), 'n.º#1': esc(tec.licencia), 'nombre#1': esc(o.solicita),
      'aaaa-mm-dd#1': emision, 'aaaa-mm-dd#2': emision, 'nombre#2': esc(d.acomp), 'cargo#1': esc(d.cargo), 'nombre, ARL SURA#1': `${esc(o.solicita)}, ${esc(cli.nombre)}`,
      'cargo#2': esc(o.solicitaCargo), 'producción normal / reducida / atípica#1': anormal ? 'atípica (así lo reportó el técnico)' : 'producción normal',
      'nombre y cargo#1': `${esc(d.acomp)} · ${esc(d.cargo)}`, 'nombre y cargo#2': '—', 'nombre y cargo de quien autorizó la tarea#1': `${esc(o.solicita)} · ${esc(o.solicitaCargo)}`,
      'nombre, profesión y licencia SST#1': `${esc(tec.nombre)}, ${esc(tec.profesion)}, licencia SST ${esc(tec.licencia)}`,
      'nombre y licencia#1': rev ? `${esc(rev.nombre)}, licencia ${esc(rev.licencia)}` : 'coordinación técnica, con firma digital en este PDF',
      'nombre y licencia#2': ap ? `${esc(ap.nombre)}, licencia ${esc(ap.licencia)}` : 'dirección técnica, con firma en este PDF',
      'temperatura y humedad del sitio; zona clasificada sí/no y certificación ATEX/IECEx#1': condSitio(d),
      'nombre completo#1': esc(tec.nombre), 'profesión#1': esc(tec.profesion), 'n.º de licencia SST#1': esc(tec.licencia),
      'nombre completo#2': rev ? esc(rev.nombre) : '', 'profesión#2': rev ? esc(rev.profesion) : '', 'n.º de licencia SST#2': rev ? esc(rev.licencia) : '',
      'nombre completo#3': ap ? esc(ap.nombre) : '', 'profesión#3': ap ? esc(ap.profesion) : '', 'n.º de licencia SST#3': ap ? esc(ap.licencia) : '',
      'si el ensayo está acreditado ante ONAC, número y alcance; si no, se declara que ningún resultado está cubierto por acreditación#1': pend('declaración de acreditación ONAC'),
    }, ctx.pv || {});
    const vez = {}, claveP = P.pend.map(t => { vez[t] = (vez[t] || 0) + 1; return t + '#' + vez[t]; });
    let h = P.html;
    for (const [k, filas] of Object.entries(Object.assign({ JORNADA: filasJornada(o) }, ctx.filas || {})))
      h = h.replace(new RegExp(`<tr><td>\\{\\{FILAS:${k}\\}\\}</td>(<td>[^<]*</td>)*</tr>`), filas);
    h = h.replace('<li>{{CONCL}}</li>', (ctx.concl || []).map(c => `<li>${c}</li>`).join(''));
    h = h.replace('<li>{{LIMIT}}</li>', (ctx.limit || []).map(c => `<li>${c}</li>`).join(''));
    h = h.replace('{{ANEXO_CAMPO}}', ctx.anexo || '');
    h = h.replace(/\{\{P(\d+)\}\}/g, (_, n) => PV[claveP[n - 1]] ?? pend(P.pend[n - 1]));
    const V = Object.assign(valOrden(d), val);
    h = h.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => V[k] ?? m);
    // firmas: «Elaboró» queda con la constancia de la app; «Revisó» y «Aprobó» quedan libres para la firma digital del PDF
    const fin = inf.finalizado ? new Date(inf.finalizado) : null;
    const constancia = fin ? `Finalizado en la app de campo<br>${fechaL(inf.finalizado.slice(0, 10))}, ${fin.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' })}` : 'Borrador: aún no finalizado en la app';
    h = h.replace('<div class="firma"><div class="linea"></div><b>Elaboró</b>', `<div class="firma"><div class="constancia${fin ? '' : ' no'}">${constancia}</div><b>Elaboró</b>`);
    const firmado = q => q && q.firma ? `<div class="firmado"><img src="${q.firma}" alt="Firma de ${esc(q.nombre)}"><small>${esc(q.nombre)} · firmado en la app el ${fechaL(q.cuando.slice(0, 10))}</small></div>` : '<div class="hueco">Espacio para firma</div>';
    h = h.replace(/<div class="firma"><div class="linea"><\/div><b>(Revisó|Aprobó)<\/b>/g, (_, q) => `<div class="firma">${firmado(q === 'Revisó' ? rev : ap)}<b>${q}</b>`);
    let nt = 0, ng = 0;
    h = h.replace(/Tabla §\./g, () => `Tabla ${++nt}.`).replace(/Gráfica §\./g, () => `Gráfica ${++ng}.`);
    const extra = `<style>.pend{background:#fff4d6;color:#7a5200;border-radius:3px;padding:0 3px;font-size:.92em}
.firma .constancia{margin:14px 0 6px;padding:8px 10px;border:1px solid #c9d6c2;background:#f1f6ee;color:#2c5a2e;border-radius:6px;font-size:.82em;line-height:1.35;min-height:44px}
      .firma .constancia.no{border-color:#ead9a8;background:#fff8e6;color:#7a5200}
      .firma .firmado{margin:6px 0 6px;min-height:62px}.firma .firmado img{display:block;height:58px;max-width:100%;object-fit:contain;object-position:left bottom;border-bottom:1px solid #333}.firma .firmado small{display:block;color:#555;font-size:.72em;margin-top:3px}
      .firma .hueco{margin:14px 0 6px;height:62px;border:1.5px dashed #b8c4d0;border-radius:6px;display:flex;align-items:center;justify-content:center;color:#8a9aac;font-size:.78em}
      @media print{.pend{background:none;color:inherit}.firma .hueco{border:0;border-bottom:1px solid #333;border-radius:0;color:transparent}}</style>`;
    return h.replace('</head>', extra + '</head>');
  }

  /* bloques del anexo de campo que comparten todos los tipos */
  function anexoFotos(fotos) {
    return '<h4>Registro fotográfico</h4>' + (fotos.length
      ? `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">${fotos.map(([u, t]) => `<figure style="margin:0"><img src="${u}" style="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px;border:1px solid #dde3ea"><figcaption style="font-size:10.5px;color:#5b6675;margin-top:2px">${t}</figcaption></figure>`).join('')}</div>`
      : '<p>No se tomaron fotos en campo.</p>');
  }
  function anexoCierre(d) {
    const o = d.orden, tec = d.tec;
    return (d.archivo ? `<p><b>Archivo del equipo:</b> ${esc(d.archivo.nombre)} (${num(d.archivo.kb)} kB).</p>` : '')
      + `<h4>Condiciones reportadas</h4><p>${(d.cond || []).length ? d.cond.map(esc).join('; ') + '.' : 'El técnico reportó condiciones normales.'}${d.temp ? ` Temperatura ${esc(d.temp)} °C, humedad ${esc(d.hum || '—')} %.` : ''}</p>`
      + `<h4>Validación de la empresa</h4><div style="display:flex;gap:16px;align-items:flex-end;flex-wrap:wrap">${d.firma ? `<img src="${d.firma}" style="width:220px;max-width:100%;border-bottom:1px solid #333">` : '<span style="display:inline-block;width:220px;border-bottom:1px solid #333;height:50px"></span>'}<p style="margin:0">${esc(d.acomp)}<br><small>${esc(d.cargo)} · ${esc(o.empresa)}</small></p></div>`
      + `<p class="nota">Registro tomado con la app de campo de Conhintec por ${esc(tec.nombre)} el ${fechaL(d.fecha)}.</p>`;
  }

  window.INF = { NB, num, esc, tabla, ec, fechaL, pend, filasHtml, ESTADOS, estado, barras, recsFinales, htmlRecs, htmlPrio, logoTexto, filaEquipo, completar, anexoFotos, anexoCierre };
})();
