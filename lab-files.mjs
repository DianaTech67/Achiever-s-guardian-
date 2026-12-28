import fs from 'node:fs';
const platform = fs.readFileSync('dist/platform.js', 'utf8');
export const labScripts = JSON.parse(platform.match(/const LAB_SCRIPTS=(.+);/)[1]);
export const labImages = [
  'lab-art/chromatography.webp',
  'lab-art/density.webp',
  'lab-art/filtration.webp',
  'lab-art/microscopy.webp',
  'lab-art/neutralization.webp',
  'lab-art/ohms-law.webp',
  'lab-art/onion.webp',
  'lab-art/osmosis.webp',
  'lab-art/pendulum.webp',
  'lab-art/reflection.webp',
  'lab-art/refraction.webp',
  'lab-art/spring-extension.webp',
  'lab-art/thermal-expansion.webp',
  'lab-art/turning-effect.webp',
];
export const protectedFiles = [...labScripts, ...labImages, 'voice.js', 'lab3d.js', 'vendor/three.min.js'];
