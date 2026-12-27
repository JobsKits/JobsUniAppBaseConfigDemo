import { darkColors, lightColors } from './theme-colors'
import { computed, reactive, ref } from 'vue'
import { canonicalCatalogId, resolveLanguage } from '@jobs-uni/catalog'
import translations from './translations.json'

export const languages = [
  ['system', '🌐', '跟随系统'],
  ['zh-Hans', '🇨🇳', '简体中文'],
  ['zh-Hant', '🇨🇳', '繁體中文'],
  ['bo', '🇨🇳', 'བོད་ཡིག'],
  ['en', '🇺🇸', 'English'],
  ['ja', '🇯🇵', '日本語'],
  ['fr', '🇫🇷', 'Français'],
  ['es', '🇪🇸', 'Español'],
  ['de', '🇩🇪', 'Deutsch'],
  ['ru', '🇷🇺', 'Русский'],
  ['ko', '🇰🇷', '한국어'],
  ['tl', '🇵🇭', 'Tagalog'],
] as const

export const themeModes = [
  ['system', '◐', '跟随系统'],
  ['light', '☀', '白天'],
  ['dark', '◑', '黑夜'],
] as const

export const rowTextModes = ['一般模式', '省略号模式', '缩小字体模式', '连续跑马灯', '左右来回滚动'] as const
export type Theme = typeof themeModes[number][0]
export type Language = typeof languages[number][0]
type ActualLanguage = Exclude<Language, 'system'>
type RowTextMode = typeof rowTextModes[number]

type Preferences = {
  theme: Theme
  language: Language
  order: string[]
  pinned: string[]
  recent: string[]
  history: string[]
  installDate: number
  showClock: boolean
  collapseOnReturn: boolean
  returnToTop: boolean
  showSplash: boolean
  worldClock24Hour: boolean
  drawerMode: 'following' | 'overlay'
  rowTextMode: RowTextMode
}

export const prefs = reactive<Preferences>({
  theme: 'system',
  language: 'system',
  order: [],
  pinned: [],
  recent: [],
  history: [],
  installDate: 0,
  showClock: true,
  collapseOnReturn: true,
  returnToTop: true,
  showSplash: true,
  worldClock24Hour: true,
  drawerMode: 'following',
  rowTextMode: '连续跑马灯',
})

const preferenceKey = 'jobs.uni.shell.prefs.v1'
const systemDark = ref(false)
const systemLanguage = ref<ActualLanguage>('zh-Hans')
const appTranslations: Partial<Record<ActualLanguage, Record<string, string>>> = translations
let initialized = false

export const scheme = computed(() => prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark.value) ? 'dark' : 'light')
export const shellStyle = computed(() => scheme.value === 'dark' ? darkColors : lightColors)
export const locale = computed(() => prefs.language === 'system' ? systemLanguage.value : prefs.language)

export function tr(key: string) {
  const messages = appTranslations[locale.value]
  return messages && Object.prototype.hasOwnProperty.call(messages, key) ? messages[key] : key
}

function savePreferences() {
  try {
    uni.setStorageSync(preferenceKey, { ...prefs })
  } catch {
    uni.showToast({ title: tr('设置保存失败'), icon: 'none' })
  }
}

export function setPreference<K extends keyof Preferences>(key: K, value: Preferences[K]) {
  prefs[key] = value
  savePreferences()
}

export function rememberVisit(id: string) {
  const canonicalId = canonicalCatalogId(id)
  setPreference('recent', [canonicalId, ...prefs.recent.filter((entry) => entry !== canonicalId)].slice(0, 25))
}

export function rememberSearch(term: string) {
  const query = term.trim()
  if (!query) return
  setPreference('history', [query, ...prefs.history.filter((item) => item !== query)].slice(0, 16))
}

type ThemeRuntime = {
  getAppBaseInfo?: () => { theme?: string; hostTheme?: string; language?: string }
  onThemeChange?: (change: (event: { theme: string }) => void) => void
  getLocale?: () => string
}

export function refreshSystemAppearance() {
  const platform = uni as typeof uni & ThemeRuntime
  const appearance = platform.getAppBaseInfo?.()
  // 微信提供 theme，App 通过 hostTheme 提供宿主外观。缺席时保留最近一次系统通知。
  const nativeTheme = appearance?.theme || appearance?.hostTheme
  if (nativeTheme === 'light' || nativeTheme === 'dark') systemDark.value = nativeTheme === 'dark'
  systemLanguage.value = resolveLanguage(appearance?.language, platform.getLocale?.())
  // #ifdef H5
  if (typeof window !== 'undefined') {
    systemDark.value = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    systemLanguage.value = resolveLanguage(...(window.navigator.languages ?? []), window.navigator.language)
  }
  // #endif
}

export function initializePreferences() {
  if (initialized) {
    refreshSystemAppearance()
    return
  }
  initialized = true
  try {
    const raw: unknown = uni.getStorageSync(preferenceKey)
    if (typeof raw === 'object' && raw !== null) {
      const stored = raw as Partial<Preferences>
      for (const key of ['order', 'pinned', 'recent', 'history'] as const) {
        const values = stored[key]
        if (!Array.isArray(values)) continue
        const strings = values.filter((item) => typeof item === 'string')
        prefs[key] = key === 'pinned' || key === 'recent' ? [...new Set(strings.map(canonicalCatalogId))] : strings
      }
      for (const key of ['showClock', 'collapseOnReturn', 'returnToTop', 'showSplash', 'worldClock24Hour'] as const) {
        const value = stored[key]
        if (typeof value === 'boolean') prefs[key] = value
      }
      if (stored.theme && themeModes.some(([value]) => value === stored.theme)) prefs.theme = stored.theme
      if (stored.language && languages.some(([value]) => value === stored.language)) prefs.language = stored.language
      if (stored.rowTextMode && rowTextModes.includes(stored.rowTextMode)) prefs.rowTextMode = stored.rowTextMode
      if (stored.drawerMode === 'following' || stored.drawerMode === 'overlay') prefs.drawerMode = stored.drawerMode
      if (typeof stored.installDate === 'number' && Number.isFinite(stored.installDate)) prefs.installDate = stored.installDate
    }
  } catch {
    // A failed read keeps the defaults usable.
  }
  if (!prefs.installDate) setPreference('installDate', Date.now())
  refreshSystemAppearance()
  const platform = uni as typeof uni & ThemeRuntime
  // #ifndef H5
  platform.onLocaleChange?.(({ locale: tag }) => {
    systemLanguage.value = resolveLanguage(tag, platform.getAppBaseInfo?.().language, platform.getLocale?.())
  })
  // #endif
  platform.onThemeChange?.(({ theme }) => {
    systemDark.value = theme === 'dark'
  })
  // #ifdef H5
  if (typeof window !== 'undefined') {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)')
    if (media?.addEventListener) media.addEventListener('change', refreshSystemAppearance)
    else media?.addListener(refreshSystemAppearance)
    window.addEventListener('languagechange', refreshSystemAppearance)
  }
  // #endif
}
