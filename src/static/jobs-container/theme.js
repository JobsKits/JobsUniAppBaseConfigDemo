// 各页面校验消息来源和协议后，仅应用宿主约定的颜色。
function applyHostTheme({ scheme, colors }) {
  if (scheme !== 'dark' && scheme !== 'light') return;
  const style = document.documentElement.style;
  style.colorScheme = scheme;
  for (const key of ['--text', '--surface', '--raised', '--border', '--accent', '--accent-text']) {
    const color = colors?.[key];
    if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) style.setProperty(key, color);
  }
}
