// ============================================================
// Curated bundles. Applying a preset adds its tools to the
// current selection; tools that the chosen package manager
// does not carry are simply skipped in the script.
// ============================================================
export const presets = [
  {
    id: 'essentials', name: 'Fresh Install Essentials', emoji: '🧰', group: 'everyday',
    desc: 'The first things almost everyone installs on a new machine.',
    tools: ['firefox', 'chrome', 'vlc', '7zip', 'libreoffice', 'bitwarden', 'qbittorrent', 'localsend', 'flameshot', 'sharex', 'everything', 'powertoys', 'git', 'curl', 'wget'],
  },
  {
    id: 'privacy', name: 'Privacy Kit', emoji: '🕶️', group: 'everyday',
    desc: 'Hardened browsers, E2EE messengers, password managers and VPNs.',
    tools: ['librewolf', 'mullvad', 'tor', 'signal', 'session', 'bitwarden', 'keepassxc', 'protonvpn', 'mullvadvpn', 'wireguard', 'veracrypt', 'cryptomator', 'gnupg', 'bleachbit', 'opensnitch'],
  },
  {
    id: 'creator', name: 'Content Creator', emoji: '🎬', group: 'everyday',
    desc: 'Record, edit and publish video, audio and graphics.',
    tools: ['obs', 'kdenlive', 'davinci', 'shotcut', 'handbrake', 'audacity', 'ffmpeg', 'ytdlp', 'gimp', 'krita', 'inkscape', 'blender', 'easyeffects', 'upscayl'],
  },
  {
    id: 'gamer', name: 'Gamer', emoji: '🕹️', group: 'everyday',
    desc: 'Launchers, Proton tooling, overlays and emulators.',
    tools: ['steam', 'heroic', 'lutris', 'epicgames', 'gogalaxy', 'prismlauncher', 'retroarch', 'mangohud', 'gamemode', 'protonup', 'moonlight', 'discord', 'obs'],
  },
  {
    id: 'student', name: 'Student', emoji: '🎓', group: 'everyday',
    desc: 'Notes, references, flashcards, PDFs and LaTeX.',
    tools: ['obsidian', 'anki', 'zotero', 'libreoffice', 'xournalpp', 'okular', 'sumatrapdf', 'texlive', 'texstudio', 'drawio', 'zoom', 'teams', 'firefox'],
  },
  {
    id: 'webdev', name: 'Full-Stack Web Dev', emoji: '🧑‍💻', group: 'dev',
    desc: 'Editor, runtimes, API client, databases and containers.',
    tools: ['vscode', 'git', 'gh', 'nodejs', 'pnpm', 'bun', 'python', 'uv', 'docker', 'dockercompose', 'bruno', 'dbeaver', 'postgresql', 'redis', 'httpie', 'jq', 'deltadiff'],
  },
  {
    id: 'devops', name: 'DevOps & Cloud', emoji: '☸️', group: 'dev',
    desc: 'Kubernetes, IaC and the big-three cloud CLIs.',
    tools: ['docker', 'podman', 'kubectl', 'helm', 'k9s', 'kind', 'minikube', 'terraform', 'opentofu', 'ansible', 'awscli', 'azurecli', 'gcloud', 'trivy', 'jq', 'yq', 'lazydocker'],
  },
  {
    id: 'datasci', name: 'Data Science', emoji: '📊', group: 'dev',
    desc: 'Python tooling, R, Julia and notebooks-friendly editors.',
    tools: ['python', 'pipx', 'uv', 'r', 'julia', 'vscode', 'pycharm', 'git', 'sqlite', 'sqlitebrowser', 'postgresql', 'duf'],
  },
  {
    id: 'moderncli', name: 'Modern CLI', emoji: '⚡', group: 'dev',
    desc: 'Rust/Go rewrites of the classic Unix tools and a nice prompt.',
    tools: ['zsh', 'starship', 'tmux', 'fzf', 'ripgrep', 'fd', 'bat', 'eza', 'zoxide', 'btop', 'fastfetch', 'tldr', 'yazi', 'atuin', 'lazygit', 'deltadiff', 'neovim', 'glow'],
  },
  {
    id: 'localai', name: 'Local AI & LLMs', emoji: '🤖', group: 'dev',
    desc: 'Run language models on your own machine and code with them.',
    tools: ['ollama', 'lmstudio', 'jan', 'llamacpp', 'whispercpp', 'aider', 'opencode', 'anythingllm', 'comfyui', 'huggingfacecli', 'netron'],
  },
  {
    id: 'maker', name: 'Electronics & Maker', emoji: '🔌', group: 'dev',
    desc: 'Circuits, PCBs, simulation and 3D printing.',
    tools: ['kicad', 'fritzing', 'logisim', 'ngspice', 'gtkwave', 'freecad', 'cura', 'orcaslicer', 'arduino'],
  },
  {
    id: 'pentest', name: 'Pentest Starter', emoji: '🗡️', group: 'security',
    desc: 'The core kit for network and web penetration testing.',
    tools: ['nmap', 'netcat', 'metasploit-framework', 'searchsploit', 'burpsuite', 'sqlmap', 'ffuf', 'gobuster', 'nikto', 'hydra', 'john', 'hashcat', 'wireshark', 'seclists', 'wordlists', 'proxychains', 'exiftool'],
  },
  {
    id: 'bugbounty', name: 'Web / Bug Bounty', emoji: '🕸️', group: 'security',
    desc: 'Recon pipeline (ProjectDiscovery style) plus proxies and fuzzers.',
    tools: ['subfinder', 'amass', 'dnsx', 'httpx', 'naabu', 'katana', 'gau', 'nuclei', 'ffuf', 'feroxbuster', 'arjun', 'dalfox', 'burpsuite', 'caido', 'whatweb', 'wafw00f', 'seclists', 'sqlmap'],
  },
  {
    id: 'adredteam', name: 'Active Directory', emoji: '🏰', group: 'security',
    desc: 'Enumeration, relaying, Kerberos attacks and pivoting.',
    tools: ['impacket', 'netexec', 'responder', 'evilwinrm', 'bloodhound', 'bloodhoundpy', 'kerbrute', 'certipy', 'ldapdomaindump', 'enum4linux', 'smbmap', 'mimikatz', 'chisel', 'ligolong', 'proxychains', 'hashcat'],
  },
  {
    id: 'repwn', name: 'Reverse Engineering & Pwn', emoji: '🧠', group: 'security',
    desc: 'Disassemblers, debuggers and exploit-dev libraries for CTFs.',
    tools: ['ghidra', 'radare2', 'cutter', 'gdb', 'pwndbg', 'gdbgef', 'pwntools', 'imhex', 'binwalk', 'jadx', 'apktool', 'frida', 'x64dbg', 'detectiteasy', 'ilspy', 'nasm'],
  },
  {
    id: 'dfir', name: 'DFIR', emoji: '🔬', group: 'security',
    desc: 'Disk, memory and network forensics plus malware triage.',
    tools: ['autopsy', 'sleuthkit', 'volatility3', 'binwalk', 'foremost', 'bulk_extractor', 'testdisk', 'yara', 'exiftool', 'wireshark', 'tshark', 'cyberchef', 'guymager', 'clamav'],
  },
  {
    id: 'osint', name: 'OSINT', emoji: '🛰️', group: 'security',
    desc: 'People, domain and metadata reconnaissance.',
    tools: ['maltego', 'theHarvester', 'recon-ng', 'spiderfoot', 'sherlock', 'holehe', 'exiftool', 'subfinder', 'amass', 'whois', 'dnsutils', 'shodan', 'tor'],
  },
  {
    id: 'wireless', name: 'Wireless', emoji: '📡', group: 'security',
    desc: 'Wi-Fi capture, WPS attacks and handshake cracking.',
    tools: ['aircrack-ng', 'wifite', 'hcxdumptool', 'hcxtools', 'hashcat', 'kismet', 'bettercap', 'reaver', 'bully', 'pixiewps', 'mdk4', 'wireshark'],
  },
  {
    id: 'blueteam', name: 'Blue Team / Hardening', emoji: '🛡️', group: 'security',
    desc: 'Audit, firewall, intrusion prevention and scanning.',
    tools: ['lynis', 'rkhunter', 'chkrootkit', 'clamav', 'fail2ban', 'ufw', 'firewalld', 'opensnitch', 'trivy', 'yara', 'wireshark', 'tcpdump', 'nmap', 'testssl'],
  },
  {
    id: 'soc', name: 'SOC & Detection', emoji: '🚨', group: 'security',
    desc: 'Network monitoring, endpoint visibility and log hunting.',
    tools: ['suricata', 'zeek', 'osquery', 'crowdsec', 'auditd', 'aide', 'chainsaw', 'hayabusa', 'sigmacli', 'yarax', 'wireshark'],
  },
]

export const presetById = Object.fromEntries(presets.map(p => [p.id, p]))
