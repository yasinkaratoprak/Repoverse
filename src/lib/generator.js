// ============================================================
// Pure script / config generator. No DOM, no Vue: everything is
// a function of (manager, tools, custom packages, options), so it
// is fully unit-tested in tests/generator.test.js.
// ============================================================
import repoSetup from '../data/repos.js'

export const SITE_URL = 'https://repoverse.yasinkaratoprak.com'

// Custom package names typed by users travel through share links,
// so they must never be able to break out of a shell word.
export const PACKAGE_NAME_RE = /^[a-zA-Z0-9][a-zA-Z0-9._+@/:-]*$/
export const isValidPackageName = (name) =>
  typeof name === 'string' && name.length <= 100 && PACKAGE_NAME_RE.test(name)

export const defaultOptions = {
  update: true,      // refresh package indexes first
  upgrade: false,    // upgrade already-installed packages
  resilient: true,   // keep going when one package fails, report at the end
  repos: true,       // register third-party repos (Chrome, VS Code, ...)
  bootstrap: true,   // install / configure the package manager itself if missing
  comments: true,    // annotate the script
}

const SYSTEM_MANAGERS = new Set(['apt', 'kali', 'dnf', 'pacman', 'zypper', 'apk', 'snap'])
const KNOWN_SCOOP_BUCKETS = new Set(['main', 'extras', 'versions', 'nonportable', 'java', 'games', 'nerd-fonts', 'nirsoft', 'sysinternals', 'php'])

// ------------------------------------------------------------
// Resolution
// ------------------------------------------------------------

/** Split the selection into installable package entries and skipped tools. */
export function resolveSelection(manager, tools, custom = []) {
  const entries = []
  const skipped = []
  const seen = new Set()
  for (const tool of tools) {
    const name = manager.resolve(tool)
    if (!name) { skipped.push(tool); continue }
    if (seen.has(name)) continue
    seen.add(name)
    entries.push({ name, tool })
  }
  for (const name of custom) {
    if (!isValidPackageName(name) || seen.has(name)) continue
    seen.add(name)
    entries.push({ name, tool: null })
  }
  return { entries, skipped }
}

const repoKeyOf = (manager) => manager.repoKey || manager.id

/** Third-party repository setup lines needed for these entries. */
export function repoLines(manager, entries) {
  const key = repoKeyOf(manager)
  const blocks = []
  for (const { tool } of entries) {
    const lines = tool && repoSetup[tool.id]?.[key]
    if (lines) blocks.push({ tool, lines: lines.map(l => l.replace(/\bsudo /g, '$SUDO ')) })
  }
  return blocks
}

// Brew: "cask:foo" → cask, "user/tap/foo" → tapped formula
const brewKind = (name) => (name.startsWith('cask:') ? 'cask' : 'formula')
const brewName = (name) => name.replace(/^cask:/, '')
const brewTap = (name) => {
  const parts = brewName(name).split('/')
  return parts.length === 3 ? `${parts[0]}/${parts[1]}` : null
}

// Snap: "foo --classic" → separate install line with flags
const snapHasFlags = (name) => name.includes(' ')

// Scoop: "extras/foo" → needs bucket "extras"
const scoopBucket = (name) => (name.includes('/') ? name.split('/')[0] : null)

// ------------------------------------------------------------
// Per-manager command builders (POSIX sh)
// ------------------------------------------------------------
const shManagers = {
  apt: {
    refresh: ['$SUDO apt-get update'],
    upgrade: ['$SUDO apt-get upgrade -y'],
    install: '$SUDO apt-get install -y',
    repoPrereq: ['$SUDO apt-get install -y ca-certificates curl wget gpg', '$SUDO install -d -m 0755 /etc/apt/keyrings'],
  },
  dnf: {
    refresh: ['$SUDO dnf makecache'],
    upgrade: ['$SUDO dnf upgrade -y'],
    install: '$SUDO dnf install -y',
    repoPrereq: [],
  },
  pacman: {
    refresh: ['$SUDO pacman -Syu --noconfirm'],
    upgrade: [], // Arch does not support partial upgrades: refresh already upgrades
    install: '$SUDO pacman -S --needed --noconfirm',
  },
  yay: {
    refresh: ['yay -Syu --noconfirm'],
    upgrade: [],
    install: 'yay -S --needed --noconfirm',
    bootstrap: [
      'if ! command -v yay >/dev/null 2>&1; then',
      '  $SUDO pacman -S --needed --noconfirm git base-devel',
      '  rm -rf /tmp/yay-bin && git clone https://aur.archlinux.org/yay-bin.git /tmp/yay-bin',
      '  (cd /tmp/yay-bin && makepkg -si --noconfirm)',
      'fi',
    ],
  },
  zypper: {
    refresh: ['$SUDO zypper --non-interactive refresh'],
    upgrade: ['$SUDO zypper --non-interactive update'],
    install: '$SUDO zypper --non-interactive install',
  },
  apk: {
    refresh: ['$SUDO apk update'],
    upgrade: ['$SUDO apk upgrade'],
    install: '$SUDO apk add',
  },
  nix: {
    refresh: [],
    upgrade: ['nix --extra-experimental-features "nix-command flakes" profile upgrade --all'],
    install: 'nix --extra-experimental-features "nix-command flakes" profile install --impure',
    prefix: 'nixpkgs#',
    env: ['export NIXPKGS_ALLOW_UNFREE=1  # allow unfree apps like VS Code or Chrome'],
    bootstrap: [
      'if ! command -v nix >/dev/null 2>&1; then',
      '  curl -fsSL https://nixos.org/nix/install | sh -s -- --daemon',
      '  # shellcheck disable=SC1091',
      '  . /nix/var/nix/profiles/default/etc/profile.d/nix-daemon.sh',
      'fi',
    ],
  },
  flatpak: {
    refresh: [],
    upgrade: ['flatpak update -y --noninteractive'],
    install: 'flatpak install -y --noninteractive flathub',
    bootstrap: [
      'if ! command -v flatpak >/dev/null 2>&1; then',
      '  echo "flatpak is not installed. Install it with your distro package manager first: https://flathub.org/setup" >&2',
      '  exit 1',
      'fi',
      'flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo',
    ],
  },
  snap: {
    refresh: [],
    upgrade: ['$SUDO snap refresh'],
    install: '$SUDO snap install',
    bootstrap: [
      'if ! command -v snap >/dev/null 2>&1; then',
      '  echo "snapd is not installed. See https://snapcraft.io/docs/installing-snapd" >&2',
      '  exit 1',
      'fi',
    ],
  },
  brew: {
    refresh: ['brew update'],
    upgrade: ['brew upgrade'],
    install: 'brew install',
    bootstrap: [
      'if ! command -v brew >/dev/null 2>&1; then',
      '  NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"',
      '  if [ -x /opt/homebrew/bin/brew ]; then eval "$(/opt/homebrew/bin/brew shellenv)"; fi',
      '  if [ -x /usr/local/bin/brew ]; then eval "$(/usr/local/bin/brew shellenv)"; fi',
      '  if [ -x /home/linuxbrew/.linuxbrew/bin/brew ]; then eval "$(/home/linuxbrew/.linuxbrew/bin/brew shellenv)"; fi',
      'fi',
    ],
  },
}
shManagers.kali = shManagers.apt

/** Install command groups: each group is [commandPrefix, names[]]. */
function shInstallGroups(manager, entries) {
  const m = shManagers[manager.id]
  const names = entries.map(e => e.name)
  if (manager.id === 'brew') {
    const formulae = names.filter(n => brewKind(n) === 'formula')
    const casks = names.filter(n => brewKind(n) === 'cask').map(brewName)
    return [
      formulae.length && ['brew install', formulae],
      casks.length && ['brew install --cask', casks],
    ].filter(Boolean)
  }
  if (manager.id === 'snap') {
    const plain = names.filter(n => !snapHasFlags(n))
    const flagged = names.filter(snapHasFlags)
    return [
      plain.length && [m.install, plain],
      ...flagged.map(n => [m.install, [n]]),
    ].filter(Boolean)
  }
  return [[m.install, names.map(n => (m.prefix || '') + n)]]
}

function header(manager, entries, skipped, opts, comment = '#') {
  if (!opts.comments) return []
  const lines = [
    `${comment} Repoverse install script`,
    `${comment} Package manager: ${manager.short} (${manager.label})`,
    `${comment} Packages: ${entries.length}`,
    `${comment} Generated with ${SITE_URL}`,
  ]
  if (skipped.length) {
    lines.push(`${comment} Not available via ${manager.short}, skipped: ${skipped.map(t => t.name).join(', ')}`)
  }
  return lines
}

function buildShScript(manager, entries, skipped, opts) {
  const m = shManagers[manager.id]
  const c = opts.comments
  const out = ['#!/bin/sh', ...header(manager, entries, skipped, opts), '']

  if (!opts.resilient) out.push('set -e', '')
  if (SYSTEM_MANAGERS.has(manager.id) || manager.id === 'yay') {
    if (c) out.push('# Use sudo unless already root')
    out.push('SUDO=""', 'if [ "$(id -u)" -ne 0 ]; then SUDO="sudo"; fi', '')
  }
  if (manager.id === 'brew' || manager.id === 'yay' || manager.id === 'nix') {
    out.push('if [ "$(id -u)" -eq 0 ]; then', `  echo "Run this script as a normal user, not root (${manager.short} refuses root)." >&2`, '  exit 1', 'fi', '')
  }
  if (m.env) out.push(...m.env, '')

  if (opts.bootstrap && m.bootstrap) {
    if (c) out.push(`# Make sure ${manager.short} is ready`)
    out.push(...m.bootstrap, '')
  }

  const repos = opts.repos ? repoLines(manager, entries) : []
  if (repos.length) {
    if (c) out.push('# Third-party repositories')
    if (m.repoPrereq?.length) out.push(...m.repoPrereq)
    for (const { tool, lines } of repos) {
      if (c) out.push(`# ${tool.name}`)
      out.push(...lines)
    }
    out.push('')
  }

  const refresh = opts.update || repos.length ? m.refresh : []
  const upgrade = opts.upgrade ? m.upgrade : []
  if (refresh.length || upgrade.length) {
    if (c) out.push(opts.upgrade ? '# Refresh and upgrade the system' : '# Refresh package indexes')
    out.push(...refresh, ...upgrade, '')
  }

  const groups = shInstallGroups(manager, entries)
  if (opts.resilient) {
    if (c) out.push('# Install one by one; failures are collected and reported at the end')
    out.push(
      'FAILED=""',
      'try() {',
      '  printf "\\n==> %s\\n" "$*"',
      '  "$@" || FAILED="${FAILED}',
      '  - $*"',
      '}',
      '',
    )
    for (const [cmd, names] of groups) for (const n of names) out.push(`try ${cmd} ${n}`)
    out.push(
      '',
      'if [ -n "$FAILED" ]; then',
      '  printf "\\nThese commands failed:%s\\n" "$FAILED" >&2',
      '  exit 1',
      'fi',
      'printf "\\nAll done.\\n"',
    )
  } else {
    if (c) out.push('# Install everything')
    for (const [cmd, names] of groups) out.push(`${cmd} ${names.join(' ')}`)
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n'
}

// ------------------------------------------------------------
// Windows (PowerShell)
// ------------------------------------------------------------
const WINGET_FLAGS = '-e --accept-package-agreements --accept-source-agreements'
// Microsoft Store ids (9XXXXXXXXXXX / XPXXXXXXXXXXXX) come from the msstore source
const STORE_ID = '^(9[0-9A-Z]{11}|XP[0-9A-Z]{12})$'
export const isStoreId = (id) => new RegExp(STORE_ID).test(id)
const wingetSourceExpr = (v) => `(if (${v} -match '${STORE_ID}') { 'msstore' } else { 'winget' })`

function psList(names) {
  return `@(\n${names.map(n => `  '${n}'`).join(',\n')}\n)`
}

function buildPsScript(manager, entries, skipped, opts) {
  const c = opts.comments
  const names = entries.map(e => e.name)
  const out = [...header(manager, entries, skipped, opts), '']
  if (c) out.push('# Run in PowerShell. Example: powershell -ExecutionPolicy Bypass -File .\\repoverse-install.ps1', '')
  out.push("$ErrorActionPreference = 'Continue'", '$failed = @()', '')

  if (manager.id === 'choco') {
    if (c) out.push('# Chocolatey installs system-wide and needs an elevated (Administrator) shell')
    out.push(
      '$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)',
      "if (-not $isAdmin) { Write-Error 'Please run this script as Administrator.'; exit 1 }",
      '',
    )
  }

  if (opts.bootstrap) {
    if (manager.id === 'winget') {
      out.push(
        'if (-not (Get-Command winget -ErrorAction SilentlyContinue)) {',
        "  Write-Error 'winget not found. Install \"App Installer\" from the Microsoft Store: https://apps.microsoft.com/detail/9NBLGGH4NNS1'",
        '  exit 1',
        '}',
        '',
      )
    } else if (manager.id === 'scoop') {
      out.push(
        'if (-not (Get-Command scoop -ErrorAction SilentlyContinue)) {',
        '  Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force',
        '  Invoke-RestMethod -Uri https://get.scoop.sh | Invoke-Expression',
        '}',
        '',
      )
    } else if (manager.id === 'choco') {
      out.push(
        'if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {',
        '  Set-ExecutionPolicy Bypass -Scope Process -Force',
        '  [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072',
        "  Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))",
        '}',
        '',
      )
    }
  }

  if (manager.id === 'scoop') {
    const buckets = [...new Set(names.map(scoopBucket).filter(b => b && b !== 'main'))]
    if (buckets.length) {
      if (c) out.push('# Buckets need git')
      out.push('scoop install git')
      for (const b of buckets) {
        out.push(KNOWN_SCOOP_BUCKETS.has(b) ? `scoop bucket add ${b}` : `# Unknown bucket "${b}": add it manually with scoop bucket add ${b} <url>`)
      }
      out.push('')
    }
  }

  const refresh = {
    winget: { update: ['winget source update'], upgrade: [`winget upgrade --all ${WINGET_FLAGS}`] },
    scoop: { update: ['scoop update'], upgrade: ['scoop update *'] },
    choco: { update: [], upgrade: ['choco upgrade all -y'] },
  }[manager.id]
  const pre = [...(opts.update ? refresh.update : []), ...(opts.upgrade ? refresh.upgrade : [])]
  if (pre.length) out.push(...pre, '')

  const installCmd = {
    winget: (v) => `winget install --id ${v} --source ${wingetSourceExpr(v)} ${WINGET_FLAGS}`,
    scoop: (v) => `scoop install ${v}`,
    choco: (v) => `choco install -y ${v}`,
  }[manager.id]

  if (manager.id === 'winget' || opts.resilient) {
    if (c) out.push('# Install one by one; failures are collected and reported at the end')
    out.push(
      `$packages = ${psList(names)}`,
      'foreach ($p in $packages) {',
      '  Write-Host "`n==> $p" -ForegroundColor Cyan',
      `  ${installCmd('$p')}`,
      '  if ($LASTEXITCODE -ne 0) { $failed += $p }',
      '}',
    )
  } else {
    out.push(installCmd(names.join(' ')), "if ($LASTEXITCODE -ne 0) { $failed += 'install' }")
  }

  out.push(
    '',
    'if ($failed.Count -gt 0) {',
    "  Write-Warning (\"These packages failed: \" + ($failed -join ', '))",
    '  exit 1',
    '}',
    "Write-Host \"`nAll done.\" -ForegroundColor Green",
  )
  return out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n'
}

// ------------------------------------------------------------
// Alternative export formats
// ------------------------------------------------------------
function oneLiner(manager, entries) {
  const names = entries.map(e => e.name)
  if (manager.platform === 'windows') {
    if (manager.id === 'winget') return `${names.map(n => `'${n}'`).join(',')} | ForEach-Object { winget install --id $_ --source ${wingetSourceExpr('$_')} ${WINGET_FLAGS} }\n`
    if (manager.id === 'scoop') return `scoop install ${names.join(' ')}\n`
    return `choco install -y ${names.join(' ')}\n`
  }
  const sudo = SYSTEM_MANAGERS.has(manager.id) ? 'sudo ' : ''
  const m = shManagers[manager.id]
  const refresh = m.refresh.map(r => r.replace('$SUDO ', sudo))
  const installs = shInstallGroups(manager, entries).map(([cmd, ns]) => `${cmd.replace('$SUDO ', sudo)} ${ns.join(' ')}`)
  const env = manager.id === 'nix' ? 'NIXPKGS_ALLOW_UNFREE=1 ' : ''
  const flathub = manager.id === 'flatpak' ? ['flatpak remote-add --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo'] : []
  return [...flathub, ...refresh, ...installs.map(i => env + i)].join(' && ') + '\n'
}

function brewfile(entries) {
  const names = entries.map(e => e.name)
  const taps = [...new Set(names.map(brewTap).filter(Boolean))]
  return [
    '# Brewfile generated by Repoverse. Install with: brew bundle --file=Brewfile',
    ...taps.map(t => `tap "${t}"`),
    ...names.filter(n => brewKind(n) === 'formula').map(n => `brew "${n}"`),
    ...names.filter(n => brewKind(n) === 'cask').map(n => `cask "${brewName(n)}"`),
  ].join('\n') + '\n'
}

function wingetJson(entries) {
  const source = (name, argument, identifier, type, ids) => ({
    Packages: ids.map(id => ({ PackageIdentifier: id })),
    SourceDetails: { Argument: argument, Identifier: identifier, Name: name, Type: type },
  })
  const names = entries.map(e => e.name)
  const store = names.filter(isStoreId)
  const community = names.filter(n => !isStoreId(n))
  const doc = {
    $schema: 'https://aka.ms/winget-packages.schema.2.0.json',
    CreationDate: '2026-01-01T00:00:00.000-00:00',
    Sources: [
      ...(community.length ? [source('winget', 'https://cdn.winget.microsoft.com/cache', 'Microsoft.Winget.Source_8wekyb3d8bbwe', 'Microsoft.PreIndexed.Package', community)] : []),
      ...(store.length ? [source('msstore', 'https://storeedgefd.dsx.mp.microsoft.com/v9.0', 'StoreEdgeFD', 'Microsoft.Rest', store)] : []),
    ],
    WinGetVersion: '1.9.0',
  }
  return JSON.stringify(doc, null, 2) + '\n'
}

function chocoConfig(entries) {
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<!-- Install with: choco install packages.config -y -->',
    '<packages>',
    ...entries.map(e => `  <package id="${e.name}" />`),
    '</packages>',
  ].join('\n') + '\n'
}

function nixosConfig(entries) {
  return [
    '# NixOS: merge into /etc/nixos/configuration.nix, then run: sudo nixos-rebuild switch',
    '{ pkgs, ... }:',
    '{',
    '  nixpkgs.config.allowUnfree = true;',
    '  environment.systemPackages = with pkgs; [',
    ...entries.map(e => `    ${e.name}`),
    '  ];',
    '}',
  ].join('\n') + '\n'
}

const DOCKER_IMAGES = {
  apt: ['ubuntu:24.04', 'apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends', '&& rm -rf /var/lib/apt/lists/*'],
  kali: ['kalilinux/kali-rolling', 'apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends', '&& rm -rf /var/lib/apt/lists/*'],
  dnf: ['fedora:latest', 'dnf install -y', '&& dnf clean all'],
  pacman: ['archlinux:latest', 'pacman -Syu --needed --noconfirm', '&& pacman -Scc --noconfirm'],
  zypper: ['opensuse/tumbleweed', 'zypper --non-interactive install', '&& zypper clean --all'],
  apk: ['alpine:latest', 'apk add --no-cache', ''],
}

function dockerfile(manager, entries) {
  const [image, install, cleanup] = DOCKER_IMAGES[manager.id]
  const pkgs = entries.map(e => `      ${e.name}`).join(' \\\n')
  return [
    '# Dockerfile generated by Repoverse (third-party repos are not included)',
    `FROM ${image}`,
    `RUN ${install} \\`,
    pkgs + (cleanup ? ` \\\n    ${cleanup}` : ''),
  ].join('\n') + '\n'
}

function ansible(manager, entries) {
  const list = entries.map(e => `          - ${e.name}`)
  const head = ['# Ansible playbook generated by Repoverse. Run with: ansible-playbook -i inventory repoverse.yml', '- name: Install packages with Repoverse', '  hosts: all']
  if (manager.id === 'brew') {
    const formulae = entries.filter(e => brewKind(e.name) === 'formula').map(e => `          - ${e.name}`)
    const casks = entries.filter(e => brewKind(e.name) === 'cask').map(e => `          - ${brewName(e.name)}`)
    return [...head, '  tasks:',
      ...(formulae.length ? ['    - name: Homebrew formulae', '      community.general.homebrew:', '        name:', ...formulae, '        state: present'] : []),
      ...(casks.length ? ['    - name: Homebrew casks', '      community.general.homebrew_cask:', '        name:', ...casks, '        state: present'] : []),
    ].join('\n') + '\n'
  }
  if (manager.id === 'choco') {
    return [...head, '  tasks:', '    - name: Chocolatey packages', '      chocolatey.chocolatey.win_chocolatey:', '        name:', ...list, '        state: present'].join('\n') + '\n'
  }
  return [...head, '  become: true', '  tasks:', '    - name: Install packages', '      ansible.builtin.package:', '        name:', ...list, '        state: present'].join('\n') + '\n'
}

// ------------------------------------------------------------
// Public API
// ------------------------------------------------------------
export const formats = [
  { id: 'script', label: 'Script', managers: null },
  { id: 'oneliner', label: 'One-liner', managers: null },
  { id: 'list', label: 'Package list', managers: null },
  { id: 'brewfile', label: 'Brewfile', managers: ['brew'], filename: 'Brewfile' },
  { id: 'wingetjson', label: 'winget import', managers: ['winget'], filename: 'repoverse-winget.json' },
  { id: 'chococonfig', label: 'packages.config', managers: ['choco'], filename: 'packages.config' },
  { id: 'nixos', label: 'configuration.nix', managers: ['nix'], filename: 'repoverse.nix' },
  { id: 'dockerfile', label: 'Dockerfile', managers: Object.keys(DOCKER_IMAGES), filename: 'Dockerfile' },
  { id: 'ansible', label: 'Ansible', managers: ['apt', 'kali', 'dnf', 'pacman', 'zypper', 'apk', 'brew', 'choco'], filename: 'repoverse.yml' },
]

export const formatsFor = (manager) => formats.filter(f => !f.managers || f.managers.includes(manager.id))

export function filenameFor(manager, formatId) {
  const f = formats.find(x => x.id === formatId)
  if (f?.filename) return f.filename
  if (formatId === 'list') return `repoverse-${manager.id}.txt`
  return manager.platform === 'windows' ? 'repoverse-install.ps1' : 'repoverse-install.sh'
}

/**
 * Generate output for the given selection.
 * @returns {{ text: string, entries: object[], skipped: object[], filename: string }}
 */
export function generate({ manager, tools = [], custom = [], options = {}, format = 'script' }) {
  const opts = { ...defaultOptions, ...options }
  const { entries, skipped } = resolveSelection(manager, tools, custom)
  const filename = filenameFor(manager, format)
  if (entries.length === 0) {
    const text = [
      '# Nothing selected yet.',
      `# Pick tools on the left: they will be installed with ${manager.short} (${manager.label}).`,
      ...(skipped.length ? [`# Selected but not available via ${manager.short}: ${skipped.map(t => t.name).join(', ')}`] : []),
    ].join('\n') + '\n'
    return { text, entries, skipped, filename, empty: true }
  }
  // Config-style exports cannot register third-party repos, so packages
  // that need one are left out and listed instead.
  const needsRepo = (e) => e.tool && repoSetup[e.tool.id]?.[repoKeyOf(manager)]
  const noRepoFormats = ['oneliner', 'dockerfile', 'ansible']
  let usable = entries
  let repoNote = ''
  if (noRepoFormats.includes(format) && entries.some(needsRepo)) {
    usable = entries.filter(e => !needsRepo(e))
    repoNote = `# Left out (need a third-party repo, use the Script tab): ${entries.filter(needsRepo).map(e => e.tool.name).join(', ')}\n`
    if (usable.length === 0) return { text: repoNote, entries, skipped, filename, empty: false }
  }
  let text
  switch (format) {
    case 'oneliner': text = repoNote + oneLiner(manager, usable); break
    case 'list': text = entries.map(e => e.name).join('\n') + '\n'; break
    case 'brewfile': text = brewfile(entries); break
    case 'wingetjson': text = wingetJson(entries); break
    case 'chococonfig': text = chocoConfig(entries); break
    case 'nixos': text = nixosConfig(entries); break
    case 'dockerfile': text = repoNote + dockerfile(manager, usable); break
    case 'ansible': text = repoNote + ansible(manager, usable); break
    default:
      text = manager.platform === 'windows'
        ? buildPsScript(manager, entries, skipped, opts)
        : buildShScript(manager, entries, skipped, opts)
  }
  return { text, entries, skipped, filename, empty: false }
}
