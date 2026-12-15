import { describe, it, expect } from 'vitest'
import { generate, isValidPackageName, isStoreId, formatsFor, resolveSelection } from '../src/lib/generator.js'
import { managers, managerById } from '../src/data/managers.js'
import { toolById, tools } from '../src/data/catalog/index.js'

const pick = (...ids) => ids.map(id => toolById[id])
const gen = (managerId, ids, extra = {}) => generate({ manager: managerById[managerId], tools: pick(...ids), ...extra })

describe('package name validation', () => {
  it('accepts real package names', () => {
    for (const n of ['nmap', 'python3-scapy', 'Git.Git', 'extras/vlc', 'cask:firefox', 'hashicorp/tap/terraform', 'g++', 'postgresql@17', 'nixpkgs:foo']) {
      expect(isValidPackageName(n), n).toBe(true)
    }
  })
  it('rejects anything that could escape a shell word', () => {
    for (const n of ['', 'a b', 'a;rm -rf /', '$(id)', '`id`', 'a|b', 'a&b', "a'b", 'a"b', '-rf', '../x', 'a>b', 'a\nb', 'x'.repeat(101)]) {
      expect(isValidPackageName(n), JSON.stringify(n)).toBe(false)
    }
  })
  it('drops invalid custom names from the output', () => {
    const r = gen('apt', ['nmap'], { custom: ['htop', 'evil;reboot', '$(whoami)'] })
    expect(r.text).toContain('htop')
    expect(r.text).not.toContain('reboot')
    expect(r.text).not.toContain('whoami')
  })
})

describe('apt / kali', () => {
  it('registers third-party repos before installing', () => {
    const r = gen('apt', ['chrome', 'vscode', 'nmap'])
    const repo = r.text.indexOf('google-chrome.gpg')
    const update = r.text.indexOf('apt-get update')
    const install = r.text.indexOf('apt-get install -y google-chrome-stable')
    expect(repo).toBeGreaterThan(-1)
    expect(update).toBeGreaterThan(repo)
    expect(install).toBeGreaterThan(update)
    const code = r.text.split('\n').filter(l => !l.trim().startsWith('#')).join('\n')
    expect(code).not.toMatch(/(^|[^$])\bsudo /m) // only $SUDO, so it works as root too
  })
  it('can skip third-party repos', () => {
    const r = gen('apt', ['chrome'], { options: { repos: false } })
    expect(r.text).not.toContain('google-chrome.gpg')
  })
  it('uses Kali package names and falls back to Debian ones', () => {
    const r = gen('kali', ['burpsuite', 'nmap'])
    expect(r.text).toContain('apt-get install -y burpsuite')
    expect(r.text).toContain('apt-get install -y nmap')
    expect(gen('apt', ['burpsuite']).skipped.map(t => t.id)).toEqual(['burpsuite'])
  })
  it('bulk mode installs in one command with set -e', () => {
    const r = gen('apt', ['nmap', 'git', 'curl'], { options: { resilient: false } })
    expect(r.text).toContain('set -e')
    expect(r.text).toContain('$SUDO apt-get install -y nmap git curl')
  })
  it('resilient mode collects failures', () => {
    const r = gen('apt', ['nmap', 'git'])
    expect(r.text).not.toContain('set -e')
    expect(r.text).toContain('try $SUDO apt-get install -y nmap')
    expect(r.text).toContain('These commands failed')
  })
  it('lists skipped tools in the header', () => {
    const r = gen('apt', ['nmap', 'x64dbg'])
    expect(r.text).toContain('skipped: x64dbg')
  })
})

describe('other Linux managers', () => {
  it('dnf', () => expect(gen('dnf', ['nmap']).text).toContain('dnf install -y nmap'))
  it('pacman upgrades with -Syu and installs with --needed', () => {
    const t = gen('pacman', ['nmap']).text
    expect(t).toContain('pacman -Syu --noconfirm')
    expect(t).toContain('pacman -S --needed --noconfirm nmap')
  })
  it('yay bootstraps itself and prefers AUR names', () => {
    const t = gen('yay', ['postman', 'nmap']).text
    expect(t).toContain('yay-bin.git')
    expect(t).toContain('yay -S --needed --noconfirm postman-bin')
    expect(t).toContain('refuses root')
  })
  it('zypper / apk', () => {
    expect(gen('zypper', ['nmap']).text).toContain('zypper --non-interactive install nmap')
    expect(gen('apk', ['nmap']).text).toContain('apk add nmap')
  })
  it('nix uses flake references and allows unfree', () => {
    const t = gen('nix', ['vscode']).text
    expect(t).toContain('nixpkgs#vscode')
    expect(t).toContain('NIXPKGS_ALLOW_UNFREE=1')
  })
  it('flatpak adds Flathub', () => {
    const t = gen('flatpak', ['vlc']).text
    expect(t).toContain('flatpak remote-add --if-not-exists flathub')
    expect(t).toContain('flatpak install -y --noninteractive flathub org.videolan.VLC')
  })
  it('snap installs classic snaps on their own line', () => {
    const t = gen('snap', ['vscode', 'vlc'], { options: { resilient: false } }).text
    expect(t).toContain('$SUDO snap install vlc')
    expect(t).toContain('$SUDO snap install code --classic')
  })
})

describe('Homebrew', () => {
  it('splits formulae and casks', () => {
    const t = gen('brew', ['nmap', 'firefox'], { options: { resilient: false } }).text
    expect(t).toContain('brew install nmap')
    expect(t).toContain('brew install --cask firefox')
  })
  it('exports a Brewfile with taps', () => {
    const t = gen('brew', ['terraform', 'firefox', 'git'], { format: 'brewfile' }).text
    expect(t).toContain('tap "hashicorp/tap"')
    expect(t).toContain('brew "hashicorp/tap/terraform"')
    expect(t).toContain('cask "firefox"')
    expect(t).toContain('brew "git"')
  })
})

describe('Windows', () => {
  it('winget loops over ids and accepts agreements', () => {
    const r = gen('winget', ['vscode', 'git'])
    expect(r.filename).toBe('repoverse-install.ps1')
    expect(r.text).toContain("'Microsoft.VisualStudioCode'")
    expect(r.text).toContain("winget install --id $p --source (if ($p -match")
    expect(r.text).toContain("{ 'msstore' } else { 'winget' }")
    expect(r.text).not.toContain('#!/bin/sh')
  })
  it('Microsoft Store ids go to the msstore source', () => {
    expect(isStoreId('9NKSQGP7F2NH')).toBe(true)
    expect(isStoreId('XPDNZJFNCR1B07')).toBe(true)
    expect(isStoreId('Git.Git')).toBe(false)
    const doc = JSON.parse(generate({ manager: managerById.winget, custom: ['Git.Git', '9NKSQGP7F2NH'], format: 'wingetjson' }).text)
    expect(doc.Sources.map(s => s.SourceDetails.Name)).toEqual(['winget', 'msstore'])
    expect(doc.Sources[1].Packages[0].PackageIdentifier).toBe('9NKSQGP7F2NH')
  })
  it('winget import JSON is valid', () => {
    const doc = JSON.parse(gen('winget', ['vscode', 'git'], { format: 'wingetjson' }).text)
    expect(doc.Sources[0].Packages.map(p => p.PackageIdentifier)).toEqual(['Microsoft.VisualStudioCode', 'Git.Git'])
  })
  it('scoop adds the buckets it needs', () => {
    const t = gen('scoop', ['vlc', 'git'], { options: { resilient: false } }).text
    expect(t).toContain('scoop bucket add extras')
    expect(t).toContain('scoop install extras/vlc git')
  })
  it('choco requires admin and exports packages.config', () => {
    expect(gen('choco', ['git']).text).toContain('Administrator')
    expect(gen('choco', ['git'], { format: 'chococonfig' }).text).toContain('<package id="git" />')
  })
})

describe('export formats', () => {
  it('Dockerfile leaves out repo-only packages', () => {
    const t = gen('apt', ['chrome', 'nmap'], { format: 'dockerfile' }).text
    expect(t).toContain('FROM ubuntu:24.04')
    expect(t).toContain('nmap')
    expect(t).toContain('Left out')
    expect(t).not.toContain('google-chrome-stable')
  })
  it('NixOS snippet', () => {
    const t = gen('nix', ['git', 'pwntools'], { format: 'nixos' }).text
    expect(t).toContain('environment.systemPackages = with pkgs; [')
    expect(t).toContain('python3Packages.pwntools')
  })
  it('Ansible playbook', () => {
    expect(gen('dnf', ['nmap'], { format: 'ansible' }).text).toContain('ansible.builtin.package')
    expect(gen('brew', ['firefox'], { format: 'ansible' }).text).toContain('community.general.homebrew_cask')
  })
  it('one-liners', () => {
    expect(gen('apt', ['nmap', 'git'], { format: 'oneliner' }).text.trim()).toBe('sudo apt-get update && sudo apt-get install -y nmap git')
    expect(gen('brew', ['nmap'], { format: 'oneliner' }).text.trim()).toBe('brew update && brew install nmap')
  })
  it('format lists depend on the manager', () => {
    expect(formatsFor(managerById.brew).map(f => f.id)).toContain('brewfile')
    expect(formatsFor(managerById.apt).map(f => f.id)).not.toContain('brewfile')
    expect(formatsFor(managerById.winget).map(f => f.id)).not.toContain('dockerfile')
  })
  it('every manager and format renders for the whole catalog', () => {
    for (const m of managers) {
      for (const f of formatsFor(m)) {
        const r = generate({ manager: m, tools, format: f.id })
        expect(r.text.length, `${m.id}/${f.id}`).toBeGreaterThan(10)
        expect(r.text, `${m.id}/${f.id}`).not.toContain('undefined')
      }
    }
  })
})

describe('selection', () => {
  it('handles an empty selection', () => {
    const r = gen('apt', [])
    expect(r.empty).toBe(true)
    expect(r.text).toContain('Nothing selected')
  })
  it('deduplicates package names', () => {
    const { entries } = resolveSelection(managerById.apt, pick('nmap', 'nmap'), ['nmap'])
    expect(entries).toHaveLength(1)
  })
})
