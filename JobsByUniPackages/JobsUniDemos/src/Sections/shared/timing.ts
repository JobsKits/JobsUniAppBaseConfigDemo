import { bt } from './business';
import { onUnmounted, ref } from 'vue';

export const heartbeatTag = 'jobs.demo.heartbeat';
export const burstTag = 'jobs.demo.burst';

export function useTaskSchedule() {
  const heartbeat = ref('暂停');
  const heartbeatCount = ref(0);
  const heartbeatNext = ref(0);
  const burst = ref('尚未创建');
  const burstCount = ref(0);
  const burstNext = ref(0);
  const observing = ref(false);
  const log = ref<string[]>([]);
  let heartbeatTimer: ReturnType<typeof setInterval> | undefined;
  let asyncTimer: ReturnType<typeof setTimeout> | undefined;
  let burstTimer: ReturnType<typeof setTimeout> | undefined;

  function note(message: string) {
    const time = formatTime(Date.now());
    log.value = [`${time}  ${message}`, ...log.value].slice(0, 24);
  }

  function observe(message: string) {
    if (observing.value) note(message);
  }

  function fireHeartbeat() {
    if (heartbeat.value === '已移除') return;
    heartbeatCount.value += 1;
    note(`heartbeat #${heartbeatCount.value}`);
    observe(`${bt('执行流')} [heartbeat] count=${heartbeatCount.value}`);
  }

  function changeHeartbeat(state: string, reset = false) {
    if (heartbeatTimer !== undefined) clearInterval(heartbeatTimer);
    heartbeatTimer = undefined;
    heartbeatNext.value = 0;
    if (reset || state === '已移除') {
      if (asyncTimer !== undefined) clearTimeout(asyncTimer);
      asyncTimer = undefined;
      heartbeatCount.value = 0;
    }
    if (heartbeat.value !== state) observe(`${bt('状态流')} [heartbeat] ${bt(heartbeat.value)} → ${bt(state)}`);
    heartbeat.value = state;
    note(`heartbeat · ${bt(state)}`);
    if (state === '运行') {
      fireHeartbeat();
      heartbeatNext.value = Date.now() + 1000;
      heartbeatTimer = setInterval(() => {
        fireHeartbeat();
        heartbeatNext.value = Date.now() + 1000;
      }, 1000);
    }
  }

  function triggerAsync() {
    if (asyncTimer !== undefined || heartbeat.value === '已移除') return;
    asyncTimer = setTimeout(() => {
      asyncTimer = undefined;
      fireHeartbeat();
    }, 150);
  }

  function changeBurst(state: string) {
    if (burst.value !== state) observe(`${bt('状态流')} [burst] ${bt(burst.value)} → ${bt(state)}`);
    burst.value = state;
  }

  function resetBurst(state: string) {
    if (burstTimer !== undefined) clearTimeout(burstTimer);
    burstTimer = undefined;
    burstNext.value = 0;
    burstCount.value = 0;
    changeBurst(state);
    note(`burst · ${bt(state)}`);
  }

  function scheduleBurst(delay: number) {
    burstNext.value = Date.now() + delay;
    burstTimer = setTimeout(() => {
      burstTimer = undefined;
      burstCount.value += 1;
      note(`burst #${burstCount.value}`);
      observe(`${bt('执行流')} [burst] count=${burstCount.value}`);
      if (burstCount.value === 3) {
        burstNext.value = 0;
        changeBurst('已完成');
      } else {
        changeBurst('运行');
        scheduleBurst(1000);
      }
    }, delay);
  }

  function startBurst() {
    if (burstTimer !== undefined) return;
    burstCount.value = 0;
    changeBurst('等待');
    note('burst · 2s');
    scheduleBurst(2000);
  }

  function toggleObserving() {
    observing.value = !observing.value;
    note(bt(observing.value ? '已开启状态流和任务执行流' : '已停止观察'));
  }

  onUnmounted(() => {
    if (heartbeatTimer !== undefined) clearInterval(heartbeatTimer);
    if (asyncTimer !== undefined) clearTimeout(asyncTimer);
    if (burstTimer !== undefined) clearTimeout(burstTimer);
  });

  return {
    heartbeat, heartbeatCount, heartbeatNext, burst, burstCount, burstNext, observing, log,
    changeHeartbeat, fireHeartbeat, triggerAsync, startBurst, resetBurst, toggleObserving,
  };
}

export function formatTime(time: number) {
  if (!time) return '—';
  const date = new Date(time);
  return [date.getHours(), date.getMinutes(), date.getSeconds()]
    .map(value => String(value).padStart(2, '0')).join(':');
}
