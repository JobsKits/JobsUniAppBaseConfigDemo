import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const ink = '#133347', teal = '#009985', mint = '#62e5c1', ice = '#afe4e6'
const white = '#f9fff7', orange = '#ff7548'
const names = [
  'advanced-list', 'catalog', 'demos', 'media-grid', 'media-source-sheet', 'shell',
  'barcode', 'text-archive', 'validation', 'storage', 'diagnostics', 'touch',
]
const instructions = {
  'zh-CN': '切换示例，点按或使用左右键',
  'zh-TW': '切換範例，點按或使用左右鍵',
  bo: 'དཔེ་མཚོན་བརྗེ་བར་མནན་པའམ་གཡོན་གཡས་མདའ་རྟགས་སྤྱོད།',
  en: 'Tap or use the left and right arrows to change the example',
  ja: 'タップまたは左右の矢印キーで例を切り替える',
  fr: 'Touchez ou utilisez les flèches gauche et droite pour changer d’exemple',
  es: 'Toca o usa las flechas izquierda y derecha para cambiar de ejemplo',
  de: 'Zum Wechseln tippen oder die linke und rechte Pfeiltaste drücken',
  ru: 'Нажмите или используйте стрелки влево и вправо, чтобы сменить пример',
  ko: '누르거나 좌우 화살표로 예제 전환',
}

// 各站仅模拟组件状态。投影图与三维模型共用一份几何描述，断网也无需加载贴图。
function example(key, step) {
  const parts = []
  function box(x, y, z, w, h, color, d = .18, angle = 0) {
    parts.push({ type: 'box', x, y, z, w, h, color, d, angle })
  }
  function dot(x, y, z, r, color, d = .14) {
    parts.push({ type: 'disc', x, y, z, w: 2 * r, h: 2 * r, color, d })
  }
  function line(x1, y1, x2, y2, z, color, width = .11) {
    box((x1 + x2) / 2, (y1 + y2) / 2, z, Math.hypot(x2 - x1, y2 - y1) + width,
      width, color, width, Math.atan2(y2 - y1, x2 - x1))
  }
  function label(value, x, y, z, h, color = ink) {
    const text = String(value)
    parts.push({ type: 'text', text, x, y, z, w: h * text.length * .68, h, color })
  }
  function board(w, h, color = white) {
    box(0, 0, -.2, w, h, ink, .48)
    box(0, 0, .12, w - .16, h - .16, color)
  }
  function picture(x, y, z, color) {
    box(x, y, z, 1.48, 1.22, color, .25)
    dot(x + .35, y + .25, z + .18, .14, orange)
    line(x - .51, y - .23, x - .13, y + .16, z + .19, white)
    line(x - .13, y + .16, x + .29, y - .23, z + .19, white)
  }
  function result(values) {
    return { parts, value: values[step], count: values.length }
  }

  switch (key) {
    case 'index': {
      dot(0, 0, -.18, 1.16, ink, .5)
      dot(0, 0, .14, 1.01, mint, .18)
      label(names.length, 0, 0, .26, .96)
      names.forEach((_, i) => {
        const t = i * 2 * Math.PI / names.length
        const x = 2.43 * Math.sin(t), y = 1.98 * Math.cos(t)
        const selected = i === step
        line(0, 0, x, y, -.28, selected ? orange : teal)
        box(x, y, 0, .77, .77, ink, .51, t)
        box(x, y, selected ? .58 : .28, .7, .7, selected ? orange : ice, selected ? .73 : .29, t)
        dot(x, y, selected ? .99 : .46, .15, selected ? white : teal)
      })
      return result(names.map(name => '@jobs-uni/' + name))
    }
    case 'advanced-list': {
      board(5.1, 4.14, ice)
      const grid = step === 1
      const ids = [[1, 2, 3, 4], [1, 2, 3, 4], [3, 1, 2, 4], [3, 1, 4]][step]
      ids.forEach((id, i) => {
        const x = grid ? (i % 2 ? 1.14 : -1.14) : 0
        const y = grid ? (i < 2 ? .92 : -.92) : 1.38 - i * .92
        const pinned = step >= 2 && id === 3
        const width = grid ? 2.11 : 4.48
        box(x, y, .32, width, grid ? 1.67 : .77, pinned ? ink : white)
        dot(x - width / 2 + .45, y, .47, .26, pinned ? orange : teal)
        label(id, x - width / 2 + .45, y, .56, .37, white)
        box(x + .18, y, .46, width - 1.72, .14, pinned ? mint : ink, .09)
        if (pinned) dot(x + 1.86, y, .46, .11, orange)
      })
      return result(['byEntries → [1,2,3,4]', 'byGrid(true)', 'byPinning(3, true)', 'byDeleting([2])'])
    }
    case 'catalog': {
      const routes = ['TimerDemoVC', 'UniStorageDemo', 'JobsMediaGridDemoVC']
      box(-1.92, 0, 0, 1.61, 1.68, ink, .55)
      for (const y of [-.37, 0, .37]) box(-1.92, y, .32, .94, .13, mint)
      routes.forEach((_, i) => {
        const y = (1 - i) * 1.56
        const selected = i === step
        line(-1.12, 0, .65, y, 0, selected ? orange : teal, .14)
        box(1.59, y, 0, 2.21, 1.16, selected ? teal : ink, .5)
        dot(.97, y, .29, .19, selected ? orange : mint)
        box(1.93, y, .29, .96, .17, white)
      })
      return result(routes.map(id => '→ ' + id))
    }
    case 'demos': {
      for (let i = 2; i >= 0; i--) {
        box((1 - i) * .62, (i - 1) * .45, -.5 * i, 4.16, 3.32, [ink, mint, teal][i], .39)
      }
      box(.62, -.69, .22, 3.8, 2.48, white)
      for (let i = 0; i < 3; i++) dot(-.98 + i * .35, .86, .21, .102, step === i ? orange : mint)
      if (step === 0) {
        dot(.62, -.69, .39, 1, teal)
        line(.62, -.69, .62, -.05, .53, white)
        line(.62, -.69, 1.17, -.91, .53, white)
        dot(.62, -.69, .61, .11, orange)
      } else if (step === 1) {
        for (const y of [0, -.68, -1.36]) box(.62, y, .42, 2.43, .45, y ? teal : orange)
      } else {
        for (let i = 0; i < 6; i++) box((i % 3) * 1.06 - .44, i < 3 ? -.16 : -1.22, .41, .92, .92, i ? teal : orange)
      }
      return result(['TimerDemoVC → timers', 'UniStorageDemo → storage', 'JobsMediaGridDemoVC → mediaGrid'])
    }
    case 'media-grid': {
      const moves = [0, 4, 8]
      const target = moves[step]
      const order = Array.from({ length: 9 }, (_, i) => i === 0 ? target + 1 : i === target ? 1 : i + 1)
      order.forEach((id, i) => {
        const x = (i % 3 - 1) * 1.74, y = (1 - Math.floor(i / 3)) * 1.47
        if (id === 1) {
          box(x, y, .28, 1.5, 1.24, orange, .62)
          line(x - .16, y - .26, x - .16, y + .26, .65, white)
          for (const side of [-1, 1]) line(x - .16, y + side * .26, x + .27, y, .65, white)
        } else picture(x, y, 0, id % 2 ? teal : ink)
      })
      return { parts, value: 'change [' + order.join(',') + ']', count: moves.length }
    }
    case 'media-source-sheet': {
      board(4.04, 4.4, ice)
      box(0, 1.77, .26, .85, .11, teal)
      for (let i = 0; i < 3; i++) {
        const y = 1 - i * 1.18, selected = i === step
        const z = selected ? .72 : .44
        box(0, y, .36, 3.35, 1, i === 2 ? orange : selected ? teal : white, selected ? .62 : .2)
        const color = i === 2 || selected ? white : ink
        if (!i) {
          line(-.41, y - .18, -.1, y + .14, z, color)
          line(-.1, y + .14, .24, y - .18, z, color)
          dot(.36, y + .16, z, .11, orange)
        } else if (i === 1) {
          box(0, y, z, 1, .57, color)
          dot(0, y, z + .08, .2, selected ? ink : white)
          box(-.24, y + .3, z, .25, .1, color)
        } else {
          for (const side of [-1, 1]) line(-.21, y + side * .21, .21, y - side * .21, z, color)
        }
      }
      return result(['choose("gallery")', 'choose("camera")', 'dismiss()'])
    }
    case 'shell': {
      const dark = step === 2
      board(4.26, 4.36, dark ? ink : white)
      dot(0, .59, .33, 1.15, dark ? ice : orange)
      if (dark) dot(.48, .93, .45, .91, ink)
      if (step === 0) parts.push({ type: 'half', x: 0, y: .59, z: .44, w: 2.29, h: 2.29, color: ink, d: .1 })
      box(0, -1.25, .33, 3.44, .82, dark ? teal : ice)
      for (const i of [0, 1, 2]) dot((i - 1) * 1.18, -1.25, .49, i === step ? .34 : .13, i === step ? orange : ink)
      return result(['theme = "system"', 'theme = "light"', 'theme = "dark"'])
    }
    case 'barcode': {
      // JsBarcode 3.12.3 的 CODE128 固定样本，按条空交替记录模宽。
      const codes = ['0426', '2026', '1207']
      const runs = ['2112321213223212213123112331112', '2112322212313212211422112331112', '2112321122321223123221122331112']
      board(5.98, 3.79)
      let x = -2.1375
      Array.from(runs[step], Number).forEach((n, i) => {
        const width = n * .075
        if (!(i % 2)) box(x + width / 2, .29, .31, width, 2.14, ink, .08)
        x += width
      })
      label(codes[step], 0, -1.27, .29, .61)
      return result(codes.map(value => 'encodeCode128("' + value + '")'))
    }
    case 'text-archive': {
      const packed = step === 1
      const n = packed ? 3 : 6
      for (let i = 0; i < n; i++) {
        const y = (i - (n - 1) / 2) * (packed ? .48 : .73)
        box(0, y, 0, packed ? 3 : 4.6, .5, i % 2 ? ink : teal, .7)
        for (const x of [-.93, 0, .93]) box(x, y, .38, .54, .13, mint, .08)
      }
      if (packed) {
        box(0, 0, .48, .68, 2.2, orange)
        label('Z', 0, 0, .61, .56, white)
      }
      return result(['"Jobs".repeat(24) → 96 B', 'compressString → 28 B', 'decompressString → 96 B'])
    }
    case 'validation': {
      const values = ['N8V4', '46A7', 'T3Q2']
      board(5.84, 2.86, ice)
      Array.from(values[step]).forEach((character, i) => {
        const x = (i - 1.5) * 1.33, y = i % 2 ? .18 : -.18
        box(x, y, .37, 1.13, 1.74, i === step ? orange : ink, .42, y)
        label(character, x, y, .65, 1.12, white)
      })
      return result(values.map(value => 'createCaptcha → "' + value + '"'))
    }
    case 'storage': {
      const rows = [[1], [1, 2], [2], []][step]
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * 1.19
        box(0, y, 0, 4.32, 1, rows[i] ? teal : ink, 1.12)
        dot(-1.58, y, .58, .16, rows[i] ? orange : ice)
        if (rows[i]) label('id ' + rows[i], .13, y, .62, .61, white)
        else box(.12, y, .58, 1.14, .1, ice)
      }
      return result(['list() → [1]', 'insert → [1,2]', 'remove("1") → [2]', 'clear() → []'])
    }
    case 'diagnostics': {
      board(5.18, 4.02, ink)
      const kinds = [['error'], ['rejection', 'error'], []][step]
      for (let i = 0; i < 3; i++) {
        const y = (1 - i) * 1.13
        box(0, y, .29, 4.63, .91, kinds[i] ? white : teal)
        if (kinds[i]) {
          dot(-1.86, y, .42, .29, kinds[i] === 'error' ? orange : ink)
          label('!', -1.86, y, .55, .46, white)
          label(kinds[i], .35, y, .41, .48)
        } else box(0, y, .39, 1.18, .09, mint)
      }
      return result(['saveDiagnostic("error", …)', 'saveDiagnostic("rejection", …)', 'clearDiagnostics() → true'])
    }
    case 'touch': {
      board(5.28, 4.04, ink)
      const polygon = [[-1.77, -1.13], [1.66, -1.33], [.82, 1.35], [-1.24, .72]]
      polygon.forEach(([x, y], i) => {
        const [tx, ty] = polygon[(i + 1) % polygon.length]
        line(x, y, tx, ty, .32, teal)
        dot(x, y, .39, .17, mint)
      })
      const [x, y] = [[0, 0], [1.78, .83], [-.73, -.59]][step]
      for (const side of [-1, 1]) {
        line(x, y, x + side * .45, y, .43, white)
        line(x, y, x, y + side * .45, .43, white)
      }
      dot(x, y, .56, .23, step === 1 ? orange : mint)
      return result(['(0, 0) → true', '(1.78, 0.83) → false', '(-0.73, -0.59) → true'])
    }
    default:
      throw new Error('Unknown scene ' + key)
  }
}

function lettering(context, part) {
  context.fillStyle = part.color
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.font = '700 90px ui-monospace, Menlo, monospace'
  context.fillText(part.text, 0, 4)
}

function modelMesh(part) {
  const { x, y, z, w, h, color, d, type } = part
  let geometry, material
  if (type === 'text') {
    const canvas = document.createElement('canvas')
    canvas.width = Math.ceil(100 * w / h)
    canvas.height = 100
    const context = canvas.getContext('2d')
    context.translate(canvas.width / 2, 50)
    lettering(context, part)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    material = new THREE.MeshBasicMaterial({ map, transparent: true })
    geometry = new THREE.PlaneGeometry(w, h)
  } else {
    material = new THREE.MeshStandardMaterial({ color, roughness: .59, metalness: .09 })
    if (type === 'box') {
      geometry = new RoundedBoxGeometry(w, h, d, 2, Math.min(.14, w / 3, h / 3, d / 2))
    } else {
      const arc = type === 'half' ? Math.PI : 2 * Math.PI
      geometry = new THREE.CylinderGeometry(w / 2, w / 2, d, 52, 1, false, Math.PI, arc)
      geometry.rotateX(Math.PI / 2)
    }
  }
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(x, y, z)
  mesh.rotation.z = part.angle || 0
  return mesh
}

function disposeModel(group) {
  for (const mesh of group.children) {
    mesh.geometry.dispose()
    mesh.material.map?.dispose()
    mesh.material.dispose()
  }
  group.clear()
}

// WebGL 不可用时重绘正投影，保留同一份交互结果和键盘操作。
function project(canvas, parts) {
  const ctx = canvas.getContext('2d')
  const { width, height } = canvas
  const scale = Math.min(width / 6.6, height / 5.35)
  ctx.clearRect(0, 0, width, height)
  for (const part of [...parts].sort((a, b) => a.z - b.z)) {
    const { x, y, w, h, color, type } = part
    ctx.save()
    ctx.translate(width / 2 + x * scale, height / 2 - y * scale)
    ctx.scale(scale, scale)
    ctx.rotate(-(part.angle || 0))
    ctx.fillStyle = color
    if (type === 'text') {
      ctx.scale(h / 100, h / 100)
      lettering(ctx, part)
    } else {
      ctx.beginPath()
      if (type === 'box') ctx.roundRect(-w / 2, -h / 2, w, h, Math.min(w / 3, h / 3, .13))
      else ctx.arc(0, 0, w / 2, Math.PI / 2, type === 'half' ? 1.5 * Math.PI : 2.5 * Math.PI)
      ctx.fill()
    }
    ctx.restore()
  }
}

const mounts = new WeakMap()

export function mountScene(container, key, lang) {
  const previous = mounts.get(container)
  if (previous && previous.button.parentElement === container && previous.button.dataset.scene === key) {
    previous.translate(lang)
    return previous.dispose
  }
  previous?.dispose()
  const button = document.createElement('button')
  const canvas = document.createElement('canvas')
  const poster = document.createElement('canvas')
  const output = document.createElement('output')
  const controller = new AbortController()
  const { signal } = controller
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  button.type = 'button'
  button.dataset.scene = key
  button.title = instructions[lang] || instructions.en
  button.style.cssText = 'display:grid;grid-template-rows:minmax(0,1fr) auto;align-items:stretch;justify-items:stretch;width:100%;height:100%;min-width:0;padding:0;border:none;background:none;color:inherit;cursor:pointer;touch-action:pan-y pinch-zoom;user-select:none'
  output.dataset.result = ''
  output.setAttribute('aria-live', 'polite')
  output.style.cssText = 'display:block;padding:.25em 0;text-align:center;overflow-wrap:anywhere;font:600 .875rem/1.4 ui-monospace,Menlo,monospace'
  for (const layer of [canvas, poster]) {
    layer.style.cssText = 'display:block;width:100%;height:100%;min-height:0;min-width:0;filter:drop-shadow(0 8px 7px rgba(8,53,65,.15))'
    layer.setAttribute('aria-hidden', 'true')
  }
  button.append(canvas, output)
  container.replaceChildren(button)

  const scene = new THREE.Scene()
  const model = new THREE.Group()
  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, .1, 30)
  camera.position.z = 10
  const light = new THREE.DirectionalLight(0xfff3da, 2.35)
  light.position.set(-3, 5, 6)
  scene.add(model, light, new THREE.HemisphereLight(0xffffff, 0x8eb7d6, 1.98))
  let renderer
  try {
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (context) renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true })
  } catch {
    // 浏览器可能提供 WebGL 接口，但拒绝分配上下文。
  }
  let visible = true, frame = 0, state = 0, tilt = 0
  let current = example(key, state)
  let pointer, suppressClick = false

  function draw() {
    cancelAnimationFrame(frame)
    if (!visible || document.hidden) return
    if (poster.parentNode) {
      project(poster, current.parts)
      return
    }
    model.rotation.set(-.32, -.32 + tilt, .055)
    renderer.render(scene, camera)
  }

  function settle() {
    const start = performance.now(), from = tilt
    function tick(now) {
      const progress = Math.min(1, Math.max(0, now - start) / 240)
      tilt = reduced.matches ? 0 : from * (1 - progress) ** 3
      draw()
      if (tilt && visible && !document.hidden && !poster.parentNode) frame = requestAnimationFrame(tick)
    }
    tick(start)
  }

  function resize() {
    const layer = button.firstElementChild
    const { clientWidth: width, clientHeight: height } = layer
    if (!width || !height) return
    const ratio = Math.min(devicePixelRatio || 1, 2)
    if (layer === poster) {
      poster.width = width * ratio
      poster.height = height * ratio
    } else {
      renderer.setSize(width * ratio, height * ratio, false)
      const scale = Math.min(width / 6.8, height / 5.6)
      camera.left = -width / scale / 2
      camera.right = -camera.left
      camera.bottom = -height / scale / 2
      camera.top = -camera.bottom
      camera.updateProjectionMatrix()
    }
    tilt = 0
    draw()
  }

  function change(delta) {
    state = (state + current.count + delta) % current.count
    current = example(key, state)
    button.dataset.state = String(state)
    button.setAttribute('aria-label', button.title + ' · ' + current.value)
    output.value = current.value
    disposeModel(model)
    if (renderer) model.add(...current.parts.map(modelMesh))
    if (delta) {
      tilt ||= delta * .26
      settle()
    }
  }

  const sizeObserver = new ResizeObserver(resize)
  function show(layer) {
    sizeObserver.disconnect()
    button.firstElementChild.replaceWith(layer)
    button.dataset.renderer = layer === canvas ? 'webgl' : 'fallback'
    sizeObserver.observe(layer)
    resize()
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    show(poster)
  }, { signal })
  canvas.addEventListener('webglcontextrestored', () => show(canvas), { signal })
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    resize()
  })
  visibility.observe(button)
  document.addEventListener('visibilitychange', resize, { signal })
  reduced.addEventListener('change', resize, { signal })

  button.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    change(event.key === 'ArrowLeft' ? -1 : 1)
  }, { signal })
  button.addEventListener('click', event => {
    if (!suppressClick || !event.detail) change(1)
    suppressClick = false
  }, { signal })
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick = false
    pointer = { id: event.pointerId, x: event.clientX }
    button.setPointerCapture(event.pointerId)
  }, { signal })
  button.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId || reduced.matches) return
    tilt = THREE.MathUtils.clamp((event.clientX - pointer.x) / 160, -.44, .44)
    draw()
  }, { signal })
  button.addEventListener('pointerup', event => {
    if (pointer?.id !== event.pointerId) return
    const dx = event.clientX - pointer.x
    pointer = undefined
    suppressClick = Math.abs(dx) >= 22
    if (suppressClick) change(dx < 0 ? 1 : -1)
    else settle()
  }, { signal })
  button.addEventListener('lostpointercapture', event => {
    if (pointer?.id !== event.pointerId) return
    pointer = undefined
    settle()
  }, { signal })

  change(0)
  show(renderer ? canvas : poster)
  function dispose() {
    if (signal.aborted) return
    controller.abort()
    cancelAnimationFrame(frame)
    visibility.disconnect()
    sizeObserver.disconnect()
    disposeModel(model)
    renderer?.dispose()
    renderer?.forceContextLoss()
    button.remove()
    mounts.delete(container)
  }
  function translate(language) {
    button.title = instructions[language] || instructions.en
    button.setAttribute('aria-label', button.title + ' · ' + current.value)
  }
  mounts.set(container, { button, translate, dispose })
  return dispose
}
