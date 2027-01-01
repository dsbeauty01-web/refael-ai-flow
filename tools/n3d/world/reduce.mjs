// WORLD lane (n55, 1 Jan 2027). A generated GLB in, the phone version out. Called by reduce.sh; see the notes there.
// node reduce.mjs in.glb [kind] [outDir] [triangles] [texture]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, meshopt, flatten, join, getSceneVertexCount, VertexCountMethod } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs'; import path from 'path';

// the phone budgets of PLAN-WORLD.md: triangles of the near version, megabytes of its file, longest side of a picture
const KIND = { main: { tri: 90000, mb: 4, tex: 2048, what: 'a main character (all of her or him)' }, friend: { tri: 15000, mb: 1, tex: 1024, what: 'a small friend' }, prop: { tri: 5000, mb: .6, tex: 1024, what: 'one thing in a room' }, hair: { tri: 20000, mb: 1.5, tex: 1024, what: 'the hair of a main character' }, head: { tri: 40000, mb: 2, tex: 2048, what: 'a generated head, before our own face is wrapped onto it' } };
const [src, kind = 'prop', outDir = path.dirname(src || '.'), triArg, texArg] = process.argv.slice(2);
if (!src || !KIND[kind]) { console.error('use: reduce.sh in.glb [' + Object.keys(KIND).join('|') + '] [out folder] [triangles] [longest picture side]'); process.exit(2); }
const B = KIND[kind], TRI = +triArg || B.tri, TEX = +texArg || B.tex, name = path.basename(src).replace(/\.glb$/i, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const tris = doc => { let n = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const i = p.getIndices(), c = i ? i.getCount() : p.getAttribute('POSITION').getCount(); n += p.getMode() === 4 ? c / 3 : 0; } return Math.round(n); };
const rigged = doc => doc.getRoot().listSkins().length > 0 || doc.getRoot().listAnimations().length > 0;

/* pictures: longest side at most `side`, JPEG (quality 84; 90 for the bump picture) unless the picture is needed for see-through parts, then PNG */
async function pictures(doc, side) { const alpha = new Set(); for (const m of doc.getRoot().listMaterials()) if (m.getAlphaMode() !== 'OPAQUE' && m.getBaseColorTexture()) alpha.add(m.getBaseColorTexture()); const normal = new Set(doc.getRoot().listMaterials().map(m => m.getNormalTexture()).filter(Boolean));
  for (const t of doc.getRoot().listTextures()) { const img = t.getImage(); if (!img) continue; const s = sharp(img), md = await s.metadata(), big = Math.max(md.width, md.height) > side, r = big ? s.resize({ width: side, height: side, fit: 'inside' }) : s;
    if (alpha.has(t)) { t.setImage(new Uint8Array(await r.png({ compressionLevel: 9, palette: false }).toBuffer())).setMimeType('image/png'); if (t.getURI()) t.setURI(t.getURI().replace(/\.\w+$/, '.png')); }
    else { t.setImage(new Uint8Array(await r.jpeg({ quality: normal.has(t) ? 90 : 84, mozjpeg: true }).toBuffer())).setMimeType('image/jpeg'); if (t.getURI()) t.setURI(t.getURI().replace(/\.\w+$/, '.jpg')); } } }

async function level(tag, tri, side) { const doc = await io.read(src), before = tris(doc), keep = rigged(doc);
  await doc.transform(dedup(), ...(keep ? [] : [flatten(), join()]), weld());                       /* one mesh where nothing is rigged; points that lie on each other become one */
  let now = tris(doc), err = .0005; const welded = now;
  while (now > tri * 1.03 && err <= .08) { await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: Math.max(.001, tri / now), error: err, lockBorder: false })); now = tris(doc); err *= 2; }   /* fewer triangles: the allowed change of shape grows only as far as the target needs */
  await pictures(doc, side); await doc.transform(prune(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  const file = path.join(outDir, name + (tag ? '.' + tag : '') + '.glb'); await io.write(file, doc);
  const tx = doc.getRoot().listTextures().map(t => (t.getSize() || [0, 0]).join('x') + ' ' + t.getMimeType().split('/')[1]);
  return { level: tag || 'near', file: path.basename(file), trianglesIn: before, welded, triangles: now, target: tri, shapeError: +(err / 2).toFixed(4), mb: +(fs.statSync(file).size / 1048576).toFixed(3), pictures: tx, rigged: keep, draws: doc.getRoot().listMeshes().reduce((n, m) => n + m.listPrimitives().length, 0) }; }

fs.mkdirSync(outDir, { recursive: true });
const inMb = +(fs.statSync(src).size / 1048576).toFixed(3), L = [await level('', TRI, TEX), await level('mid', Math.round(TRI * .5), Math.max(256, TEX / 2)), await level('far', Math.round(TRI * .2), Math.max(256, TEX / 4))];
const near = L[0], ok = near.triangles <= B.tri * 1.03 && near.mb <= B.mb, rep = { source: path.basename(src), sourceMb: inMb, kind, budget: B, levels: L, fits: ok, made: new Date().toISOString().slice(0, 10) };
fs.writeFileSync(path.join(outDir, name + '.report.json'), JSON.stringify(rep, null, 1));
console.log(`\n${path.basename(src)}  ${inMb} MB, ${near.trianglesIn.toLocaleString('en')} triangles  ->  ${B.what}`);
for (const l of L) console.log(`  ${l.level.padEnd(5)} ${l.file.padEnd(24)} ${String(l.triangles).padStart(7)} triangles  ${String(l.mb).padStart(6)} MB  ${l.draws} draw(s)  pictures: ${l.pictures.join(', ') || 'none'}`);
console.log(ok ? `  FITS the phone budget (${B.tri.toLocaleString('en')} triangles, ${B.mb} MB).` : `  TOO HEAVY for the phone budget (${B.tri.toLocaleString('en')} triangles, ${B.mb} MB): give a smaller triangle number or picture size.`);
if (near.rigged) console.log('  Note: this file has bones or animation. They were kept; check the moves on the page before use.');
process.exit(ok ? 0 : 1);
