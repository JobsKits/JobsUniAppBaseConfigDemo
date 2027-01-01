<script lang="ts">
import { computed, defineComponent, ref } from 'vue';
import { locale, scheme } from '@jobs-uni/shell';
import { bridgeRequestId } from './bridge-protocol';
import labels from './labels.json';

export default defineComponent({
  props: { id: { type: String, required: true } },
  setup(props) {
    const engine = props.id === 'UnityDemoVC' ? 'unity' : 'flutter';
    const config = computed(() => ({ engine, locale: locale.value, scheme: scheme.value }));
    const count = ref(0);
    const packet = ref('');
    const dictionary: Record<string, Record<string, string>> = labels;
    const hint = computed(() => dictionary[locale.value]?.['仅演练消息。连接引擎请使用 H5 或 App。']
      ?? '仅演练消息。连接引擎请使用 H5 或 App。');
    function rehearse() {
      const message = `jobs:${count.value + 1}:${engine}:click`;
      const id = bridgeRequestId(message);
      if (id) packet.value = `→ ${message}\n← jobs:ack:${id}:${++count.value}`;
    }
    return { config, hint, rehearse, packet, count };
  },
});
</script>

<template>
  <!-- #ifdef H5 || APP-PLUS -->
  <!-- @vue-expect-error embed 由 uni-app 编译器注入视图层 -->
  <view class="engine-bridge" :config="config" :change:config="embed.update"></view>
  <!-- #endif -->
  <!-- #ifndef H5 || APP-PLUS -->
  <view class="lab-panel">
    <text>{{ hint }}</text>
    <button @click="rehearse">{{ config.engine }} · +1</button>
    <text>{{ packet }}</text>
  </view>
  <!-- #endif -->
</template>

<!-- #ifdef H5 || APP-PLUS -->
<script module="embed" lang="renderjs">
import { bridgeRequestId } from './bridge-protocol';

export default {
  methods: {
    update(config) {
      if (!config) return;
      const host = this.$el;
      const page = new URL('./static/jobs-bridge.html', document.baseURI);
      page.hash = config.engine;
      const target = page.origin === 'null' ? '*' : page.origin;
      const appearance = () => host.querySelector('iframe')?.contentWindow?.postMessage(
        'jobs:appearance:' + config.locale + ':' + config.scheme, target,
      );
      const current = host.querySelector('iframe');
      if (current) {
        current.onload = appearance;
        appearance();
        return;
      }
      const frame = document.createElement('iframe');
      frame.src = page.href;
      frame.title = config.engine === 'unity' ? 'Unity WebGL' : 'Flutter Web';
      frame.style.cssText = 'display:block;width:100%;height:100%;border:0';
      frame.onload = appearance;
      let count = 0;
      const receive = event => {
        const child = frame.contentWindow;
        if (!child || event.source !== child || event.origin !== page.origin) return;
        const id = bridgeRequestId(event.data);
        if (id) child.postMessage('jobs:ack:' + id + ':' + (++count), target);
      };
      window.addEventListener('message', receive);
      host.appendChild(frame);
      // App 的 renderjs 不提供卸载钩子，离开页面时按容器的实际生命周期解除监听。
      const observer = new MutationObserver(() => {
        if (host.isConnected) return;
        observer.disconnect();
        window.removeEventListener('message', receive);
        frame.onload = null;
      });
      observer.observe(document.body, { childList: true, subtree: true });
    },
  },
};
</script>
<!-- #endif -->

<style scoped>
.engine-bridge { display: block; width: 100%; height: 76vh; min-height: 420px; }
</style>
