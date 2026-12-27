import { deflateRaw, Inflate } from 'pako';

const base64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const marker = [74, 111, 98, 115, 90, 108, 105, 98, 49, 58];
const archiveLimit = 2_000_000;

function encodeBits(bytes: Uint8Array, alphabet: string, bitWidth: number, padding: number): string {
  let buffer = 0;
  let bits = 0;
  let output = '';
  for (const byte of bytes) {
    buffer = (buffer << 8) | byte;
    bits += 8;
    while (bits >= bitWidth) {
      bits -= bitWidth;
      output += alphabet[(buffer >> bits) & (alphabet.length - 1)];
    }
  }
  if (bits) output += alphabet[(buffer << (bitWidth - bits)) & (alphabet.length - 1)];
  return output.padEnd(Math.ceil(output.length / padding) * padding, '=');
}

function decodeBits(input: string, alphabet: string, bitWidth: number): Uint8Array {
  const text = input.replace(/=+$/, '');
  const output = new Uint8Array(Math.floor(text.length * bitWidth / 8));
  let buffer = 0;
  let bits = 0;
  let written = 0;
  for (const character of text) {
    const index = alphabet.indexOf(character);
    if (index < 0) throw new Error('编码中含有无效字符');
    buffer = (buffer << bitWidth) | index;
    bits += bitWidth;
    if (bits >= 8) {
      bits -= 8;
      output[written++] = (buffer >> bits) & 255;
    }
  }
  if (bits >= bitWidth || (buffer & ((1 << bits) - 1)) !== 0) {
    throw new Error('编码长度或末尾字符无效');
  }
  return output;
}

function encodeBase64(bytes: Uint8Array): string {
  return encodeBits(bytes, base64, 6, 4);
}

function readUTF8(bytes: Uint8Array): string {
  const escapes = Array.from(bytes, byte => `%${byte.toString(16).padStart(2, '0')}`);
  return decodeURIComponent(escapes.join(''));
}

function readLegacyData(archive: Uint8Array): Uint8Array {
  if (archive.length < 40 || String.fromCharCode(...archive.slice(0, 8)) !== 'bplist00') {
    throw new Error('无法识别字符串归档格式');
  }
  const trailer = archive.length - 32;
  const offsetWidth = unsigned(trailer + 6, 1);
  const referenceWidth = unsigned(trailer + 7, 1);

  function unsigned(start: number, width: number): number {
    if (width < 1 || width > 8 || start < 0 || start + width > archive.length) throw new Error('归档中的整数越界');
    let value = 0;
    for (let index = start; index < start + width; index++) value = value * 256 + (archive[index] ?? 0);
    if (!Number.isSafeInteger(value)) throw new Error('归档中的整数过大');
    return value;
  }

  const count = unsigned(trailer + 8, 8);
  const root = unsigned(trailer + 16, 8);
  const offsetTable = unsigned(trailer + 24, 8);
  if (offsetTable < 8 || offsetTable + count * offsetWidth > trailer) throw new Error('归档偏移表无效');

  function object(index: number, type: number) {
    if (index >= count) throw new Error('归档对象索引越界');
    const start = unsigned(offsetTable + index * offsetWidth, offsetWidth);
    const descriptor = unsigned(start, 1);
    if (start < 8 || start >= offsetTable || descriptor >> 4 !== type) throw new Error('归档对象类型无效');
    let length = descriptor & 15;
    let position = start + 1;
    if (length === 15 && type !== 8) {
      const extra = unsigned(position++, 1);
      if (extra >> 4 !== 1) throw new Error('归档长度无效');
      const width = 2 ** (extra & 15);
      length = unsigned(position, width);
      position += width;
    }
    return { position, length };
  }

  function keyOf(index: number): string {
    const { position, length } = object(index, 5);
    if (length > 50 || position + length > offsetTable) throw new Error('归档键长度无效');
    return String.fromCharCode(...archive.slice(position, position + length));
  }

  function valueInDictionary(index: number, key: string): number {
    const { position, length } = object(index, 13);
    if (position + length * referenceWidth * 2 > offsetTable) throw new Error('归档字典越界');
    for (let entry = 0; entry < length; entry++) {
      const nameIndex = unsigned(position + entry * referenceWidth, referenceWidth);
      if (keyOf(nameIndex) === key) {
        return unsigned(position + (entry + length) * referenceWidth, referenceWidth);
      }
    }
    throw new Error(`归档缺少 ${key}`);
  }

  const topDictionary = valueInDictionary(root, '$top');
  const rootUID = object(valueInDictionary(topDictionary, 'root'), 8);
  const selected = unsigned(rootUID.position, rootUID.length + 1);
  const archivedObjects = object(valueInDictionary(root, '$objects'), 10);
  if (selected >= archivedObjects.length
    || archivedObjects.position + archivedObjects.length * referenceWidth > offsetTable) {
    throw new Error('归档根对象无效');
  }
  const scalar = unsigned(archivedObjects.position + selected * referenceWidth, referenceWidth);
  const payload = object(scalar, 4);
  if (payload.position + payload.length > offsetTable) throw new Error('归档数据越界');
  return archive.subarray(payload.position, payload.position + payload.length);
}

export function compressString(input: string): string {
  if (input.length > archiveLimit) throw new Error('文本超出示例大小上限');
  const compressed = deflateRaw(input);
  // 避免成功生成一份解压入口会因超长而拒绝的 Base64 归档。
  if (Math.ceil((marker.length + compressed.length) / 3) * 4 > archiveLimit) {
    throw new Error('归档超出示例大小上限');
  }
  const archive = new Uint8Array(marker.length + compressed.length);
  archive.set(marker);
  archive.set(compressed, marker.length);
  return encodeBase64(archive);
}

export function decompressString(input: string): string {
  const base = input.replace(/\s+/g, '');
  if (base.length > archiveLimit) throw new Error('归档超出示例大小上限');
  if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base)) {
    throw new Error('Base64 格式无效');
  }
  const decoded = decodeBits(base, base64, 6);
  if (!marker.every((byte, index) => decoded[index] === byte)) return readUTF8(readLegacyData(decoded));

  const raw = decoded.subarray(marker.length);
  const inflate = new Inflate({ raw: true, to: 'string' });
  let output = '';
  let finished = false;
  inflate.onEnd = status => { finished = status === 0; };
  inflate.onData = chunk => {
    output += chunk;
    if (output.length > archiveLimit) throw new Error('解压结果超出示例大小上限');
  };
  if (!inflate.push(raw, true) || !finished) {
    throw new Error('解压数据损坏或不完整');
  }
  return output;
}
