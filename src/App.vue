<script setup lang="ts">
import { onError, onLaunch, onShow, onUnhandledRejection } from '@dcloudio/uni-app'
import { initializePreferences, refreshSystemAppearance } from '@jobs-uni/shell'
import { saveDiagnostic } from './diagnostics'

onLaunch(() => {
  initializePreferences()
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => saveDiagnostic('error', event.error ?? event.message))
    window.addEventListener('unhandledrejection', (event) => saveDiagnostic('rejection', event.reason))
  }
  // #endif
})
onShow(refreshSystemAppearance)
onError((error) => saveDiagnostic('error', error))
onUnhandledRejection(({ reason }) => saveDiagnostic('rejection', reason))
</script>

<style>
page {
  color: #151518;
  background: #fff;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

button {
  box-sizing: border-box;
  font-family: inherit;
}

.lab-page {
  --lab-content-width: 58rem;
  --lab-nav-height: 44px;
  --lab-left: env(safe-area-inset-left, 0px);
  --lab-right: env(safe-area-inset-right, 0px);
  --lab-bottom: env(safe-area-inset-bottom, 0px);
  min-height: 100vh;
  box-sizing: border-box;
  padding-inline: var(--lab-left) var(--lab-right);
  padding-bottom: max(18px, var(--lab-bottom));
  color: var(--text);
  background: var(--bg);
}

.lab-wrap {
  width: 100%;
  max-width: var(--lab-content-width);
  box-sizing: border-box;
  margin: 0 auto;
  padding: 0 clamp(16px, 4vw, 28px);
}

.lab-icon-button {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-sizing: border-box;
  min-width: 44px;
  min-height: 44px;
  margin: 0;
  padding: 4px 12px;
  border: 1px solid var(--border);
  border-radius: 24px;
  color: var(--text);
  background: var(--bg);
  font-size: 16px;
  line-height: 1.2;
}

.lab-icon-button::after,
.shell-row::after,
.shell-group-button::after {
  border: 0;
}

.lab-icon-button:active,
.shell-row:active,
.shell-group-button:active {
  background: var(--surface);
}

.shell-card {
  margin-bottom: 16px;
  overflow: hidden;
  border-radius: 14px;
  background: var(--surface);
}

.shell-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  margin: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 0;
  color: var(--text);
  background: transparent;
  text-align: left;
  font-size: 17px;
  line-height: 1.3;
}

.shell-row + .shell-row {
  border-top: 1px solid var(--border);
}

.shell-row-label {
  flex: 1;
  min-width: 0;
}

.shell-row-icon,
.lab-link {
  color: var(--accent);
}

.shell-row-icon { flex-shrink: 0; }

.shell-disclosure {
  flex: 0 0 7px;
  width: 7px;
  height: 7px;
  margin-inline: 4px;
  border: solid currentColor;
  border-width: 0 1.5px 1.5px 0;
  color: var(--muted);
  transform: rotate(-45deg);
}

.lab-muted {
  color: var(--muted);
}

.lab-empty {
  padding: 52px 18px;
  color: var(--muted);
  text-align: center;
}

.lab-empty-icon {
  display: block;
  margin-bottom: 10px;
  color: var(--accent);
  font-size: 32px;
}
</style>
