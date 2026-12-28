import { describe, test, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { checkText, PENDING } from './check-text.mjs'

const roots = []
let pending

// The tests do not depend on which pages are still pending.
beforeEach(() => {
  pending = PENDING.splice(0)
})
afterEach(() => {
  PENDING.splice(0, PENDING.length, ...pending)
  for (const root of roots.splice(0)) fs.rmSync(root, { recursive: true, force: true })
})

/** Builds a site from a map of file path to lines, and checks it. */
function check(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'text-'))
  roots.push(root)
  for (const [file, lines] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), lines.join('\n') + '\n')
  }
  return checkText(root)
}

const next = 'Next: [Fields](/basics/fields).'

/** A clean page with the given lines between its heading and its closing link. */
function page(...lines) {
  return ['# Title', '', ...lines, '', next]
}

describe('checkText', () => {
  test('a clean page has no messages', () => {
    assert.deepEqual(check({ 'a/page.md': page('Plain text.') }), [])
  })

  test('an em dash is reported with file and line', () => {
    const messages = check({ 'a/page.md': page('One \u2014 two.') })
    assert.equal(messages.length, 1)
    assert.match(messages[0], /^a\/page\.md:3: .*em dash/)
  })

  for (const name of ['Laravel', 'Play Framework', 'Play 1.', 'WordPress', 'Strapi', 'Django', 'Ruby on Rails']) {
    test(`a comparison with ${name} is reported, in any case`, () => {
      for (const written of [name, name.toUpperCase()]) {
        const messages = check({ 'a/page.md': page(`Like ${written}x.`) })
        assert.equal(messages.length, 1, written)
        assert.match(messages[0], /^a\/page\.md:3: /)
      }
    })
  }

  test('a word that only ends in "play" is not a framework', () => {
    assert.deepEqual(check({ 'a/page.md': page('The fields display 1.5 as given.') }), [])
  })

  test('the path of a home folder is reported', () => {
    const messages = check({ 'a/page.md': page('See /home/someone/site here.') })
    assert.equal(messages.length, 1)
    assert.match(messages[0], /^a\/page\.md:3: /)
  })

  test('a page must begin with a first-level heading', () => {
    for (const first of ['Title', '## Title', '# ', '#Title']) {
      const messages = check({ 'a/page.md': [first, '', next] })
      assert.equal(messages.length, 1, first)
      assert.match(messages[0], /^a\/page\.md:1: /)
    }
  })

  test('a page has one first-level heading', () => {
    const messages = check({ 'a/page.md': page('# Another') })
    assert.equal(messages.length, 1)
    assert.match(messages[0], /^a\/page\.md:3: /)
  })

  test('a line starting with # in a code fence is not a heading', () => {
    assert.deepEqual(check({ 'a/page.md': page('```sh', '# a comment', '```', '~~~~', '```', '# still code', '~~~~') }), [])
  })

  test('the other rules hold inside a code fence', () => {
    const messages = check({ 'a/page.md': page('```', 'a \u2014 b', 'Django', 'cd /home/someone', '```') })
    assert.deepEqual(messages.map((message) => message.split(':')[1]), ['4', '5', '6'])
  })

  test('a page without a link to another page at its end is reported', () => {
    const endings = [
      ['The end.'],
      [next, 'one', 'two', 'three', 'four', 'five'],
      ['[Spring](https://spring.io/) and [above](#title) and [itself](/a/page).'],
      ['![A picture](/picture.png)'],
      ['```md', next, '```'],
    ]
    for (const ending of endings) {
      const messages = check({ 'a/page.md': ['# Title', '', ...ending] })
      assert.equal(messages.length, 1, ending.join(' / '))
      assert.match(messages[0], /^a\/page\.md:\d+: .*link/)
    }
  })

  test('empty lines do not count among the last five', () => {
    assert.deepEqual(check({ 'a/page.md': ['# Title', '', next, '', 'one', '', 'two', '', 'three', '', 'four', ''] }), [])
  })

  test('relative links and anchors on other pages count', () => {
    for (const link of ['./other', '../b/other.md', '/b/other#part']) {
      assert.deepEqual(check({ 'a/page.md': ['# Title', '', `[Next](${link})`] }), [], link)
    }
  })

  test('the last page of the sidebar needs no link', () => {
    assert.deepEqual(check({ 'reference/spring.md': ['# Spring concepts used'] }), [])
  })

  test('a pending page needs no link but needs its heading', () => {
    PENDING.push('a/page.md')
    assert.deepEqual(check({ 'a/page.md': ['# Title'] }), [])
    const messages = check({ 'a/page.md': ['Title'] })
    assert.equal(messages.length, 1)
    assert.match(messages[0], /^a\/page\.md:1: /)
  })

  test('a pending page that ends with a link is no longer pending', () => {
    PENDING.push('a/page.md')
    const messages = check({ 'a/page.md': page('Text.') })
    assert.equal(messages.length, 1)
    assert.match(messages[0], /^a\/page\.md:\d+: no longer pending/)
  })

  test('the home page has no heading or link rule, but the line rules', () => {
    assert.deepEqual(check({ 'index.md': ['---', 'layout: home', '---'] }), [])
    assert.equal(check({ 'index.md': ['---', 'text: a \u2014 b', '---'] }).length, 1)
  })

  test('the files about the repository are checked for the em dash and home folders only', () => {
    for (const file of ['README.md', 'SECURITY.md', 'LICENSE']) {
      assert.deepEqual(check({ [file]: ['Unlike Django.'] }), [], file)
      assert.equal(check({ [file]: ['a \u2014 b', '/home/someone'] }).length, 2, file)
    }
  })

  test('installed packages and dot folders are not checked', () => {
    assert.deepEqual(check({ 'node_modules/package/a.md': ['\u2014'], '.vitepress/a.md': ['\u2014'] }), [])
  })
})
