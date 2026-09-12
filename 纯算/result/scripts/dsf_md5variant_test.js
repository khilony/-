"use strict";
/**
 * dsf 候选:custom_hash_v2(来自 amagi-rs x3.rs,与 RockyYu 文章 MD5 变体一致)
 * 公式: a=rotl((a+M0)^c,7), b=rotl((b^M0)+d,11), c=rotl((c+M1)^a,13), d=rotl((d^M1)+b,17)
 * IV = [1831565813, 461845907, 2246822507, 3266489909]
 */
const IV = [1831565813, 461845907, 2246822507, 3266489909];

function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }

function customHashV2(input) {
  let s0 = IV[0], s1 = IV[1], s2 = IV[2], s3 = IV[3];
  const length = input.length;

  s0 = (s0 ^ length) >>> 0;
  s1 = (s1 ^ ((length << 8) >>> 0)) >>> 0;
  s2 = (s2 ^ ((length << 16) >>> 0)) >>> 0;
  s3 = (s3 ^ ((length << 24) >>> 0)) >>> 0;

  for (let off = 0; off + 8 <= input.length; off += 8) {
    const v0 = input[off] | (input[off + 1] << 8) | (input[off + 2] << 16) | (input[off + 3] << 24);
    const v1 = input[off + 4] | (input[off + 5] << 8) | (input[off + 6] << 16) | (input[off + 7] << 24);
    s0 = rotl(((s0 + v0) ^ s2) >>> 0, 7);
    s1 = rotl(((v0 ^ s1) + s3) >>> 0, 11);
    s2 = rotl(((s2 + v1) ^ s0) >>> 0, 13);
    s3 = rotl(((s3 ^ v1) + s1) >>> 0, 17);
  }

  const t0 = (s0 ^ length) >>> 0;
  const t1 = (s1 ^ t0) >>> 0;
  const t2 = (s2 + t1) >>> 0;
  const t3 = (s3 ^ t2) >>> 0;
  const r0 = rotl(t0, 9), r1 = rotl(t1, 13), r2 = rotl(t2, 17), r3 = rotl(t3, 19);
  const f0 = (r0 + r2) >>> 0;
  const f1 = (r1 ^ r3) >>> 0;
  const f2 = (r2 + f0) >>> 0;
  const f3 = (r3 ^ f1) >>> 0;

  const out = Buffer.alloc(16);
  out.writeUInt32LE(f0, 0); out.writeUInt32LE(f1, 4);
  out.writeUInt32LE(f2, 8); out.writeUInt32LE(f3, 12);
  return out;
}

const SAMPLES = [
  { name: "s1", seed: "05ab5467a00100006cb167ba87e1a756420d916fc234803c", dsf: "5ae597910213aa13011665b3ea6ec769" },
  { name: "s2", seed: "7bf73667a00100006cb167ba87e1a756420d916fc234803c", dsf: "f3494f1a4b675ab7f2413e569ad53809" },
  { name: "s3", seed: "3f483b52a00100006cb167ba87e1a756420d916fc234803c", dsf: "01d02a6064cf9ad8fc4a1806e9a503dd" },
  { name: "s4", seed: "7b05e661a00100006cb167ba87e1a756420d916fc234803c", dsf: "f3594fa7a26dcf3822b867d605a6f5a8" },
  { name: "s5", seed: "e8bac151a00100006cb167ba87e1a756420d916fc234803c", dsf: "7e89a6ac8adcc7c84dc779fc0e51b5e7" },
];

let pass = 0;
for (const s of SAMPLES) {
  const got = customHashV2(Buffer.from(s.seed, "hex")).toString("hex");
  const ok = got === s.dsf;
  if (ok) pass++;
  console.log(`${s.name}: ${got} ${ok ? "<<< MATCH" : "(expected " + s.dsf + ")"}`);
}
console.log(`\ncustomHashV2: ${pass}/${SAMPLES.length} 匹配`);
