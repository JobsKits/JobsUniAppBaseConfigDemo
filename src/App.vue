<script setup lang="ts">
import { onLaunch, onShow } from '@dcloudio/uni-app'
import { initializePreferences, refreshSystemAppearance } from '@jobs-uni/shell'

onLaunch(initializePreferences)
onShow(refreshSystemAppearance)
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
  min-height: 100vh;
  box-sizing: border-box;
  padding-bottom: max(18px, env(safe-area-inset-bottom));
  color: var(--text);
  background: var(--bg);
}

.lab-wrap {
  width: 100%;
  max-width: 58rem;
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
.lab-row::after,
.lab-group-button::after {
  border: 0;
}

.lab-icon-button:active,
.lab-row:active,
.lab-group-button:active {
  background: var(--surface);
}

.lab-card {
  margin-bottom: 14px;
  overflow: hidden;
  border-radius: 14px;
  background: var(--surface);
}

.lab-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  margin: 0;
  padding: 10px 16px;
  border: 0;
  border-radius: 0;
  color: var(--text);
  background: transparent;
  text-align: left;
  font-size: 16px;
  line-height: 1.42;
}

.lab-row + .lab-row {
  border-top: 1px solid var(--border);
}

.lab-row-label {
  flex: 1;
  min-width: 0;
}

.lab-row-icon,
.lab-link {
  color: var(--accent);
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
