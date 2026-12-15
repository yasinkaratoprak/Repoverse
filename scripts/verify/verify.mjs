#!/usr/bin/env node
// ============================================================
// Package name verifier, run by .github/workflows/verify-packages.yml
//
//   node scripts/verify/verify.mjs names <manager>            print names to check
//   node scripts/verify/verify.mjs check <manager> [avail]    compare against an
//        index dump (one name per line) or query the manager's public API
//
// Missing names are written to verify-<manager>.json and reported as one
// GitHub annotation so the whole list is visible on the check run.
// ============================================================
import { readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { gunzipSync } from 'node:zlib'
import { tools } from '../../src/data/catalog/index.js'
import repos from '../../src/data/repos.js'

const KEY = { kali: 'kali', yay: 'aur' }
const REPO_KEY = { kali: 'apt' }

const [, , cmd, manager, availFile] = process.argv

function entriesFor(mgr) {
  const key = KEY[mgr] || mgr
  const out = []
  for (const t of tools) {
    const name = t.pkg[key]
    if (!name) continue
    // Packages that come from a vendor repo are not in the distro index
    if (repos[t.id]?.[REPO_KEY[mgr] || mgr]) continue
    // Microsoft Store ids are not in the winget community index
    if (mgr === 'winget' && /^(9[0-9A-Z]{11}|XP[0-9A-Z]{12})$/.test(name)) continue
    out.push({ id: t.id, name })
  }
  return out
}

const normalize = (mgr, name) => {
  if (mgr === 'snap') return name.split(' ')[0]
  if (mgr === 'brew') return name.replace(/^cask:/, '')
  return name
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

async function fetchOk(url, init = {}, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { ...init, redirect: 'follow' })
      if (res.status === 429 || res.status >= 500) { await sleep(2000 * (i + 1)); continue }
      return res
    } catch {
      await sleep(1000 * (i + 1))
    }
  }
  return { ok: false, status: 0, text: async () => '' }
}

async function pool(items, size, fn) {
  const results = []
  let i = 0
  await Promise.all(Array.from({ length: size }, async () => {
    while (i < items.length) {
      const idx = i++
      results[idx] = await fn(items[idx])
    }
  }))
  return results
}

// ---------------- API based checks ----------------
const SCOOP_BUCKETS = {
  main: 'ScoopInstaller/Main',
  extras: 'ScoopInstaller/Extras',
  versions: 'ScoopInstaller/Versions',
  nonportable: 'ScoopInstaller/Nonportable',
  java: 'ScoopInstaller/Java',
  games: 'Calinou/scoop-games',
  'nerd-fonts': 'matthewjberger/scoop-nerd-fonts',
}

let available = null      // full list of names when the source gives one (for hints)
const hints = {}          // name → suggested replacements

const apiCheckers = {
  async brew(entries) {
    const [formulae, casks] = await Promise.all([
      fetchOk('https://formulae.brew.sh/api/formula.json').then(r => r.json()),
      fetchOk('https://formulae.brew.sh/api/cask.json').then(r => r.json()),
    ])
    const f = new Set(formulae.flatMap(x => [x.name, ...(x.aliases || []), ...(x.oldnames || [])]))
    const c = new Set(casks.flatMap(x => [x.token, ...(x.old_tokens || [])]))
    available = [...f, ...[...c].map(x => 'cask:' + x)]
    return pool(entries, 8, async (e) => {
      if (e.name.startsWith('cask:')) return c.has(e.name.slice(5))
      const parts = e.name.split('/')
      if (parts.length === 1) return f.has(e.name)
      // Third-party tap: user/repo/formula → github.com/user/homebrew-repo
      const [user, repo, formula] = parts
      for (const path of [`Formula/${formula}.rb`, `Formula/${formula[0]}/${formula}.rb`, `${formula}.rb`, `Casks/${formula}.rb`]) {
        const r = await fetchOk(`https://raw.githubusercontent.com/${user}/homebrew-${repo}/HEAD/${path}`, { method: 'HEAD' })
        if (r.ok) return true
      }
      return false
    })
  },
  async aur(entries) {
    const res = await fetchOk('https://aur.archlinux.org/packages.gz')
    const buf = Buffer.from(await res.arrayBuffer())
    // packages.gz is a gzip file, not a gzip-encoded response
    const text = (buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf) : buf).toString('utf8')
    const names = new Set(text.split('\n').map(s => s.trim()))
    if (names.size < 1000) throw new Error(`AUR list looks empty (${names.size})`)
    available = [...names]
    return entries.map(e => names.has(e.name))
  },
  async scoop(entries) {
    return pool(entries, 8, async (e) => {
      const [bucket, name] = e.name.includes('/') ? e.name.split('/') : ['main', e.name]
      const repo = SCOOP_BUCKETS[bucket]
      if (!repo) return false
      const r = await fetchOk(`https://raw.githubusercontent.com/${repo}/HEAD/bucket/${name}.json`, { method: 'HEAD' })
      if (r.ok) return true
      // Look in the other known buckets so the report can say where it moved
      for (const [b, other] of Object.entries(SCOOP_BUCKETS)) {
        if (b === bucket) continue
        const alt = await fetchOk(`https://raw.githubusercontent.com/${other}/HEAD/bucket/${name}.json`, { method: 'HEAD' })
        if (alt.ok) { hints[e.name] = [b === 'main' ? name : `${b}/${name}`]; break }
      }
      return false
    })
  },
  async choco(entries) {
    return pool(entries, 4, async (e) => {
      const r = await fetchOk(`https://community.chocolatey.org/api/v2/FindPackagesById()?id='${encodeURIComponent(e.name)}'`)
      if (!r.ok) return false
      const body = await r.text()
      return /<entry[\s>]/.test(body)
    })
  },
  async yay(entries) { return apiCheckers.aur(entries) },
  async flatpak(entries) {
    return pool(entries, 8, async (e) => {
      const r = await fetchOk(`https://flathub.org/api/v2/appstream/${e.name}`)
      return r.ok
    })
  },
  async snap(entries) {
    return pool(entries, 6, async (e) => {
      const r = await fetchOk(`https://api.snapcraft.io/v2/snaps/info/${normalize('snap', e.name)}`, {
        headers: { 'Snap-Device-Series': '16' },
      })
      return r.ok
    })
  },
}

// Similar names from the full index, to make fixing a miss quick
function suggest(name) {
  if (!available) return []
  const base = name.toLowerCase().replace(/^cask:/, '').replace(/^(python3?-|py3-|python3?packages\.)/, '').split(/[./]/).pop()
  if (base.length < 3) return []
  return available.filter(a => a.toLowerCase().includes(base)).sort((a, b) => a.length - b.length).slice(0, 6)
}

// ---------------- main ----------------
if (cmd === 'names') {
  const seen = new Set()
  for (const e of entriesFor(manager)) {
    const n = normalize(manager, e.name)
    if (!seen.has(n)) { seen.add(n); console.log(n) }
  }
} else if (cmd === 'check') {
  const entries = entriesFor(manager)
  let ok
  if (availFile) {
    const avail = new Set(readFileSync(availFile, 'utf8').split('\n').map(s => s.trim()).filter(Boolean))
    const lower = manager === 'winget' ? new Set([...avail].map(s => s.toLowerCase())) : null
    ok = entries.map(e => {
      const n = normalize(manager, e.name)
      return lower ? lower.has(n.toLowerCase()) : avail.has(n)
    })
    if (avail.size < 100) {
      console.log(`::error title=verify ${manager}::Index dump looks empty (${avail.size} names); not trusting it`)
      process.exit(1)
    }
  } else if (apiCheckers[manager]) {
    ok = await apiCheckers[manager](entries)
  } else {
    console.error(`No checker for ${manager}`)
    process.exit(2)
  }
  if (availFile) available = [...readFileSync(availFile, 'utf8').split('\n').map(x => x.trim()).filter(Boolean)]

  // A name can be missing from the index and still install: provides,
  // virtual packages, groups. PROBE is a shell command with {} for the name;
  // when it exits 0 the name counts as found.
  const probe = process.env.PROBE
  for (let i = 0; i < entries.length; i++) {
    if (ok[i]) continue
    const n = normalize(manager, entries[i].name)
    if (probe) {
      try { execSync(probe.replaceAll('{}', n), { stdio: 'ignore', shell: '/bin/sh', timeout: 120000 }); ok[i] = true; continue } catch {}
    }
    if (manager === 'winget' && process.env.GITHUB_TOKEN) {
      // The cached index can lag behind; check the manifests repo itself
      const path = `manifests/${n[0].toLowerCase()}/${n.split('.').join('/')}`
      const r = await fetchOk(`https://api.github.com/repos/microsoft/winget-pkgs/contents/${path}`, {
        headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'repoverse-verify', Accept: 'application/vnd.github+json' },
      })
      if (r.ok) { ok[i] = true; continue }
      if (r.status !== 404) console.log(`winget manifest lookup for ${n}: HTTP ${r.status}`)
    }
  }

  const missing = entries.filter((_, i) => !ok[i]).map(e => ({ ...e, hints: hints[e.name] || suggest(normalize(manager, e.name)) }))
  writeFileSync(`verify-${manager}.json`, JSON.stringify({ manager, checked: entries.length, missing }, null, 2))
  console.log(`${manager}: ${entries.length - missing.length}/${entries.length} found`)
  if (missing.length) {
    const list = missing.map(m => `${m.id}=${m.name}${m.hints.length ? ` [${m.hints.join(' ')}]` : ''}`).join(', ')
    console.log(`::error title=missing ${manager} (${missing.length}/${entries.length})::${list}`)
  } else {
    console.log(`::notice title=verify ${manager}::all ${entries.length} names found`)
  }
} else {
  console.error('usage: verify.mjs names|check <manager> [available.txt]')
  process.exit(2)
}
