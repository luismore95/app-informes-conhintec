/* App de informes de campo · Conhintec (maqueta funcional).
   Todo se guarda en este equipo (localStorage). Órdenes, técnicos y equipos son de prueba: después salen de Cora y de la app de instrumentación. */
const CLAVE = 'conhintec-informes-v3';

/* ---------- datos parametrizados (luego vienen del servidor) ---------- */
const USUARIOS = [
  { id: 'andres', rol: 'tec', nombre: 'Andrés Gómez', area: 'Higiene · Medellín', profesion: 'Ingeniero ambiental, especialista en SST', licencia: 'SST 0000-0001 (prueba)' },
  { id: 'laura', rol: 'tec', nombre: 'Laura Restrepo', area: 'Higiene · Medellín', profesion: 'Ingeniera industrial, especialista en higiene', licencia: 'SST 0000-0002 (prueba)' },
  { id: 'camilo', rol: 'tec', nombre: 'Camilo Ríos', area: 'Higiene · Bogotá', profesion: 'Ingeniero químico, especialista en SST', licencia: 'SST 0000-0003 (prueba)' },
  { id: 'sofia', rol: 'tec', nombre: 'Sofía Herrera', area: 'Higiene · Bogotá', profesion: 'Ingeniera ambiental, especialista en SST', licencia: 'SST 0000-0004 (prueba)' },
  { id: 'marcela', rol: 'coord', nombre: 'Marcela Ortiz', area: 'Higiene · Medellín', profesion: 'Ingeniera ambiental, magíster en higiene', licencia: 'SST 0000-0010 (prueba)' },
  { id: 'felipe', rol: 'coord', nombre: 'Felipe Vargas', area: 'Higiene · Bogotá', profesion: 'Ingeniero industrial, especialista en higiene', licencia: 'SST 0000-0011 (prueba)' },
  { id: 'carolina', rol: 'admin', nombre: 'Carolina Mejía', area: 'Dirección técnica', profesion: 'Ingeniera química, magíster en higiene', licencia: 'SST 0000-0020 (prueba)' },
];
const EQUIPOS_BASE = [
  { tipo: 'Luxómetro', cod: 'CI-02020', fab: 'Extech', modelo: '407026', serie: 'A055722', rango: '0 lx a 50 000 lx', resol: '1 lx', exact: 4, cert: 'Certificado de prueba LAB-0000', vence: '2027-03-31' },
  { tipo: 'Luxómetro', cod: 'CI-02031', fab: 'Testo', modelo: '545', serie: '01234567', rango: '0 lx a 100 000 lx', resol: '1 lx', exact: 3, cert: 'Certificado de prueba LAB-0001', vence: '2027-01-15' },
  { tipo: 'Dosímetro', cod: 'CI-2195', fab: 'Svantek', modelo: 'SV 104', serie: '152050', clase: 'IEC 61252; clase 2 IEC 61672-1', rango: '55 dB a 140,1 dB (lineal)', resol: '0,1 dB', exact: 'Clase 2', cert: 'Certificado de prueba LAB-0002', vence: '2027-04-30' },
  { tipo: 'Dosímetro', cod: 'CI-2197', fab: 'Svantek', modelo: 'SV 104', serie: '152053', clase: 'IEC 61252; clase 2 IEC 61672-1', rango: '55 dB a 140,1 dB (lineal)', resol: '0,1 dB', exact: 'Clase 2', cert: 'Certificado de prueba LAB-0003', vence: '2027-04-30' },
  { tipo: 'Dosímetro', cod: 'CI-2201', fab: 'Svantek', modelo: 'SV 104', serie: '152061', clase: 'IEC 61252; clase 2 IEC 61672-1', rango: '55 dB a 140,1 dB (lineal)', resol: '0,1 dB', exact: 'Clase 2', cert: 'Certificado de prueba LAB-0004', vence: '2026-11-30' },
  { tipo: 'Calibrador acústico', cod: 'CI-02043', fab: 'Svantek', modelo: 'SV 34', serie: '122405', clase: 'IEC 60942 clase 2', rango: '114 dB a 1 kHz', resol: 'No aplica', exact: '±0,4 dB', cert: 'Certificado de prueba LAB-0005', vence: '2027-02-28' },
  { tipo: 'Sonómetro integrador', cod: 'CI-02022', fab: 'Svantek', modelo: 'SV 973', serie: '98211', clase: 'Clase 1 IEC 61672-1', rango: '25 dB a 140 dB', resol: '0,1 dB', exact: 'Clase 1', cert: 'Certificado de prueba LAB-0006', vence: '2027-05-31' },
  { tipo: 'Bomba de muestreo personal', cod: 'CI-01921', fab: 'Gilian', modelo: 'GilAir Plus', serie: '20170412', rango: '0,02 L/min a 5 L/min', resol: '0,001 L/min', exact: '±5 %', cert: 'Certificado de prueba LAB-0007', vence: '2027-06-30' },
  { tipo: 'Bomba de muestreo personal', cod: 'CI-02210', fab: 'Gilian', modelo: 'GilAir Plus', serie: '20190881', rango: '0,02 L/min a 5 L/min', resol: '0,001 L/min', exact: '±5 %', cert: 'Certificado de prueba LAB-0008', vence: '2027-06-30' },
  { tipo: 'Bomba de muestreo personal', cod: 'CI-02211', fab: 'Gilian', modelo: 'GilAir Plus', serie: '20190882', rango: '0,02 L/min a 5 L/min', resol: '0,001 L/min', exact: '±5 %', cert: 'Certificado de prueba LAB-0009', vence: '2027-06-30' },
  { tipo: 'Calibrador de caudal', cod: 'CI-01708', fab: 'TSI', modelo: '4146', serie: '41461504001', rango: '0,01 L/min a 20 L/min', resol: '0,001 L/min', exact: '±2 %', cert: 'Certificado de prueba LAB-0010', vence: '2027-03-31' },
  { tipo: 'Monitor de estrés térmico', cod: 'CI-02182', fab: 'TSI', modelo: 'QUESTemp 46', serie: 'TFH110012', rango: '0 °C a 120 °C', resol: '0,1 °C', exact: '±0,5 °C', cert: 'Certificado de prueba LAB-0011', vence: '2027-02-28' },
  { tipo: 'Anemómetro', cod: 'CI-01935', fab: 'Extech', modelo: 'AN100', serie: 'Z045123', rango: '0,4 m/s a 30 m/s', resol: '0,01 m/s', exact: '±3 %', cert: 'Certificado de prueba LAB-0012', vence: '2027-02-28' },
  { tipo: 'Analizador de vibraciones', cod: 'CI-01940', fab: 'Svantek', modelo: 'SV 106', serie: '36210', clase: 'ISO 8041-1', rango: '0,01 m/s² a 500 m/s²', resol: '0,01 m/s²', exact: 'ISO 8041-1', cert: 'Certificado de prueba LAB-0013', vence: '2027-04-30' },
  { tipo: 'Acelerómetro de asiento', cod: 'CI-01941', fab: 'Svantek', modelo: 'SV 38V', serie: '41522', rango: '0,01 m/s² a 50 m/s²', resol: '0,01 m/s²', exact: '±3 %', cert: 'Certificado de prueba LAB-0014', vence: '2027-04-30' },
  { tipo: 'Acelerómetro triaxial', cod: 'CI-01229', fab: 'Svantek', modelo: 'SV 105', serie: '29870', rango: '0,1 m/s² a 5 000 m/s²', resol: '0,01 m/s²', exact: '±3 %', cert: 'Certificado de prueba LAB-0015', vence: '2027-04-30' },
  { tipo: 'Calibrador de vibraciones', cod: 'CI-01980', fab: 'Svantek', modelo: 'SV 111', serie: '50123', rango: '10 m/s² a 159,2 Hz', resol: 'No aplica', exact: '±3 %', cert: 'Certificado de prueba LAB-0016', vence: '2027-01-31' },
  { tipo: 'Monitor multigás', cod: 'CI-01598', fab: 'RAE Systems', modelo: 'MultiRAE Lite (PID)', serie: 'M01-2209', rango: 'CO 0–500 ppm; H₂S 0–100 ppm; O₂ 0–30 %; LIE 0–100 %; COV 0–5 000 ppm', resol: '0,1 ppm', exact: '±5 %', cert: 'Certificado de prueba LAB-0017', vence: '2027-03-31' },
  { tipo: 'Monitor de calidad de aire', cod: 'CI-01770', fab: 'TSI', modelo: 'Q-Trak 7575', serie: 'T75750118', rango: 'CO₂ 0–5 000 ppm', resol: '1 ppm', exact: '±(50 ppm + 3 %)', cert: 'Certificado de prueba LAB-0018', vence: '2027-05-31' },
  { tipo: 'Monitor de calidad de aire', cod: 'CI-01773', fab: 'TSI', modelo: 'Q-Trak 7575', serie: 'T75750121', rango: 'CO₂ 0–5 000 ppm', resol: '1 ppm', exact: '±(50 ppm + 3 %)', cert: 'Certificado de prueba LAB-0019', vence: '2027-05-31' },
  { tipo: 'Cámara termográfica', cod: 'CI-02300', fab: 'FLIR', modelo: 'A400', serie: '79300112', rango: '20 °C a 120 °C', resol: '0,1 °C', exact: '±0,3 °C con cuerpo negro', cert: 'Certificado de prueba LAB-0020', vence: '2027-06-30' },
  { tipo: 'Cuerpo negro', cod: 'CI-02301', fab: 'Fluke', modelo: '4180', serie: '3410022', rango: '−15 °C a 120 °C', resol: '0,1 °C', exact: '±0,4 °C', cert: 'Certificado de prueba LAB-0021', vence: '2027-06-30' },
  { tipo: 'Sistema de medición en oído (MIRE)', cod: 'CI-02400', fab: 'Head Acoustics', modelo: 'MIRE con sonda', serie: 'HA-1188', clase: 'ISO 11904-1', rango: '30 dB a 140 dB', resol: '0,1 dB', exact: 'ISO 11904-1', cert: 'Certificado de prueba LAB-0022', vence: '2027-03-31' },
];
const SURA = { nombre: 'ARL SURA', razon: 'Administradora de Riesgos Laborales Suramericana S.A.', logo: '../logos/sura.jpg' };
const ORDENES = {
  '24518': { empresa: 'Industrias Demo S.A.S.', nit: '900.123.456-7', actividad: 'Fabricación de productos metálicos (CIIU 2599)', dir: 'Calle 10 Sur # 48-20', mun: 'Medellín (Antioquia)',
    sede: 'Sede principal: oficinas, bodega y planta', proceso: 'Fabricación y ensamble de estructuras metálicas livianas, con oficinas administrativas, bodega de materia prima y planta de corte y soldadura.',
    jornada: [['Administrativo', 'Diurno', '8 h', 'No', '5'], ['Planta y bodega', 'Diurno', '8 h', 'Ocasional', '6']],
    contacto: 'Paula Zapata', cargo: 'Coordinadora SST', solicita: 'Juliana Henao', solicitaCargo: 'Asesora de prevención', cliente: SURA, oc: '10672999-0001', contrato: '',
    med: [['Iluminación', 0], ['Dosimetría de ruido', 0], ['Sonometría', 0], ['Agentes químicos', 3], ['Material particulado', 3], ['Vibración cuerpo entero', 0], ['Vibración mano-brazo', 0], ['Gases (lectura directa)', 0]] },
  '24533': { empresa: 'Textiles Ejemplo S.A.', nit: '811.987.654-3', actividad: 'Tejeduría de productos textiles (CIIU 1312)', dir: 'Carrera 50 # 12-80', mun: 'Itagüí (Antioquia)',
    sede: 'Planta de tejeduría y oficinas', proceso: 'Tejeduría plana de telas de algodón en telares automáticos, con revisión de tela y oficinas de producción.',
    jornada: [['Producción', 'Tres turnos', '8 h', 'No', '6']], contacto: 'Jorge Mesa', cargo: 'Jefe de planta', solicita: 'Jorge Mesa', solicitaCargo: 'Jefe de planta',
    cliente: { nombre: 'Textiles Ejemplo S.A.', razon: 'Cliente directo de Conhintec', logo: null }, oc: 'Cotización 2026-118', contrato: 'CT-2026-044', med: [['Iluminación', 0]] },
  '24540': { empresa: 'Alimentos Prueba S.A.S.', nit: '900.555.222-1', actividad: 'Elaboración de productos de panadería (CIIU 1081)', dir: 'Autopista Sur # 30-15', mun: 'Envigado (Antioquia)',
    sede: 'Planta de producción', proceso: 'Elaboración de pan y galletas en hornos continuos, empaque manual y bodega de producto terminado.',
    jornada: [['Producción', 'Dos turnos', '8 h', 'Sí, 2 h', '6']], contacto: 'Diana Cano', cargo: 'Analista SST', solicita: 'Juliana Henao', solicitaCargo: 'Asesora de prevención',
    cliente: SURA, oc: '10673100-0002', contrato: '', med: [['Iluminación', 0], ['Dosimetría de ruido', 1], ['Estrés térmico', 0], ['Calidad de aire', 0], ['Termografía', 0], ['Ruido en diademas', 0]] },
};
const TAREAS = [
  { k: 'A', n: 'Oficina', d: 'Leer, escribir, computador', lx: 500, uo: 0.6, c: 'c1' }, { k: 'B', n: 'Rampas', d: 'Zonas de embarque', lx: 150, uo: 0.4, c: 'c2' },
  { k: 'C', n: 'Pasillos', d: 'Circulación', lx: 100, uo: 0.4, c: 'c3' }, { k: 'D', n: 'Bodega', d: 'Almacenamiento', lx: 200, uo: 0.4, c: 'c4' },
  { k: 'E', n: 'Taller', d: 'Trabajo manual', lx: 300, uo: 0.6, c: 'c5' }, { k: 'X', n: 'Otra', d: 'La describes después', lx: 300, uo: 0.6, c: 'c6' },
];
/* tipos que ya funcionan en la app: código, nombre, prefijo del n.º de informe */
const LISTOS = { 'Iluminación': 'IL', 'Dosimetría de ruido': 'DR' };
const NOMBRE = { IL: 'Iluminación', DR: 'Dosimetría de ruido' };
const TIPOS = ['Iluminación', 'Dosimetría de ruido', 'Sonometría', 'Agentes químicos', 'Material particulado', 'Estrés térmico', 'Vibración cuerpo entero', 'Gases (lectura directa)', 'Vibración mano-brazo', 'Calidad de aire', 'Termografía', 'Ruido en diademas'];
const RAPIDAS_ZONA = ['Oficinas', 'Recepción', 'Bodega', 'Producción', 'Pasillo', 'Taller', 'Sala de reuniones', 'Cafetería'];
const RAPIDAS_OBS = ['Luminaria dañada', 'Luminaria sucia', 'Reflejos en pantalla', 'Hay luz natural', 'Sombras en el puesto', 'Quejas por la luz'];
const SITIOS = ['Centro', 'Esquina 1', 'Esquina 2', 'Esquina 3', 'Esquina 4'];
const POS = [[50, 50], [12, 18], [88, 18], [88, 82], [12, 82]];
const MAX_FOTOS = 4;

const IC = {
  atras: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
  sig: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  foco: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  cam: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  mic: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
  no: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  mas: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  casa: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
  doc: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  reloj: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  tablero: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  regla: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
  ruido: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l5 4V6L7 10z"/><path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>',
  equipo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2" width="12" height="20" rx="3"/><rect x="9" y="5" width="6" height="5" rx="1"/><circle cx="12" cy="16" r="2"/></svg>',
  alerta: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h0"/></svg>',
  archivo: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
};

/* ---------- estado ---------- */
let S;
function vacio() { return { u: null, p: 'entrar', x: null, informes: [], bitacora: [], acts: {}, equipos: [] }; }
function cargar() { try { const s = JSON.parse(localStorage.getItem(CLAVE)); if (s) return s; } catch (e) { } const s = vacio(); semilla(s); return s; }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch (e) { alert('El celular se quedó sin espacio para guardar fotos. Borra datos de prueba.'); } }
const yo = () => USUARIOS.find(t => t.id === S.u);
const usuario = id => USUARIOS.find(t => t.id === id);
const EQS = () => EQUIPOS_BASE.concat(S.equipos || []);
const EQ = cod => EQS().find(e => e.cod === cod);
const f = (x, d = 0) => Number(x).toFixed(d).split('.').map((p, i) => i ? p : p.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')).join(',');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hoyISO = () => new Date().toISOString().slice(0, 10);
const horaDe = iso => new Date(iso).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' });
const diaDe = iso => { const d = new Date(iso), h = new Date(); const dd = Math.round((new Date(h.toDateString()) - new Date(d.toDateString())) / 864e5); return dd === 0 ? 'Hoy' : dd === 1 ? 'Ayer' : d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }); };
const num = v => parseFloat(String(v).replace(',', '.')) || 0;
const tarea = k => TAREAS.find(t => t.k === k) || TAREAS[0];
/* n.º de informe consecutivo: sigue del mayor ya usado o del número donde se configuró que arranca */
function siguienteNum(tipo) {
  const usados = S.informes.map(i => +String(i.num || '').split('-').pop()).filter(n => !isNaN(n));
  const n = Math.max((+S.consec || 1) - 1, ...usados) + 1;
  return `HO-${tipo}-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`;
}
function anotar(accion, ref, uid = S.u, cuando = new Date().toISOString()) {
  S.bitacora.unshift({ uid, accion, cuando, ref: ref ? { id: ref.id, num: ref.num, empresa: ref.empresa || ref.orden?.empresa } : null });
}
function calc(z, eq) {
  const L = z.lect.map(Number); if (!L.length) return null;
  const t = tarea(z.tarea), em = L.reduce((a, b) => a + b, 0) / L.length, mn = Math.min(...L), uo = em ? mn / em : 0;
  const U = em * 2 * ((eq?.exact ?? 4) / 100) / Math.sqrt(3);
  const de = em - U >= t.lx ? 'ok' : em >= t.lx ? 'ind' : 'no', du = uo >= t.uo ? 'ok' : 'no';
  return { t, em, mn, uo, U, req: t.lx, uoReq: t.uo, de, du };
}
const SELLO = { ok: ['ok', 'Cumple'], ind: ['bo', 'En el límite'], no: ['no', 'No cumple'] };

/* ---------- datos de ejemplo para ver el tablero del coordinador ---------- */
function semilla(s) {
  const ayer = new Date(Date.now() - 864e5), hoy9 = new Date(); hoy9.setHours(9, 10, 0, 0);
  const zona = (nombre, tarea, lect, largo = '', ancho = '') => ({ nombre, tarea, fotosArea: [], fotos: [], largo, ancho, n: lect.length, lect, obs: '', rap: [] });
  const act = (uid, os, fechaISO, zonas, extra) => Object.assign({ u: uid, id: 'd' + os, os, fecha: fechaISO.slice(0, 10), orden: JSON.parse(JSON.stringify(ORDENES[os])), num: 'HO-IL-2026-0' + os.slice(-3),
    equipo: 'CI-02020', verifA: 'ok', verifD: 'ok', cond: [], acomp: ORDENES[os].contacto, cargo: ORDENES[os].cargo, firma: null, zonas, z: zonas.length - 1, inicio: fechaISO }, extra || {});
  const l1 = act('laura', '24533', ayer.toISOString(), [zona('Tejeduría', 'E', [280, 310, 265, 240, 300], '20', '12'), zona('Oficina de producción', 'A', [520, 560, 490, 610, 530], '6', '4')]);
  l1.tec = usuario('laura'); l1.eq = EQUIPOS_BASE[0];
  s.informes.push({ id: l1.id, u: 'laura', tipo: 'Iluminación', num: l1.num, os: l1.os, fecha: l1.fecha, empresa: l1.orden.empresa, estado: 'Borrador', creado: ayer.toISOString(), datos: l1 });
  s.acts.laura = act('laura', '24540', hoy9.toISOString(), [zona('Hornos', 'E', [310, 290])], { paso: 'zlect', z: 0 });
  const c1 = act('camilo', '24518', ayer.toISOString(), [zona('Recepción', 'A', [450, 470, 430, 510, 490])], { num: 'HO-IL-2026-0480' });
  c1.tec = usuario('camilo'); c1.eq = EQUIPOS_BASE[1];
  s.informes.push({ id: c1.id + 'c', u: 'camilo', tipo: 'Iluminación', num: c1.num, os: c1.os, fecha: c1.fecha, empresa: c1.orden.empresa, estado: 'Finalizado', creado: ayer.toISOString(), finalizado: ayer.toISOString(), datos: c1 });
  const antier = new Date(Date.now() - 2 * 864e5);
  const s1 = act('sofia', '24540', antier.toISOString(), [zona('Empaque', 'E', [250, 270, 230, 260, 280], '10', '8')], { num: 'HO-IL-2026-0471', id: 'd24540s' });
  s1.tec = usuario('sofia'); s1.eq = EQUIPOS_BASE[1];
  s.informes.push({ id: s1.id, u: 'sofia', tipo: 'Iluminación', num: s1.num, os: s1.os, fecha: s1.fecha, empresa: s1.orden.empresa, estado: 'Borrador', creado: antier.toISOString(), datos: s1 });
  const t = (h, m, d = ayer) => { const x = new Date(d); x.setHours(h, m, 0, 0); return x.toISOString(); };
  const B = (uid, accion, ref, cuando) => s.bitacora.push({ uid, accion, cuando, ref: ref ? { id: ref.id, num: ref.num, empresa: ref.orden.empresa } : null });
  B('laura', 'Abrió la orden', l1, t(8, 5)); B('laura', 'Generó el borrador', l1, t(15, 40));
  B('camilo', 'Abrió la orden', c1, t(7, 50)); B('camilo', 'Generó el borrador', c1, t(13, 20)); B('camilo', 'Finalizó el informe', c1, t(18, 5));
  B('laura', 'Abrió la orden', s.acts.laura, hoy9.toISOString());
  B('sofia', 'Abrió la orden', s1, t(8, 30, antier)); B('sofia', 'Generó el borrador', s1, t(16, 10, antier));
  s.bitacora.sort((a, b) => b.cuando.localeCompare(a.cuando));
}

/* ---------- armado de pantallas ---------- */
function pinta(o) {
  const a = document.getElementById('app');
  const top = o.flujo
    ? `<div class="top"><button class="atras" onclick="${o.atras}" aria-label="Atrás">${IC.atras}</button><div class="med"><div class="eti">${o.eti || ''}</div><div class="barra"><i style="width:${o.avance || 0}%"></i></div></div>${o.derecha || ''}</div>`
    : `<div class="top"><img class="logo" src="${logo('../logos/conhintec.jpg')}" alt="Conhintec"><div class="med"><div class="eti">${o.eti || 'Informes de campo'}</div></div>${S.u ? `<button class="yo" onclick="salir()" title="Salir">${yo().nombre[0]}</button>` : ''}</div>`;
  const pie = o.boton ? `<div class="pie"><div class="in">${o.extraPie || ''}${o.boton2 ? `<button class="btn sec" style="flex:.6" onclick="${o.boton2.fn}">${o.boton2.t}</button>` : ''}<button class="btn ${o.boton.cls || ''}" id="sig" onclick="${o.boton.fn}" ${o.boton.off ? 'disabled' : ''}>${o.boton.t}</button></div></div>` : '';
  const tabs = yo()?.rol === 'admin' ? [['panel', 'Panel', IC.tablero], ['cinf', 'Informes', IC.doc], ['bitacora', 'Bitácora', IC.reloj]] : yo()?.rol === 'coord' ? [['coord', 'Tablero', IC.tablero], ['cinf', 'Informes', IC.doc], ['bitacora', 'Bitácora', IC.reloj]] : [['inicio', 'Inicio', IC.casa], ['mis', 'Mis informes', IC.doc], ['bitacora', 'Bitácora', IC.reloj]];
  const nav = o.nav ? `<div class="nav"><div class="in">${tabs.map(([p, t, i]) => `<button class="${S.p === p ? 'on' : ''}" onclick="ir('${p}')">${i}${t}</button>`).join('')}</div></div>` : '';
  a.innerHTML = top + `<main class="${o.cls || ''}">${o.cuerpo}</main>` + pie + nav;
  window.scrollTo(0, 0);
  o.luego && o.luego();
}
function ir(p, x) { if (x !== undefined) S.x = x; S.p = p; const a = A(); if (a && /^(orden|confirma|equipo|nuevoeq|verif|z|c[a-z]|resumen|d[a-zA-Z]|g[a-z])/.test(p)) a.paso = p; guardar(); render(); }
function render() { if (!S.u && S.p !== 'entrar') S.p = 'entrar'; (P[S.p] || P.inicio)(); }
const A = () => S.acts[S.u];
const Z = () => A().zonas[A().z];
const etiZona = () => `Punto ${A().z + 1}${Z().nombre ? ' · ' + esc(Z().nombre) : ''}`;
function avance() {
  const a = A(); if (!a) return 0;
  if (REG[a.tipo] && /^g/.test(S.p)) return avanceGen();
  const b = { orden: 4, confirma: 8, equipo: 12, nuevoeq: 12, verif: 16, dequipo: 12, dverif: 18, dlista: 60, dverifF: 86 }[S.p]; if (b) return b;
  if (/^dt\d/.test(S.p)) return Math.min(55, 22 + a.t * 10 + +S.p[2] * 3);
  if (/^d(fin|laeq|pico|res|obs)/.test(S.p)) return Math.min(84, 62 + ({ dfin: 1, dlaeq: 3, dpico: 5, dres: 7, dobs: 9 }[S.p] || 0) + a.trab.filter(t => t.fin).length * 2);
  if (S.p[0] === 'z') return Math.min(85, 20 + a.z * 12 + ({ znombre: 1, ztarea: 2, zfoto: 3, zmedida: 4, zlect: 5, zres: 7, zobs: 8, zotra: 9 }[S.p] || 0));
  return { cverif: 88, ccond: 91, cfirma: 94, resumen: 97 }[S.p] || 100;
}

const P = {};

/* ---------- ingreso ---------- */
P.entrar = () => pinta({ eti: 'Ingreso', cuerpo: `
 <h1>Hola, ¿quién eres?</h1><p class="sub">Entra con tu usuario. Todo lo que hagas queda en la bitácora con tu nombre.</p>
 <div class="vidrio">${USUARIOS.map(t => `<button class="fila" onclick="entrar('${t.id}')"><span class="ic ${t.rol === 'tec' ? 'c1' : t.rol === 'coord' ? 'c2' : 'c3'}" style="font:700 17px var(--fd)">${t.nombre[0]}</span><span class="t"><b>${t.nombre}</b><small>${{ coord: 'Coordinación · ', admin: 'Ve todas las áreas · ' }[t.rol] || ''}${t.area}</small></span>${IC.sig}</button>`).join('')}</div>
 <p class="sub" style="margin-top:18px;font-size:13.5px">Maqueta: en la versión real cada uno entra con correo y clave. <button class="link" onclick="reiniciar()">Borrar datos de prueba</button></p>` });
const casa = () => ({ admin: 'panel', coord: 'coord' }[yo().rol] || 'inicio');
const jefe = () => yo().rol !== 'tec';
function entrar(id) { S.u = id; anotar('Entró a la app'); ir(casa()); }
function salir() { anotar('Salió de la app'); S.u = null; ir('entrar'); }
function reiniciar() { if (confirm('¿Borrar los informes, la bitácora y los equipos de prueba de este equipo?')) { localStorage.removeItem(CLAVE); S = cargar(); render(); } }

/* ---------- inicio del técnico ---------- */
P.inicio = () => {
  if (jefe()) return ir(casa());
  const mios = S.informes.filter(i => i.u === S.u), bor = mios.filter(i => i.estado === 'Borrador'), fin = mios.filter(i => i.estado === 'Finalizado'), a = A();
  pinta({ nav: true, eti: yo().area, cuerpo: `
 <h1>Hola, ${yo().nombre.split(' ')[0]}</h1><p class="sub">${new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
 ${a ? `<div class="aviso">${IC.reloj}<div><b>Tienes un informe a medio llenar</b>${esc(a.orden ? a.orden.empresa : 'Orden sin buscar')}${REG[a.tipo] ? (a.items.length ? ' · ' + G_pl(a.items.length, REG[a.tipo].unidad[0], REG[a.tipo].unidad[1]) : '') : a.tipo === 'DR' ? (a.trab.length ? ' · ' + a.trab.length + ' con dosímetro' : '') : a.zonas.length ? ' · zona ' + (a.z + 1) : ''}<br><button class="btn" onclick="ir(A().paso||'orden')">Seguir donde iba</button></div></div>` : ''}
 ${bor.length ? `<div class="aviso">${IC.doc}<div><b>${bor.length === 1 ? 'Tienes 1 informe en borrador' : 'Tienes ' + bor.length + ' informes en borrador'}</b>Léelo y finalízalo hoy, antes de terminar el día.<br><button class="btn" onclick="ir('ver','${bor[0].id}')">Revisar y finalizar</button></div></div>` : ''}
 <div class="kpis"><div class="kpi vidrio"><b>${mios.length}</b><span>Informes</span></div><div class="kpi vidrio"><b style="color:var(--warn)">${bor.length}</b><span>En borrador</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${fin.length}</b><span>Finalizados</span></div></div>
 <h2>¿Qué informe vas a hacer?</h2>
 <div class="opciones">${TIPOS.map(t => { const k = LISTOS[t]; return `<button class="op ${k ? '' : 'off'}" onclick="${k ? `nuevo('${k}')` : `alert('${t}: lo armamos cuando el anterior quede validado.')`}"><span class="ic ${k ? colTipo(k) : 'c5'}">${icTipo(k)}</span><span><b>${t}</b><br><small>${k ? 'Listo para usar' : 'Pronto'}</small></span></button>`; }).join('')}</div>` });
};
const icTipo = k => REG[k] ? IC[REG[k].ic] : k === 'DR' ? IC.ruido : IC.foco;
const colTipo = k => REG[k] ? REG[k].color : k === 'DR' ? 'c2' : 'c1';
function nuevo(tipo = 'IL') {
  if (A() && !confirm('Tienes un informe a medio llenar. ¿Empezar uno nuevo y descartar ese?')) return;
  S.acts[S.u] = { u: S.u, tipo, id: 'b' + Date.now(), os: '', fecha: hoyISO(), orden: null, equipo: '', verifA: null, verifD: null, cond: [], acomp: '', cargo: '', firma: null, archivo: null, zonas: [], z: 0,
    dos: [], cal: '', umbral: '0 dB', vi: {}, vf: {}, trab: [], t: 0, items: [], eqSel: {}, pp: 0, inicio: new Date().toISOString() };
  ir('orden');
}
function salirFlujo() { ir('inicio'); }

/* ---------- orden ---------- */
P.orden = () => { const a = A(); pinta({ flujo: 1, eti: 'Paso 1 · La orden', avance: avance(), atras: 'salirFlujo()', cuerpo: `
 <h1>Escribe la orden de servicio</h1><p class="sub">Con la orden y la fecha traigo la empresa, el cliente y el número de informe. No tienes que copiar nada.</p>
 <label class="campo"><span>Orden de servicio (OS)</span><input inputmode="numeric" autocomplete="off" placeholder="Ej.: 24518" value="${esc(a.os)}" oninput="A().os=this.value.replace(/\\D/g,'');this.value=A().os;document.getElementById('sig').disabled=A().os.length<4"></label>
 <label class="campo"><span>Fecha de la medición</span><input type="date" value="${a.fecha}" onchange="A().fecha=this.value"></label>
 <p class="sub" style="font-size:13.5px">Prueba con <b>24518</b> (cliente ARL SURA) o <b>24533</b> (cliente directo).</p>`,
  boton: { t: 'Buscar la orden', fn: 'buscar()', off: a.os.length < 4 } }); };
function buscar() {
  const o = ORDENES[A().os]; if (!o) { alert('No encontré la orden ' + A().os + '. Revisa el número o llama a la oficina.'); return; }
  const a = A(); a.orden = JSON.parse(JSON.stringify(o)); a.num = ''; a.acomp = o.contacto; a.cargo = o.cargo;
  ir('confirma');
}
P.confirma = () => { const a = A(), o = a.orden; pinta({ flujo: 1, eti: 'Paso 1 · La orden', avance: avance(), atras: "ir('orden')", cuerpo: `
 <h1>¿Es esta empresa?</h1><p class="sub">Los datos de la empresa salen de la orden. Quién te recibe hoy sí lo puedes cambiar.</p>
 <div class="vidrio">
  <div class="dato"><span>Cliente</span><b class="cli">${o.cliente.logo ? `<img src="${logo(o.cliente.logo)}" alt="">` : ''}${esc(o.cliente.nombre)}</b></div>
  <div class="dato"><span>Empresa</span><b>${esc(o.empresa)}</b></div><div class="dato"><span>NIT</span><b>${o.nit}</b></div>
  <div class="dato"><span>Dirección</span><b>${esc(o.dir)}</b></div><div class="dato"><span>Municipio</span><b>${esc(o.mun)}</b></div>
  <div class="dato"><span>Informe N.º</span><b class="nw">${a.num || 'Se asigna al generar'}</b></div>
 </div>
 <h2>¿Quién te recibe hoy?</h2><p class="sub" style="font-size:13.5px;margin-top:-4px">La orden dice ${esc(o.contacto)}. Si es otra persona, cámbialo aquí.</p>
 <div class="recibe"><label class="campo"><span>Nombre</span><input autocomplete="off" value="${esc(a.acomp)}" oninput="A().acomp=this.value;guardar()"></label>
 <label class="campo"><span>Cargo</span><input autocomplete="off" value="${esc(a.cargo)}" oninput="A().cargo=this.value;guardar()"></label></div>
 ${o.med.length > 1 ? `<h2>Esta orden tiene ${o.med.length} mediciones</h2><div class="vidrio">${o.med.map(([t, d]) => `<div class="dato"><span>${t}</span><b>${t === NOMBRE[a.tipo || 'IL'] ? '<span class="chip ok">La que vas a hacer</span>' : d ? new Date(Date.now() + d * 864e5).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }) : 'Hoy'}</b></div>`).join('')}</div><p class="sub" style="font-size:13.5px;margin-top:10px">Por eso pedimos la fecha: así no se mezclan.</p>` : ''}`,
  boton: { t: 'Sí, empezar', fn: "anotar('Abrió la orden',A());ir(REG[A().tipo]?'gequipo':A().tipo==='DR'?'dequipo':'equipo')" }, boton2: { t: 'No es', fn: "ir('orden')" } }); };

/* ---------- equipo ---------- */
P.equipo = () => { const a = A(); pinta({ flujo: 1, eti: 'Paso 2 · El luxómetro', avance: avance(), atras: "ir('confirma')", cuerpo: `
 <h1>¿Con qué luxómetro mides hoy?</h1><p class="sub">Marca, serie y certificado salen de la ficha del equipo y pasan solos al informe.</p>
 <div class="opciones" style="grid-template-columns:1fr">${EQS().filter(e => (e.tipo || 'Luxómetro') === 'Luxómetro').map((e, i) => { const vence = e.vence && e.vence < hoyISO(); return `<button class="op fila-op ${a.equipo === e.cod ? 'sel' : ''}" onclick="A().equipo='${e.cod}';ir('verif')"><span class="ic ${i % 2 ? 'c3' : 'c1'}">${IC.equipo}</span><span><b>${e.cod}</b><br><small>${esc(e.fab)} ${esc(e.modelo)} · serie ${esc(e.serie)}<br>${e.cert ? (vence ? '<span style="color:var(--bad)">Certificado vencido</span>' : 'Certificado vigente' + (e.vence ? ' hasta ' + e.vence : '')) : '<span style="color:var(--warn)">Sin certificado registrado</span>'}</small></span></button>`; }).join('')}
 <button class="op fila-op nuevo" onclick="ir('nuevoeq')"><span class="ic c2">${IC.mas}</span><span><b>Agregar equipo</b><br><small>Si el tuyo no está en la lista</small></span></button></div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Después esta lista sale sola de la app de instrumentación.</p>` }); };
const TIPOS_EQ = ['Luxómetro', 'Dosímetro', 'Calibrador acústico', 'Sonómetro'];
P.nuevoeq = () => pinta({ flujo: 1, eti: 'Paso 2 · Agregar equipo', avance: avance(), atras: `ir('${REG[A().tipo] ? 'gequipo' : A().tipo === 'DR' ? 'dequipo' : 'equipo'}')`, cuerpo: `
 <h1>Datos del equipo</h1><p class="sub">Cópialos de la etiqueta y del certificado de calibración. Solo se llenan una vez.</p>
 <form id="feq" onsubmit="return false">
 <label class="campo"><span>Tipo de equipo</span><select name="tipo">${TIPOS_EQ.map(t => `<option ${t === (REG[A().tipo] ? REG[A().tipo].equipos[0].tipo : A().tipo === 'DR' ? 'Dosímetro' : 'Luxómetro') ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
 <label class="campo"><span>Código interno</span><input name="cod" placeholder="CI-02045" required autocomplete="off"></label>
 <div class="dos"><label class="campo"><span>Marca</span><input name="fab" placeholder="Extech" required></label><label class="campo"><span>Modelo</span><input name="modelo" placeholder="LT300" required></label></div>
 <label class="campo"><span>Serie</span><input name="serie" required autocomplete="off"></label>
 <div class="dos"><label class="campo"><span>Rango</span><input name="rango" placeholder="0 lx a 40 000 lx"></label><label class="campo"><span>Resolución</span><input name="resol" placeholder="1 lx"></label></div>
 <label class="campo"><span>Exactitud o clase</span><input name="exact" placeholder="${A().tipo === 'DR' ? 'Clase 2' : '± % de la lectura, ej.: 4'}" required></label>
 <div class="dos"><label class="campo"><span>Certificado</span><input name="cert" placeholder="LAB-1234"></label><label class="campo"><span>Vence</span><input name="vence" type="date"></label></div>
 </form>`, boton: { t: 'Guardar equipo', fn: 'guardaEquipo()' } });
function guardaEquipo() {
  const fm = document.getElementById('feq'); if (!fm.reportValidity()) return;
  const d = Object.fromEntries(new FormData(fm)); d.cod = d.cod.trim().toUpperCase(); if (d.tipo === 'Luxómetro') d.exact = num(d.exact);
  if (!/^CI-/.test(d.cod)) d.cod = 'CI-' + d.cod;
  if (EQ(d.cod)) { alert('Ya existe un equipo con el código ' + d.cod + '.'); return; }
  d.rango = d.rango || 'Por registrar'; d.resol = d.resol || '1 lx'; d.cert = d.cert ? 'Certificado ' + d.cert : '';
  S.equipos.push(d); anotar('Agregó el equipo ' + d.cod);
  const a = A();
  if (REG[a.tipo]) { selEq(d); ir('gequipo'); }
  else if (a.tipo === 'DR') { if (d.tipo === 'Dosímetro') a.dos.push(d.cod); else if (d.tipo === 'Calibrador acústico') a.cal = d.cod; ir('dequipo'); }
  else { a.equipo = d.cod; ir('verif'); }
}
P.verif = () => pinta({ flujo: 1, eti: 'Paso 2 · El luxómetro', avance: avance(), atras: "ir('equipo')", cuerpo: `
 <h1>Tapa el sensor</h1><p class="sub">Con el sensor tapado, ¿marca 0 lx?</p>
 <div class="opciones"><button class="op" onclick="A().verifA='ok';empezarZonas()"><span class="ic c3">${IC.ok}</span><b>Sí, marca 0</b></button><button class="op" onclick="A().verifA='no';empezarZonas()"><span class="ic c4">${IC.no}</span><b>No marca 0</b></button></div>
 <p class="sub" style="margin-top:16px;font-size:13.5px">Si no marca 0, el informe saldrá con una alerta para revisar el equipo.</p>` });
const zonaVacia = () => ({ nombre: '', tarea: '', fotosArea: [], fotos: [], largo: '', ancho: '', n: 5, lect: [], obs: '', rap: [] });
function empezarZonas() { const a = A(); if (!a.zonas.length) a.zonas.push(zonaVacia()); a.z = 0; ir('znombre'); }

/* ---------- zona ---------- */
P.znombre = () => { const z = Z(); pinta({ flujo: 1, eti: `Punto ${A().z + 1}`, avance: avance(), atras: A().z ? "A().z--;ir('zotra')" : "ir('verif')", cuerpo: `
 <h1>Punto ${A().z + 1}: ¿dónde estás?</h1><p class="sub">Escribe el nombre del área o toca una opción.</p>
 <label class="campo"><span>Área o puesto</span><input autocomplete="off" placeholder="Ej.: Oficinas segundo piso" value="${esc(z.nombre)}" oninput="Z().nombre=this.value;document.getElementById('sig').disabled=!this.value.trim()"></label>
 <div class="rapidas">${RAPIDAS_ZONA.map(r => `<button onclick="Z().nombre='${r}';ir('ztarea')">${r}</button>`).join('')}</div>`,
  boton: { t: 'Seguir', fn: "ir('ztarea')", off: !z.nombre.trim() } }); };
P.ztarea = () => { const z = Z(); pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "ir('znombre')", cuerpo: `
 <h1>¿Qué se hace en esta zona?</h1><p class="sub">Con esto sé cuántos lux exige RETILAP.</p>
 <div class="opciones">${TAREAS.map(t => `<button class="op ${z.tarea === t.k ? 'sel' : ''}" onclick="Z().tarea='${t.k}';ir('zfoto')"><span class="arr"><span class="ic ${t.c}">${IC.foco}</span>${t.k !== 'X' ? `<span class="lx">${t.lx} lx</span>` : ''}</span><span><b>${t.n}</b><br><small>${t.d}</small></span></button>`).join('')}</div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Valores de prueba: se confirman con la tabla RETILAP vigente.</p>` }); };
P.zfoto = () => { const z = Z(), n = z.fotosArea.length; pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "ir('ztarea')", cuerpo: `
 <h1>Fotos del área</h1><p class="sub">Que se vea el espacio y las luminarias. Puedes tomar hasta ${MAX_FOTOS}.</p>
 ${n ? `<div class="fotos">${z.fotosArea.map((u, i) => `<div class="ft"><img src="${u}" alt="Foto ${i + 1}"><button onclick="Z().fotosArea.splice(${i},1);ir('zfoto')" aria-label="Quitar foto">${IC.no}</button></div>`).join('')}
   ${n < MAX_FOTOS ? `<label class="ft mas">${IC.mas}<span>Otra foto</span><input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{Z().fotosArea.push(u);ir('zfoto')})"></label>` : ''}</div>`
   : `<label class="foto"><span class="cam c1">${IC.cam}</span>Tocar para abrir la cámara<input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{Z().fotosArea.push(u);ir('zfoto')})"></label>`}`,
  boton: { t: n ? 'Seguir' : 'Seguir sin foto', fn: "ir('zmedida','largo')", cls: n ? '' : 'sec' } }); };
function foto(inp, cb) {
  const file = inp.files[0]; if (!file) return; const r = new FileReader();
  r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 800 / Math.max(im.width, im.height)); c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .62)); }; im.src = r.result; };
  r.readAsDataURL(file);
}

/* teclado numérico grande */
let TK = { v: '', max: 6, dec: false };
function teclado() { return `<div class="teclado">${['1', '2', '3', '4', '5', '6', '7', '8', '9', TK.dec ? ',' : '', '0', 'borra'].map(k => k ? `<button class="${k === 'borra' ? 'borra' : ''}" onclick="tecla('${k}')">${k === 'borra' ? 'Borrar' : k}</button>` : '<span></span>').join('')}</div>`; }
function tecla(k) {
  let v = TK.v;
  if (k === 'borra') v = v.slice(0, -1); else if (k === ',') { if (!v.includes(',')) v = (v || '0') + ','; } else if (v.replace(',', '').length < TK.max) v = (v === '0') ? k : v + k;
  TK.v = v; const e = document.getElementById('pv'); if (!e) return; e.textContent = v || '0'; e.classList.toggle('vacio', !v); TK.cambio && TK.cambio(v); navigator.vibrate && navigator.vibrate(8);
}
document.addEventListener('keydown', e => {
  if (!document.getElementById('pv') || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (/^[0-9]$/.test(e.key)) tecla(e.key); else if ((e.key === ',' || e.key === '.') && TK.dec) tecla(','); else if (e.key === 'Backspace') tecla('borra');
  else if (e.key === 'Enter') { const b = document.getElementById('sig'); b && !b.disabled && b.click(); } else return; e.preventDefault();
});

P.zmedida = () => {
  const z = Z(), cual = S.x === 'ancho' ? 'ancho' : 'largo'; TK = { v: z[cual], max: 5, dec: true, cambio: v => { Z()[cual] = v; actM(); } };
  pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: cual === 'ancho' ? "ir('zmedida','largo')" : "ir('zfoto')", cuerpo: `
 <h1>¿Cuánto mide el área?</h1><p class="sub">Solo hace falta si mides por cuadrícula. Si no, toca «No es necesario».</p>
 <div class="vidrio medidas"><button class="${cual === 'largo' ? 'on' : ''}" onclick="ir('zmedida','largo')"><small>Largo</small><b id="ml">${z.largo || '—'}</b></button><span>×</span>
  <button class="${cual === 'ancho' ? 'on' : ''}" onclick="ir('zmedida','ancho')"><small>Ancho</small><b id="ma">${z.ancho || '—'}</b></button><span>=</span><div><small>Área</small><b id="m2" style="color:var(--oliva)">—</b></div></div>
 <div class="pantalla-num"><div class="v ${z[cual] ? '' : 'vacio'}" id="pv">${z[cual] || '0'}</div><div class="u">metros de ${cual}</div></div>${teclado()}`,
    boton: { t: cual === 'largo' ? 'Seguir con el ancho' : 'Listo, a medir', fn: cual === 'largo' ? "ir('zmedida','ancho')" : "ir('zlect')", off: !num(z[cual]) },
    boton2: cual === 'ancho' ? null : { t: 'No es necesario', fn: "Z().largo='';Z().ancho='';ir('zlect')" }, luego: actM });
};
function actM() {
  const z = Z(), l = document.getElementById('ml'); if (!l) return;
  l.textContent = z.largo || '—'; document.getElementById('ma').textContent = z.ancho || '—';
  const ar = num(z.largo) * num(z.ancho); document.getElementById('m2').textContent = ar ? f(ar, ar < 10 ? 1 : 0) + ' m²' : '—';
  document.getElementById('sig').disabled = !num(z[S.x === 'ancho' ? 'ancho' : 'largo']);
}
P.zlect = () => {
  const z = Z(), i = z.lect.length; TK = { v: '', max: 6, dec: false, cambio: v => { document.getElementById('sig').disabled = !v; } };
  const extra = i >= 5, sitio = SITIOS[i] || 'Punto extra ' + (i - 4);
  pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: 'atrasLect()', cuerpo: `
 <h1 style="margin-bottom:12px">Medición ${i + 1} de ${z.n}</h1>
 <div class="vidrio donde"><div class="mesa">${POS.map((q, j) => `<i style="left:${q[0]}%;top:${q[1]}%" class="${j === i ? 'on' : ''}"></i>`).join('')}</div><div><b style="font:700 17px var(--fd)">${sitio}</b><br><small style="color:var(--mut)">${extra ? 'donde veas más diferencia de luz' : 'de la mesa o plano de trabajo'}</small></div></div>
 <div class="lects">${Array.from({ length: z.n }, (_, j) => `<span class="${j < i ? 'ya' : j === i ? 'ahora' : ''}">${j < i ? f(z.lect[j]) : j + 1}</span>`).join('')}</div>
 <div class="pantalla-num"><div class="v vacio" id="pv">0</div><div class="u">lux (lx)</div></div>${teclado()}`,
    boton: { t: i + 1 < z.n ? 'Guardar y siguiente' : 'Guardar y calcular', fn: 'guardaLect()', off: true },
    boton2: extra ? { t: 'Quitar esta', fn: 'Z().n=Z().lect.length;ir(\'zres\')' } : null });
};
function guardaLect() { const z = Z(); if (!TK.v) return; z.lect.push(+TK.v); ir(z.lect.length >= z.n ? 'zres' : 'zlect'); }
function atrasLect() { const z = Z(); if (z.lect.length) { z.lect.pop(); ir('zlect'); } else ir('zmedida', 'ancho'); }
P.zres = () => {
  const z = Z(), r = calc(z, EQ(A().equipo)), s = SELLO[r.de], ar = num(z.largo) * num(z.ancho);
  pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "Z().lect.pop();Z().n=Math.max(5,Z().lect.length+1);ir('zlect')", cuerpo: `
 <div class="resultado vidrio"><small class="mini">Promedio del punto</small><div class="grande" id="cuenta">0<small>lx</small></div>
  <div class="sello ${s[0]}">${r.de === 'ok' ? IC.ok : r.de === 'no' ? IC.no : IC.alerta} ${s[1]}</div>
  <p style="color:var(--mut);margin:12px 0 0;font-weight:600">${r.t.n} exige ${f(r.req)} lx${r.de === 'ind' ? ' · con la incertidumbre del equipo no se puede asegurar' : ''}</p></div>
 <div class="kpis" style="margin-top:12px"><div class="kpi vidrio"><b>${f(r.mn)}</b><span>Mínimo (lx)</span></div><div class="kpi vidrio"><b style="color:${r.du === 'ok' ? 'var(--ok)' : 'var(--bad)'}">${f(r.uo, 2)}</b><span>Uniformidad (mín. ${f(r.uoReq, 1)})</span></div><div class="kpi vidrio"><b>${ar ? f(ar) : '—'}</b><span>Área (m²)</span></div></div>
 <div class="lects" style="margin-top:14px">${z.lect.map(v => `<span class="ya">${f(v)}</span>`).join('')}</div>
 <div class="acciones"><button onclick="Z().n++;ir('zlect')">${IC.mas} Agregar medición</button>${z.lect.length > 1 ? `<button onclick="Z().lect.pop();Z().n=Z().lect.length;ir('zres')">${IC.no} Quitar la última</button>` : ''}<button onclick="Z().lect=[];Z().n=5;ir('zlect')">Repetir todo</button></div>`,
    boton: { t: 'Seguir', fn: "ir('zobs')" },
    luego: () => { const e = document.getElementById('cuenta'), fin = r.em, t0 = performance.now(); (function paso(t) { const k = Math.min(1, (t - t0) / 700), v = fin * (1 - Math.pow(1 - k, 3)); e.innerHTML = f(v) + '<small>lx</small>'; if (k < 1) requestAnimationFrame(paso); })(t0); } });
};
let REC = null;
P.zobs = () => { const z = Z(); pinta({ flujo: 1, eti: etiZona(), avance: avance(), atras: "pararDictado();ir('zres')", cuerpo: `
 <h1>¿Qué viste en este punto?</h1><p class="sub">Toca lo que aplique o díctalo. Cada cosa sale como recomendación en el informe.</p>
 <div class="rapidas">${RAPIDAS_OBS.map(r => `<button class="${z.rap.includes(r) ? 'sel' : ''}" onclick="togRap('${r}')">${r}</button>`).join('')}</div>
 <button class="mic" id="mic" onclick="dictar()" aria-label="Dictar">${IC.mic}</button><p style="text-align:center;color:var(--mut);font-weight:700;margin:0 0 12px" id="micT">Toca y habla</p>
 <label class="campo"><span>Observaciones y recomendaciones</span><textarea id="obs" placeholder="Ej.: cambiar las dos luminarias del fondo" oninput="Z().obs=this.value">${esc(z.obs)}</textarea></label>
 <div class="fotos">${z.fotos.map((u, i) => `<div class="ft"><img src="${u}" alt=""><button onclick="Z().fotos.splice(${i},1);ir('zobs')" aria-label="Quitar">${IC.no}</button></div>`).join('')}
  <label class="ft mas">${IC.cam.replace(/30/g, '22')}<span>Foto de algo puntual</span><input type="file" accept="image/*" capture="environment" hidden onchange="foto(this,u=>{Z().fotos.push(u);ir('zobs')})"></label></div>`,
  boton: { t: 'Seguir', fn: "pararDictado();ir('zotra')" } }); };
function togRap(r) { const z = Z(); z.rap = z.rap.includes(r) ? z.rap.filter(x => x !== r) : [...z.rap, r]; guardar(); document.querySelectorAll('.rapidas button').forEach(b => b.classList.toggle('sel', z.rap.includes(b.textContent))); }
const H = () => REG[A().tipo] ? A().items[A().t] : A().tipo === 'DR' ? A().trab[A().t] : Z();   // dónde se guarda lo dictado
function dictar() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { alert('Este navegador no dicta directo. Toca la casilla de observaciones y usa el micrófono del teclado.'); document.getElementById('obs').focus(); return; }
  if (REC) { pararDictado(); return; }
  REC = new SR(); REC.lang = 'es-CO'; REC.continuous = true; const base = H().obs ? H().obs.trim() + ' ' : '';
  REC.onresult = e => { let t = ''; for (let k = 0; k < e.results.length; k++) t += e.results[k][0].transcript; H().obs = base + t.trim(); document.getElementById('obs').value = H().obs; guardar(); };
  REC.onend = () => { REC = null; const m = document.getElementById('mic'); if (m) { m.classList.remove('oye'); document.getElementById('micT').textContent = 'Toca y habla'; } };
  REC.onerror = e => { if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) { REC = null; alert('Aquí no tengo permiso para usar el micrófono. Toca la casilla de observaciones y dicta con el micrófono del teclado.'); const o = document.getElementById('obs'); if (o) o.focus(); } };
  try { REC.start(); } catch (e) { REC = null; alert('No pude abrir el micrófono. Usa el micrófono del teclado.'); document.getElementById('obs').focus(); return; }
  document.getElementById('mic').classList.add('oye'); document.getElementById('micT').textContent = 'Te escucho… toca para parar';
}
function pararDictado() { if (REC) { REC.stop(); REC = null; } }
P.zotra = () => {
  const a = A(), eq = EQ(a.equipo), hz = a.zonas.filter(z => z.lect.length), ok = hz.filter(z => calc(z, eq).de === 'ok').length;
  pinta({ flujo: 1, eti: 'Puntos', avance: avance(), atras: "ir('zobs')", cuerpo: `
 <h1>¡Punto ${a.z + 1} listo!</h1><p class="sub">Llevas ${hz.length} ${hz.length === 1 ? 'punto medido' : 'puntos medidos'}.</p>
 <div class="kpis"><div class="kpi vidrio"><b>${hz.length}</b><span>Puntos</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${ok}</b><span>Cumplen</span></div><div class="kpi vidrio"><b style="color:var(--bad)">${hz.length - ok}</b><span>No cumplen</span></div></div>
 <div class="opciones" style="margin-top:18px"><button class="op" onclick="otraZona()"><span class="ic c2">${IC.regla}</span><span><b>Medir otro punto</b><br><small>Punto ${a.zonas.length + 1}</small></span></button><button class="op" onclick="ir('cverif')"><span class="ic c1">${IC.ok}</span><span><b>Terminé de medir</b><br><small>Cerrar la visita</small></span></button></div>
 <h2>Puntos medidos</h2><div class="vidrio">${listaZonas(a, true)}</div>` });
};
function listaZonas(a, edit) {
  const eq = EQ(a.equipo);
  return a.zonas.map((z, i) => [z, i]).filter(([z]) => z.lect.length).map(([z, i]) => { const r = calc(z, eq), s = SELLO[r.de];
    return `<button class="fila" ${edit ? `onclick="A().z=${i};ir('zres')"` : ''}><span class="ic ${r.t.c}">${IC.foco}</span><span class="t"><b>${i + 1}. ${esc(z.nombre)}</b><small>${f(r.em)} lx · exige ${f(r.req)}</small></span><span class="chip ${s[0]}">${s[1]}</span></button>`; }).join('');
}
function otraZona() { const a = A(); a.zonas.push(zonaVacia()); a.z = a.zonas.length - 1; ir('znombre'); }

/* ---------- cierre ---------- */
P.cverif = () => pinta({ flujo: 1, eti: 'Cierre', avance: avance(), atras: "ir('zotra')", cuerpo: `
 <h1>Última verificación</h1><p class="sub">Tapa otra vez el sensor del ${A().equipo}. ¿Marca 0 lx?</p>
 <div class="opciones"><button class="op" onclick="A().verifD='ok';ir('ccond')"><span class="ic c3">${IC.ok}</span><b>Sí, marca 0</b></button><button class="op" onclick="A().verifD='no';ir('ccond')"><span class="ic c4">${IC.no}</span><b>No marca 0</b></button></div>` });
const opsCond = () => REG[A().tipo] ? REG[A().tipo].cond : A().tipo === 'DR' ? ['El proceso no estaba normal', 'Hubo paradas de máquinas', 'Un trabajador se quitó el dosímetro', 'Faltó medir algún GES']
  : ['El proceso no estaba normal', 'Día muy nublado', 'Faltó medir algún área', 'Los trabajadores se quejan de la luz'];
P.ccond = () => {
  const a = A(), ops = opsCond();
  pinta({ flujo: 1, eti: 'Cierre', avance: avance(), atras: `ir('${REG[a.tipo] ? (REG[a.tipo].verif ? 'gverifF' : 'glista') : a.tipo === 'DR' ? 'dverifF' : 'cverif'}')`, cuerpo: `
 <h1>¿Algo fue distinto hoy?</h1><p class="sub">Si todo estuvo normal, no marques nada y sigue.</p>
 <div class="rapidas">${ops.map((r, k) => `<button class="${a.cond.includes(r) ? 'sel' : ''}" onclick="togCond(${k})">${r}</button>`).join('')}</div>
 <h2>Condiciones del sitio</h2><div class="dos"><label class="campo"><span>Temperatura (°C)</span><input inputmode="decimal" placeholder="24" value="${esc(a.temp || '')}" oninput="A().temp=this.value"></label><label class="campo"><span>Humedad (%)</span><input inputmode="decimal" placeholder="60" value="${esc(a.hum || '')}" oninput="A().hum=this.value"></label></div>
 <h2>Archivo del equipo</h2><p class="sub" style="margin-top:-4px">Si el equipo exporta los datos, súbelo aquí. Si no, sigue.</p>
 ${a.archivo ? `<div class="vidrio fila"><span class="ic c3">${IC.archivo}</span><span class="t"><b>${esc(a.archivo.nombre)}</b><small>${f(a.archivo.kb)} kB</small></span><button class="link" onclick="A().archivo=null;ir('ccond')">Quitar</button></div>`
    : `<label class="btn sec" style="width:100%">${IC.archivo} Subir archivo del equipo<input type="file" hidden onchange="const x=this.files[0];if(x){A().archivo={nombre:x.name,kb:Math.ceil(x.size/1024)};ir('ccond')}"></label>`}`,
    boton: { t: 'Seguir', fn: "ir('cfirma')" } });
};
function togCond(k) { const r = opsCond()[k], a = A(); a.cond = a.cond.includes(r) ? a.cond.filter(x => x !== r) : [...a.cond, r]; ir('ccond'); }
P.cfirma = () => { const a = A(); pinta({ flujo: 1, eti: 'Cierre', avance: avance(), atras: "ir('ccond')", cuerpo: `
 <h1>Firma de quien acompañó</h1><p class="sub">Así queda constancia de que la visita se hizo en condiciones normales.</p>
 <label class="campo"><span>Nombre</span><input autocomplete="off" value="${esc(a.acomp)}" oninput="A().acomp=this.value"></label>
 <label class="campo"><span>Cargo</span><input autocomplete="off" value="${esc(a.cargo)}" oninput="A().cargo=this.value"></label>
 <canvas class="firma" id="cv"></canvas><p style="text-align:right;margin:8px 4px"><button class="link" onclick="A().firma=null;ir('cfirma')">Borrar firma</button></p>`,
  boton: { t: 'Ver resumen', fn: "ir('resumen')" }, luego: firmar }); };
function firmar() {
  const c = document.getElementById('cv'), r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; c.width = r.width * dpr; c.height = r.height * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr); g.lineWidth = 2.6; g.lineCap = 'round'; g.strokeStyle = '#0C2340';
  if (A().firma) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, r.width, r.height); im.src = A().firma; } else { g.fillStyle = '#8A9AAC'; g.font = '600 15px Manrope,sans-serif'; g.fillText('Firma aquí con el dedo', 16, 28); }
  let on = false, lim = !A().firma; const pt = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.onpointerdown = e => { if (lim) { g.clearRect(0, 0, r.width, r.height); lim = false; } on = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...pt(e)); };
  c.onpointermove = e => { if (on) { g.lineTo(...pt(e)); g.stroke(); } };
  c.onpointerup = () => { on = false; A().firma = c.toDataURL('image/png'); guardar(); };
}
P.resumen = () => {
  const a = A(), eq = EQ(a.equipo), hz = a.zonas.filter(z => z.lect.length), ok = hz.filter(z => calc(z, eq).de === 'ok').length, al = [];
  if (a.verifA === 'no' || a.verifD === 'no') al.push('El luxómetro no marcó 0 en una verificación.');
  if (!a.firma) al.push('Falta la firma de quien acompañó.');
  if (eq && eq.vence && eq.vence < a.fecha) al.push(`El certificado del ${eq.cod} estaba vencido el día de la medición.`);
  hz.forEach((z, i) => { if (!z.fotosArea.length) al.push(`Zona ${i + 1}: no tiene foto del área.`); });
  pinta({ flujo: 1, eti: 'Resumen', avance: avance(), atras: "ir('cfirma')", cuerpo: `
 <h1>Todo listo para el informe</h1><p class="sub">${esc(a.orden.empresa)}${a.num ? ` · <span class="nw">${a.num}</span>` : ''}</p>
 <div class="kpis"><div class="kpi vidrio"><b>${hz.length}</b><span>Zonas</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${ok}</b><span>Cumplen</span></div><div class="kpi vidrio"><b style="color:var(--bad)">${hz.length - ok}</b><span>No cumplen</span></div></div>
 ${al.length ? `<h2>Para tener en cuenta</h2><div class="vidrio">${al.map(t => `<div class="dato"><span style="color:var(--warn);font-weight:700">${t}</span></div>`).join('')}</div><p class="sub" style="font-size:13.5px;margin-top:8px">Puedes generar igual: quedará anotado en el informe.</p>` : ''}
 <h2>Zonas</h2><div class="vidrio">${listaZonas(a, true)}</div>`,
    boton: { t: 'Generar informe', fn: "ir('generando')", cls: 'verde' } });
};
P.generando = () => {
  const dr = A()?.tipo === 'DR';
  const gd = REG[A()?.tipo];
  const pasos = gd ? ['Datos de la orden y del cliente', ...gd.gen, 'Conclusiones y recomendaciones', 'Fotos, firma y anexos', 'Borrador a tu nombre'] : ['Datos de la orden y del cliente', dr ? 'LEX,8h, dosis e incertidumbre de cada trabajador' : 'Cálculos e incertidumbre de cada zona', dr ? 'Gráficas y comparación con el valor límite' : 'Gráficas y comparación con RETILAP', 'Conclusiones y recomendaciones', 'Fotos, firma y anexos', 'Borrador a tu nombre'];
  pinta({ flujo: 1, eti: 'Generando', avance: 100, atras: "ir('resumen')", cuerpo: `<h1>Armando tu informe…</h1><p class="sub">Con la plantilla oficial de Conhintec.</p><div class="vidrio" style="padding:6px 14px">${pasos.map((p, i) => `<div class="paso-gen" id="g${i}"><i>${IC.ok}</i>${p}</div>`).join('')}</div>`,
    luego: () => { pasos.forEach((_, i) => setTimeout(() => { const e = document.getElementById('g' + i); e && e.classList.add('ya'); }, 380 * (i + 1))); setTimeout(crearBorrador, 380 * pasos.length + 400); } });
};
function crearBorrador() {
  const a = A(); if (!a || S.p !== 'generando') return;
  a.tec = yo();        // técnico y equipos se congelan con el informe
  if (!a.num) a.num = siguienteNum(a.tipo || 'IL');
  if (REG[a.tipo]) a.eqs = Object.values(a.eqSel || {}).flat().map(EQ).filter(Boolean);
  else if (a.tipo === 'DR') a.eqs = [...a.dos.map(EQ), EQ(a.cal)].filter(Boolean); else a.eq = EQ(a.equipo);
  const inf = { id: a.id, u: S.u, tipo: NOMBRE[a.tipo || 'IL'], num: a.num, os: a.os, fecha: a.fecha, empresa: a.orden.empresa, estado: 'Borrador', creado: new Date().toISOString(), datos: a };
  S.informes = S.informes.filter(i => i.id !== a.id); S.informes.unshift(inf); delete S.acts[S.u];
  anotar('Generó el borrador', inf); ir('listo', inf.id);
}
P.listo = () => { const i = S.informes.find(x => x.id === S.x); pinta({ eti: 'Informe generado', cuerpo: `
 <div class="resultado vidrio" style="margin-top:10px"><div class="sello ok" style="font-size:19px">${IC.ok} Borrador listo</div>
 <h1 style="margin-top:16px">${yo().nombre.split(' ')[0]}, tu informe quedó en borrador</h1><p class="sub" style="margin:0">${esc(i.empresa)}<br><span class="nw">${i.num}</span></p></div>
 <p class="sub" style="margin-top:18px">Para que cuente como entregado, léelo completo y finalízalo hoy. Tu coordinador ve los borradores pendientes.</p>`,
  boton: { t: 'Leer el informe', fn: `ir('ver','${i.id}')` }, boton2: { t: 'Luego', fn: "ir('inicio')" } }); };

/* ---------- ver el informe completo ---------- */
P.ver = () => {
  const i = S.informes.find(x => x.id === S.x); if (!i) return ir(jefe() ? 'cinf' : 'mis');
  const coord = jefe(), propio = i.u === S.u;
  let boton = null, extraPie = '';
  if (i.estado === 'Borrador' && propio) { extraPie = `<label class="check-pie"><input type="checkbox" onchange="document.getElementById('sig').disabled=!this.checked">Lo leí completo y está bien</label>`; boton = { t: 'Finalizar', fn: `finalizar('${i.id}')`, off: true, cls: 'verde' }; }
  else if (coord && i.estado === 'Finalizado' && !i.revisado) boton = { t: 'Marcar revisado', fn: `revisar('${i.id}')`, cls: 'verde' };
  else boton = { t: 'Descargar PDF', fn: 'imprimir()' };
  if (REG[i.datos.tipo]?.lab && i.estado === 'Borrador' && propio) extraPie = `<button class="btn sec lab-pie${faltaLab(i) ? ' falta' : ''}" onclick="ir('glab','${i.id}')">${faltaLab(i) ? 'Poner resultados del laboratorio' : 'Laboratorio'}</button>` + extraPie;
  const est = i.revisado ? ['ok', 'Revisado'] : i.estado === 'Borrador' ? ['bo', 'Borrador'] : ['ok', 'Finalizado'];
  pinta({ flujo: 1, eti: `${i.num} · ${esc(i.empresa)}`, avance: i.estado === 'Borrador' ? 90 : 100, atras: `ir('${coord ? 'cinf' : 'mis'}')`, cls: 'visor-main',
    derecha: `<span class="chip ${est[0]}">${est[1]}</span>`,
    cuerpo: `<iframe id="doc" class="visor" title="Informe ${i.num}"></iframe>`,
    boton, extraPie, boton2: i.estado === 'Borrador' && propio ? { t: 'Corregir', fn: `corregir('${i.id}')` } : (boton.t !== 'Descargar PDF' ? { t: 'PDF', fn: 'imprimir()' } : null),
    luego: () => { const fr = document.getElementById('doc'); fr.onload = () => navegaInforme(fr); fr.srcdoc = conLogos(REG[i.datos.tipo] ? GEN.armar(i) : i.datos.tipo === 'DR' ? window.armarInformeDR(i) : window.armarInformeIL(i, calc)); ajustaVisor(); } });
};
/* logos dentro de la app (salen aunque se abra como archivo) */
const logo = ruta => (window.LOGOS && LOGOS[ruta]) || ruta;
const conLogos = html => html.replace(/\.\.\/logos\/[a-z0-9_-]+\.jpg/g, logo);
/* el índice y los enlaces internos bajan a la sección sin salir del informe */
function navegaInforme(fr) {
  const d = fr.contentDocument; if (!d) return;
  d.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href'); e.preventDefault();
    if (h[0] === '#') { const t = d.getElementById(decodeURIComponent(h.slice(1))); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else window.open(a.href, '_blank', 'noopener');
  });
}
function ajustaVisor() {
  const d = document.getElementById('doc'); if (!d) return;
  const t = document.querySelector('.top').getBoundingClientRect().bottom, p = document.querySelector('.pie');
  d.style.top = t + 'px'; d.style.height = Math.max(200, innerHeight - t - (p ? p.offsetHeight : 0)) + 'px';
}
addEventListener('resize', ajustaVisor);
function imprimir() { document.getElementById('doc').contentWindow.print(); }
function finalizar(id) { const i = S.informes.find(x => x.id === id); i.estado = 'Finalizado'; i.finalizado = new Date().toISOString(); anotar('Finalizó el informe', i); ir('ver', id); }
function revisar(id) { const i = S.informes.find(x => x.id === id), y = yo(); i.revisado = { uid: y.id, nombre: y.nombre, profesion: y.profesion, licencia: y.licencia, cuando: new Date().toISOString() }; anotar('Revisó el informe', i); ir('ver', id); }
function corregir(id) {
  if (A() && !confirm('Tienes otro informe a medio llenar. ¿Lo reemplazo con este?')) return;
  const k = S.informes.findIndex(x => x.id === id); S.acts[S.u] = S.informes[k].datos; S.informes.splice(k, 1); anotar('Abrió el borrador para corregir', S.acts[S.u]); ir('resumen');
}

/* ---------- mis informes ---------- */
const filaInf = (i, conTec) => { const est = i.revisado ? ['ok', 'Revisado'] : i.estado === 'Borrador' ? ['bo', 'Borrador'] : ['ok', 'Finalizado'];
  return `<button class="fila" onclick="ir('ver','${i.id}')"><span class="ic ${colTipo(i.datos?.tipo)}">${icTipo(i.datos?.tipo)}</span><span class="t"><b>${esc(i.empresa)}</b><small>${conTec ? esc(usuario(i.u).nombre) + ' · ' : ''}${i.num} · ${diaDe(i.creado)}</small></span><span class="chip ${est[0]}">${est[1]}</span></button>`; };
P.mis = () => { const mios = S.informes.filter(i => i.u === S.u); pinta({ nav: true, eti: 'Mis informes', cuerpo: `
 <h1>Mis informes</h1><p class="sub">Los borradores hay que finalizarlos el mismo día.</p>
 ${mios.length ? `<div class="vidrio">${mios.map(i => filaInf(i)).join('')}</div>` : `<div class="vacio-t vidrio">Todavía no tienes informes.<br><br><button class="btn" style="width:auto;padding:0 22px;display:inline-flex" onclick="nuevo()">Hacer el primero</button></div>`}` }); };

/* ---------- bitácora ordenada: por día y por informe ---------- */
const VERBO = { 'Abrió la orden': 'Abrió la orden', 'Generó el borrador': 'Generó el borrador', 'Finalizó el informe': 'Finalizó', 'Revisó el informe': 'Revisó', 'Abrió el borrador para corregir': 'Abrió para corregir' };
function htmlBitacora(entradas, conNombre) {
  if (!entradas.length) return '<div class="vacio-t vidrio">Sin movimientos todavía.</div>';
  const dias = {}; entradas.forEach(e => { const d = diaDe(e.cuando); (dias[d] = dias[d] || []).push(e); });
  return Object.entries(dias).map(([dia, es]) => {
    const grupos = {}, sesiones = [];
    es.forEach(e => { if (e.ref) { const k = e.ref.id; (grupos[k] = grupos[k] || { ref: e.ref, uid: e.uid, items: [] }).items.push(e); } else sesiones.push(e); });
    const tarjetas = Object.values(grupos).map(g => {
      const inf = S.informes.find(i => i.id === g.ref.id), est = inf ? (inf.revisado ? ['ok', 'Revisado'] : inf.estado === 'Borrador' ? ['bo', 'Borrador'] : ['ok', 'Finalizado']) : ['', 'A medio llenar'];
      const items = g.items.slice().reverse(), autor = (inf && inf.u) || items[0].uid, varios = items.some(e => e.uid !== autor);
      return `<div class="bt vidrio"><div class="bt-cab"><div><b>${esc(g.ref.empresa || 'Sin empresa')}</b><small>${conNombre ? esc(usuario(autor).nombre) + ' · ' : ''}${g.ref.num || ''}</small></div><span class="chip ${est[0]}">${est[1]}</span></div>
        <ol class="linea-t">${items.map(e => `<li><span>${horaDe(e.cuando)}</span>${VERBO[e.accion] || esc(e.accion)}${varios && e.uid !== autor ? ` <em>· ${esc(usuario(e.uid).nombre.split(' ')[0])}</em>` : ''}</li>`).join('')}</ol>${inf ? `<button class="link" onclick="ir('ver','${inf.id}')">Ver informe</button>` : ''}</div>`;
    }).join('');
    const ses = sesiones.length ? `<p class="ses">${conNombre ? '' : 'Tus ingresos: '}${sesiones.slice().reverse().map(e => `${conNombre ? esc(usuario(e.uid).nombre.split(' ')[0]) + ' ' : ''}${/a la app$/.test(e.accion) ? e.accion.replace(' a la app', '').toLowerCase() : e.accion[0].toLowerCase() + e.accion.slice(1)} ${horaDe(e.cuando)}`).join(' · ')}</p>` : '';
    return `<h2 class="dia">${dia}</h2>${tarjetas}${ses}`;
  }).join('');
}
P.bitacora = () => {
  const coord = jefe(), area = yo().area, admin = yo().rol === 'admin';
  const ent = S.bitacora.filter(b => admin ? true : coord ? usuario(b.uid)?.area === area : b.uid === S.u).slice(0, 120);
  pinta({ nav: true, eti: 'Bitácora', cuerpo: `<h1>Bitácora</h1><p class="sub">${coord ? 'Lo que hizo tu equipo, por día y por informe.' : 'Lo que has hecho, por día y por informe. Tu coordinador ve la de todo el equipo.'}</p>${htmlBitacora(ent, coord)}` });
};

/* ---------- tablero del coordinador ---------- */
function equipoArea() { return USUARIOS.filter(u => u.rol === 'tec' && (yo().rol === 'admin' || u.area === yo().area)); }
const AREAS = [...new Set(USUARIOS.filter(u => u.rol === 'tec').map(u => u.area))];
/* estado de cada informe para los tableros */
const ESTADOS = [['campo', 'A medio llenar', ''], ['borrador', 'Borrador', 'bo'], ['revisar', 'Por revisar', 'info'], ['revisado', 'Revisado', 'ok']];
const estadoDe = i => i.revisado ? 'revisado' : i.estado === 'Borrador' ? 'borrador' : 'revisar';
const vencido = i => estadoDe(i) === 'borrador' && i.creado.slice(0, 10) < hoyISO();
function filasTablero(ids) {
  const r = S.informes.filter(i => ids.includes(i.u)).map(i => ({ i, u: i.u, est: estadoDe(i), empresa: i.empresa, num: i.num, cuando: i.creado }));
  Object.values(S.acts).filter(a => ids.includes(a.u)).forEach(a => r.push({ i: null, a, u: a.u, est: 'campo', empresa: a.orden?.empresa || 'Orden sin buscar', num: a.num || 'OS ' + (a.os || '—'), cuando: a.inicio }));
  return r.sort((x, y) => y.cuando.localeCompare(x.cuando));
}
/* panel de dirección técnica: todas las áreas */
P.panel = () => {
  const tecs = equipoArea(), filas = filasTablero(tecs.map(t => t.id)), cuenta = e => filas.filter(f => f.est === e).length;
  const tarjetas = AREAS.map(ar => {
    const ids = tecs.filter(t => t.area === ar).map(t => t.id), fs = filas.filter(f => ids.includes(f.u)), n = fs.length;
    const c = Object.fromEntries(ESTADOS.map(([k]) => [k, fs.filter(f => f.est === k).length])), atras = fs.filter(f => f.i && vencido(f.i)).length;
    const coord = USUARIOS.find(u => u.rol === 'coord' && u.area === ar), listos = c.revisar + c.revisado;
    return `<button class="area vidrio" onclick="F.areas=['${ar}'];F.est=[];ir('cinf')">
      <div class="area-cab"><div><b>${ar}</b><small>${ids.length} técnicos${coord ? ' · ' + coord.nombre : ''}</small></div><span class="chip ${atras ? 'no' : 'ok'}">${atras ? atras + ' atrasado' + (atras > 1 ? 's' : '') : 'Al día'}</span></div>
      <div class="barra-est">${ESTADOS.map(([k, t, cl]) => c[k] ? `<i class="e-${k}" style="flex:${c[k]}" title="${t}: ${c[k]}"></i>` : '').join('') || '<i style="flex:1;background:#e3e8ee"></i>'}</div>
      <div class="area-num">${ESTADOS.map(([k, t]) => `<span><i class="e-${k}"></i>${t} <b>${c[k]}</b></span>`).join('')}</div>
      <p class="area-pie">${n ? `${Math.round(listos / n * 100)} % de los informes ya finalizados` : 'Sin informes todavía'}</p></button>`;
  }).join('');
  pinta({ nav: true, eti: 'Panel · Dirección técnica', cuerpo: `
 <h1>Hola, ${yo().nombre.split(' ')[0]}</h1><p class="sub">Todas las áreas · ${new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
 <div class="kpis k4">${ESTADOS.map(([k, t]) => `<button class="kpi vidrio" onclick="F.areas=[];F.est=['${k}'];ir('cinf')"><b class="t-${k}">${cuenta(k)}</b><span>${t}</span></button>`).join('')}</div>
 ${filas.some(f => f.i && vencido(f.i)) ? `<div class="aviso">${IC.alerta}<div><b>${filas.filter(f => f.i && vencido(f.i)).length} informes en borrador de días anteriores</b>Deberían estar finalizados. Toca para verlos.<br><button class="btn" onclick="F.areas=[];F.est=['borrador'];ir('cinf')">Ver atrasados</button></div></div>` : ''}
 <h2>Avance por área</h2><div class="areas">${tarjetas}</div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Toca un área para ver sus informes. Cuando conectemos la agenda, aquí sale también lo agendado que no se ha medido.</p>` });
};
let F = { est: [], areas: [] };
function togF(tipo, v) { F[tipo] = F[tipo].includes(v) ? F[tipo].filter(x => x !== v) : [...F[tipo], v]; render(); }
P.coord = () => {
  const tecs = equipoArea(), ids = tecs.map(t => t.id), infs = S.informes.filter(i => ids.includes(i.u)), hoy = hoyISO();
  const bor = infs.filter(i => i.estado === 'Borrador'), finSem = infs.filter(i => i.finalizado && Date.now() - new Date(i.finalizado) < 7 * 864e5), porRev = infs.filter(i => i.estado === 'Finalizado' && !i.revisado);
  const enCurso = tecs.filter(t => S.acts[t.id]);
  const alertas = [];
  enCurso.forEach(t => { const a = S.acts[t.id]; alertas.push({ niv: 'bo', t: `${t.nombre.split(' ')[0]} está en ${esc(a.orden?.empresa || 'una visita')} desde las ${horaDe(a.inicio)} y no ha generado el informe`, s: `OS ${a.os} · ${NOMBRE[a.tipo || 'IL']} · ${REG[a.tipo] ? G_pl(a.items.length, REG[a.tipo].unidad[0], REG[a.tipo].unidad[1]) : a.tipo === 'DR' ? a.trab.length + ' dosímetros puestos' : 'va en la zona ' + (a.z + 1)}` }); });
  bor.forEach(i => { const viejo = i.creado.slice(0, 10) < hoy; alertas.push({ niv: viejo ? 'no' : 'bo', t: `${usuario(i.u).nombre.split(' ')[0]} tiene el borrador de ${esc(i.empresa)} sin finalizar`, s: `${i.num} · generado ${diaDe(i.creado).toLowerCase()} a las ${horaDe(i.creado)}${viejo ? ' · ya pasó el día' : ''}`, id: i.id }); });
  porRev.forEach(i => alertas.push({ niv: 'info', t: `Informe de ${esc(i.empresa)} listo para tu revisión`, s: `${usuario(i.u).nombre} · ${i.num}`, id: i.id }));
  pinta({ nav: true, eti: 'Tablero · ' + yo().area, cuerpo: `
 <h1>Hola, ${yo().nombre.split(' ')[0]}</h1><p class="sub">${yo().area} · ${tecs.length} técnicos · ${new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
 <div class="kpis k4"><div class="kpi vidrio"><b>${enCurso.length}</b><span>En campo ahora</span></div><div class="kpi vidrio"><b style="color:var(--warn)">${bor.length}</b><span>Borradores</span></div><div class="kpi vidrio"><b style="color:var(--n2)">${porRev.length}</b><span>Por revisar</span></div><div class="kpi vidrio"><b style="color:var(--ok)">${finSem.length}</b><span>Finalizados 7 días</span></div></div>
 <h2>Alertas</h2>${alertas.length ? `<div class="vidrio">${alertas.map(a => `<div class="alerta ${a.niv}"><span class="ic">${a.niv === 'info' ? IC.doc : IC.alerta}</span><div class="t"><b>${a.t}</b><small>${a.s}</small></div>${a.id ? `<button class="btn peq" onclick="ir('ver','${a.id}')">${a.niv === 'info' ? 'Revisar' : 'Ver'}</button>` : ''}</div>`).join('')}</div>` : '<div class="vacio-t vidrio">Todo al día.</div>'}
 <h2>Técnicos</h2><div class="vidrio">${tecs.map(t => { const mi = infs.filter(i => i.u === t.id), b = mi.filter(i => i.estado === 'Borrador').length, a = S.acts[t.id];
    const st = a ? ['bo', 'En campo'] : b ? ['no', b + ' sin finalizar'] : ['ok', 'Al día'];
    return `<div class="fila"><span class="ic c1" style="font:700 17px var(--fd)">${t.nombre[0]}</span><span class="t"><b>${t.nombre}</b><small>${mi.length} ${mi.length === 1 ? 'informe' : 'informes'} · último ${mi[0] ? diaDe(mi[0].creado).toLowerCase() : 'ninguno'}</small></span><span class="chip ${st[0]}">${st[1]}</span></div>`; }).join('')}</div>
 <p class="sub" style="font-size:12.5px;margin-top:14px">Solo ves los técnicos de tu área. Cuando conectemos la agenda, aquí sale también quién estaba agendado y no fue.</p>` });
};
P.cinf = () => {
  const admin = yo().rol === 'admin', tecs = equipoArea();
  let fs = filasTablero(tecs.map(t => t.id));
  if (F.areas.length) fs = fs.filter(f => F.areas.includes(usuario(f.u).area));
  const total = fs.length; if (F.est.length) fs = fs.filter(f => F.est.includes(f.est));
  const chip = (tipo, v, t) => `<button class="${F[tipo].includes(v) ? 'sel' : ''}" onclick="togF('${tipo}','${v}')">${t}</button>`;
  pinta({ nav: true, eti: admin ? 'Informes · todas las áreas' : 'Informes del área', cuerpo: `
 <h1>Informes</h1><p class="sub">${admin ? 'Filtra por área y por estado. Puedes marcar varios a la vez.' : 'Filtra por estado. Toca uno para leerlo o revisarlo.'}</p>
 ${admin ? `<div class="rapidas filtros">${AREAS.map(ar => chip('areas', ar, ar)).join('')}</div>` : ''}
 <div class="rapidas filtros">${ESTADOS.map(([k, t]) => chip('est', k, t)).join('')}${F.est.length || F.areas.length ? `<button class="limpiar" onclick="F={est:[],areas:[]};render()">Quitar filtros</button>` : ''}</div>
 <p class="sub" style="font-size:13px;margin:4px 4px 8px">${fs.length} de ${total}</p>
 ${fs.length ? `<div class="vidrio">${fs.map(f => { const e = ESTADOS.find(x => x[0] === f.est), at = f.i && vencido(f.i);
    return `<button class="fila" ${f.i ? `onclick="ir('ver','${f.i.id}')"` : ''}><span class="ic ${colTipo((f.i?.datos || f.a)?.tipo)}">${icTipo((f.i?.datos || f.a)?.tipo)}</span><span class="t"><b>${esc(f.empresa)}</b><small>${esc(usuario(f.u).nombre)}${admin ? ' · ' + usuario(f.u).area.replace('Higiene · ', '') : ''} · ${f.num} · ${diaDe(f.cuando)}</small></span><span class="chip ${at ? 'no' : e[2] === 'info' ? 'az' : e[2]}">${at ? 'Atrasado' : e[1]}</span></button>`; }).join('')}</div>` : '<div class="vacio-t vidrio">Nada con estos filtros.</div>'}` });
};

// al abrir siempre sale la portada; lo que iba a medio llenar se retoma desde el inicio («Seguir donde iba»)
document.addEventListener('DOMContentLoaded', () => { S = cargar(); S.u = null; S.p = 'entrar'; render(); });
