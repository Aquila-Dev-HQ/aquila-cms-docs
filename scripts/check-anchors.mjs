// Checks the anchors of the site: the part of an address after the #, which names a heading of a page.
//
//   node scripts/check-anchors.mjs           the Markdown files: the anchors that must be written on their headings
//   node scripts/check-anchors.mjs --built   the built site: every link in it points at a page and an anchor that exist
import fs from 'node:fs'
import path from 'node:path'
import { inFence } from './check-text.mjs'

// An anchor comes from the wording of its heading unless the heading ends with {#anchor}. Places outside the site
// link to these, so each is written on its heading and stays when the heading is reworded.
const PINNED = [
  ['/further/limits', 'associations-typed-with-a-replaceable-base'],
  ['/start/installation', 'systems'],
  ['/start/installation', 'another-port'],
  ['/start/installation', 'maven-could-not-get-the-aquila-packages'],
  ['/pages/urls', 'what-wins-at'],
]

// Pages that are linked to heading by heading: every heading below the title has its anchor written on it.
const EXPLICIT = ['further/limits.md', 'reference/spring.md']

const ANCHOR = /\s\{#([^\s}]+)\}\s*$/

/** The headings below the title of a Markdown text, as { number, anchor }: the anchor is the written one, if any. */
function headings(text) {
  const lines = text.split(/\r?\n/)
  const fenced = inFence(lines)
  return lines.flatMap((line, index) =>
    !fenced[index] && /^#{2,6} +\S/.test(line) ? [{ number: index + 1, anchor: line.match(ANCHOR)?.[1] }] : [])
}

export function checkSource(root, { pinned = PINNED, explicit = EXPLICIT } = {}) {
  const read = (file) => {
    const whole = path.join(root, file)
    return fs.existsSync(whole) ? headings(fs.readFileSync(whole, 'utf8')) : null
  }
  const messages = []

  for (const [page, anchor] of pinned) {
    const file = `${page.slice(1)}.md`
    const found = read(file)
    if (!found) {
      messages.push(`${file}: the page is gone, and other places link to ${page}#${anchor}`)
    } else if (!found.some((heading) => heading.anchor === anchor)) {
      messages.push(`${file}: no heading ends with {#${anchor}}, and other places link to ${page}#${anchor}`)
    }
  }

  for (const file of explicit) {
    const seen = new Set()
    for (const { number, anchor } of read(file) ?? []) {
      if (!anchor) messages.push(`${file}:${number}: the heading has no {#anchor}`)
      else if (seen.has(anchor)) messages.push(`${file}:${number}: the anchor {#${anchor}} is on this page twice`)
      seen.add(anchor)
    }
  }
  return messages
}

/** The files under a folder, as paths from it that start with a forward slash. */
function filesUnder(root, folder = '/') {
  return fs.readdirSync(path.join(root, folder), { withFileTypes: true }).flatMap((entry) => {
    const file = path.posix.join(folder, entry.name)
    return entry.isDirectory() ? filesUnder(root, file) : [file]
  }).sort()
}

/** The address of a built page: /start/intro for /start/intro.html, and / or /guide/ for an index.html. */
function addressOf(file) {
  return file.replace(/\.html$/, '').replace(/\/index$/, '/')
}

export function checkBuilt(dist) {
  if (!fs.existsSync(path.join(dist, 'index.html'))) return ['there is no built site: run "npm run docs:build"']

  const files = new Set(filesUnder(dist))
  const html = new Map([...files].filter((file) => file.endsWith('.html'))
    .map((file) => [file, fs.readFileSync(path.join(dist, file), 'utf8')]))
  const ids = new Map([...html].map(([file, text]) =>
    [file, new Set([...text.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id))]))

  const messages = []
  for (const [file, text] of html) {
    const from = addressOf(file)
    for (const [, href] of text.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
      // A link to another site, or one that is not an address of a page (mailto: and the like).
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue
      const url = new URL(href.replaceAll('&amp;', '&'), `http://site${from}`)
      const target = decodeURIComponent(url.pathname)
      const say = (what) => messages.push(`${from}: the link ${href} points at ${what}`)

      if (/\.[a-z0-9]+$/i.test(target) && !target.endsWith('.html')) {
        if (!files.has(target)) say('a file that does not exist')
        continue
      }
      const page = [target, `${target}.html`, path.posix.join(target, 'index.html')]
        .find((candidate) => html.has(candidate))
      if (!page) {
        say('a page that does not exist')
        continue
      }
      const anchor = decodeURIComponent(url.hash.slice(1))
      if (anchor && !ids.get(page).has(anchor)) say(`an anchor that ${addressOf(page)} does not have`)
    }
  }
  return messages
}

if (import.meta.main) {
  const root = path.join(import.meta.dirname, '..')
  const messages = process.argv.includes('--built')
    ? checkBuilt(path.join(root, '.vitepress', 'dist'))
    : checkSource(root)
  for (const message of messages) console.error(message)
  process.exitCode = messages.length ? 1 : 0
}
