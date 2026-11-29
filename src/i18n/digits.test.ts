/**
 * One set of digits on a Persian screen.
 *
 * The Persian sentences write their own numbers in Persian digits ("۱ ساعت
 * پیش"), so a count filled in must be written the same way: "5 دقیقه پیش"
 * beside "۱ ساعت پیش" reads as two scripts. Only a value that IS a number is
 * rewritten: a string (a file name, a link, text the author typed, a size
 * already put into words) is printed as it is. English is untouched.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'

// A server render reads the store's initial state, so the language is set here.
let locale: 'en' | 'fa' = 'en'
vi.mock('./index', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./index')>()),
  useLocale: () => locale,
}))

import { figure, loadLocale, translate } from './core'
import { Sentence } from './Sentence'
import { timeAgo } from '@/lib/utils'

describe('figures in a Persian sentence', () => {
  beforeAll(() => loadLocale('fa'))

  it('are Persian digits when the value is a number', () => {
    const now = Date.now()
    expect(timeAgo(now - 5 * 60_000, now, 'fa')).toBe('۵ دقیقه پیش')
    expect(timeAgo(now - 3 * 3_600_000, now, 'fa')).toBe('۳ ساعت پیش')
    expect(translate('fa', 'time.minMany', { n: 1234 })).toBe('۱۲۳۴ دقیقه پیش')
  })

  it('carry no grouping, and the Persian decimal sign', () => {
    expect(figure('fa', 12345)).toBe('۱۲۳۴۵')
    expect(figure('fa', 9.6)).toBe('۹٫۶')
  })

  it('leave a string as it was written', () => {
    expect(translate('fa', 'time.minMany', { n: '42' })).toBe('42 دقیقه پیش')
    expect(figure('fa', 'resume-2024.pdf')).toBe('resume-2024.pdf')
  })

  it('leave English alone', () => {
    const now = Date.now()
    expect(timeAgo(now - 5 * 60_000, now, 'en')).toBe('5 minutes ago')
    expect(translate('en', 'time.minMany', { n: 1234 })).toBe('1234 minutes ago')
    expect(figure('en', 9.6)).toBe(9.6)
  })
})

describe('figures in a sentence with elements', () => {
  const page = (l: 'en' | 'fa') => {
    locale = l
    return renderToStaticMarkup(createElement(Sentence, { text: '{section} · {page}', values: { section: createElement('b', null, 'Skills 2'), page: 3 } }))
  }

  it('writes a number value in Persian digits, and leaves an element as it is', () => {
    expect(page('fa')).toBe('<b>Skills 2</b> · ۳')
  })

  it('leaves English alone', () => {
    expect(page('en')).toBe('<b>Skills 2</b> · 3')
  })
})
