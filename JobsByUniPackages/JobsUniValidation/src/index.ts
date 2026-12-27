const weights = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];

export function identityChecksum(body: string) {
  if (!/^\d{17}$/.test(body)) throw new Error('身份证号码主体必须为 17 位数字');
  const total = weights.reduce((sum, weight, index) => sum + Number(body[index]) * weight, 0);
  return '10X98765432'[total % 11];
}

export function normalizeIdentity(input: string) {
  let value = input.trim().toUpperCase();
  if (/^\d{15}$/.test(value)) {
    const body = value.slice(0, 6) + '19' + value.slice(6);
    value = body + identityChecksum(body);
  }
  if (!/^\d{17}[\dX]$/.test(value)) throw new Error('请输入 15 位或 18 位身份证号码');
  if (!/^[1-9]\d{5}/.test(value)) throw new Error('地址码格式无效');
  const birthday = value.slice(6, 14);
  const date = new Date(`${birthday.slice(0, 4)}-${birthday.slice(4, 6)}-${birthday.slice(6)}T00:00:00Z`);
  if (
    Number.isNaN(date.valueOf()) || date.getUTCFullYear() < 1900 || date > new Date()
    || date.toISOString().slice(0, 10).replace(/-/g, '') !== birthday
  ) {
    throw new Error('出生日期无效');
  }
  if (value.slice(14, 17) === '000') throw new Error('顺序码不能为 000');
  if (value[17] !== identityChecksum(value.slice(0, 17))) throw new Error('末位校验码不匹配');
  return value;
}

const units = [
  { name: '英文大写', glyphs: 'ABCDEFGHJKLMNPQRSTUVWXYZ' },
  { name: '英文小写', glyphs: 'abcdefghjkmnpqrstuvwxyz' },
  { name: '阿拉伯数字', glyphs: '23456789' },
  { name: '简体汉字', glyphs: '风云东鸟书门电马远见' },
  { name: '繁体汉字', glyphs: '風雲東鳥書門電馬遠見' },
];

const allMasks = 2 ** units.length - 1;

export const captchaOptions = Array.from({ length: allMasks }, (_, index) => {
  const mask = index + 1;
  const groups = units.filter((_, group) => Boolean(mask & (1 << group)));
  return { mask, title: groups.map(group => group.name).join(' + '), groups };
});

export type CaptchaOption = typeof captchaOptions[number];

export function createCaptcha(option: CaptchaOption, length: number) {
  if (!option.groups.length || option.groups.some(group => !group.glyphs)) {
    throw new Error('验证码字符组不能为空');
  }
  if (!Number.isInteger(length) || length < option.groups.length || length > 8) {
    throw new RangeError('验证码长度必须覆盖全部字符组且不超过 8 位');
  }
  const pick = (glyphs: string) => glyphs[Math.floor(Math.random() * glyphs.length)];
  const combined = option.groups.map(group => group.glyphs).join('');
  const result = option.groups.map(group => pick(group.glyphs));
  while (result.length < length) result.push(pick(combined));
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result.join('');
}
