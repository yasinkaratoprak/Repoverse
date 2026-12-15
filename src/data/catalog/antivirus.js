// Antivirus and endpoint protection
export default [
  { id: 'malwarebytes', name: 'Malwarebytes', desc: 'Malware detection and removal', url: 'https://www.malwarebytes.com/', tags: ['antivirus'], pkg: { brew: 'cask:malwarebytes', winget: 'Malwarebytes.Malwarebytes', choco: 'malwarebytes' } },
  { id: 'clamav', name: 'ClamAV', desc: 'Open-source antivirus engine', url: 'https://www.clamav.net/', tags: ['antivirus', 'cli'], pkg: { apt: 'clamav', dnf: 'clamav', pacman: 'clamav', zypper: 'clamav', apk: 'clamav', nix: 'clamav', brew: 'clamav', winget: 'Cisco.ClamAV', choco: 'clamav' } },
  { id: 'avast', name: 'Avast Free Antivirus', desc: 'Free antivirus for Windows', url: 'https://www.avast.com/', tags: ['antivirus'], pkg: { winget: 'XPDNZJFNCR1B07', choco: 'avastfreeantivirus' } },
  { id: 'avg', name: 'AVG AntiVirus Free', desc: 'Free antivirus for Windows', url: 'https://www.avg.com/', tags: ['antivirus'], pkg: { winget: 'XP8BX2DWV7TF50' } },
  { id: 'rkhunter', name: 'rkhunter', desc: 'Rootkit, backdoor and local exploit scanner', url: 'https://rkhunter.sourceforge.net/', tags: ['rootkit', 'cli'], pkg: { apt: 'rkhunter', dnf: 'rkhunter', aur: 'rkhunter', zypper: 'rkhunter', apk: 'rkhunter', nix: 'rkhunter' } },
  { id: 'chkrootkit', name: 'chkrootkit', desc: 'Checks for signs of rootkits', url: 'http://www.chkrootkit.org/', tags: ['rootkit', 'cli'], pkg: { apt: 'chkrootkit', dnf: 'chkrootkit', aur: 'chkrootkit', nix: 'chkrootkit' } },
  { id: 'firewalld', name: 'firewalld', desc: 'Dynamic firewall manager', url: 'https://firewalld.org/', tags: ['firewall'], pkg: { apt: 'firewalld', dnf: 'firewalld', pacman: 'firewalld', zypper: 'firewalld', apk: 'firewalld', nix: 'firewalld' } },
  { id: 'ufw', name: 'UFW', desc: 'Uncomplicated Firewall (iptables/nftables frontend)', url: 'https://launchpad.net/ufw', tags: ['firewall', 'cli'], pkg: { apt: 'ufw', dnf: 'ufw', pacman: 'ufw', zypper: 'ufw', apk: 'ufw', nix: 'ufw' } },
  { id: 'gufw', name: 'Gufw', desc: 'Graphical frontend for UFW', url: 'https://gufw.org/', tags: ['firewall'], pkg: { apt: 'gufw', dnf: 'gufw', pacman: 'gufw', nix: 'gufw' } },
  { id: 'opensnitch', name: 'OpenSnitch', desc: 'Interactive application firewall for Linux', url: 'https://github.com/evilsocket/opensnitch', tags: ['firewall'], pkg: { apt: 'opensnitch', pacman: 'opensnitch', nix: 'opensnitch' } },
  { id: 'fail2ban', name: 'Fail2ban', desc: 'Ban IPs that show malicious signs (brute force)', url: 'https://github.com/fail2ban/fail2ban', tags: ['hardening', 'blueteam'], pkg: { apt: 'fail2ban', dnf: 'fail2ban', pacman: 'fail2ban', zypper: 'fail2ban', apk: 'fail2ban', nix: 'fail2ban', brew: 'fail2ban' } },
  { id: 'lynis', name: 'Lynis', desc: 'Security auditing and hardening for Unix systems', url: 'https://cisofy.com/lynis/', tags: ['audit', 'hardening'], pkg: { apt: 'lynis', dnf: 'lynis', pacman: 'lynis', zypper: 'lynis', apk: 'lynis', nix: 'lynis', brew: 'lynis' } },
]
