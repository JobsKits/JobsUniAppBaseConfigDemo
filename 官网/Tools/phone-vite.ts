import config from '../../vite.config.ts'

// 通过宿主已有的导航和偏好接口控制嵌入实例。不改生产入口。
const phone = `
  onLaunch(() => {
    const report = () => {
      const params = new URLSearchParams(location.hash.split('?')[1])
      window.phoneRoute(params.get('id') || '')
    }
    window.addEventListener('hashchange', report)
    window.addEventListener('phoneNavigation', report)
    window.connectPhone({
      update(change) {
        if (change.language) setPreference('language', change.language)
        if (change.theme) setPreference('theme', change.theme)
      },
      open(id) {
        if (!id) {
          if (getCurrentPages().length > 1) uni.navigateBack({delta:getCurrentPages().length-1})
          else window.dispatchEvent(new Event('phoneHome'))
          return
        }
        const url = '/pages/demo/index?id=' + encodeURIComponent(id)
        if (getCurrentPages().length > 1) uni.redirectTo({url})
        else uni.navigateTo({url})
      },
      back() {
        if (getCurrentPages().length > 1) uni.navigateBack()
        else window.dispatchEvent(new Event('phoneHome'))
      }
    })
  })
`
const bridge = {
  name:'jobs-site-phone',
  enforce: 'pre',
  transform(source, id) {
    // Chrome 为 file:// 发送方报告的 MessageEvent.origin 是字符串 null。
    if (id.endsWith('/micro-apps/container-labs.js') || id.endsWith('/micro-apps/ContainerLab.vue') || id.endsWith('/networking/RemoteKits.vue')) {
      return source.replaceAll("set('host', location.origin)", "set('host', location.protocol === 'file:' ? 'null' : location.origin)")
        .replace("encodeURIComponent(location.origin)", "encodeURIComponent(location.protocol === 'file:' ? 'null' : location.origin)")
    }
    if (id.endsWith('/Sections/database/MobileDB.ts')) {
      return source.replace('loadDemo()', 'window.phoneLoadDemo(loadDemo)')
    }
    if (id.endsWith('/Sections/shared/Controls.vue')) {
      return source.replace(/https:\/\/picsum\.photos\/id\/(1039|1063|1043)\/600\/380/g,
        (_,code) => './assets/avatar-0' + (1 + ['1039','1063','1043'].indexOf(code)) + '.png')
    }
    if (id.endsWith('/src/pages/home/index.vue')) return source.replace('</script>', `
      const phoneHome = () => {
        drawer.value = false
        menu.value = false
        finishSplash()
      }
      onLoad(() => window.addEventListener('phoneHome', phoneHome))
      onUnload(() => window.removeEventListener('phoneHome', phoneHome))
      </script>`).replace('if (prefs.showSplash)', 'if (prefs.showSplash && !window.connectPhone)')
    if (id.endsWith('/src/App.vue')) return source
      .replace('import { initializePreferences,', 'import { setPreference, initializePreferences,')
      .replace('</script>', phone + '</script>')
  }
}

export default {
  ...config,
  plugins: [bridge, ...config.plugins],
  build: {
    modulePreload: false,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        format: 'iife', inlineDynamicImports: true,
        entryFileNames: 'runtime.js',
        assetFileNames: 'assets/[name][extname]'
      }
    }
  }
}
