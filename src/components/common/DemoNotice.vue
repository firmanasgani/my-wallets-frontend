<template>
  <div class="demo-notice" role="status">
    <span class="demo-notice-symbol"><AppIcon :name="icon" /></span>
    <div class="demo-notice-body">
      <span class="demo-notice-badge">Akun demo</span>
      <p><slot /></p>
    </div>
    <button
      v-if="dismissible"
      type="button"
      class="demo-notice-close"
      aria-label="Tutup pemberitahuan akun demo"
      @click="$emit('dismiss')"
    >
      <AppIcon name="close" />
    </button>
  </div>
</template>

<script setup lang="ts">
import AppIcon from './AppIcon.vue'

withDefaults(defineProps<{ dismissible?: boolean; icon?: string }>(), { icon: 'lock' })
defineEmits<{ dismiss: [] }>()
</script>

<style scoped>
/* Colors are set here because the notice also appears outside .money-shell. */
.demo-notice {
  --demo-bg: #eee4ff;
  --demo-line: #cdb8f0;
  --demo-ink: #27231d;
  --demo-accent: #5026a5;
  --demo-on-accent: #fffcf5;
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--demo-line);
  border-radius: 14px;
  background: var(--demo-bg);
  color: var(--demo-ink);
  text-align: left;
}
:global(.dark .demo-notice) {
  --demo-bg: #35264e;
  --demo-line: #5b4580;
  --demo-ink: #f6f0e5;
  --demo-accent: #cfb8f5;
  --demo-on-accent: #27231d;
}
.demo-notice-symbol {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--demo-accent);
  color: var(--demo-on-accent);
}
.demo-notice-symbol svg {
  width: 17px;
  height: 17px;
}
.demo-notice-body {
  flex: 1;
  min-width: 0;
}
.demo-notice-badge {
  display: block;
  color: var(--demo-accent);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.13em;
  line-height: 1.4;
  text-transform: uppercase;
}
.demo-notice-body p {
  margin: 3px 0 0;
  font-size: 13px;
  line-height: 1.55;
}
.demo-notice-close {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: -4px -6px 0 0;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: 50%;
  color: var(--demo-accent);
  cursor: pointer;
}
.demo-notice-close:hover {
  background: color-mix(in srgb, var(--demo-accent) 14%, transparent);
}
.demo-notice-close:focus-visible {
  outline: 2px solid var(--demo-accent);
  outline-offset: 1px;
}
.demo-notice-close svg {
  width: 14px;
  height: 14px;
}
</style>
