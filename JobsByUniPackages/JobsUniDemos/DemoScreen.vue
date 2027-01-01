<script setup lang="ts">
import { computed } from 'vue';
import { tr } from '@jobs-uni/shell';
import type { CatalogEntry } from '@jobs-uni/catalog';
import BarcodeDemo from './src/Sections/utilities/BarcodeDemo.vue';
import BusinessLab from './src/Sections/shared/BusinessLab.vue';
import EngineBridge from './src/Sections/micro-apps/EngineBridge.vue';
import ContainerLab from './src/Sections/micro-apps/ContainerLab.vue';
import NetworkLab from './src/Sections/networking/NetworkLab.vue';
import RemoteKits from './src/Sections/networking/RemoteKits.vue';
import ToolsLab from './src/Sections/utilities/ToolsLab.vue';
import UtilityExamples from './src/Sections/shared/UtilityExamples.vue';
import Controls from './src/Sections/shared/Controls.vue';
import MoreControls from './src/Sections/shared/MoreControls.vue';
import MediaGridDemo from './src/Sections/basic-navigation/MediaGridDemo.vue';
import InputLabs from './src/Sections/shared/InputLabs.vue';
import MobileDB from './src/Sections/database/MobileDB.vue';
import StorageLab from './src/Sections/database/StorageLab.vue';
import Timers from './src/Sections/timers/Timers.vue';
import TimingGames from './src/Sections/shared/TimingGames.vue';
import { demoRoutes, supportsDemo } from './src';

const props = defineProps<{ entry: CatalogEntry }>();
const kind = computed(() => supportsDemo(props.entry.id) ? demoRoutes[props.entry.id] : undefined);
</script>

<template>
  <Timers v-if="kind === 'timers'" :key="entry.id" :id="entry.id" />
  <TimingGames v-else-if="kind === 'timingGames'" :key="entry.id" :id="entry.id" />
  <RemoteKits v-else-if="kind === 'remoteKits'" />
  <MobileDB v-else-if="kind === 'mobileDB'" />
  <StorageLab v-else-if="kind === 'storage'" :key="entry.id" :id="entry.id" />
  <InputLabs v-else-if="kind === 'input'" :key="entry.id" :id="entry.id" />
  <BusinessLab v-else-if="kind === 'business'" :key="entry.id" :id="entry.id" />
  <EngineBridge v-else-if="kind === 'engineBridge'" :key="entry.id" :id="entry.id" />
  <ContainerLab v-else-if="kind === 'containers'" :key="entry.id" :id="entry.id" />
  <NetworkLab v-else-if="kind === 'network'" :key="entry.id" :id="entry.id" />
  <ToolsLab v-else-if="kind === 'tools'" :key="entry.id" :id="entry.id" />
  <UtilityExamples v-else-if="kind === 'examples'" :key="entry.id" :id="entry.id" />
  <BarcodeDemo v-else-if="kind === 'barcode'" />
  <Controls v-else-if="kind === 'controls'" :key="entry.id" :id="entry.id" />
  <MoreControls v-else-if="kind === 'moreControls'" :key="entry.id" :id="entry.id" />
  <MediaGridDemo v-else-if="kind === 'mediaGrid'" :key="entry.id" :id="entry.id" />
  <view v-else class="missing-demo">
    <text>{{ tr('此 Demo 待移植') }}</text>
    <text class="source">{{ entry.swiftType || entry.id }}</text>
  </view>
</template>

<style scoped>
.missing-demo { display: flex; flex-direction: column; gap: 8px; align-items: center; text-align: center; padding: 70px 20px; color: var(--text, #17181b); font-size: 18px; }
.source { color: var(--muted, #585b65); font-size: 13px; overflow-wrap: anywhere; }
</style>
