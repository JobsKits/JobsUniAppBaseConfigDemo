import assert from 'node:assert/strict';
import test from 'node:test';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { loadPackage } from './load-package.mjs';

const { encodeCode128, encodeQRCode } = await loadPackage('@jobs-uni/barcode');
const { compressString, decompressString } = await loadPackage('@jobs-uni/text-archive');
const { captchaOptions, createCaptcha, identityChecksum, normalizeIdentity } = await loadPackage('@jobs-uni/validation');

test('二维码矩阵按行输出，保留纠错等级和 UTF-8 字节', () => {
  const plain = encodeQRCode('https://jobs.dev/hello');
  assert.equal(plain.length, 25);
  assert.ok(plain.every(row => row.length === plain.length && row.every(cell => typeof cell === 'boolean')));
  assert.equal(plain[0].slice(0, 8).map(Number).join(''), '11111110');
  assert.equal(encodeQRCode('https://www.google.com', 'H').length, 29);
  // 6 个汉字占 18 个 UTF-8 字节，不能误编码成 6 个低位字节。
  assert.equal(encodeQRCode('九宫格二维码').length, 25);
});

test('二维码拒绝空值、未知纠错等级和无法容纳的输入', () => {
  assert.throws(() => encodeQRCode(''), /不能为空/);
  assert.throws(() => encodeQRCode('ABC', 'X'), /纠错等级/);
  assert.throws(() => encodeQRCode('A'.repeat(4000)), Error);
});

test('Code128 输出包含起始、校验和终止位，拒绝空串及非 ASCII 字符', () => {
  assert.equal(encodeCode128('1234'), '110100111001011001110010001011000100100111101100011101011');
  assert.match(encodeCode128('JOBS-2025-10-18'), /^[01]+$/);
  assert.throws(() => encodeCode128(''), /ASCII/);
  assert.throws(() => encodeCode128('中文'), /ASCII/);
});

test('归档可与原生 raw deflate 互读，兼容空串、换行和旧版二进制属性列表', () => {
  for (const value of ['', '示例 🌐\nབོད་ཡིག', '重复文本'.repeat(20_000)]) {
    const packed = compressString(value);
    const bytes = Buffer.from(packed, 'base64');
    assert.equal(bytes.subarray(0, 10).toString(), 'JobsZlib1:');
    assert.equal(inflateRawSync(bytes.subarray(10)).toString(), value);
    assert.equal(decompressString('  ' + packed + '\n'), value);
  }
  assert.equal(decompressString('Sm9ic1psaWIxOnu+ZNeTfd0A'), '示例');
  const legacy = 'YnBsaXN0MDDSAQIDBFQkdG9wWCRvYmplY3Rz0QUGoQdUcm9vdIAAS0pvYnMg5qGj5qGICA0SGx4gJScAAAAAAAABAQAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAMw==';
  assert.equal(decompressString(legacy), 'Jobs 档案');
});

test('归档拒绝非法 Base64、未知头部、截断数据和超限展开', () => {
  assert.throws(() => decompressString('!'), /Base64/);
  assert.throws(() => decompressString('YWJj'), /无法识别/);
  assert.throws(() => decompressString(compressString('示例').slice(0, -4)), /损坏或不完整/);
  const oversized = 'a'.repeat(2_000_001);
  assert.throws(() => compressString(oversized), /文本超出/);
  assert.throws(() => decompressString(oversized), /归档超出/);
  const packed = Buffer.concat([Buffer.from('JobsZlib1:'), deflateRawSync(oversized)]);
  assert.throws(() => decompressString(packed.toString('base64')), /解压结果超出/);
});

test('证件格式接受旧 15 位、闰日和小写 x，拒绝无效日期、地址、顺序码和校验位', () => {
  assert.equal(identityChecksum('11010120000101001'), '0');
  assert.equal(normalizeIdentity('110101000101001'), '110101190001010014');
  assert.equal(normalizeIdentity(' 11010120000101007x '), '11010120000101007X');
  const leap = '11010120000229001';
  assert.equal(normalizeIdentity(leap + identityChecksum(leap)), leap + identityChecksum(leap));
  assert.throws(() => identityChecksum('1101'), /17 位/);
  assert.throws(() => normalizeIdentity('123'), /15 位或 18 位/);
  assert.throws(() => normalizeIdentity('010101000101001'), /地址码/);
  assert.throws(() => normalizeIdentity('110101000229001'), /出生日期/);
  assert.throws(() => normalizeIdentity('110101000101000'), /顺序码/);
  assert.throws(() => normalizeIdentity('110101200001010011'), /校验码/);
});

test('31 种验证码组合均覆盖所选字符组，并拒绝无效长度与空组', () => {
  assert.equal(captchaOptions.length, 31);
  for (const option of captchaOptions) {
    for (const length of [Math.max(4, option.groups.length), 8]) {
      const value = createCaptcha(option, length);
      assert.equal(value.length, length);
      for (const group of option.groups) assert.ok([...value].some(char => group.glyphs.includes(char)));
    }
  }
  for (const length of [4, 5.5, 9, Infinity]) {
    assert.throws(() => createCaptcha(captchaOptions[30], length), RangeError);
  }
  assert.throws(() => createCaptcha({ groups: [] }, 4), /字符组/);
});
