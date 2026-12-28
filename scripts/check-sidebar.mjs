// Checks that the sidebar and the pages match: every entry has a file and every page has an entry.
import fs from 'node:fs'
import path from 'node:path'
import sidebar from '../.vitepress/sidebar.mts'

// Markdown files at the top of the site that need no entry.
const NOT_PAGES = new Set(['index.md', 'README.md', 'SECURITY.md'])

// Other files of the repository, such as messages in the released software, send readers to these.
const REQUIRED = ['/further/limits']

/** The Markdown files under root, as paths from root with forward slashes. */
export function markdownFiles(root, folder = '') {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = path.posix.join(folder, entry.name)
    if (!entry.isDirectory()) return entry.name.endsWith('.md') ? [file] : []
    return entry.name === 'node_modules' || entry.name.startsWith('.') ? [] : markdownFiles(root, file)
  }).sort()
}

export function checkSidebar(root, sidebar) {
  const messages = []
  const pages = new Set(markdownFiles(root).filter((file) => !NOT_PAGES.has(file)))
  const links = new Set()
  const named = new Set()

  for (const { link } of sidebar.flatMap((group) => group.items)) {
    if (links.has(link)) {
      messages.push(`${link}: in the sidebar twice`)
      continue
    }
    links.add(link)
    if (!link.startsWith('/') || link.endsWith('.md') || link.endsWith('/')) {
      messages.push(`${link}: a sidebar link starts with / and does not end with .md or /`)
      continue
    }
    const file = `${link.slice(1)}.md`
    named.add(file)
    if (!pages.has(file)) messages.push(`${link}: in the sidebar, but there is no ${file}`)
  }

  for (const file of pages) {
    if (!named.has(file)) messages.push(`${file}: not in the sidebar`)
  }
  for (const link of REQUIRED) {
    if (!links.has(link)) messages.push(`${link}: must be in the sidebar`)
  }
  return messages
}

if (import.meta.main) {
  const messages = checkSidebar(path.join(import.meta.dirname, '..'), sidebar)
  for (const message of messages) console.error(message)
  process.exitCode = messages.length ? 1 : 0
}
