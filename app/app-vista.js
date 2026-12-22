/* Portada, ingreso por rol y vista de computador. Se carga de último. */

const ROLES = [
  { k: 'tec', t: 'Profesional de campo', s: 'Mides y generas el informe', ic: 'equipo', c: 'c1' },
  { k: 'coord', t: 'Coordinación', s: 'Revisas y firmas los informes de tu área', ic: 'tablero', c: 'c3' },
  { k: 'admin', t: 'Jefe de área', s: 'Ves todas las áreas y apruebas', ic: 'doc', c: 'c4' },
];
const iniciales = n => n.split(' ').slice(0, 2).map(p => p[0]).join('');
const fechaHoy = () => { const t = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); return t[0].toUpperCase() + t.slice(1); };

/* portada */
P.entrar = () => pinta({ cls: 'portada', cuerpo: `
 <div class="hero">
  <div class="halo"><img src="${logo('../logos/conhintec.jpg')}" alt="Conhintec"></div>
  <span class="ceja">Conhintec · Higiene ocupacional</span>
  <h1>Informe instantáneo</h1>
  <p>Mides en campo, punto por punto, y el informe sale el mismo día.</p>
  <div class="pildoras"><span>${IC.foco}12 tipos de informe</span><span>${IC.ok}Firma en el celular</span><span>${IC.doc}PDF al instante</span></div>
  <button class="btn entrar" onclick="ir('rol')">Ingresar ${IC.sig}</button>
  <small class="demo">Versión de prueba · <button class="link" onclick="reiniciar()">Borrar datos de prueba</button></small>
 </div>` });

/* paso 1: el rol */
P.rol = () => pinta({ flujo: 1, eti: 'Ingresar', avance: 50, atras: "ir('entrar')", cuerpo: `
 <h1>¿Cómo entras hoy?</h1><p class="sub">Escoge tu rol.</p>
 <div class="roles">${ROLES.map(r => `<button class="op fila-op" onclick="S.rolSel='${r.k}';ir('quien')"><span class="ic ${r.c}">${IC[r.ic]}</span><span><b>${r.t}</b><br><small>${r.s}</small></span></button>`).join('')}</div>` });

/* paso 2: el nombre */
P.quien = () => {
  const r = ROLES.find(x => x.k === S.rolSel) || ROLES[0], gente = USUARIOS.filter(u => u.rol === r.k);
  const areas = [...new Set(gente.map(u => u.area))];
  pinta({ flujo: 1, eti: r.t, avance: 100, atras: "ir('rol')", cuerpo: `
 <h1>¿Quién eres?</h1><p class="sub">${r.t}. Todo lo que hagas queda en la bitácora con tu nombre.</p>
 ${areas.map(ar => `${areas.length > 1 ? `<h2 class="dia">${ar}</h2>` : ''}<div class="personas">${gente.filter(u => u.area === ar).map(u => `<button class="persona" onclick="entrar('${u.id}')"><span class="av ${r.c}">${iniciales(u.nombre)}</span><b>${u.nombre}</b>${areas.length > 1 ? '' : `<small>${u.area}</small>`}</button>`).join('')}</div>`).join('')}
 <p class="sub" style="font-size:13px;margin-top:18px">En la versión real cada uno entra con su correo y clave.</p>` });
};
function salir() { anotar('Salió de la app'); S.u = null; ir('entrar'); }

/* saludo con la fecha en mayúscula y KPIs con ícono */
const KPI_IC = () => S.p === 'inicio' ? ['doc', 'reloj', 'ok'] : ['equipo', 'reloj', 'doc', 'ok'];
function adornar() {
  const m = document.querySelector('main'); if (!m) return;
  const sub = m.querySelector('h1 + .sub');
  if (sub && S.u && /^(inicio|coord|panel)$/.test(S.p)) sub.innerHTML = sub.innerHTML.replace(/(lunes|martes|miércoles|jueves|viernes|sábado|domingo)/, d => d[0].toUpperCase() + d.slice(1));
  m.querySelectorAll('.kpi').forEach((k, i) => { k.style.setProperty('--i', i); if (!k.querySelector('.kic')) k.insertAdjacentHTML('afterbegin', `<i class="kic">${IC[KPI_IC()[i] || 'doc']}</i>`); });
  /* en computador: cada bloque con su título en una columna */
  if (/^(coord|panel)$/.test(S.p)) {
    const hs = [...m.querySelectorAll(':scope > h2')]; if (hs.length < 2) return;
    const cols = document.createElement('div'); cols.className = 'cols';
    hs.forEach(h => { const sec = document.createElement('section'); h.before(sec); sec.append(h); while (sec.nextSibling && !(sec.nextSibling.tagName === 'H2') && !(sec.nextSibling.tagName === 'P' && sec.nextSibling.classList.contains('sub'))) sec.append(sec.nextSibling); cols.append(sec); });
    m.querySelector('.kpis').after(cols);
    const aviso = m.querySelector(':scope > .aviso'); if (aviso) cols.before(aviso);
  }
}
const pintaAnt = pinta;
pinta = o => { pintaAnt(o); adornar(); };
/* sin usuario solo se ven la portada y el ingreso */
render = () => { if (!S.u && !['entrar', 'rol', 'quien'].includes(S.p)) S.p = 'entrar'; (P[S.p] || P.inicio)(); };
