import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { Application } from './api'
import { applicationsToCsv } from './exportCsv.ts'

let seq = 0

function app(partial: Partial<Application>): Application {
  seq += 1
  return {
    id: `csv-${seq}`,
    company: 'TestCo',
    role: 'Engineer',
    status: 'APPLIED',
    link: null,
    notes: null,
    appliedAt: new Date(2026, 0, 5, 12).toISOString(),
    createdAt: '',
    updatedAt: '',
    ...partial,
  }
}

const HEADER = 'Perusahaan,Posisi,Status,Tanggal lamar,Link,Catatan'

describe('applicationsToCsv', () => {
  it('emits only the header for an empty list', () => {
    assert.equal(applicationsToCsv([]), HEADER + '\r\n')
  })

  it('writes status labels and the local calendar date', () => {
    const csv = applicationsToCsv([app({ company: 'Nyata', role: 'Frontend Engineer', status: 'OFFER' })])
    assert.equal(csv, HEADER + '\r\n' + 'Nyata,Frontend Engineer,Offer,2026-01-05,,\r\n')
  })

  it('quotes fields containing commas, quotes, or newlines', () => {
    const csv = applicationsToCsv([
      app({
        company: 'PT "Maju", Tbk',
        notes: 'baris satu\nbaris "dua"',
        link: 'https://example.com/jobs?id=1,2',
      }),
    ])
    assert.equal(
      csv,
      HEADER +
        '\r\n' +
        '"PT ""Maju"", Tbk",Engineer,Applied,2026-01-05,"https://example.com/jobs?id=1,2","baris satu\nbaris ""dua"""\r\n',
    )
  })

  it('leaves null link and notes as empty cells', () => {
    const csv = applicationsToCsv([app({ link: null, notes: null })])
    assert.equal(csv.split('\r\n')[1], 'TestCo,Engineer,Applied,2026-01-05,,')
  })

  it('neutralizes leading spreadsheet formula triggers', () => {
    const csv = applicationsToCsv([
      app({
        company: '=CMD()',
        role: '+SUM(1,2)',
        notes: '@evil\n-sub',
      }),
    ])
    assert.equal(
      csv,
      HEADER + '\r\n' + `'=CMD(),"'+SUM(1,2)",Applied,2026-01-05,,"'@evil\n-sub"\r\n`,
    )
  })
})
