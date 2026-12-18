/**
 * @license Apache-2.0
 * Developer: Suhail Akhtar (https://suhail.top)
 * Small browser versions of the Node modules that scripts use most:
 * Buffer, crypto (random, hash, hmac, scrypt, pbkdf2) and util.
 * They run in the code playground. They are not full Node replacements.
 */

// ---------------------------------------------------------------------------
// Buffer
// ---------------------------------------------------------------------------

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function bytesFromString(str: string, encoding: string = 'utf8'): Uint8Array {
  switch (encoding.toLowerCase()) {
    case 'hex': {
      const clean = str.length % 2 ? str.slice(0, -1) : str;
      const out: number[] = [];
      for (let i = 0; i < clean.length; i += 2) {
        const byte = parseInt(clean.slice(i, i + 2), 16);
        if (Number.isNaN(byte)) break;
        out.push(byte);
      }
      return Uint8Array.from(out);
    }
    case 'base64':
    case 'base64url': {
      const std = str.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
      const out: number[] = [];
      let acc = 0;
      let bits = 0;
      for (const ch of std) {
        acc = (acc << 6) | B64.indexOf(ch);
        bits += 6;
        if (bits >= 8) {
          bits -= 8;
          out.push((acc >> bits) & 0xff);
        }
      }
      return Uint8Array.from(out);
    }
    case 'latin1':
    case 'binary':
    case 'ascii':
      return Uint8Array.from(Array.from(str, ch => ch.charCodeAt(0) & 0xff));
    default:
      return new TextEncoder().encode(str);
  }
}

function stringFromBytes(bytes: Uint8Array, encoding: string = 'utf8'): string {
  switch (encoding.toLowerCase()) {
    case 'hex':
      return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    case 'base64':
    case 'base64url': {
      let out = '';
      for (let i = 0; i < bytes.length; i += 3) {
        const n = (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0);
        out += B64[(n >> 18) & 63] + B64[(n >> 12) & 63];
        out += i + 1 < bytes.length ? B64[(n >> 6) & 63] : '=';
        out += i + 2 < bytes.length ? B64[n & 63] : '=';
      }
      return encoding.toLowerCase() === 'base64url'
        ? out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
        : out;
    }
    case 'latin1':
    case 'binary':
    case 'ascii':
      return Array.from(bytes, b => String.fromCharCode(b)).join('');
    default:
      return new TextDecoder().decode(bytes);
  }
}

export class OmniBuffer extends Uint8Array {
  static from(value: any, encodingOrOffset?: any, length?: number): OmniBuffer {
    if (typeof value === 'string') {
      const bytes = bytesFromString(value, encodingOrOffset || 'utf8');
      const buf = new OmniBuffer(bytes.length);
      buf.set(bytes);
      return buf;
    }
    if (value instanceof ArrayBuffer) {
      return new OmniBuffer(value, encodingOrOffset ?? 0, length ?? value.byteLength - (encodingOrOffset ?? 0));
    }
    const arr = Array.from(value as ArrayLike<number>);
    const buf = new OmniBuffer(arr.length);
    buf.set(arr);
    return buf;
  }

  static alloc(size: number, fill: number = 0): OmniBuffer {
    const buf = new OmniBuffer(size);
    if (fill) buf.fill(fill);
    return buf;
  }

  static allocUnsafe(size: number): OmniBuffer {
    return new OmniBuffer(size);
  }

  static isBuffer(value: any): boolean {
    return value instanceof OmniBuffer;
  }

  static byteLength(value: string | Uint8Array, encoding?: string): number {
    return typeof value === 'string' ? bytesFromString(value, encoding).length : value.byteLength;
  }

  static concat(list: Uint8Array[], totalLength?: number): OmniBuffer {
    const size = totalLength ?? list.reduce((sum, item) => sum + item.length, 0);
    const out = new OmniBuffer(size);
    let offset = 0;
    for (const item of list) {
      if (offset >= size) break;
      out.set(item.subarray(0, size - offset), offset);
      offset += item.length;
    }
    return out;
  }

  toString(encoding: string = 'utf8', start?: number, end?: number): string {
    return stringFromBytes(this.subarray(start ?? 0, end ?? this.length), encoding);
  }

  equals(other: Uint8Array): boolean {
    return this.length === other.length && this.every((b, i) => b === other[i]);
  }

  toJSON() {
    return { type: 'Buffer', data: Array.from(this) };
  }
}

// ---------------------------------------------------------------------------
// SHA-256, HMAC and PBKDF2 (sync, pure JS)
// ---------------------------------------------------------------------------

const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

export function sha256(data: Uint8Array): Uint8Array {
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);
  const padded = new Uint8Array(((data.length + 9 + 63) >> 6) << 6);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, Math.floor((data.length * 8) / 0x100000000));
  view.setUint32(padded.length - 4, (data.length * 8) >>> 0);
  const w = new Uint32Array(64);
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15];
      const b = w[i - 2];
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  h.forEach((v, i) => outView.setUint32(i * 4, v));
  return out;
}

export function hmacSha256(key: Uint8Array, data: Uint8Array): Uint8Array {
  const k = key.length > 64 ? sha256(key) : key;
  const ipad = new Uint8Array(64 + data.length);
  const opad = new Uint8Array(64 + 32);
  for (let i = 0; i < 64; i++) {
    const kb = k[i] ?? 0;
    ipad[i] = kb ^ 0x36;
    opad[i] = kb ^ 0x5c;
  }
  ipad.set(data, 64);
  opad.set(sha256(ipad), 64);
  return sha256(opad);
}

function pbkdf2Sha256(password: Uint8Array, salt: Uint8Array, iterations: number, keylen: number): Uint8Array {
  const out = new Uint8Array(keylen);
  const blockSalt = new Uint8Array(salt.length + 4);
  blockSalt.set(salt);
  for (let block = 1, pos = 0; pos < keylen; block++, pos += 32) {
    new DataView(blockSalt.buffer).setUint32(salt.length, block);
    let u = hmacSha256(password, blockSalt);
    const t = Uint8Array.from(u);
    for (let i = 1; i < iterations; i++) {
      u = hmacSha256(password, u);
      for (let j = 0; j < 32; j++) t[j] ^= u[j];
    }
    out.set(t.subarray(0, Math.min(32, keylen - pos)), pos);
  }
  return out;
}

// ---------------------------------------------------------------------------
// scrypt
// ---------------------------------------------------------------------------

function salsa20_8(B: Int32Array, x: Int32Array) {
  const R = (a: number, b: number) => (a << b) | (a >>> (32 - b));
  x.set(B.subarray(0, 16));
  for (let i = 8; i > 0; i -= 2) {
    x[4] ^= R(x[0] + x[12], 7); x[8] ^= R(x[4] + x[0], 9);
    x[12] ^= R(x[8] + x[4], 13); x[0] ^= R(x[12] + x[8], 18);
    x[9] ^= R(x[5] + x[1], 7); x[13] ^= R(x[9] + x[5], 9);
    x[1] ^= R(x[13] + x[9], 13); x[5] ^= R(x[1] + x[13], 18);
    x[14] ^= R(x[10] + x[6], 7); x[2] ^= R(x[14] + x[10], 9);
    x[6] ^= R(x[2] + x[14], 13); x[10] ^= R(x[6] + x[2], 18);
    x[3] ^= R(x[15] + x[11], 7); x[7] ^= R(x[3] + x[15], 9);
    x[11] ^= R(x[7] + x[3], 13); x[15] ^= R(x[11] + x[7], 18);
    x[1] ^= R(x[0] + x[3], 7); x[2] ^= R(x[1] + x[0], 9);
    x[3] ^= R(x[2] + x[1], 13); x[0] ^= R(x[3] + x[2], 18);
    x[6] ^= R(x[5] + x[4], 7); x[7] ^= R(x[6] + x[5], 9);
    x[4] ^= R(x[7] + x[6], 13); x[5] ^= R(x[4] + x[7], 18);
    x[11] ^= R(x[10] + x[9], 7); x[8] ^= R(x[11] + x[10], 9);
    x[9] ^= R(x[8] + x[11], 13); x[10] ^= R(x[9] + x[8], 18);
    x[12] ^= R(x[15] + x[14], 7); x[13] ^= R(x[12] + x[15], 9);
    x[14] ^= R(x[13] + x[12], 13); x[15] ^= R(x[14] + x[13], 18);
  }
  for (let i = 0; i < 16; i++) B[i] += x[i];
}

function blockMix(BY: Int32Array, Yi: number, r: number, x: Int32Array, tmp: Int32Array) {
  tmp.set(BY.subarray((2 * r - 1) * 16, (2 * r - 1) * 16 + 16));
  for (let i = 0; i < 2 * r; i++) {
    for (let k = 0; k < 16; k++) tmp[k] ^= BY[i * 16 + k];
    salsa20_8(tmp, x);
    BY.set(tmp, Yi + i * 16);
  }
  for (let i = 0; i < r; i++) BY.copyWithin(i * 16, Yi + i * 2 * 16, Yi + i * 2 * 16 + 16);
  for (let i = 0; i < r; i++) BY.copyWithin((i + r) * 16, Yi + (i * 2 + 1) * 16, Yi + (i * 2 + 1) * 16 + 16);
}

export interface ScryptOptions {
  N?: number;
  cost?: number;
  r?: number;
  blockSize?: number;
  p?: number;
  parallelization?: number;
  maxmem?: number;
}

export function scryptSyncCore(
  password: Uint8Array,
  salt: Uint8Array,
  keylen: number,
  options: ScryptOptions = {}
): Uint8Array {
  const N = options.N ?? options.cost ?? 16384;
  const r = options.r ?? options.blockSize ?? 8;
  const p = options.p ?? options.parallelization ?? 1;
  if (N < 2 || (N & (N - 1)) !== 0) throw new RangeError('Invalid scrypt param: N must be a power of 2');
  if (128 * N * r > (options.maxmem ?? 32 * 1024 * 1024)) {
    throw new RangeError('Invalid scrypt params: memory limit exceeded');
  }
  const blockBytes = 128 * r;
  const B = pbkdf2Sha256(password, salt, 1, p * blockBytes);
  const words = 32 * r;
  const XY = new Int32Array(64 * r);
  const V = new Int32Array(words * N);
  const x = new Int32Array(16);
  const tmp = new Int32Array(16);
  for (let pi = 0; pi < p; pi++) {
    const slice = B.slice(pi * blockBytes, (pi + 1) * blockBytes);
    XY.set(new Int32Array(slice.buffer, 0, words));
    for (let i = 0; i < N; i++) {
      V.set(XY.subarray(0, words), i * words);
      blockMix(XY, words, r, x, tmp);
    }
    for (let i = 0; i < N; i++) {
      const j = XY[(2 * r - 1) * 16] & (N - 1);
      for (let k = 0; k < words; k++) XY[k] ^= V[j * words + k];
      blockMix(XY, words, r, x, tmp);
    }
    B.set(new Uint8Array(XY.buffer.slice(0, words * 4)), pi * blockBytes);
  }
  return pbkdf2Sha256(password, B, 1, keylen);
}

// ---------------------------------------------------------------------------
// crypto module
// ---------------------------------------------------------------------------

type Input = string | Uint8Array;

const toBytes = (value: Input, encoding?: string): Uint8Array =>
  typeof value === 'string' ? bytesFromString(value, encoding) : value;

const wrap = (bytes: Uint8Array) => OmniBuffer.from(bytes);

function checkAlgorithm(name: string) {
  if (name.toLowerCase().replace('-', '') !== 'sha256') {
    throw new Error(`The browser playground supports only sha256 for hash and hmac. Got "${name}".`);
  }
}

function makeHash(algorithm: string) {
  checkAlgorithm(algorithm);
  const chunks: Uint8Array[] = [];
  const hash = {
    update(data: Input, encoding?: string) {
      chunks.push(toBytes(data, encoding));
      return hash;
    },
    digest(encoding?: string) {
      const out = wrap(sha256(OmniBuffer.concat(chunks)));
      return encoding ? out.toString(encoding) : out;
    }
  };
  return hash;
}

function makeHmac(algorithm: string, key: Input) {
  checkAlgorithm(algorithm);
  const chunks: Uint8Array[] = [];
  const hmac = {
    update(data: Input, encoding?: string) {
      chunks.push(toBytes(data, encoding));
      return hmac;
    },
    digest(encoding?: string) {
      const out = wrap(hmacSha256(toBytes(key), OmniBuffer.concat(chunks)));
      return encoding ? out.toString(encoding) : out;
    }
  };
  return hmac;
}

function randomBytes(size: number, callback?: (err: Error | null, buf: Uint8Array) => void) {
  const buf = new OmniBuffer(size);
  for (let offset = 0; offset < size; offset += 65536) {
    crypto.getRandomValues(buf.subarray(offset, Math.min(size, offset + 65536)));
  }
  if (callback) {
    setTimeout(() => callback(null, buf), 0);
    return undefined;
  }
  return buf;
}

function scryptSync(password: Input, salt: Input, keylen: number, options?: ScryptOptions) {
  return wrap(scryptSyncCore(toBytes(password), toBytes(salt), keylen, options));
}

function scrypt(password: Input, salt: Input, keylen: number, optionsOrCb: any, maybeCb?: any) {
  const callback = typeof optionsOrCb === 'function' ? optionsOrCb : maybeCb;
  const options = typeof optionsOrCb === 'function' ? undefined : optionsOrCb;
  if (typeof callback !== 'function') {
    throw new TypeError('The "callback" argument must be of type function.');
  }
  // Yield first so the console can paint before the heavy work starts.
  setTimeout(() => {
    try {
      callback(null, scryptSync(password, salt, keylen, options));
    } catch (err) {
      callback(err);
    }
  }, 0);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) {
    throw new RangeError('Input buffers must have the same byte length');
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export function createCryptoModule() {
  const mod: Record<string, any> = {
    webcrypto: crypto,
    subtle: crypto.subtle,
    getRandomValues: crypto.getRandomValues.bind(crypto),
    randomUUID: () => crypto.randomUUID(),
    randomBytes,
    randomInt: (min: number, max?: number) => {
      const lo = max === undefined ? 0 : min;
      const hi = max === undefined ? min : max;
      return lo + Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 0x100000000) * (hi - lo));
    },
    createHash: makeHash,
    createHmac: makeHmac,
    scrypt,
    scryptSync,
    pbkdf2Sync: (password: Input, salt: Input, iterations: number, keylen: number, digest: string) => {
      checkAlgorithm(digest);
      return wrap(pbkdf2Sha256(toBytes(password), toBytes(salt), iterations, keylen));
    },
    timingSafeEqual
  };
  mod.default = mod;
  return mod;
}

// ---------------------------------------------------------------------------
// util module
// ---------------------------------------------------------------------------

export function createUtilModule() {
  const custom = Symbol.for('nodejs.util.promisify.custom');
  const promisify: any = (fn: Function) => {
    if (typeof fn !== 'function') {
      throw new TypeError('The "original" argument must be of type function.');
    }
    if ((fn as any)[custom]) return (fn as any)[custom];
    return (...args: any[]) =>
      new Promise((resolve, reject) => {
        fn(...args, (err: any, value: any) => (err ? reject(err) : resolve(value)));
      });
  };
  promisify.custom = custom;

  const inspect = (val: any) => {
    if (typeof val === 'string') return val;
    try {
      return typeof val === 'object' && val !== null ? JSON.stringify(val, null, 2) : String(val);
    } catch {
      return String(val);
    }
  };

  const mod: Record<string, any> = {
    promisify,
    inspect,
    format: (...args: any[]) => args.map(inspect).join(' '),
    inherits: (ctor: any, superCtor: any) => {
      Object.setPrototypeOf(ctor.prototype, superCtor.prototype);
    },
    deprecate: (fn: Function) => fn,
    isDeepStrictEqual: (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b),
    TextEncoder,
    TextDecoder,
    types: {
      isPromise: (v: any) => v instanceof Promise,
      isDate: (v: any) => v instanceof Date,
      isRegExp: (v: any) => v instanceof RegExp
    }
  };
  mod.default = mod;
  return mod;
}
