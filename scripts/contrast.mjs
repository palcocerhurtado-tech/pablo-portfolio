// Comprueba el contraste WCAG de las parejas texto/fondo de la interfaz.
// Umbrales: 4,5:1 texto normal; 3:1 texto grande (≥ 24 px, o negrita ≥ 19 px).
// Uso: npm run contrast

const hex = (h) => {
  const n = h.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16) / 255);
};
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (h) => {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const C = {
  obsidiana: '#0B0B0B',
  marmol: '#F4F1EC',
  marmol2: '#E9E3D9',
  oro: '#A8884B',
  oroOscuro: '#7C6336',
  oroClaro: '#C6AB77',
  muted: '#59564F',
};

// [descripción, texto, fondo, mínimo]
const pairs = [
  ['Texto marfil sobre obsidiana', C.marmol, C.obsidiana, 4.5],
  ['Dorado claro sobre obsidiana (etiquetas, acentos)', C.oroClaro, C.obsidiana, 4.5],
  ['Obsidiana sobre oro (botón primario, ticker)', C.obsidiana, C.oro, 4.5],
  ['Obsidiana sobre marfil (texto principal claro)', C.obsidiana, C.marmol, 4.5],
  ['Muted sobre marfil (texto secundario)', C.muted, C.marmol, 4.5],
  ['Dorado oscuro sobre marfil (texto dorado sobre claro)', C.oroOscuro, C.marmol, 4.5],
  ['Dorado oscuro sobre marfil-2 (fondo alterno; NO debe usarse como texto)', C.oroOscuro, C.marmol2, 4.5],
  ['Muted sobre marfil-2', C.muted, C.marmol2, 4.5],
  ['Dorado #A8884B como TEXTO sobre marfil (NO debe usarse)', C.oro, C.marmol, 4.5],
  ['Marfil 82 % sobre obsidiana (lead del hero, aprox. #D2D0CC)', '#D2D0CC', C.obsidiana, 4.5],
];

let failed = 0;
console.log('Pareja'.padEnd(66), 'Ratio'.padStart(7), '  Mín', '  Estado');
for (const [name, fg, bg, min] of pairs) {
  const r = ratio(fg, bg);
  const ok = r >= min;
  if (!ok && !name.includes('NO debe')) failed++;
  console.log(name.padEnd(66), r.toFixed(2).padStart(7), min.toFixed(1).padStart(5), ok ? '  OK' : '  bajo');
}
console.log('');
console.log('Nota: el dorado #A8884B solo se usa como línea, fondo de botón o texto grande con obsidiana.');
if (failed) {
  console.error(`\n${failed} pareja(s) por debajo del mínimo.`);
  process.exit(1);
}
