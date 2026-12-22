/* Redacción, gráficas y recomendaciones armadas con lo que pasó en campo, para los informes 02 a 12.
   Cada tipo entrega sus filas ({cod, nombre, v, lim, acc, de, rs}) y aquí se escriben:
   - conclusiones: balance, por qué salió así cada resultado (lo marcado y lo escrito en campo), condiciones del día;
   - una gráfica de barras con el límite de cada fila y un «Cómo leerla»;
   - recomendaciones como tarjetas: qué hacer, por qué y dónde, uniendo las que se repiten.
   Iluminación tiene su propia versión en informe-il-redaccion.js. */
(function () {
  const { num, esc } = window.INF;
  const lista = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const minus = t => t ? t[0].toLowerCase() + t.slice(1) : '';
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  const frase = t => { t = String(t || '').trim().replace(/\s+/g, ' '); if (!t) return ''; t = cap(t); return /[.!?]$/.test(t) ? t : t + '.'; };
  const sinPunto = t => String(t || '').trim().replace(/[.\s]+$/, '');

  /* lo que el técnico marca en campo, dicho como hallazgo */
  const HALLAZGO = {
    'Máquina sin mantenimiento': 'la máquina o herramienta que genera el ruido estaba sin mantenimiento',
    'Fuente sin encerramiento': 'la fuente de ruido no tiene encerramiento ni barrera',
    'Puertas o cabina sin sellar': 'las puertas o la cabina no están selladas',
    'No usa el protector': 'el trabajador no usaba el protector auditivo',
    'Protector en mal estado': 'el protector auditivo estaba en mal estado',
    'Ruido de impacto': 'hay golpes o impactos que generan picos de ruido',
    'Refiere molestias auditivas': 'el trabajador refirió molestias auditivas',
    'Volumen muy alto': 'el volumen de la diadema estaba muy alto',
    'Diadema sin limitador': 'la diadema no tiene limitador de volumen',
    'Puesto ruidoso': 'el puesto es ruidoso y obliga a subir el volumen',
    'Llamadas seguidas sin pausa': 'las llamadas entran seguidas, sin pausas para quitarse la diadema',
    'Sin extracción localizada': 'no hay extracción localizada en la fuente',
    'Recipientes abiertos': 'había recipientes abiertos',
    'No usa respirador': 'el trabajador no usaba respirador',
    'Filtro no adecuado': 'el filtro del respirador no era el adecuado para el contaminante',
    'Derrames o mal almacenamiento': 'había derrames o productos mal almacenados',
    'Sin fichas de seguridad': 'no había fichas de datos de seguridad a la mano',
    'Sin sombra ni zona fresca': 'no hay sombra ni zona fresca para descansar',
    'Fuente de calor sin aislar': 'la fuente de calor no está aislada',
    'Poca ventilación': 'la ventilación es escasa',
    'Sin agua fresca': 'no había agua fresca disponible',
    'Ropa muy pesada': 'la ropa de trabajo es muy pesada para el calor',
    'Refiere mareo o cansancio': 'el trabajador refirió mareo o cansancio',
    'Asiento en mal estado': 'el asiento está en mal estado',
    'Vías con huecos': 'las vías tienen huecos',
    'Llantas o suspensión gastadas': 'las llantas o la suspensión están gastadas',
    'Va muy rápido': 'el equipo circulaba a alta velocidad',
    'Refiere dolor lumbar': 'el operador refirió dolor lumbar',
    'Herramienta sin antivibración': 'la herramienta no tiene sistema antivibración',
    'Disco o broca gastada': 'el disco o la broca estaban gastados',
    'Agarre con mucha fuerza': 'el operario sujeta la herramienta con mucha fuerza',
    'Manos frías': 'el operario trabajaba con las manos frías',
    'Refiere hormigueo o dedos blancos': 'el operario refirió hormigueo o dedos blancos',
    'Espacio confinado': 'el lugar es un espacio confinado',
    'Sin ventilación': 'el lugar no tiene ventilación',
    'Olor fuerte': 'se percibía un olor fuerte',
    'Sin monitor personal': 'los trabajadores no llevan monitor personal de gases',
    'Fuga visible': 'había una fuga visible',
    'Rejillas tapadas': 'las rejillas de aire estaban tapadas',
    'Sin aire exterior': 'el sistema no toma aire exterior',
    'Muchas personas': 'había muchas personas para el tamaño del recinto',
    'Humedad o moho': 'había humedad o moho',
    'Quejas de calor o cansancio': 'los ocupantes se quejaron de calor o cansancio',
    'Corriente de aire o sol': 'el punto de control recibe corriente de aire o sol',
    'Personas sin esperar 2 minutos': 'algunas personas se midieron sin esperar 2 minutos de aclimatación',
    'Lentes o gorra': 'algunas personas pasaron con lentes o gorra',
    'Sin termómetro clínico': 'no había termómetro clínico para confirmar las alertas',
  };
  const SINTOMA = /^Refiere|^Quejas/;
  const hallazgo = k => HALLAZGO[k] || minus(k);

  /* condiciones del día que marca el técnico al cerrar */
  function condicion(c) {
    if (/no estaba normal|no era la habitual/i.test(c)) return 'El técnico reportó que la operación no estaba en condiciones normales ese día. Los resultados pueden no representar un día típico y conviene confirmarlos en una jornada habitual.';
    if (/paradas/i.test(c)) return 'Hubo paradas durante la medición, así que los valores pueden quedar por debajo de los de un día de operación completa.';
    if (/se quitó/i.test(c)) return 'Un trabajador se retiró el equipo durante parte de la medición; ese tramo puede subestimar la exposición real.';
    if (/^Faltó/i.test(c)) return `${frase(c).replace(/\.$/, '')}: el informe cubre solo lo que se pudo evaluar.`;
    if (/poco|pocas|menos/i.test(c)) return `${frase(c).replace(/\.$/, '')}, por lo que los resultados pueden ser más bajos que en un día de carga normal.`;
    if (/no estaba caluroso|lluvia/i.test(c)) return `${frase(c).replace(/\.$/, '')}: en los días más calurosos el resultado puede ser mayor.`;
    if (/ruido de fondo/i.test(c)) return 'Había mucho ruido de fondo ajeno a la tarea, lo que puede subir algunas lecturas.';
    if (/viento/i.test(c)) return 'Hubo viento fuerte, que dispersa los gases y puede dar lecturas más bajas que en un día en calma.';
    if (/aire acondicionado/i.test(c)) return 'El aire acondicionado estaba apagado, así que el resultado muestra el recinto sin ventilación mecánica.';
    if (/terreno/i.test(c)) return 'El terreno no era el habitual, lo que cambia la vibración frente a un día normal.';
    if (/reinició/i.test(c)) return 'La cámara se reinició durante la jornada; las lecturas de ese momento se revisaron aparte.';
    return `Condición reportada en campo: ${minus(frase(c))}`;
  }

  const EST = { no: ['✕', 'Supera el límite', '#c8483b'], ind: ['?', 'En duda: muy cerca del límite', '#e8875c'], acc: ['!', 'Sobre el nivel de acción', '#d9a92b'], ok: ['✓', 'Por debajo del nivel de acción', '#2f8f5b'], pend: ['…', 'Pendiente', '#9aa4b0'] };
  const nomF = f => `${f.cod}${f.nombre ? ` (${esc(f.nombre)})` : ''}`;
  const vTxt = (f, R) => f.txtV || `${num(f.v, R.dec ?? 1)}${R.u === '%' ? ' %' : ' ' + R.u}`;
  const limTxt = (f, R) => f.txtLim || `${num(f.lim, R.decLim ?? R.dec ?? 1)}${R.u === '%' ? ' %' : ' ' + R.u}`;
  const chips = f => [...new Set((f.rs || []).flatMap(r => (r.it || r.t || {}).rap || []))];
  const notas = f => [...new Set((f.rs || []).map(r => ((r.it || r.t || {}).obs || '').trim()).filter(Boolean))];

  /* ---------- conclusiones ---------- */
  function concluir(R, d, extra = {}) {
    const F = R.filas.filter(f => f.de !== 'pend'), out = [], u = R.unidad || ['punto', 'puntos'];
    const c = k => F.filter(f => f.de === k), no = c('no'), ind = c('ind'), acc = c('acc'), ok = c('ok');
    if (F.length) {
      const partes = [];
      const T = R.txt || {};
      if (no.length && T.no) partes.push(T.no(no.length)); else if (no.length) partes.push(`${no.length} ${no.length === 1 ? 'supera' : 'superan'} el valor límite`);
      if (ind.length && T.ind) partes.push(T.ind(ind.length)); else if (ind.length) partes.push(`${ind.length} ${ind.length === 1 ? 'queda' : 'quedan'} tan cerca del límite que, con la incertidumbre de la medición, no se puede asegurar que ${ind.length === 1 ? 'esté' : 'estén'} por debajo`);
      if (acc.length && T.acc) partes.push(T.acc(acc.length)); else if (acc.length) partes.push(`${acc.length} ${acc.length === 1 ? 'está' : 'están'} por debajo del límite pero sobre el nivel de acción`);
      if (ok.length && T.ok) partes.push(T.ok(ok.length)); else if (ok.length) partes.push(`${ok.length} ${ok.length === 1 ? 'está' : 'están'} por debajo del nivel de acción`);
      const peor = F.filter(f => !f.noGraf).concat(F.filter(f => f.noGraf)).slice().sort((a, b) => (b.v / (b.lim || 1)) - (a.v / (a.lim || 1)))[0];
      if (partes.length === 1 && F.length > 1) partes[0] = partes[0].replace(/^\d+ /, F.length === 2 ? 'los dos ' : 'todos ');
      let t = F.length === 1 ? `Se evaluó 1 ${u[0]}: ${R.que} fue de ${vTxt(F[0], R)} frente a un límite de ${limTxt(F[0], R)}, es decir, ${(R.uno || {})[F[0].de] || ({ no: 'lo supera', ind: 'queda en duda por lo cerca que está del límite', acc: 'está por debajo del límite pero sobre el nivel de acción', ok: 'está por debajo del nivel de acción' })[F[0].de]}.`
        : `Se evaluaron ${F.length} ${u[1]}: ${lista(partes)}.${` El valor más alto fue el de ${nomF(peor)}, con ${vTxt(peor, R)} frente a ${limTxt(peor, R)}.`}`;
      if (peor.dato && F.length > 1 && peor.de !== 'ok') t += ` ${peor.dato}`; else if (F.length === 1 && F[0].dato) t += ` ${F[0].dato}`;
      out.push(t);
    }
    // por qué salió así cada resultado que preocupa
    no.concat(ind, acc).forEach(f => {
      const ch = chips(f), ns = notas(f);
      let t = F.length > 1 ? `${cap(nomF(f))}: ${vTxt(f, R)}${f.estTxt || (R.est || {})[f.de] || (f.de === 'acc' ? ', sobre el nivel de acción' : f.de === 'ind' ? ', en duda frente al límite' : ', por encima del límite')}. ` : '';
      if (f.dato && F.length > 1 && f !== F.slice().sort((a, b) => (b.v / (b.lim || 1)) - (a.v / (a.lim || 1)))[0]) t += `${f.dato} `;
      const sint = ch.filter(k => SINTOMA.test(k)), cau = ch.filter(k => !SINTOMA.test(k));
      if (cau.length) t += `Lo observado en campo ayuda a explicarlo: ${lista(cau.map(hallazgo))}. `;
      else if (f.de !== 'acc' && !cau.length) t += (R.sinCausa || 'En campo no se marcó ninguna condición especial, así que el resultado corresponde a la operación normal y el control debe pensarse desde la fuente.') + ' ';
      if (sint.length) t += `Además, ${lista(sint.map(hallazgo))}, lo que hace más urgente actuar. `;
      if (ns.length) t += `También se anotó: ${ns.map(n => minus(frase(n))).join(' ')} `;
      if (f.mas) t += f.mas + ' ';
      if (t.trim()) out.push(t.trim());
    });
    // lo que está bien pero dejó algo anotado
    ok.forEach(f => {
      const ch = chips(f), ns = notas(f); if (!ch.length && !ns.length && !f.mas) return;
      let t = `Aunque ${nomF(f)} ${R.okTxt || 'está por debajo del nivel de acción'}, `;
      t += ch.length ? `en campo se encontró que ${lista(ch.map(hallazgo))}. Conviene corregirlo para que el resultado no empeore. ` : 'en campo se anotó lo siguiente: ';
      if (ns.length) t += (ch.length ? 'También se anotó: ' : '') + ns.map(n => minus(frase(n))).join(' ') + ' ';
      if (f.mas) t += f.mas;
      out.push(t.trim());
    });
    R.filas.filter(f => f.de === 'pend').forEach(f => { const ch = chips(f), ns = notas(f); if (!ch.length && !ns.length) return;
      out.push(`${cap(nomF(f))}: mientras llega el resultado, en campo ${ch.length ? `se encontró que ${lista(ch.map(hallazgo))}.` : 'se anotó lo siguiente:'}${ns.length ? ` ${ch.length ? 'También se anotó: ' : ''}${ns.map(n => minus(frase(n))).join(' ')}` : ''}`); });
    (R.extra || []).filter(Boolean).forEach(x => out.push(x));
    (d.cond || []).forEach(x => out.push(condicion(x)));
    if (extra.verifMal) out.push('La verificación de algún equipo al final de la jornada no pasó el criterio de aceptación: los resultados de ese equipo deben repetirse antes de tomar decisiones.');
    return out;
  }

  /* ---------- gráfica: barras horizontales con el límite de cada fila ---------- */
  function barras(R) {
    const F = R.filas.filter(f => f.de !== 'pend' && !f.noGraf && isFinite(f.v)); if (!F.length) return R.vacia || '';
    const a = R.desde ?? 0, top = R.hasta || Math.max(...F.map(f => Math.max(f.v, f.lim || 0))) * 1.12;
    const p = v => Math.max(0, Math.min(100, (v - a) / (top - a) * 100));
    const pasoN = (() => { const m = (top - a) / 4, q = Math.pow(10, Math.floor(Math.log10(m))), x = m / q; return (x <= 1 ? 1 : x <= 2 ? 2 : x <= 2.5 ? 2.5 : x <= 5 ? 5 : 10) * q; })();
    const ticks = []; for (let v = Math.ceil(a / pasoN) * pasoN; v <= top + 1e-9; v += pasoN) ticks.push(v);
    const dec = R.decEje ?? (pasoN < 1 ? (pasoN < 0.1 ? 2 : 1) : 0);
    const rejilla = ticks.map(v => `<i class="rb-g" style="left:${p(v).toFixed(1)}%"></i>`).join('');
    const filas = F.map(f => {
      const w = p(f.v), col = EST[f.de][2];
      return `<div class="rb-f" title="${esc(f.cod)}: ${vTxt(f, R)} · ${EST[f.de][1]}"><div class="rb-l"><b>${esc(f.cod)}</b>${f.corto || f.nombre ? `<small>${esc(f.corto || f.nombre)}</small>` : ''}</div><div class="rb-p">${rejilla}`
        + `<b class="rb-bar" style="width:${w.toFixed(1)}%;background:${col}"></b>`
        + (f.acc != null && isFinite(f.acc) ? `<i class="rb-acc" style="left:${p(f.acc).toFixed(1)}%"></i>` : '')
        + (f.lim != null && isFinite(f.lim) ? `<i class="rb-lim" style="left:${p(f.lim).toFixed(1)}%"></i>` : '')
        + `</div><span class="rb-v">${f.etiq || vTxt(f, R)}</span></div>`;
    }).join('');
    const eje = `<div class="rb-f rb-eje"><div class="rb-l"></div><div class="rb-p">${ticks.map(v => `<span style="left:${p(v).toFixed(1)}%">${num(v, dec)}</span>`).join('')}</div><span></span></div>`;
    const usados = Object.keys(EST).filter(k => F.some(f => f.de === k));
    const ley = `<div class="gi-ley">${usados.map(k => `<span><i style="background:${EST[k][2]}">${EST[k][0]}</i>${R.etiq?.[k] || EST[k][1]}</span>`).join('')}`
      + `<span><b class="gi-raya v"></b>${R.limNom || 'Valor límite'}</span>${F.some(f => f.acc != null) ? `<span><b class="gi-raya v acc"></b>${R.accNom || 'Nivel de acción'}</span>` : ''}</div>`;
    return `<div class="graf graf-il"><div class="g-tit">Gráfica §. ${R.titulo}</div><div class="rb">${filas}${eje}</div><div class="rb-u">${esc(R.ejeNom || R.u)}</div>${ley}`
      + `<p class="gi-como"><b>Cómo leerla:</b> ${R.como}</p><p class="fuente">Fuente: ${R.fuente || 'tabla de resultados'}.</p></div>`;
  }

  /* ---------- recomendaciones: tarjetas qué hacer · por qué · dónde, sin repetir ---------- */
  const INF_V = /^(?:[A-ZÁÉÍÓÚ][a-záéíóúñ]+(?:ar|er|ir))(?:se|lo|la|los|las)?\b/;
  const COD = /^((?:GES|T|S|P|M|V|H|E|R|C|L|J|TG|D)[-\w]*\d[\w]*(?:\s*·\s*[^:]+?)?)(?:\s*\(([^)]*)\))?:\s*/;
  function tarjetas(recs) {
    const por = new Map();
    recs.forEach(([nv, t, pri, meta]) => {
      let accion, porque = '', donde = [];
      if (meta && meta.chip) { accion = cap(sinPunto(t)); porque = `Se encontró que ${hallazgo(meta.chip)}`; donde = [meta.donde]; }
      else {
        let s = String(t); const m = s.match(COD);
        if (m && !/<b class="rec-a">/.test(s)) { donde = [m[1].split('·')[0].trim()]; s = s.slice(m[0].length); }
        if (/<b class="rec-a">/.test(s)) { por.set(s + nv, { nv, html: s, pri }); return; }
        const corte = s.search(/;\s/);
        if (corte > 12) { accion = cap(sinPunto(s.slice(0, corte))); porque = cap(sinPunto(s.slice(corte).replace(/^;\s*/, '')));
          if (!INF_V.test(accion) && INF_V.test(porque)) [accion, porque] = [porque, accion]; }
        else accion = cap(sinPunto(s));
      }
      const k = nv + '|' + accion;
      const x = por.get(k);
      if (x) { donde.forEach(dd => !x.donde.includes(dd) && x.donde.push(dd)); if (porque) x.porque.push([donde[0], porque]); if (pri === 'Alta' || (pri === 'Media' && x.pri === 'Baja')) x.pri = pri; }
      else por.set(k, { nv, accion, porque: porque ? [[donde[0], porque]] : [], donde: [...donde], pri });
    });
    return [...por.values()].map(x => x.html ? [x.nv, x.html, x.pri] : [x.nv, `<b class="rec-a">${x.accion}</b>${x.porque.length ? `<span class="rec-por">${[...new Set(x.porque.map(([dd, p]) => x.porque.length > 1 && dd && new Set(x.porque.map(q => q[1])).size > 1 ? `${dd}: ${minus(sinPunto(p))}` : sinPunto(p)))].join('. ')}.</span>` : ''}${x.donde.length ? `<span class="rec-donde">${x.donde.map(dd => `<i>${esc(dd)}</i>`).join('')}</span>` : ''}`, x.pri]);
  }

  const CSS = `<style>
.rb{display:flex;flex-direction:column;gap:6px;margin:8px 0 2px}
.rb-f{display:grid;grid-template-columns:min(30%,150px) minmax(0,1fr) 62px;gap:10px;align-items:center}
.rb-l{text-align:right;line-height:1.15;min-width:0}.rb-l b{display:block;font-size:11.5px;color:#1b2430}.rb-l small{display:block;font-size:10px;color:#5b6675;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rb-p{position:relative;height:24px}
.rb-g{position:absolute;top:-4px;bottom:-4px;border-left:1px solid #edf0f4}
.rb-bar{position:absolute;left:0;top:3px;height:18px;border-radius:0 5px 5px 0;display:block}
.rb-lim{position:absolute;top:-3px;bottom:-3px;border-left:3px solid #1b2430;border-radius:2px;margin-left:-1.5px}
.rb-acc{position:absolute;top:-3px;bottom:-3px;border-left:2px dashed #7b8694;margin-left:-1px}
.rb-v{color:#1b2430;font-size:11.5px;font-weight:800;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
.rb-eje .rb-p{height:14px;border-top:1px solid #aab3bf}.rb-eje span{position:absolute;top:2px;transform:translateX(-50%);font-size:10px;color:#5b6675}
.rb-u{text-align:right;font-size:10px;color:#5b6675;margin-top:-2px;padding-right:72px}
.graf-il svg text{font-family:inherit}
.gi-ley{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:11px;color:#1b2430;margin:8px 0 4px}
.gi-ley span{display:inline-flex;align-items:center;gap:6px}
.gi-ley i{width:16px;height:16px;border-radius:5px;display:inline-grid;place-items:center;color:#fff;font-style:normal;font-size:10px;font-weight:800}
.gi-raya{display:inline-block;width:20px;height:3px;border-radius:3px;background:#1b2430}
.gi-raya.v{width:3px;height:16px}.gi-raya.v.acc{width:0;border-left:2px dashed #7b8694;background:none}
.gi-como{font-size:11.5px;color:#5b6675;background:#f5f7fa;border-radius:8px;padding:8px 10px;margin:6px 0}
.concl li{margin:.55em 0;line-height:1.5}
.rec{align-items:start}
.rec-t{display:flex;flex-direction:column;gap:3px}
.rec-a{font-size:12.5px;color:#0d2a4a}
.rec-por{font-size:11.5px;color:#5b6675}
.rec-donde{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.rec-donde i{font-style:normal;font-size:10px;font-weight:700;color:#1f4e8c;background:#e8f0fa;border-radius:8px;padding:1px 7px}
.prio li span:last-child .rec-por,.prio li span:last-child .rec-donde{display:none}
</style>`;
  const conCSS = html => html.replace('</head>', CSS + '</head>');
  window.RED = { concluir, barras, tarjetas, conCSS, hallazgo, condicion, lista, cap, minus, frase };
})();
