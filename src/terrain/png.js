const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  return pb <= pc ? b : c;
}

function readChunks(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const header = {};
  const data = [];
  let offset = SIGNATURE.length;

  while (offset < bytes.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    const body = bytes.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      header.width = view.getUint32(offset + 8);
      header.height = view.getUint32(offset + 12);
      header.depth = body[8];
      header.colorType = body[9];
      header.interlace = body[12];
    } else if (type === "IDAT") {
      data.push(body);
    } else if (type === "IEND") {
      break;
    }
    offset += length + 12;
  }

  const compressed = new Uint8Array(data.reduce((sum, chunk) => sum + chunk.length, 0));
  data.reduce((at, chunk) => { compressed.set(chunk, at); return at + chunk.length; }, 0);
  return { header, compressed };
}

function unfilter(raw, height, stride, bpp) {
  const pixels = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const src = y * (stride + 1) + 1;
    const row = y * stride;
    for (let i = 0; i < stride; i++) {
      const left = i >= bpp ? pixels[row + i - bpp] : 0;
      const up = y > 0 ? pixels[row - stride + i] : 0;
      const upLeft = i >= bpp && y > 0 ? pixels[row - stride + i - bpp] : 0;
      let value = raw[src + i];
      if (filter === 1) value += left;
      else if (filter === 2) value += up;
      else if (filter === 3) value += (left + up) >> 1;
      else if (filter === 4) value += paeth(left, up, upLeft);
      pixels[row + i] = value & 0xff;
    }
  }
  return pixels;
}

// Decodes a non-interlaced 8- or 16-bit grayscale PNG to values in 0..1.
// Browsers decode images to 8-bit RGBA, which would discard the low byte of a
// 16-bit heightmap, so the bytes are decoded here. `inflate` is injected so
// tests can use node:zlib.
export async function decodeGrayPng(bytes, inflate) {
  if (!SIGNATURE.every((b, i) => bytes[i] === b)) throw new Error("Heightmap is not a PNG");

  const { header, compressed } = readChunks(bytes);
  const { width, height, depth, colorType, interlace } = header;
  if (colorType !== 0 || (depth !== 8 && depth !== 16) || interlace !== 0) {
    throw new Error(`Unsupported heightmap PNG: color type ${colorType}, depth ${depth}, interlace ${interlace}`);
  }

  const bpp = depth / 8;
  const stride = width * bpp;
  const raw = await inflate(compressed);
  if (raw.length < height * (stride + 1)) throw new Error("Heightmap PNG data is truncated");
  const pixels = unfilter(raw, height, stride, bpp);

  const max = depth === 16 ? 0xffff : 0xff;
  const values = new Float32Array(width * height);
  for (let i = 0; i < values.length; i++) {
    const v = depth === 16 ? (pixels[i * 2] << 8) | pixels[i * 2 + 1] : pixels[i];
    values[i] = v / max;
  }
  return { width, height, depth, values };
}

export async function inflateInBrowser(data) {
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
