/**
 * Pipeline de assets da marca.
 *
 * - Lê os contornos do logo em `<origem>/assets/marca/*.svg` e gera os SVGs do
 *   site (degradê e claro), o PNG dos dados estruturados, os ícones e o card de
 *   compartilhamento.
 * - Otimiza as fotos de categoria e de produto para WebP.
 *
 * Uso: node scripts/prepare-assets.mjs <pasta-de-origem> [--so-marca]
 *   --so-marca  gera só a parte da marca, sem tocar em categorias e produtos.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2];
const SO_MARCA = process.argv.includes('--so-marca');
if (!SRC || SRC.startsWith('--')) {
  console.error('Informe a pasta de origem dos assets.');
  process.exit(1);
}

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public');

const dirs = {
  brand: path.join(OUT, 'marca'),
  categorias: path.join(OUT, 'categorias'),
  produtos: path.join(OUT, 'produtos'),
};
for (const d of Object.values(dirs)) fs.mkdirSync(d, { recursive: true });

async function optimize(inputPath, outDir, slug, width) {
  const base = sharp(inputPath).resize({ width, withoutEnlargement: true });
  await base.clone().webp({ quality: 82, effort: 6 }).toFile(path.join(outDir, `${slug}.webp`));
}

/* ---------------------------------------------------------------- */
/* Logo                                                              */
/* ---------------------------------------------------------------- */

const MARROM = '#7e5c50';
const BRONZE = '#634a2d';
const PAPEL = '#f5f5f5';

/** Lê um SVG fonte: o quadro, o título e os contornos, sem a cor. */
function lerContornos(nome) {
  const svg = fs.readFileSync(path.join(SRC, 'assets', 'marca', `${nome}.svg`), 'utf8');
  const [, largura, altura] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  return {
    largura: Number(largura),
    altura: Number(altura),
    titulo: svg.match(/<title>([^<]*)<\/title>/)[1],
    tracos: [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]),
  };
}

/** O degradê horizontal da marca atravessa a arte inteira, de ponta a ponta. */
function degrade(id, largura) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${largura}" y2="0"><stop stop-color="${MARROM}"/><stop offset="1" stop-color="${BRONZE}"/></linearGradient>`;
}

function montarSvg(nome, variante) {
  const { largura, altura, titulo, tracos } = lerContornos(nome);
  const id = `casa-thaby-${nome}`;
  const cor = variante === 'claro' ? PAPEL : `url(#${id})`;
  const defs = variante === 'claro' ? '' : `<defs>${degrade(id, largura)}</defs>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} ${altura}" width="${largura}" height="${altura}"><title>${titulo}</title>${defs}<g fill="${cor}">${tracos.map((d) => `<path d="${d}"/>`).join('')}</g></svg>\n`;
}

for (const nome of ['simbolo', 'assinatura', 'logo']) {
  fs.writeFileSync(path.join(dirs.brand, `${nome}.svg`), montarSvg(nome, 'cor'));
  fs.writeFileSync(path.join(dirs.brand, `${nome}-claro.svg`), montarSvg(nome, 'claro'));
}

/** Rasteriza uma arte com a largura pedida, sem perder nitidez. */
function rasterizar(nome, variante, largura) {
  const densidade = Math.min(2400, (72 * largura * 2) / lerContornos(nome).largura);
  return sharp(Buffer.from(montarSvg(nome, variante)), { density: Math.max(72, densidade) })
    .resize({ width: largura })
    .png()
    .toBuffer();
}

/** Logo quadrado dos dados estruturados: buscadores pedem imagem rasterizada. */
await sharp({ create: { width: 1024, height: 1024, channels: 4, background: PAPEL } })
  .composite([{ input: await rasterizar('logo', 'cor', 800), gravity: 'center' }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(dirs.brand, 'logo.png'));
console.log('logo processado');

/* ---------------------------------------------------------------- */
/* Ícones e imagem de compartilhamento                               */
/* ---------------------------------------------------------------- */

const APP = path.join(ROOT, 'src', 'app');

/** Favicon / touch icon: o monograma claro sobre o marrom da marca. */
async function gerarIcone(lado, destino, ocupacao) {
  const { largura, altura } = lerContornos('simbolo');
  const arte = await rasterizar('simbolo', 'claro', Math.round((lado * ocupacao * largura) / altura));

  await sharp({ create: { width: lado, height: lado, channels: 4, background: MARROM } })
    .composite([{ input: arte, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(destino);
}

await gerarIcone(512, path.join(APP, 'icon.png'), 0.76);
await gerarIcone(180, path.join(APP, 'apple-icon.png'), 0.66);

/**
 * Card de compartilhamento (1200×630). Sem texto renderizado: o logo já traz o
 * nome e a frase em contornos, e depender de fonte instalada no sistema
 * quebraria o resultado noutra máquina.
 */
async function gerarOpenGraph(destino) {
  await sharp({ create: { width: 1200, height: 630, channels: 4, background: MARROM } })
    .composite([{ input: await rasterizar('logo', 'claro', 640), gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toFile(destino);
}

await gerarOpenGraph(path.join(APP, 'opengraph-image.png'));
console.log('ícones e open graph gerados');

if (SO_MARCA) process.exit(0);

const manifest = JSON.parse(fs.readFileSync(path.join(SRC, 'catalogo.json'), 'utf8'));
const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

for (const c of manifest.categorias) {
  const file = path.join(SRC, 'assets', 'categorias', `${c.id}${path.extname(c.image)}`);
  if (!fs.existsSync(file)) continue;
  await optimize(file, dirs.categorias, slugify(c.name), 1400);
}
console.log('categorias processadas');

for (const p of manifest.produtos) {
  if (!p.foto1) continue;
  const file = path.join(SRC, 'assets', 'produtos', `${p.id}${path.extname(p.foto1)}`);
  if (!fs.existsSync(file)) continue;
  await optimize(file, dirs.produtos, String(p.id), 1000);
}
console.log('produtos processados');
