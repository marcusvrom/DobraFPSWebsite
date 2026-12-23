// Compacta /tmp/armas.glb e /tmp/<mapa>.raw em public/modelos (quantização + meshopt).
import { readFileSync, statSync } from 'node:fs';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const grava = async (doc, nome) => {
  const f = `public/modelos/${nome}.glb`;
  await io.write(f, doc);
  console.log(nome, Math.round(statSync(f).size / 1024), 'KB');
};

const armas = await io.read('/tmp/armas.glb');
// A paleta vai como imagem à parte (01_imagens.py): textura embutida vira blob:, que uma CSP restrita bloqueia.
for (const t of armas.getRoot().listTextures()) t.dispose();
for (const m of armas.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('TEXCOORD_1', null);
await armas.transform(dedup(), weld(), prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizeTexcoord: 14 }));
await grava(armas, 'armas');

for (const nome of ['grafica', 'mare', 'moinho', 'lanternas']) {
  const b = readFileSync(`/tmp/${nome}.raw`);
  const [n, f] = new Int32Array(b.buffer, b.byteOffset, 2);
  const v = new Float32Array(b.buffer.slice(b.byteOffset + 8, b.byteOffset + 8 + n * 48));
  const t = new Uint32Array(b.buffer.slice(b.byteOffset + 8 + n * 48));
  const pos = new Float32Array(n * 3), cor = new Uint8Array(n * 4), folha = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const k = i * 12;
    pos.set(v.subarray(k, k + 3), i * 3);
    for (let c = 0; c < 3; c++) cor[i * 4 + c] = Math.round(255 * Math.pow(v[k + 6 + c], 1 / 4.84)); // o Obra.cs guarda a cor já linear e o simulador lineariza outra vez: 2,2 x 2,2
    cor[i * 4 + 3] = 255;
    folha[i * 4] = v[k + 9]; folha[i * 4 + 1] = v[k + 10] * 255; folha[i * 4 + 2] = v[k + 11] * 255;
  }
  const doc = new Document(), buf = doc.createBuffer();
  const A = (tipo, arr, norm = false) => doc.createAccessor().setType(tipo).setArray(arr).setNormalized(norm).setBuffer(buf);
  // A normal sai das derivadas no fragmento: sem ela, vértices de faces vizinhas se fundem.
  const prim = doc.createPrimitive().setIndices(A('SCALAR', t)).setAttribute('POSITION', A('VEC3', pos))
    .setAttribute('COLOR_0', A('VEC4', cor, true)).setAttribute('_FOLHA', A('VEC4', folha));
  doc.createScene().addChild(doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(prim)));
  await doc.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14 }));
  await grava(doc, nome);
}
