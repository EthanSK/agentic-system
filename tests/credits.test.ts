import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { append, credits, footer, validate } from '../scripts/credits.ts'

const first = { date: '2026-03-02', design: 'Studio A', writing: 'Studio B', source: '1'.repeat(40) }
const original = { sample: [first] }

test('a new design or rewrite changes only that credit, keeping both editions on the same day', () => {
  const next = append(original, 'sample', first.date, 'Studio C')
  const last = append(next, 'sample', '2026-04-01', undefined, 'Studio D')
  assert.equal(credits(next).sample.label, 'Designed by Studio C<br>Written by Studio B')
  const { label, history } = credits(last).sample
  assert.equal(label, 'Designed by Studio C<br>Written by Studio D')
  assert.equal(history.split('<li>').length, 4)
  assert.ok(history.indexOf('Studio D') < history.indexOf('Studio B'))
  assert.equal(history.split('Current').length, 2)
  assert.equal(history.split('Source code').length, 2)
  assert.ok(history.includes('https://github.com/EthanSK/sample/tree/' + first.source))
  assert.match(history, /Edition 2.*Edition 1/)
  assert.equal(append(next, 'sample', '2026-03-03', 'unknown').sample.at(-1)?.design, null)
  assert.equal(original.sample.length, 1)
  assert.notEqual(footer(original), footer(last))
})

test('new sites require both roles and bad metadata never reaches the public script', () => {
  assert.throws(() => append(original, 'new', first.date, 'Studio C'))
  assert.throws(() => append(original, 'sample', '2026-03-01', 'Studio C'))
  assert.throws(() => append(original, 'sample', '2026-02-30', 'Studio C'))
  assert.throws(() => append(original, 'sample', first.date, '<img src=x>'))
  assert.throws(() => append(original, 'sample', first.date, 'A', 'B', 'https://example.org'))
  assert.throws(() => validate({ sample: [{ ...first, ...{ session: 'private' } }] }))
  assert.throws(() => validate({ ...original, Sample: [first] }))
  assert.match(credits({ sample: [{ ...first, writing: null }] }).sample.label, /Written by Unknown/)
})

test('the checked-in footer matches its sources exactly', () => {
  assert.equal(readFileSync('docs/footer.js', 'utf8'), footer())
})
