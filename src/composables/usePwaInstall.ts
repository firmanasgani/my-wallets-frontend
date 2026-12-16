import { computed, ref, shallowRef } from 'vue'

interface InstallPromptEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const dismissalKey = 'moneytory-pwa-install-dismissed'
const pendingPrompt = shallowRef<InstallPromptEvent | null>(null)
const isAppleMobile = ref(false)
const installed = ref(false)
const dismissed = ref(false)
const prompting = ref(false)
const promptFailed = ref(false)

const showNativeInstall = computed(() => pendingPrompt.value !== null || prompting.value)
const showInstallBar = computed(
  () =>
    !installed.value &&
    !dismissed.value &&
    (showNativeInstall.value || isAppleMobile.value || promptFailed.value),
)

export function initializePwaInstall() {
  if (!window.isSecureContext) return

  const appleNavigator = navigator as Navigator & { standalone?: boolean }
  installed.value =
    window.matchMedia('(display-mode: standalone)').matches || appleNavigator.standalone === true
  isAppleMobile.value =
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)

  try {
    dismissed.value = sessionStorage.getItem(dismissalKey) === 'true'
  } catch {
    // The in-memory dismissal still works when storage is unavailable.
  }

  // Capture the prompt before session restoration finishes and the first route mounts.
  window.addEventListener('beforeinstallprompt', (event) => {
    if (installed.value || dismissed.value) return
    event.preventDefault()
    pendingPrompt.value = event as InstallPromptEvent
    promptFailed.value = false
  })

  window.addEventListener('appinstalled', () => {
    installed.value = true
    pendingPrompt.value = null
  })
}

async function install() {
  const event = pendingPrompt.value
  if (!event || prompting.value) return

  prompting.value = true
  pendingPrompt.value = null

  try {
    const { outcome } = await event.prompt()
    if (outcome === 'accepted') installed.value = true
  } catch {
    promptFailed.value = true
  } finally {
    prompting.value = false
  }
}

function dismiss() {
  dismissed.value = true
  pendingPrompt.value = null

  try {
    sessionStorage.setItem(dismissalKey, 'true')
  } catch {
    // The bar stays dismissed in the current page.
  }
}

export function usePwaInstall() {
  return {
    showInstallBar,
    showNativeInstall,
    isAppleMobile,
    prompting,
    promptFailed,
    install,
    dismiss,
  }
}
