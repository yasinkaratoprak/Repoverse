// ============================================================
// Package managers. `resolve` returns the package name for a
// tool (or undefined when the tool is not available there).
// `platform` decides the script language: 'linux'/'mac' → POSIX sh,
// 'windows' → PowerShell.
// ============================================================
import { siKalilinux, siOpensuse, siAlpinelinux, siNixos, siChocolatey, siSnapcraft } from 'simple-icons'

const svg = (icon) => ({ path: icon.path, hex: icon.hex })

export const managers = [
  {
    id: 'apt', label: 'Ubuntu / Debian', short: 'apt', platform: 'linux', img: '/images/ubuntu.png',
    distros: 'Ubuntu, Debian, Linux Mint, Pop!_OS, elementary, Zorin',
    resolve: t => t.pkg.apt,
  },
  {
    id: 'kali', label: 'Kali Linux', short: 'apt (kali)', platform: 'linux', icon: svg(siKalilinux),
    distros: 'Kali Linux, Parrot OS (Kali-only packages fall back to the Debian name)',
    repoKey: 'apt',
    resolve: t => t.pkg.kali ?? t.pkg.apt,
  },
  {
    id: 'dnf', label: 'Fedora / RHEL', short: 'dnf', platform: 'linux', img: '/images/Fedora.png',
    distros: 'Fedora, Nobara, RHEL, Rocky, AlmaLinux (EPEL may be needed)',
    resolve: t => t.pkg.dnf,
  },
  {
    id: 'pacman', label: 'Arch (pacman)', short: 'pacman', platform: 'linux', img: '/images/pacman.png',
    distros: 'Arch Linux, EndeavourOS, Manjaro, CachyOS — official repos only',
    resolve: t => t.pkg.pacman,
  },
  {
    id: 'yay', label: 'Arch + AUR (yay)', short: 'yay', platform: 'linux', img: '/images/pacman.png',
    distros: 'Arch-based distros, official repos plus the AUR',
    resolve: t => t.pkg.aur ?? t.pkg.pacman,
  },
  {
    id: 'zypper', label: 'openSUSE', short: 'zypper', platform: 'linux', icon: svg(siOpensuse),
    distros: 'openSUSE Tumbleweed, Leap, Aeon',
    resolve: t => t.pkg.zypper,
  },
  {
    id: 'apk', label: 'Alpine', short: 'apk', platform: 'linux', icon: svg(siAlpinelinux),
    distros: 'Alpine Linux (edge / community), postmarketOS',
    resolve: t => t.pkg.apk,
  },
  {
    id: 'nix', label: 'Nix / NixOS', short: 'nix', platform: 'linux', icon: svg(siNixos),
    distros: 'NixOS, or the Nix package manager on any Linux / macOS',
    resolve: t => t.pkg.nix,
  },
  {
    id: 'flatpak', label: 'Flatpak', short: 'flatpak', platform: 'linux', img: '/images/flatpak.png',
    distros: 'Any Linux distro, apps from Flathub',
    resolve: t => t.pkg.flatpak,
  },
  {
    id: 'snap', label: 'Snap', short: 'snap', platform: 'linux', icon: svg(siSnapcraft),
    distros: 'Ubuntu and any distro with snapd',
    resolve: t => t.pkg.snap,
  },
  {
    id: 'brew', label: 'macOS (Homebrew)', short: 'brew', platform: 'mac', img: '/images/homebrew.png',
    distros: 'macOS, also Linux via Homebrew on Linux (formulae only)',
    resolve: t => t.pkg.brew,
  },
  {
    id: 'winget', label: 'Windows (winget)', short: 'winget', platform: 'windows', img: '/images/windows.png',
    distros: 'Windows 10 / 11 (built in via App Installer)',
    resolve: t => t.pkg.winget,
  },
  {
    id: 'scoop', label: 'Windows (Scoop)', short: 'scoop', platform: 'windows', monogram: 'S',
    distros: 'Windows, portable user-level installs',
    resolve: t => t.pkg.scoop,
  },
  {
    id: 'choco', label: 'Windows (Chocolatey)', short: 'choco', platform: 'windows', icon: svg(siChocolatey),
    distros: 'Windows, system-wide installs (run as Administrator)',
    resolve: t => t.pkg.choco,
  },
]

export const managerById = Object.fromEntries(managers.map(m => [m.id, m]))

export const platformGroups = [
  { id: 'linux', label: 'Linux' },
  { id: 'mac', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
]
