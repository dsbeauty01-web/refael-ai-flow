// any GLB -> meshopt + webp 1024, for a fair phone-size test in the live engine: node shrink.mjs in.glb out.glb [texSize]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune, dedup, meshopt, textureCompress } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
const [IN, OUT, TS = '1024'] = process.argv.slice(2); await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(IN); for (const e of doc.getRoot().listExtensionsUsed()) if (/draco/i.test(e.extensionName)) e.dispose();
await doc.transform(prune({ keepExtras: true }), dedup(), textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [+TS, +TS], quality: 84 }), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(OUT, doc); console.log('ok', OUT);
