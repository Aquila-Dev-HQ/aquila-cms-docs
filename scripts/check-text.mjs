// Checks the text rules of the site that a machine can check.
import fs from 'node:fs'
import path from 'node:path'
import sidebar from '../.vitepress/sidebar.mts'
import { markdownFiles } from './check-sidebar.mjs'

/** Pages that are not written yet: they need no closing link. Take a page off the list when you write it. */
export const PENDING = [
  'basics/showing-content.md',
]

// Files about the repository, which are not pages of the site.
const REPOSITORY_FILES = ['README.md', 'SECURITY.md', 'LICENSE']

const LAST_PAGE = `${sidebar.at(-1).items.at(-1).link.slice(1)}.md`

// What no line may contain: in any file, and in the files of the site.
const EVERYWHERE = [
  [/\u2014/, 'an em dash'],
  [/\/home\//, 'the path of a home folder'],
]
const IN_THE_SITE = [
  [/Laravel|\bPlay Framework|\bPlay 1\.|WordPress|Strapi|Django|Ruby on Rails/i, 'a comparison with another product'],
]

/** Marks each line that belongs to a code fence, the fences themselves included. */
export function inFence(lines) {
  let fence = null
  return lines.map((line) => {
    const [, marks, rest] = line.match(/^\s*(`{3,}|~{3,})(.*)$/) ?? []
    if (!fence) {
      fence = marks ?? null
      return fence !== null
    }
    if (marks?.startsWith(fence) && !rest.trim()) fence = null
    return true
  })
}

/** Whether a line has a Markdown link to a page of the site other than the given one. */
function linksElsewhere(line, file) {
  return [...line.matchAll(/(?<!!)\[[^\]]*\]\(\s*([^)\s]+)[^)]*\)/g)].some(([, target]) => {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) return false
    let page = target.replace(/[#?].*$/, '')
    page = page.startsWith('/') ? page.slice(1) : path.posix.join(path.posix.dirname(file), page)
    return `${page.replace(/\.(md|html)$/, '')}.md` !== file
  })
}

/** The heading and closing link of a page, as [line number, what is wrong]. */
function checkPage(file, lines) {
  const problems = []
  const fenced = inFence(lines)
  if (!/^# +\S/.test(lines[0])) problems.push([1, 'the first line is not a "# " heading'])
  lines.forEach((line, index) => {
    if (index > 0 && !fenced[index] && line.startsWith('# ')) problems.push([index + 1, 'a second "# " heading'])
  })

  const last = lines.map((line, index) => index).filter((index) => lines[index].trim()).slice(-5)
  const linked = last.some((index) => !fenced[index] && linksElsewhere(lines[index], file))
  const end = (last.at(-1) ?? 0) + 1
  if (PENDING.includes(file)) {
    if (linked) problems.push([end, 'no longer pending: take the page off PENDING in scripts/check-text.mjs'])
  } else if (!linked && file !== LAST_PAGE) {
    problems.push([end, 'no link to another page in the last five lines'])
  }
  return problems
}

export function checkText(root) {
  const files = [...markdownFiles(root), ...(fs.existsSync(path.join(root, 'LICENSE')) ? ['LICENSE'] : [])]
  return files.flatMap((file) => {
    const lines = fs.readFileSync(path.join(root, file), 'utf8').split(/\r?\n/)
    const ofTheRepository = REPOSITORY_FILES.includes(file)
    const rules = ofTheRepository ? EVERYWHERE : [...EVERYWHERE, ...IN_THE_SITE]
    const problems = lines.flatMap((line, index) =>
      rules.filter(([pattern]) => pattern.test(line)).map(([, what]) => [index + 1, what]))
    // The home page is laid out by its front matter and has no heading or next page.
    if (!ofTheRepository && file !== 'index.md') problems.push(...checkPage(file, lines))
    return problems.map(([number, what]) => `${file}:${number}: ${what}`)
  })
}

if (import.meta.main) {
  const messages = checkText(path.join(import.meta.dirname, '..'))
  for (const message of messages) console.error(message)
  process.exitCode = messages.length ? 1 : 0
}
