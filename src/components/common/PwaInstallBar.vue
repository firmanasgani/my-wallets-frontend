<template>
  <aside v-if="showInstallBar" class="pwa-install" aria-label="Pemasangan Moneytory Ledger">
    <div class="pwa-install-row">
      <img :src="iconUrl" alt="" width="36" height="36" />
      <strong>Moneytory Ledger</strong>
      <button
        v-if="showNativeInstall"
        class="pwa-install-action"
        type="button"
        :disabled="prompting"
        @click="install"
      >
        Pasang aplikasi
      </button>
      <button
        v-else-if="isAppleMobile"
        class="pwa-install-action"
        type="button"
        :aria-expanded="showInstructions"
        :aria-controls="instructionsId"
        @click="showInstructions = !showInstructions"
      >
        Cara pasang
      </button>
      <button
        class="pwa-install-close"
        type="button"
        aria-label="Tutup bar pemasangan"
        @click="dismiss"
      >
        <AppIcon name="close" />
      </button>
    </div>
    <p v-if="!showNativeInstall && isAppleMobile" v-show="showInstructions" :id="instructionsId">
      Buka halaman ini di Safari, ketuk <strong>Bagikan</strong>, lalu pilih
      <strong>Tambah ke Layar Utama</strong>. Aktifkan <strong>Buka sebagai App Web</strong> jika
      tersedia, lalu ketuk <strong>Tambah</strong>.
    </p>
    <p v-else-if="promptFailed && !showNativeInstall" role="status">
      Buka menu browser dan pilih <strong>Pasang aplikasi</strong> jika tersedia.
    </p>
  </aside>
</template>

<script setup lang="ts">
import { ref, useId } from 'vue'
import AppIcon from './AppIcon.vue'
import { usePwaInstall } from '@/composables/usePwaInstall'

const {
  showInstallBar,
  showNativeInstall,
  isAppleMobile,
  prompting,
  promptFailed,
  install,
  dismiss,
} = usePwaInstall()
const iconUrl = `${import.meta.env.BASE_URL}icon-192.png`
const showInstructions = ref(false)
const instructionsId = useId()
</script>

<style scoped>
.pwa-install {
  flex: none;
  padding: 0.4rem clamp(0.75rem, 3vw, 2rem);
  border-bottom: 1px solid var(--shell-rule, #d9cdbb);
  background: var(--shell-lilac, #eee4ff);
  color: var(--shell-ink, #27231d);
}

.pwa-install-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pwa-install-row img {
  flex: none;
}

.pwa-install-row strong {
  flex: 1;
  line-height: 1.25;
}

.pwa-install button {
  min-height: 44px;
  border-radius: 0.5rem;
  font: inherit;
  cursor: pointer;
}

.pwa-install button:focus-visible {
  outline: 2px solid var(--shell-grape, #5026a5);
  outline-offset: 2px;
}

.pwa-install .pwa-install-action {
  padding: 0.35rem 0.6rem;
  border: 1px solid var(--shell-line, #423a2d);
  background: var(--shell-surface, #fffcf5);
  color: inherit;
  font-weight: 700;
  line-height: 1.2;
}

.pwa-install-action:disabled {
  opacity: 0.65;
  cursor: wait;
}

.pwa-install-close {
  display: grid;
  width: 44px;
  flex: none;
  place-items: center;
  border: 0;
  background: transparent;
  color: inherit;
}

.pwa-install-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.pwa-install p {
  max-width: 44rem;
  margin: 0.25rem 0 0.5rem;
}

@media print {
  .pwa-install {
    display: none;
  }
}
</style>
