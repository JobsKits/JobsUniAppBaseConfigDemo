import JsBarcode from 'jsbarcode';
import createQRCode from 'qrcode-generator';

export function encodeQRCode(value: string, correction: 'M' | 'H' = 'M'): boolean[][] {
  if (!value) throw new Error('二维码内容不能为空');
  if (correction !== 'M' && correction !== 'H') throw new Error('不支持的二维码纠错等级');

  // Byte 模式按字符低八位读取。先转 UTF-8，避免修改库的全局转换器。
  const bytes = encodeURIComponent(value).replace(/%([0-9A-F]{2})/g, (_, byte) =>
    String.fromCharCode(parseInt(byte, 16)),
  );
  const code = createQRCode(0, correction);
  code.addData(bytes, 'Byte');
  try {
    code.make();
  } catch (reason) {
    throw reason instanceof Error ? reason : new Error(String(reason));
  }
  const size = code.getModuleCount();
  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => code.isDark(row, column)),
  );
}

export function encodeCode128(value: string): string {
  if (!/^[\x00-\x7f]+$/.test(value)) throw new Error('Code128 内容必须为非空 ASCII 字符串');
  const output: { encodings?: { data: string }[] } = {};
  JsBarcode(output, value, { format: 'CODE128' });
  const bits = output.encodings?.map(encoding => encoding.data).join('');
  if (!bits) throw new Error('条形码生成失败');
  return bits;
}
