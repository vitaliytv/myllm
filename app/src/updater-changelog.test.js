import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useChangelogUpdater } from '@7n/tauri-updater/vue'

const mocks = vi.hoisted(() => ({
  check: vi.fn(),
  fetch: vi.fn(),
  dialog: vi.fn(),
  invoke: vi.fn()
}))

vi.mock('@tauri-apps/api/core', () => ({ invoke: mocks.invoke }))
vi.mock('@tauri-apps/api/app', () => ({ getVersion: () => Promise.resolve('0.37.0') }))
vi.mock('@tauri-apps/plugin-updater', () => ({ check: mocks.check }))
vi.mock('@tauri-apps/plugin-http', () => ({ fetch: mocks.fetch }))
vi.mock('quasar', async importOriginal => ({
  ...(await importOriginal()),
  useQuasar: () => ({ dialog: mocks.dialog, notify: vi.fn() })
}))

const url = 'https://github.com/vitaliytv/myllm/releases/latest/download/changelog.json'
const Host = defineComponent({
  setup() {
    useChangelogUpdater({ changelogUrl: url })
    return () => h('div')
  }
})

afterEach(() => {
  vi.clearAllMocks()
  vi.useRealTimers()
})

describe('оновлення myllm', () => {
  it('показує зміни всіх пропущених версій', async () => {
    vi.useFakeTimers()
    mocks.invoke.mockResolvedValue(false)
    mocks.check.mockResolvedValue({ version: '0.37.2' })
    mocks.fetch.mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({
          versions: [
            { version: '0.37.2', sections: [] },
            { version: '0.37.1', sections: [] },
            { version: '0.37.0', sections: [] }
          ]
        })
    })
    mocks.dialog.mockReturnValue({ onOk: () => ({ onCancel: vi.fn() }) })
    const wrapper = mount(Host)
    await vi.advanceTimersByTimeAsync(3000)
    expect(mocks.fetch).toHaveBeenCalledWith(url, { cache: 'no-store' })
    expect(mocks.dialog.mock.calls[0][0].componentProps.changes.map(entry => entry.version)).toEqual([
      '0.37.2',
      '0.37.1'
    ])
    wrapper.unmount()
  })

  it('пропонує оновлення навіть коли історія недоступна', async () => {
    vi.useFakeTimers()
    mocks.invoke.mockResolvedValue(false)
    mocks.check.mockResolvedValue({ version: '0.37.2' })
    mocks.fetch.mockResolvedValue({ ok: false })
    mocks.dialog.mockReturnValue({ onOk: () => ({ onCancel: vi.fn() }) })
    const wrapper = mount(Host)
    await vi.advanceTimersByTimeAsync(3000)
    expect(mocks.dialog.mock.calls[0][0].componentProps.changes).toEqual([])
    wrapper.unmount()
  })
})
