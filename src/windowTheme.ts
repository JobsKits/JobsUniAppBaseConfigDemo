import { onReady, onShow } from '@dcloudio/uni-app'
import { scheme, shellStyle } from '@jobs-uni/shell'

// 自定义导航之外的状态栏、回弹区域由当前原生窗口绘制。
export function syncWindowTheme() {
  // #ifndef H5
  const pages = getCurrentPages()
  const current = pages[pages.length - 1]
  if (!current) return
  const dark = scheme.value === 'dark'
  const backgroundColor = shellStyle.value['--bg']
  uni.setNavigationBarColor({
    frontColor: dark ? '#ffffff' : '#000000',
    backgroundColor,
    animation: { duration: 0, timingFunc: 'linear' },
  })
  // #ifdef MP-WEIXIN
  uni.setBackgroundColor({ backgroundColor, backgroundColorTop: backgroundColor, backgroundColorBottom: backgroundColor })
  uni.setBackgroundTextStyle({ textStyle: dark ? 'light' : 'dark' })
  // #endif
  // #ifdef APP-PLUS
  plus.navigator.setStatusBarBackground(backgroundColor)
  current.$getAppWebview?.()?.setStyle({ background: backgroundColor })
  // #endif
  // #endif
}

export function useWindowTheme() {
  // #ifndef H5
  onReady(syncWindowTheme)
  onShow(syncWindowTheme)
  // #endif
}
