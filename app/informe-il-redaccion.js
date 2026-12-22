/* Redacción y gráficas del informe de iluminación armadas con lo que pasó en campo.
   Nada de texto fijo: cada frase sale de una lectura, una opción marcada o una nota del técnico.
   Lo usa informe-il.js (window.IL_RED). */
(function () {
  const { num, esc } = window.INF;
  const lista = a => a.length < 2 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1];
  const minus = t => t ? t[0].toLowerCase() + t.slice(1) : '';
  const frase = t => { t = String(t || '').trim().replace(/\s+/g, ' '); if (!t) return ''; t = t[0].toUpperCase() + t.slice(1); return /[.!?]$/.test(t) ? t : t + '.'; };
  const POS = ['el centro', 'la esquina 1', 'la esquina 2', 'la esquina 3', 'la esquina 4'];
  const nom = r => `el ${r.cod} (${esc(r.z.nombre)})`;
  const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
  const COL = { ok: '#2f8f5b', ind: '#d39b2a', no: '#c8483b' };
  const EST = { ok: ['✓', 'Tiene la luz que necesita'], ind: ['!', 'Justo en el límite'], no: ['✕', 'Le falta luz'] };

  /* lo que el técnico marcó o escribió, convertido en causas */
  const RAP = { 'Luminaria dañada': 'danada', 'Luminaria sucia': 'mant', 'Reflejos en pantalla': 'reflejos', 'Hay luz natural': 'natural', 'Sombras en el puesto': 'atras', 'Quejas por la luz': 'quejas' };
  const TXT = {
    danada: 'había luminarias quemadas o dañadas', mant: 'las luminarias estaban sucias o prendían con fallas',
    atras: 'la luz llega por detrás del puesto y la persona se hace sombra sobre la tarea',
    paredes: 'las paredes oscuras devuelven poca luz', columnas: 'hay columnas u obstáculos que tapan parte de la luz',
    altas: 'las luminarias están muy altas y la luz se dispersa antes de llegar a la tarea',
    polarizado: 'el vidrio polarizado reduce el aporte de luz natural', natural: 'entra luz natural directa sin persiana que la controle',
    reflejos: 'hay reflejos en las pantallas', quejas: 'los trabajadores manifestaron molestias con la luz',
  };
  function causas(r) {
    const o = r.z.ob || {}, k = new Set();
    if (/^Mal/.test(o.estado || '')) k.add('danada'); if (/^Regular/.test(o.estado || '')) k.add('mant');
    if (o.ubic === 'Detrás del puesto') k.add('atras');
    if (o.natural === 'Ventanas sin persiana') k.add('natural'); if (o.natural === 'Vidrio polarizado u oscuro') k.add('polarizado');
    (o.area || []).forEach(a => { if (a === 'Paredes oscuras') k.add('paredes'); if (/Columnas/.test(a)) k.add('columnas'); if (/muy altas/.test(a)) k.add('altas'); if (/Reflejos/.test(a)) k.add('reflejos'); if (/Quejas/.test(a)) k.add('quejas'); });
    (r.z.rap || []).forEach(t => RAP[t] && k.add(RAP[t]));
    return [...k];
  }
  const QUITAN_LUZ = ['danada', 'mant', 'atras', 'paredes', 'columnas', 'altas', 'polarizado'];
  const oscuro = r => { const L = r.z.lect.slice(0, 5); let i = 0; L.forEach((v, j) => { if (v < L[i]) i = j; }); return { i, v: L[i], pos: POS[i] || 'una lectura adicional' }; };
  const cods = rs => rs.length === 1 ? `el ${rs[0].cod}` : `los puntos ${lista(rs.map(r => r.cod.replace('Punto ', '')))}`;
  const falta = r => Math.round((1 - r.em / r.req) * 100);

  /* ---------- conclusiones ---------- */
  function conclusiones(R, d) {
    const out = [], bajos = R.filter(r => r.de === 'no'), lim = R.filter(r => r.de === 'ind'), bien = R.filter(r => r.de === 'ok');
    const diurna = (d.jornadaLuz || 'diurna') === 'diurna';
    // balance general
    if (!bajos.length && !lim.length) out.push(R.length === 1 ? `${cap(nom(R[0]))} tiene la iluminación que exige el RETILAP para ${minus(R[0].t.n)}: ${num(R[0].em)} lx frente a ${num(R[0].req)} lx.`
      : `Los ${R.length} puntos evaluados tienen la iluminación que exige el RETILAP para la tarea que se hace en cada uno. El valor más ajustado fue ${nom(R.slice().sort((a, b) => a.em / a.req - b.em / b.req)[0])}.`);
    else {
      let t = R.length > 1 ? `De los ${R.length} puntos evaluados, ${bien.length ? `${bien.length} ${bien.length === 1 ? 'tiene' : 'tienen'} la iluminación que exige el RETILAP` : 'ninguno alcanza la iluminación que exige el RETILAP'}. ` : '';
      if (bajos.length) t += (bajos.length === 1 ? 'Queda por debajo ' : 'Quedan por debajo ') + lista(bajos.map(r => `${nom(r)}, con ${num(r.em)} lx cuando ${minus(r.t.n)} pide ${num(r.req)} lx (le falta ${falta(r)} %)`)) + '. ';
      if (lim.length) t += `${cap(lista(lim.map(nom)))} ${lim.length === 1 ? 'alcanza' : 'alcanzan'} el valor por muy poco: con la incertidumbre del equipo no se puede asegurar que ${lim.length === 1 ? 'lo supere' : 'lo superen'}.`;
      out.push(t.trim());
    }
    // por qué falta luz en cada punto bajo, según lo observado
    bajos.concat(lim).forEach(r => {
      const c = causas(r).filter(k => QUITAN_LUZ.includes(k)), os = oscuro(r);
      let t = `En ${nom(r)} la zona con menos luz fue ${os.pos} (${num(os.v)} lx). `;
      if (c.length) t += `El déficit coincide con lo observado en campo. ${c.map(k => frase(TXT[k])).join(' ')} ` + (c.some(k => ['danada', 'mant'].includes(k)) ? 'Antes de pensar en instalar más luminarias, conviene reparar y limpiar las que hay y medir de nuevo.' : c.includes('atras') ? 'Reubicar la luminaria o el puesto puede resolverlo sin aumentar el consumo.' : 'Corregir esa condición es el primer paso.');
      else t += 'No se observaron luminarias dañadas ni obstáculos, lo que indica que la instalación no tiene la cantidad de luz que pide esta tarea.';
      if (r.z.obs && r.z.obs.trim()) t += ` En campo también se anotó: ${minus(frase(r.z.obs))}`;
      out.push(t);
    });
    // luz dispareja
    const disp = R.filter(r => r.du === 'no');
    if (disp.length) {
      const conNat = disp.filter(r => causas(r).includes('natural'));
      out.push(`La luz no está pareja en ${lista(disp.map(nom))}: la lectura más baja es apenas ${lista(disp.map(r => `el ${Math.round(r.uo * 100)} %`))} del promedio, cuando el RETILAP pide al menos el ${Math.round(disp[0].uoReq * 100)} %. `
        + (conNat.length && diurna ? `En ${cods(conNat)} la entrada de luz natural sin persiana explica buena parte de la diferencia entre la zona cercana a la ventana y el resto.` : 'Esto se nota como zonas claras y zonas oscuras en el mismo puesto, que cansan la vista al cambiar de una a otra.'));
    }
    // puntos que cumplen pero con algo para atender
    bien.forEach(r => {
      if (bajos.includes(r)) return;
      const c = causas(r).filter(k => ['mant', 'danada', 'reflejos', 'quejas'].includes(k)); const obs = (r.z.obs || '').trim();
      if (!c.length && !obs) return;
      let t = `Aunque ${nom(r)} tiene la luz que necesita, ` + (c.length ? `${lista(c.map(k => TXT[k]))}. ` : '');
      if (c.includes('quejas') || c.includes('reflejos')) t += 'El luxómetro mide cantidad de luz, no deslumbramiento ni reflejos, así que esas molestias deben revisarse aparte. ';
      if (c.includes('mant') || c.includes('danada')) t += 'Si no se hace mantenimiento, el nivel bajará con el tiempo. ';
      if (obs) t += (c.length ? 'Además, en campo se anotó: ' : 'en campo se anotó: ') + minus(frase(obs));
      out.push(t.trim());
    });
    // condiciones del día
    const cielo = (d.cielo || '').toLowerCase(), conVentana = R.filter(r => (r.z.ob || {}).natural && r.z.ob.natural !== 'No hay luz natural');
    if (!diurna || cielo === 'de noche') out.push('La medición se hizo de noche, así que los resultados muestran solo la luz artificial instalada; es la condición que vive quien trabaja en ese turno.');
    else if (conVentana.length && /nublado/.test(cielo)) out.push(`El día estaba ${cielo}. En ${cods(conVentana)}, que ${conVentana.length === 1 ? 'recibe' : 'reciben'} luz natural, los valores pueden ser más altos en un día despejado; lo medido representa una condición desfavorable y por eso es útil para decidir.`);
    else if (conVentana.length && cielo === 'soleado') out.push(`El día estaba soleado. En ${cods(conVentana)} hubo aporte de luz natural, por lo que en la tarde o en días nublados los valores pueden bajar; conviene que la luz artificial por sí sola alcance lo exigido.`);
    if (d.verifA === 'no' || d.verifD === 'no') out.push('El luxómetro no marcó cero con el sensor tapado en una de las verificaciones. Los resultados deben confirmarse con un equipo verificado antes de tomar decisiones de inversión.');
    return out;
  }

  /* ---------- recomendaciones: una acción por hallazgo, agrupando los puntos que comparten causa ---------- */
  function recomendaciones(R) {
    const por = {}; const add = (k, r) => (por[k] = por[k] || []).push(r);
    R.forEach(r => { const c = causas(r); c.forEach(k => add(k, r)); if (r.de === 'no' && !c.some(k => QUITAN_LUZ.includes(k))) add('masluz', r); if (r.de === 'ind') add('limite', r); if (r.du === 'no' && !c.includes('natural')) add('pareja', r); });
    const bajo = rs => rs.some(r => r.de === 'no');
    const it = (nv, accion, porque, rs, pri) => [nv, `<b class="rec-a">${accion}</b><span class="rec-por">${porque}</span>${rs ? `<span class="rec-donde">${rs.map(r => `<i>${r.cod}</i>`).join('')}</span>` : ''}`, pri];
    const out = [], ING = 'Controles de ingeniería', ADM = 'Controles administrativos';
    if (por.danada) out.push(it(ADM, 'Cambiar las luminarias quemadas o dañadas', `En ${cods(por.danada)} se encontraron luminarias fuera de servicio.`, por.danada, 'Alta'));
    if (por.mant) out.push(it(ADM, 'Limpiar las luminarias y dejarlas en el programa de mantenimiento', `En ${cods(por.mant)} estaban sucias o prendían con fallas${bajo(por.mant) ? ', y ahí la luz quedó por debajo de lo exigido' : ''}.`, por.mant, bajo(por.mant) ? 'Alta' : 'Media'));
    if (por.masluz) por.masluz.forEach(r => out.push(it(ING, `Aumentar la luz en ${esc(r.z.nombre)} hasta al menos ${num(r.req)} lx`, `Hoy tiene ${num(r.em)} lx y no se vio una causa puntual: hacen falta luminarias adicionales o de mayor flujo.`, [r], 'Alta')));
    if (por.atras) out.push(it(ING, 'Mover la luminaria o el puesto para que la luz llegue de frente o de lado', `En ${cods(por.atras)} la luz viene por detrás y la persona se hace sombra.`, por.atras, bajo(por.atras) ? 'Alta' : 'Media'));
    if (por.altas) out.push(it(ING, 'Bajar las luminarias o agregar luz localizada sobre el puesto', `En ${cods(por.altas)} están muy altas y la luz se dispersa.`, por.altas, bajo(por.altas) ? 'Alta' : 'Media'));
    if (por.columnas) out.push(it(ING, 'Reubicar el puesto o las luminarias para que nada tape la luz', `En ${cods(por.columnas)} hay columnas u obstáculos entre la luminaria y la tarea.`, por.columnas, 'Media'));
    if (por.pareja) out.push(it(ING, 'Redistribuir las luminarias para que la luz quede pareja en todo el puesto', `En ${cods(por.pareja)} hay zonas mucho más oscuras que el promedio.`, por.pareja, 'Media'));
    if (por.natural) out.push(it(ING, 'Instalar persianas o cortinas regulables', `En ${cods(por.natural)} entra luz natural directa${por.natural.some(r => r.du === 'no') ? ' que deja la luz dispareja' : ' que puede deslumbrar'}.`, por.natural, por.natural.some(r => r.du === 'no') ? 'Media' : 'Baja'));
    if (por.reflejos) out.push(it(ING, 'Girar las pantallas en ángulo recto con ventanas y luminarias, o usar difusores', `En ${cods(por.reflejos)} hay reflejos en las pantallas.`, por.reflejos, 'Media'));
    if (por.paredes) out.push(it(ING, 'Pintar paredes y techo en colores claros', `En ${cods(por.paredes)} las superficies oscuras absorben la luz.`, por.paredes, 'Baja'));
    if (por.polarizado) out.push(it(ING, 'Compensar con luz artificial la pérdida del vidrio polarizado', `En ${cods(por.polarizado)} el vidrio oscuro reduce la luz natural.`, por.polarizado, 'Baja'));
    if (por.quejas) out.push(it(ADM, 'Hacer seguimiento a las molestias visuales en los exámenes periódicos', `En ${cods(por.quejas)} los trabajadores manifestaron molestias con la luz.`, por.quejas, 'Media'));
    if (por.limite) out.push(it(ING, 'Dar margen a la iluminación', `${cap(cods(por.limite))} ${por.limite.length === 1 ? 'alcanza' : 'alcanzan'} lo exigido por muy poco; cualquier luminaria que falle lo deja por debajo.`, por.limite, 'Media'));
    const malos = R.filter(r => r.de !== 'ok' || r.du === 'no');
    if (malos.length) out.push(it(ADM, 'Medir de nuevo después de las mejoras', `Para confirmar que ${cods(malos)} ${malos.length === 1 ? 'queda' : 'quedan'} con la luz que exige la tarea.`, malos, 'Media'));
    const mayor = out.some(r => r[2] === 'Alta') ? 'Alta' : 'Media';
    out.push(it(ADM, 'Llevar estas acciones al plan de trabajo del SG-SST', 'Con responsable, fecha y verificación de que funcionaron.', null, mayor));
    out.push(it(ADM, 'Contar los resultados a los trabajadores y al COPASST', 'Así saben qué se encontró en su puesto y qué se va a hacer.', null, 'Media'));
    return out;
  }

  /* ---------- gráficas ---------- */
  const paso = m => { const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
  const corto = (t, n) => t.length > n ? t.slice(0, n - 1) + '…' : t;
  function columnas(R) {
    const n = R.length, W = Math.max(420, Math.min(720, n * 150)), H = 300, L = 50, Rm = 58, T = 30, B = n > 8 ? 36 : 54, ancho = W - L - Rm, alto = H - T - B;
    const st = paso(Math.max(...R.map(r => Math.max(r.em, r.req))) * 1.15 / 4), top = st * Math.ceil(Math.max(...R.map(r => Math.max(r.em, r.req))) * 1.12 / st);
    const y = v => T + alto - v / top * alto, slot = ancho / n, bw = Math.min(64, slot * .52);
    let g = '';
    for (let v = 0; v <= top + 1e-9; v += st) g += `<line x1="${L}" x2="${W - Rm}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="${v ? '#e7ebf0' : '#aab3bf'}"/><text x="${L - 8}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#5b6675">${num(v)}</text>`;
    g += `<text x="${L - 40}" y="${T - 12}" font-size="11" fill="#5b6675">lux (lx)</text>`;
    R.forEach((r, i) => {
      const cx = L + slot * i + slot / 2, x = cx - bw / 2, yt = y(r.em), h = T + alto - yt, c = COL[r.de], yr = y(r.req);
      g += `<g><title>${esc(r.cod)} · ${esc(r.z.nombre)}: ${num(r.em)} lx de ${num(r.req)} lx que pide la tarea</title>`
        + `<rect x="${x.toFixed(1)}" y="${yt.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h, 0).toFixed(1)}" rx="5" fill="${c}"/>`
        + (h > 10 ? `<rect x="${x.toFixed(1)}" y="${(yt + Math.min(h / 2, 6)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h - Math.min(h / 2, 6), 0).toFixed(1)}" fill="${c}"/>` : '')
        + `<line x1="${(x - 7).toFixed(1)}" x2="${(x + bw + 7).toFixed(1)}" y1="${yr.toFixed(1)}" y2="${yr.toFixed(1)}" stroke="#1b2430" stroke-width="3" stroke-linecap="round"/>`
        + `<text x="${(x + bw + 11).toFixed(1)}" y="${(yr + 3.5).toFixed(1)}" font-size="10.5" font-weight="600" fill="#1b2430">pide ${num(r.req)}</text>`
        + (h > 26 && (yr < yt - 2 || yr > yt + 26) ? `<text x="${cx.toFixed(1)}" y="${(yt + 17).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff">${num(r.em)}</text>`
          : `<text x="${cx.toFixed(1)}" y="${(Math.min(yt, yr) - 8).toFixed(1)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1b2430">${num(r.em)}</text>`)
        + `<text x="${cx.toFixed(1)}" y="${H - B + 18}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1b2430">${n > 8 ? r.cod.replace('Punto ', 'P') : esc(r.cod)}</text>`
        + (n > 8 ? '' : `<text x="${cx.toFixed(1)}" y="${H - B + 33}" text-anchor="middle" font-size="10.5" fill="#5b6675">${esc(corto(r.z.nombre, Math.max(8, Math.floor(slot / 6.5))))}</text>`) + '</g>';
    });
    const usados = [...new Set(R.map(r => r.de))];
    return `<div class="graf graf-il"><div class="g-tit">Gráfica §. ¿Cada punto tiene la luz que necesita?</div>`
      + `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:${Math.round(W * 1.3)}px;margin:0 auto" role="img" aria-label="Luz medida en cada punto frente a la que pide la tarea">${g}</svg>`
      + `<div class="gi-ley">${usados.map(k => `<span><i style="background:${COL[k]}">${EST[k][0]}</i>${EST[k][1]}</span>`).join('')}<span><b class="gi-raya"></b>Lo que pide el RETILAP para esa tarea</span></div>`
      + `<p class="gi-como"><b>Cómo leerla:</b> cada barra es la luz promedio medida en el punto. La raya negra es el mínimo que exige la norma para el trabajo que se hace ahí. Si la barra no llega a la raya, falta luz.</p>`
      + `<p class="fuente">Fuente: tabla de resultados.</p></div>`;
  }
  const tono = v => v < .7 ? ['#c8483b', '#fff'] : v < .9 ? ['#e8875c', '#fff'] : v < 1 ? ['#f3c66b', '#1b2430'] : v < 1.3 ? ['#a6d8b0', '#1b2430'] : ['#2f8f5b', '#fff'];
  function mapas(R) {
    const conCinco = R.filter(r => r.z.lect.length >= 5); if (!conCinco.length) return '';
    const celda = [[0, 0, 1], [2, 0, 2], [2, 2, 3], [0, 2, 4], [1, 1, 0]];
    const tarj = conCinco.map(r => {
      const os = oscuro(r); let s = '';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `<rect x="${4 + i * 40}" y="${4 + j * 40}" width="38" height="38" rx="7" fill="#f1f4f8"/>`;
      celda.forEach(([cx, cy, k]) => { const v = r.z.lect[k], [bg, fg] = tono(v / r.req); s += `<rect x="${4 + cx * 40}" y="${4 + cy * 40}" width="38" height="38" rx="7" fill="${bg}"${k === os.i ? ' stroke="#1b2430" stroke-width="2.5"' : ''}/><text x="${23 + cx * 40}" y="${27 + cy * 40}" text-anchor="middle" font-size="12" font-weight="700" fill="${fg}">${num(v)}</text>`; });
      return `<div class="gi-mapa"><svg viewBox="0 0 128 128" width="128" height="128" role="img" aria-label="Lecturas de ${esc(r.cod)}">${s}</svg><b>${esc(r.cod)} · ${esc(corto(r.z.nombre, 22))}</b><small>Más oscuro: ${os.pos.replace(/^(el|la) /, '')} (${num(os.v)} lx)</small></div>`;
    }).join('');
    const esc5 = [['Menos del 70 %', .5], ['70 a 90 %', .8], ['90 a 100 %', .95], ['Cumple, hasta 130 %', 1.1], ['Más del 130 %', 1.5]];
    return `<div class="graf graf-il"><div class="g-tit">Gráfica §. ¿Dónde está más oscuro cada punto?</div><div class="gi-mapas">${tarj}</div>`
      + `<div class="gi-ley">${esc5.map(([t, v]) => `<span><i style="background:${tono(v)[0]}"></i>${t}</span>`).join('')}</div>`
      + `<p class="gi-como"><b>Cómo leerla:</b> cada cuadro es el puesto visto desde arriba, con las lecturas del centro y de las cuatro esquinas en lux. El color compara cada lectura con lo que pide la tarea; el borde negro marca la zona más oscura. Si los colores cambian mucho dentro del mismo cuadro, la luz está dispareja.</p>`
      + `<p class="fuente">Fuente: lecturas de campo.</p></div>`;
  }
  const CSS = `<style>
.graf-il svg text{font-family:inherit}
.gi-ley{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:11px;color:#1b2430;margin:8px 0 4px}
.gi-ley span{display:inline-flex;align-items:center;gap:6px}
.gi-ley i{width:16px;height:16px;border-radius:5px;display:inline-grid;place-items:center;color:#fff;font-style:normal;font-size:10px;font-weight:800}
.gi-raya{display:inline-block;width:20px;height:3px;border-radius:3px;background:#1b2430}
.gi-como{font-size:11.5px;color:#5b6675;background:#f5f7fa;border-radius:8px;padding:8px 10px;margin:6px 0}
.gi-mapas{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px 10px;margin:6px 0}
.gi-mapa{display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px}
.gi-mapa b{font-size:11.5px;color:#1b2430;margin-top:4px}.gi-mapa small{font-size:10.5px;color:#5b6675}
.concl li{margin:.55em 0;line-height:1.5}
.rec{align-items:start}
.rec-t{display:flex;flex-direction:column;gap:3px}
.rec-a{font-size:12.5px;color:#0d2a4a}
.rec-por{font-size:11.5px;color:#5b6675}
.rec-donde{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
.rec-donde i{font-style:normal;font-size:10px;font-weight:700;color:#1f4e8c;background:#e8f0fa;border-radius:8px;padding:1px 7px}
.prio li span:last-child .rec-por,.prio li span:last-child .rec-donde{display:none}
</style>`;
  window.IL_RED = { conclusiones, recomendaciones, graficas: R => columnas(R) + mapas(R), CSS };
})();
