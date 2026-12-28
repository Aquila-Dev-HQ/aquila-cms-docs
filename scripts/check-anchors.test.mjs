import { describe, test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkBuilt, checkSource } from './check-anchors.mjs'

const roots = []

afterEach(() => {
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true })
})

/** Writes a map of file path to text into a new folder, and returns the folder. */
function folder(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'anchors-'))
  roots.push(root)
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), text)
  }
  return root
}

describe('checkBuilt', () => {
  const fields = '<h1 id="fields">Fields</h1><h2 id="types">Types <a class="header-anchor" href="#types">#</a></h2>'

  /** Checks a built site of two pages, the first holding the given HTML. */
  function built(html, more = {}) {
    return checkBuilt(folder({ 'start/intro.html': html, 'basics/fields.html': fields, 'index.html': '', ...more }))
  }

  test('links to pages and anchors that exist have no messages', () => {
    assert.deepEqual(built(
      '<h2 id="here">Here</h2><a href="#here">a</a><a href="/basics/fields#types">b</a>' +
      '<a href="/basics/fields">c</a><a href="/">d</a><a href="/basics/fields.html#types">e</a>'), [])
  })

  test('an anchor that the other page lacks is reported', () => {
    assert.deepEqual(built('<a class="x" href="/basics/fields#nope">a</a>'),
      ['/start/intro: the link /basics/fields#nope points at an anchor that /basics/fields does not have'])
  })

  test('an anchor that the same page lacks is reported', () => {
    assert.deepEqual(built('<a href="#nope">a</a>'),
      ['/start/intro: the link #nope points at an anchor that /start/intro does not have'])
  })

  test('a page that does not exist is reported', () => {
    assert.deepEqual(built('<a href="/basics/nope#types">a</a>'),
      ['/start/intro: the link /basics/nope#types points at a page that does not exist'])
  })

  test('a link written from the folder of the page is followed', () => {
    assert.deepEqual(built('<a href="../basics/fields#types">a</a><a href="../basics/fields#nope">b</a>'),
      ['/start/intro: the link ../basics/fields#nope points at an anchor that /basics/fields does not have'])
  })

  test('an anchor with an encoded character is found', () => {
    assert.deepEqual(built('<h2 id="caf\u00e9">x</h2><a href="#caf%C3%A9">a</a>'), [])
  })

  test('links to other sites are left alone', () => {
    assert.deepEqual(built(
      '<a href="https://example.com/basics/fields#nope">a</a><a href="//example.com/#nope">b</a>' +
      '<a href="mailto:someone@example.com">c</a>'), [])
  })

  test('a link to a file that is not a page needs the file', () => {
    assert.deepEqual(built('<a href="/logo.svg">a</a><a href="/nope.svg">b</a>', { 'logo.svg': '' }),
      ['/start/intro: the link /nope.svg points at a file that does not exist'])
  })

  test('the home page is / and a folder address is its index', () => {
    const messages = checkBuilt(folder({
      'index.html': '<h2 id="install">Install</h2><a href="/guide/#top">a</a><a href="/guide/#nope">b</a>',
      'guide/index.html': '<h2 id="top">Top</h2><a href="/#install">c</a>',
    }))
    assert.deepEqual(messages, ['/: the link /guide/#nope points at an anchor that /guide/ does not have'])
  })

  test('a folder that is not a built site is reported', () => {
    assert.deepEqual(checkBuilt(path.join(os.tmpdir(), 'anchors-no-such-folder')),
      ['there is no built site: run "npm run docs:build"'])
  })
})

describe('checkSource', () => {
  const pinned = [['/start/install', 'systems']]

  test('a pinned anchor written on its heading has no messages', () => {
    const root = folder({ 'start/install.md': '# Install\n\n## Systems {#systems}\n' })
    assert.deepEqual(checkSource(root, { pinned, explicit: [] }), [])
  })

  test('a pinned anchor that only the wording of a heading gives is reported', () => {
    const root = folder({ 'start/install.md': '# Install\n\n## Systems\n' })
    assert.deepEqual(checkSource(root, { pinned, explicit: [] }),
      ['start/install.md: no heading ends with {#systems}, and other places link to /start/install#systems'])
  })

  test('a pinned anchor inside a code fence does not count', () => {
    const root = folder({ 'start/install.md': '# Install\n\n```md\n## Systems {#systems}\n```\n' })
    assert.equal(checkSource(root, { pinned, explicit: [] }).length, 1)
  })

  test('a pinned anchor of a page that is gone is reported', () => {
    assert.deepEqual(checkSource(folder({}), { pinned, explicit: [] }),
      ['start/install.md: the page is gone, and other places link to /start/install#systems'])
  })

  test('every heading below the title of an explicit page needs an anchor', () => {
    const root = folder({
      'ref/words.md': '# Words\n\n## Bean {#bean}\n\n### Kinds\n\n```md\n## Not a heading\n```\n\n## `@Entity`\n',
    })
    assert.deepEqual(checkSource(root, { pinned: [], explicit: ['ref/words.md'] }), [
      'ref/words.md:5: the heading has no {#anchor}',
      'ref/words.md:11: the heading has no {#anchor}',
    ])
  })

  test('the same anchor twice on a page is reported', () => {
    const root = folder({ 'ref/words.md': '# Words\n\n## Bean {#bean}\n\n## Beans {#bean}\n' })
    assert.deepEqual(checkSource(root, { pinned: [], explicit: ['ref/words.md'] }),
      ['ref/words.md:5: the anchor {#bean} is on this page twice'])
  })
})
