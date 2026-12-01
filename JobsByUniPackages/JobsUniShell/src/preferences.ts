import { computed, reactive, ref } from 'vue'
import { canonicalCatalogId } from '@jobs-uni/catalog'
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

const light = {
  '--bg': '#FFFFFF',
  '--surface': '#F2F2F7',
  '--text': '#151518',
  '--muted': '#5D6068',
  '--border': '#D5D6DB',
  '--accent': '#0069D9',
  '--accent-text': '#FFFFFF',
  '--danger': '#B82432',
  '--success': '#126834',
  '--raised': '#FFFFFF',
  '--overlay': '#00000070',
  '--highlight': '#975600',
}

const dark = {
  '--bg': '#101114',
  '--surface': '#191B20',
  '--text': '#F5F5F7',
  '--muted': '#B0B4BF',
  '--border': '#3C4049',
  '--accent': '#67ADFF',
  '--accent-text': '#101114',
  '--danger': '#FF7C86',
  '--success': '#82D89A',
  '--raised': '#24262D',
  '--overlay': '#00000095',
  '--highlight': '#535762',
}

export const scheme = computed(() => prefs.theme === 'dark' || (prefs.theme === 'system' && systemDark.value) ? 'dark' : 'light')
export const shellStyle = computed(() => scheme.value === 'dark' ? dark : light)
export const locale = computed(() => prefs.language === 'system' ? systemLanguage.value : prefs.language)

export function tr(key: string) {
  return appTranslations[locale.value]?.[key] ?? key
}

function matchLocale(tag: string): ActualLanguage {
  const normalized = tag.toLowerCase().replace(/_/g, '-')
  const code = normalized.split('-')[0]
  if (code === 'zh') return /hant|-(tw|hk|mo)(-|$)/.test(normalized) ? 'zh-Hant' : 'zh-Hans'
  if (code === 'fil') return 'tl'
  const language = languages.find(([id]) => id === code && id !== 'system')
  return language && language[0] !== 'system' ? language[0] : 'en'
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
  getAppBaseInfo?: () => { theme?: string; language?: string }
  onThemeChange?: (change: (event: { theme: string }) => void) => void
  getLocale?: () => string
}

export function refreshSystemAppearance() {
  const platform = uni as typeof uni & ThemeRuntime
  const appearance = platform.getAppBaseInfo?.()
  systemDark.value = appearance?.theme === 'dark'
  systemLanguage.value = matchLocale(appearance?.language || platform.getLocale?.() || 'zh-Hans')
  // #ifdef H5
  if (typeof window !== 'undefined') {
    systemDark.value = window.matchMedia('(prefers-color-scheme: dark)').matches
    systemLanguage.value = matchLocale(window.navigator.language)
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
  platform.onThemeChange?.(({ theme }) => {
    systemDark.value = theme === 'dark'
  })
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', refreshSystemAppearance)
    window.addEventListener('languagechange', refreshSystemAppearance)
  }
  // #endif
}
