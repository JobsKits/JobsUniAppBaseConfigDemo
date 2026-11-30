import { translateCatalogText, type CatalogEntry } from '@jobs-uni/catalog'
import { locale, tr } from '@jobs-uni/shell'

export function displayTitle(name: string) {
  return translateCatalogText(name, locale.value).replace(/^[\p{Extended_Pictographic}\p{Emoji_Component}\s]+(?=\s)/u, '').trim()
}

export function openDemo(entry: CatalogEntry) {
  uni.navigateTo({
    url: '/pages/demo/index?id=' + encodeURIComponent(entry.id),
    fail: () => uni.showToast({ title: tr('打开失败'), icon: 'none' }),
  })
}

export function backToCatalog() {
  if (getCurrentPages().length > 1) {
    uni.navigateBack()
    return
  }
  uni.reLaunch({ url: '/pages/home/index' })
}

export function routeGlyph(entry: CatalogEntry) {
  const icon = entry.icon ?? ''
  if (/clock|timer|watch/i.test(icon)) return '◴'
  if (/db|server|stack|archive/i.test(icon)) return '▤'
  if (/lock|shield/i.test(icon)) return '◇'
  if (/phone|device/i.test(icon)) return '▯'
  if (/photo|camera/i.test(icon)) return '▣'
  if (/person|account/i.test(icon)) return '◎'
  if (/list|table/i.test(icon)) return '≡'
  return '⊞'
}

export function switchValue(event: unknown) {
  return (event as { detail?: { value?: boolean } }).detail?.value === true
}
