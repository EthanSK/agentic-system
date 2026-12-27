// A dated edition credits the design and the site implementation independently.
// A new build, release or footer fix must never replace the people or models behind either. — GPT-6.3 Astra
import { readFileSync, writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

export type Edition = { date: string; design: string | null; writing: string | null; source?: string }
type Histories = Record<string, Edition[]>
const file = 'src/credits.json'
const template = 'src/footer.js'

export function validate(histories: Histories) {
  if (!histories || Array.isArray(histories) || !Object.keys(histories).length) throw Error('Missing site histories')
  const seen = new Set<string>()
  for (const [name, rows] of Object.entries(histories)) {
    if (!/^[a-z0-9][a-z0-9-]*$/i.test(name) || seen.has(name.toLowerCase()) || !Array.isArray(rows) || !rows.length)
      throw Error('Check site name and history: ' + name)
    seen.add(name.toLowerCase())
    let last = ''
    for (const row of rows) {
      const { date, design, writing, source } = row
      if (Object.keys(row).some(k => !['date', 'design', 'writing', 'source'].includes(k)))
        throw Error('Unexpected field in public history: ' + name)
      if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date) || date < last ||
          !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)
        throw Error('Invalid date or out of order: ' + name)
      last = date
      for (const model of [design, writing]) {
        if (model !== null && (typeof model !== 'string' || !/^[\p{L}\d][\p{L}\d .+&()-]{0,69}$/u.test(model) || model !== model.trim()))
          throw Error('Use a public model name or null: ' + name)
      }
      if (source !== undefined && (typeof source !== 'string' || !/^[0-9a-f]{40}$/.test(source)))
        throw Error('Use a verified public commit: ' + name)
    }
  }
}

// Generate both views at once. The offline publisher reads these exact fragments too. — GPT-6.3 Astra
export function credits(histories: Histories) {
  validate(histories)
  const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const model = (name: string | null) => name?.replaceAll('&', '&amp;') ?? 'Unknown'
  const lines = (row: Edition) => `Designed by ${model(row.design)}<br>Written by ${model(row.writing)}`
  return Object.fromEntries(Object.entries(histories).map(([name, rows]) => {
    const newest = rows.toReversed()
    const history = newest.map((row, i) => {
      const link = row.source ? `<a href="https://github.com/EthanSK/${name}/tree/${row.source}">Source code</a>` : ''
      const sameDay = newest.filter(other => other.date === row.date)
      const edition = sameDay.length > 1 ? ' · Edition ' + (sameDay.length - sameDay.indexOf(row)) : ''
      const date = `<time datetime="${row.date}">${dateFormat.format(new Date(row.date))}</time>`
      return `<li><strong>${date}${edition}${i === 0 ? ' · Current' : ''}</strong><br>${lines(row)}${link}</li>`
    }).join('')
    return [name.toLowerCase(), { label: lines(newest[0]), history: `<ol>${history}</ol>` }]
  }))
}

export function footer(histories: Histories = JSON.parse(readFileSync(file, 'utf8'))) {
  const body = readFileSync(template, 'utf8')
  const marker = 'const CREDITS = {};'
  if (body.split(marker).length !== 2) throw Error('Missing credit insertion point')
  return '// Generated from src/footer.js and src/credits.json by scripts/credits.ts.\n' +
    body.replace(marker, () => 'const CREDITS = ' + JSON.stringify(credits(histories)) + ';')
}

// Omit a role to keep its previous credit. For a new site, supply both roles explicitly. — GPT-6.3 Astra
export function append(histories: Histories, name: string, date: string, design?: string, writing?: string, source?: string) {
  const rows = Object.hasOwn(histories, name) ? histories[name] : []
  const prior = rows.at(-1)
  if ((!design && !writing) || (!prior && (!design || !writing))) throw Error('Specify the changed roles')
  const credit = (model: string | undefined, previous?: string | null) =>
    model === 'unknown' ? null : model ?? previous ?? null
  const next = { date, design: credit(design, prior?.design), writing: credit(writing, prior?.writing),
    ...(source ? { source } : {}) }
  if (prior && JSON.stringify(prior) === JSON.stringify(next)) throw Error('Duplicate edition')
  const updated = { ...histories, [name]: [...rows, next] }
  validate(updated)
  return updated
}

if (import.meta.main) {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    design: { type: 'string' }, writing: { type: 'string' }, source: { type: 'string' },
  } })
  if (positionals.length !== 2) throw Error('Expected site name and YYYY-MM-DD')
  const original = readFileSync(file, 'utf8')
  const updated = append(JSON.parse(original), positionals[0], positionals[1], values.design, values.writing, values.source)
  const result = footer(updated)
  if (original !== readFileSync(file, 'utf8')) throw Error('History changed. Check the latest entry.')
  writeFileSync(file, JSON.stringify(updated, null, 2) + '\n')
  writeFileSync('docs/footer.js', result)
}
