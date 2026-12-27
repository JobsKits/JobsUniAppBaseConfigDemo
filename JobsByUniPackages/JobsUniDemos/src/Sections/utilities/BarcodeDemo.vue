<script setup lang="ts">
import { labText as t } from '../labText';
import { getCurrentInstance, nextTick, onMounted, ref } from 'vue';
import { encodeCode128, encodeQRCode } from '@jobs-uni/barcode';

const component = getCurrentInstance()?.proxy;
const content = {
  plain: 'https://jobs.dev/hello',
  logo: 'https://www.google.com',
  barcode: 'JOBS-2025-10-18',
};
const errorText = ref('');
const qrSize = 180;
const barWidth = 260;
const barHeight = 100;

function renderQR(id: string, value: string, correction: 'M' | 'H') {
  const matrix = encodeQRCode(value, correction);
  const modules = matrix.length;
  const unit = Math.floor(qrSize / (modules + 8));
  const offset = Math.floor((qrSize - unit * modules) / 2);
  const context = uni.createCanvasContext(id, component);
  context.setFillStyle('#ffffff');
  context.fillRect(0, 0, qrSize, qrSize);
  context.setFillStyle('#000000');
  for (let row = 0; row < modules; row += 1) {
    for (let column = 0; column < modules; column += 1) {
      if (matrix[row][column]) context.fillRect(offset + column * unit, offset + row * unit, unit, unit);
    }
  }
  context.draw();
}

function renderBarcode() {
  const bits = encodeCode128(content.barcode);
  // 逐条取整会改变条空比例，统一用整数码元，两侧各留至少十个码元。
  const unit = Math.floor(barWidth / (bits.length + 20));
  if (unit < 1) throw new Error('画布宽度不足以绘制条形码');
  const offset = Math.floor((barWidth - bits.length * unit) / 2);
  const context = uni.createCanvasContext('jobs-uni-barcode', component);
  context.setFillStyle('#ffffff');
  context.fillRect(0, 0, barWidth, barHeight);
  context.setFillStyle('#000000');
  for (let index = 0; index < bits.length; index += 1) {
    if (bits[index] !== '1') continue;
    context.fillRect(offset + index * unit, 6, unit, 72);
  }
  context.setFontSize(13);
  context.setTextAlign('center');
  context.fillText(content.barcode, barWidth / 2, 94);
  context.draw();
}

onMounted(async () => {
  await nextTick();
  try {
    renderQR('jobs-uni-qr', content.plain, 'M');
    renderQR('jobs-uni-logo-qr', content.logo, 'H');
    renderBarcode();
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : String(error);
  }
});

function copy(value: string) {
  uni.setClipboardData({
    data: value,
    fail: () => { errorText.value = '剪贴板暂不可用'; },
  });
}
</script>

<template>
  <view class="lab barcode-lab">
    <text v-if="errorText" class="lab-error">{{ t(errorText) }}</text>
    <view class="lab-card symbol-card">
      <view class="symbol" role="button" tabindex="0" :aria-label="t('复制二维码内容')" @tap="copy(content.plain)" @keydown.enter="copy(content.plain)">
        <canvas id="jobs-uni-qr" canvas-id="jobs-uni-qr" class="qr" />
      </view>
      <text>{{ content.plain }}</text>
    </view>
    <view class="lab-card symbol-card">
      <view class="symbol" role="button" tabindex="0" :aria-label="t('复制带 Logo 的二维码内容')" @tap="copy(content.logo)" @keydown.enter="copy(content.logo)">
        <canvas id="jobs-uni-logo-qr" canvas-id="jobs-uni-logo-qr" class="qr" />
        <image class="logo" src="/static/jobs.png" mode="aspectFit" />
      </view>
      <text>{{ t('带中心 Logo 的二维码') }}</text>
    </view>
    <view class="lab-card symbol-card">
      <view class="symbol" role="button" tabindex="0" :aria-label="t('复制条形码内容')" @tap="copy(content.barcode)" @keydown.enter="copy(content.barcode)">
        <canvas id="jobs-uni-barcode" canvas-id="jobs-uni-barcode" class="barcode" />
      </view>
      <text>{{ t('Code128 条形码') }}</text>
    </view>
  </view>
</template>

<style src="../../lab.css"></style>
<style scoped>
.symbol-card { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.symbol { position: relative; background: #fff; border-radius: 6px; cursor: pointer; }
.qr { width: 180px; height: 180px; }
.barcode { width: 260px; height: 100px; }
.logo {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 29px;
  height: 29px;
  padding: 3px;
  border-radius: 6px;
  background: #fff;
  transform: translate(-50%, -50%);
  pointer-events: none;
}
</style>
