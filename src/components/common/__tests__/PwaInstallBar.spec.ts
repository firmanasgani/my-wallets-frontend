import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

describe('PwaInstallBar', () => {
  const listeners: Array<[string, EventListenerOrEventListenerObject]> = []

  beforeEach(() => {
    vi.resetModules()
    vi.stubGlobal('isSecureContext', true)
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }))
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Desktop Chrome')

    const addEventListener = window.addEventListener.bind(window)
    vi.spyOn(window, 'addEventListener').mockImplementation((type, listener, options) => {
      if (type === 'beforeinstallprompt' || type === 'appinstalled')
        listeners.push([type, listener])
      addEventListener(type, listener, options)
    })
  })

  afterEach(() => {
    for (const [type, listener] of listeners.splice(0)) window.removeEventListener(type, listener)
    sessionStorage.clear()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  async function initialize() {
    const { initializePwaInstall } = await import('@/composables/usePwaInstall')
    initializePwaInstall()
    return (await import('../PwaInstallBar.vue')).default
  }

  function dispatchPrompt(prompt: () => Promise<{ outcome: string }>) {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt })
    window.dispatchEvent(event)
    return event
  }

  it('retains the browser prompt before the bar mounts and hides after installation', async () => {
    const Bar = await initialize()
    const prompt = vi.fn().mockResolvedValue({ outcome: 'accepted' })
    expect(dispatchPrompt(prompt).defaultPrevented).toBe(true)

    const wrapper = mount(Bar)
    expect(wrapper.get('.pwa-install-action').text()).toBe('Pasang aplikasi')
    await wrapper.get('.pwa-install-action').trigger('click')
    await flushPromises()

    expect(prompt).toHaveBeenCalledOnce()
    expect(wrapper.find('aside').exists()).toBe(false)
    wrapper.unmount()
  })

  it('offers browser menu instructions if the native prompt fails', async () => {
    const Bar = await initialize()
    const wrapper = mount(Bar)
    expect(wrapper.find('aside').exists()).toBe(false)

    dispatchPrompt(vi.fn().mockRejectedValue(new Error('Prompt unavailable')))
    await nextTick()
    await wrapper.get('.pwa-install-action').trigger('click')
    await flushPromises()

    expect(wrapper.get('[role="status"]').text()).toContain('Buka menu browser')
    wrapper.unmount()
  })

  it('shows iPad installation steps and remembers dismissal across mounts', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Macintosh Safari', maxTouchPoints: 5 })

    const Bar = await initialize()
    const wrapper = mount(Bar)
    const instructionsButton = wrapper.get('.pwa-install-action')
    expect(instructionsButton.attributes('aria-expanded')).toBe('false')
    await instructionsButton.trigger('click')
    expect(instructionsButton.attributes('aria-expanded')).toBe('true')
    expect(wrapper.get('p').text()).toContain('Tambah ke Layar Utama')

    await wrapper.get('.pwa-install-close').trigger('click')
    expect(wrapper.find('aside').exists()).toBe(false)
    wrapper.unmount()

    const nextPage = mount(Bar)
    expect(nextPage.find('aside').exists()).toBe(false)
    expect(sessionStorage.getItem('moneytory-pwa-install-dismissed')).toBe('true')
    nextPage.unmount()
  })

  it('leaves the bar hidden when the app is already running standalone', async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }))
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('iPhone Safari')
    const Bar = await initialize()
    const wrapper = mount(Bar)
    expect(wrapper.find('aside').exists()).toBe(false)
    wrapper.unmount()
  })
})
