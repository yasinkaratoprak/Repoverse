// ============================================================
// Tool catalog. Each file exports an array of entries:
//   { id, name, desc, url, tags, category?, pkg: { <manager>: name } }
// A file-level default category is applied when an entry has none.
// `id` values are permanent: they are used in share links and
// saved selections, so never rename an existing id.
// ============================================================
import browsers from './browsers.js'
import messaging from './messaging.js'
import media from './media.js'
import imaging from './imaging.js'
import office from './office.js'
import utilities from './utilities.js'
import gaming from './gaming.js'
import runtimes from './runtimes.js'
import antivirus from './antivirus.js'
import editors from './editors.js'
import languages from './languages.js'
import devtools from './devtools.js'
import terminal from './terminal.js'
import networking from './networking.js'
import recon from './recon.js'
import offensive from './offensive.js'
import forensics from './forensics.js'
import moreEveryday from './more-everyday.js'
import moreDev from './more-dev.js'
import moreSecurity from './more-security.js'

const sources = [
  [browsers, 'browser'],
  [messaging, 'messaging'],
  [media, 'media'],
  [imaging, 'imaging'],
  [office, 'office'],
  [utilities, 'utilities'],
  [gaming, 'gaming'],
  [runtimes, 'runtimes'],
  [antivirus, 'security'],
  [editors, 'editors'],
  [languages, 'languages'],
  [devtools, 'dev'],
  [terminal, 'terminal'],
  [networking, 'networking'],
  [recon, 'infogathering'],
  [offensive, 'exploitation'],
  [forensics, 'forensics'],
  [moreEveryday, 'utilities'],
  [moreDev, 'dev'],
  [moreSecurity, 'infogathering'],
]

export const tools = sources.flatMap(([list, fallback]) =>
  list.map(t => ({ tags: [], ...t, category: t.category || fallback }))
)

// Category metadata. `group` drives the three top-level filters.
// `color` is a Tailwind text class used for badges.
export const categories = [
  // Everyday
  { id: 'browser', label: 'Browsers', emoji: '🌐', group: 'everyday', color: 'text-orange-400' },
  { id: 'messaging', label: 'Messaging', emoji: '💬', group: 'everyday', color: 'text-indigo-400' },
  { id: 'media', label: 'Media', emoji: '🎵', group: 'everyday', color: 'text-pink-400' },
  { id: 'imaging', label: 'Graphics & 3D', emoji: '🎨', group: 'everyday', color: 'text-yellow-400' },
  { id: 'office', label: 'Office & Notes', emoji: '📄', group: 'everyday', color: 'text-blue-400' },
  { id: 'gaming', label: 'Gaming', emoji: '🎮', group: 'everyday', color: 'text-emerald-400' },
  { id: 'compression', label: 'Compression', emoji: '🗜️', group: 'everyday', color: 'text-yellow-500' },
  { id: 'filesharing', label: 'File Sharing', emoji: '📤', group: 'everyday', color: 'text-green-500' },
  { id: 'storage', label: 'Cloud & Backup', emoji: '☁️', group: 'everyday', color: 'text-sky-400' },
  { id: 'privacy', label: 'Privacy & VPN', emoji: '🛡️', group: 'everyday', color: 'text-lime-400' },
  { id: 'utilities', label: 'Utilities', emoji: '🔧', group: 'everyday', color: 'text-cyan-400' },
  { id: 'security', label: 'Endpoint Security', emoji: '🔒', group: 'everyday', color: 'text-red-400' },
  { id: 'dotnet', label: '.NET', emoji: '🔷', group: 'everyday', color: 'text-purple-500' },
  { id: 'java', label: 'Java', emoji: '☕', group: 'everyday', color: 'text-red-500' },
  { id: 'science', label: 'Science & Learning', emoji: '🔭', group: 'everyday', color: 'text-emerald-300' },
  { id: 'vcredist', label: 'VC++ Redist', emoji: '🧩', group: 'everyday', color: 'text-slate-400' },
  // Developer
  { id: 'editors', label: 'Editors & IDEs', emoji: '📝', group: 'dev', color: 'text-ui-primary' },
  { id: 'languages', label: 'Languages', emoji: '🧬', group: 'dev', color: 'text-amber-400' },
  { id: 'dev', label: 'Dev Tools', emoji: '💻', group: 'dev', color: 'text-ui-info' },
  { id: 'terminal', label: 'Terminal & Shell', emoji: '⌨️', group: 'dev', color: 'text-green-400' },
  { id: 'cli', label: 'Modern CLI', emoji: '⚡', group: 'dev', color: 'text-yellow-300' },
  { id: 'containers', label: 'Containers & K8s', emoji: '🐳', group: 'dev', color: 'text-sky-500' },
  { id: 'cloud', label: 'Cloud & IaC', emoji: '🌩️', group: 'dev', color: 'text-violet-400' },
  { id: 'databases', label: 'Databases', emoji: '🗄️', group: 'dev', color: 'text-orange-300' },
  { id: 'ai', label: 'AI & LLMs', emoji: '🤖', group: 'dev', color: 'text-violet-300' },
  { id: 'networking', label: 'Networking', emoji: '🔌', group: 'dev', color: 'text-teal-300' },
  // Security
  { id: 'infogathering', label: 'Info Gathering', emoji: '🔍', group: 'security', color: 'text-cyan-400' },
  { id: 'osint', label: 'OSINT', emoji: '🛰️', group: 'security', color: 'text-sky-300' },
  { id: 'vulnanalysis', label: 'Vuln Analysis', emoji: '🩻', group: 'security', color: 'text-orange-500' },
  { id: 'webapps', label: 'Web Apps', emoji: '🕸️', group: 'security', color: 'text-blue-500' },
  { id: 'wireless', label: 'Wireless', emoji: '📡', group: 'security', color: 'text-indigo-400' },
  { id: 'exploitation', label: 'Exploitation', emoji: '💥', group: 'security', color: 'text-red-500' },
  { id: 'activedirectory', label: 'Active Directory', emoji: '🏰', group: 'security', color: 'text-fuchsia-400' },
  { id: 'password', label: 'Passwords & Stego', emoji: '🔑', group: 'security', color: 'text-yellow-500' },
  { id: 'forensics', label: 'Forensics', emoji: '🔬', group: 'security', color: 'text-purple-400' },
  { id: 'sniffing', label: 'Sniffing & MITM', emoji: '🕵️', group: 'security', color: 'text-teal-400' },
  { id: 'reverseengineering', label: 'Reverse Eng', emoji: '🔄', group: 'security', color: 'text-pink-500' },
  { id: 'maintainingaccess', label: 'Post-Exploitation', emoji: '🚪', group: 'security', color: 'text-green-600' },
  { id: 'defense', label: 'Blue Team', emoji: '🛡️', group: 'security', color: 'text-sky-400' },
  { id: 'socialengineering', label: 'Social Engineering', emoji: '🎣', group: 'security', color: 'text-rose-400' },
]

export const groups = [
  { id: 'everyday', label: 'Everyday Apps', emoji: '🏠' },
  { id: 'dev', label: 'Developer', emoji: '🛠️' },
  { id: 'security', label: 'Security', emoji: '🗡️' },
]

export const categoryById = Object.fromEntries(categories.map(c => [c.id, c]))
export const toolById = Object.fromEntries(tools.map(t => [t.id, t]))
