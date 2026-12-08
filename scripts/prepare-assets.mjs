// Prepara las imágenes de la Fase 2 a partir de referencia/ (solo lectura).
// Recortes para retirar texto que no está en las fuentes (ver CAMBIOS.md):
//  - EQCLYPSE: se quita el bloque de texto inferior (frases no verificadas); se conserva la foto.
//  - OpenStudio (atelier-paper): se quita la línea «ATELIER CLASIC FOR THE MODERN WORLD» (errata); se conserva ARCHON.
// Uso: node scripts/prepare-assets.mjs
import sharp from 'sharp';
import { copyFileSync } from 'node:fs';

const REF = 'referencia/codigo-actual/assets';
const OUT = 'src/assets';

await sharp(`${REF}/eqclypse-case.webp`)
  .extract({ left: 0, top: 0, width: 1002, height: 960 })
  .webp({ quality: 88 })
  .toFile(`${OUT}/work/eqclypse-photo.webp`);

await sharp(`${REF}/atelier-paper.webp`)
  .extract({ left: 0, top: 0, width: 1600, height: 530 })
  .webp({ quality: 88 })
  .toFile(`${OUT}/work/atelier-paper-wordmark.webp`);

copyFileSync(`${REF}/archon-temple-dark.webp`, `${OUT}/work/archon-temple-dark.webp`);
copyFileSync(`${REF}/atelier-metal.webp`, `${OUT}/work/atelier-metal.webp`);
copyFileSync(`${REF}/archon-marble.webp`, `${OUT}/universe-marble.webp`);

for (const f of ['archon-primary.png', 'archon-symbol.png', 'archon-outline.png', 'archon-outline-wordmark.png', 'atelier-monogram.png']) {
  copyFileSync(`${REF}/${f}`, `${OUT}/logos/${f}`);
}
copyFileSync('brand/web/archon-logo-horizontal-claro.webp', `${OUT}/logos/consultancies-horizontal-claro.webp`);
copyFileSync('brand/web/archon-logo-horizontal-oscuro.webp', `${OUT}/logos/consultancies-horizontal-oscuro.webp`);

console.log('Imágenes de Fase 2 preparadas en src/assets/.');
copyFileSync(`${REF}/pablo-about.webp`, `${OUT}/pablo-about.webp`);
