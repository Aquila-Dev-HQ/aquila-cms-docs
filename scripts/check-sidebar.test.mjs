import { describe, test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkSidebar } from './check-sidebar.mjs'

const roots = []
afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true })
})

function site(...files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sidebar-'))
  roots.push(root)
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), '# Title\n')
  }
  return root
}

function sidebar(...links) {
  return [{ text: 'Group', items: links.map((link) => ({ text: 'Page', link })) }]
}

describe('checkSidebar', () => {
  test('a clean site has no messages', () => {
    const root = site('further/limits.md', 'start/introduction.md')
    assert.deepEqual(checkSidebar(root, sidebar('/start/introduction', '/further/limits')), [])
  })

  test('an entry without a file is named', () => {
    const root = site('further/limits.md')
    const messages = checkSidebar(root, sidebar('/start/introduction', '/further/limits'))
    assert.equal(messages.length, 1)
    assert.match(messages[0], /\/start\/introduction/)
  })

  test('a page that no entry names is named', () => {
    const root = site('further/limits.md', 'basics/orphan.md')
    const messages = checkSidebar(root, sidebar('/further/limits'))
    assert.equal(messages.length, 1)
    assert.match(messages[0], /basics\/orphan\.md/)
  })

  test('files that are not pages need no entry', () => {
    const root = site('further/limits.md', 'index.md', 'README.md', 'SECURITY.md',
      'node_modules/package/README.md', '.vitepress/notes.md')
    assert.deepEqual(checkSidebar(root, sidebar('/further/limits')), [])
  })

  for (const link of ['start/introduction', '/start/introduction.md', '/start/introduction/']) {
    test(`the badly formed link ${link} is reported`, () => {
      const root = site('further/limits.md', 'start/introduction.md')
      const messages = checkSidebar(root, sidebar(link, '/further/limits'))
      assert.ok(messages.some((message) => message.startsWith(`${link}:`)), messages.join('\n'))
    })
  }

  test('a link given twice is reported', () => {
    const root = site('further/limits.md')
    const messages = checkSidebar(root, sidebar('/further/limits', '/further/limits'))
    assert.equal(messages.length, 1)
    assert.match(messages[0], /\/further\/limits.*twice/)
  })

  test('the Limits page is required', () => {
    const root = site('start/introduction.md')
    const messages = checkSidebar(root, sidebar('/start/introduction'))
    assert.equal(messages.length, 1)
    assert.match(messages[0], /\/further\/limits/)
  })
})
