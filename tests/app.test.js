// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

describe('App', () => {
  beforeEach(() => { localStorage.clear() })

  it('renders, selects a tool and updates the script', async () => {
    const { default: App } = await import('../src/App.vue')
    const store = await import('../src/store.js')
    const wrapper = mount(App, { attachTo: document.body })
    expect(wrapper.text()).toContain('REPOVERSE')
    expect(wrapper.text()).toContain('Nothing selected')

    store.selectedOS.value = 'apt'
    store.toggleTool(store.toolById.nmap)
    await nextTick()
    expect(wrapper.find('pre').text()).toContain('apt-get install -y nmap')

    store.selectedOS.value = 'winget'
    await nextTick()
    expect(wrapper.find('pre').text()).toContain('Insecure.Nmap')

    store.applyPreset(store.presets.find(p => p.id === 'pentest'))
    await nextTick()
    expect(store.selectedTools.value.size).toBeGreaterThan(10)

    for (const v of ['presets', 'catalog', 'about', 'generator']) {
      store.go(v)
      await nextTick()
      expect(wrapper.html().length).toBeGreaterThan(1000)
    }

    store.detailTool.value = store.toolById.nmap
    await nextTick()
    expect(document.body.textContent).toContain('Install commands')
    wrapper.unmount()
  })
})
