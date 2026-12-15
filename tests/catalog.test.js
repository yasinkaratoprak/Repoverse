import { describe, it, expect } from 'vitest'
import { tools, categories, categoryById, groups } from '../src/data/catalog/index.js'
import { managers } from '../src/data/managers.js'
import { presets } from '../src/data/presets.js'
import repos from '../src/data/repos.js'
import legacyIds from './legacy-ids.json'

const PKG_KEYS = ['apt', 'kali', 'dnf', 'pacman', 'aur', 'zypper', 'apk', 'nix', 'brew', 'winget', 'scoop', 'choco', 'flatpak', 'snap']
const NAME_RE = /^[a-zA-Z0-9_][a-zA-Z0-9._+@/:-]*$/
const SNAP_RE = /^[a-z0-9][a-z0-9-]*( --(classic|beta|edge|candidate|devmode))*$/

describe('catalog', () => {
  it('has unique ids', () => {
    const ids = tools.map(t => t.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps every id from the original catalog (share links keep working)', () => {
    const ids = new Set(tools.map(t => t.id))
    const missing = legacyIds.filter(id => !ids.has(id))
    expect(missing).toEqual([])
  })

  it('has complete, well-formed entries', () => {
    for (const t of tools) {
      expect(t.name, t.id).toBeTruthy()
      expect(t.desc, t.id).toBeTruthy()
      expect(categoryById[t.category], `${t.id} category ${t.category}`).toBeTruthy()
      if (t.url) expect(t.url, t.id).toMatch(/^https?:\/\//)
      expect(Array.isArray(t.tags), t.id).toBe(true)
    }
  })

  it('only uses known package manager keys with safe names', () => {
    for (const t of tools) {
      for (const [key, name] of Object.entries(t.pkg)) {
        expect(PKG_KEYS, `${t.id}.${key}`).toContain(key)
        if (name == null) continue
        if (key === 'snap') expect(name, `${t.id}.snap`).toMatch(SNAP_RE)
        else expect(name, `${t.id}.${key}`).toMatch(NAME_RE)
      }
    }
  })

  it('makes every tool installable somewhere', () => {
    for (const t of tools) {
      expect(managers.some(m => m.resolve(t)), t.id).toBe(true)
    }
  })

  it('uses brew "cask:" and scoop "bucket/name" forms consistently', () => {
    for (const t of tools) {
      if (t.pkg.brew) expect(t.pkg.brew, t.id).toMatch(/^(cask:[a-z0-9@._+-]+|[a-z0-9@._+-]+|[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9@._+-]+)$/)
      if (t.pkg.scoop) expect(t.pkg.scoop, t.id).toMatch(/^([a-z0-9-]+\/)?[a-z0-9._-]+$/i)
      if (t.pkg.flatpak) expect(t.pkg.flatpak, t.id).toMatch(/^[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+){2,}$/)
    }
  })

  it('has category metadata that is used', () => {
    const used = new Set(tools.map(t => t.category))
    for (const c of categories) {
      expect(used.has(c.id), c.id).toBe(true)
      expect(groups.map(g => g.id)).toContain(c.group)
    }
  })

  it('only defines repos for tools that exist and need them', () => {
    const ids = new Set(tools.map(t => t.id))
    for (const id of Object.keys(repos)) expect(ids.has(id), id).toBe(true)
  })
})

describe('presets', () => {
  it('reference existing tools only, without duplicates', () => {
    const ids = new Set(tools.map(t => t.id))
    for (const p of presets) {
      expect(new Set(p.tools).size, p.id).toBe(p.tools.length)
      for (const id of p.tools) expect(ids.has(id), `${p.id} → ${id}`).toBe(true)
    }
  })

  it('have unique ids and valid groups', () => {
    expect(new Set(presets.map(p => p.id)).size).toBe(presets.length)
    for (const p of presets) expect(groups.map(g => g.id)).toContain(p.group)
  })
})
