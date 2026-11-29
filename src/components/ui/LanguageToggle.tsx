import { useAppStore } from '@/store/useAppStore'
import { LOCALE_CHIP, LOCALE_NAME, useLocale, useT, type Locale } from '@/i18n'
import { showLanguageChip } from '@/i18n/chip'

/**
 * The interface's language switch, beside the light/dark one and built the
 * same way: a plain button in the header row whose label is the language you
 * are NOT reading ("فا" while the app is in English), so one tap says what it
 * will do. Persian also turns the whole interface right-to-left — that is the
 * document's `dir`, set by AppStore.applyAppearance, which every logical
 * utility in the app follows.
 *
 * `className` lets a cramped header ask for a phone-sized target, exactly like
 * ThemeToggle.
 */
export function LanguageToggle({ className = 'btn-icon' }: { className?: string }) {
  const locale = useLocale()
  const update = useAppStore((s) => s.updateSettings)
  const t = useT()
  const next: Locale = locale === 'fa' ? 'en' : 'fa'
  const label = t(next === 'fa' ? 'ui.switchToPersian' : 'ui.switchToEnglish')
  return (
    <button
      className={className}
      onClick={() => update({ locale: next })}
      title={label}
      aria-label={`${t('ui.language')}: ${label}`}
    >
      {/* Two letters, not a globe: the chip reads at a glance, and it keeps the
          36px target the other icon buttons have. They are the one part in the
          OTHER language, so `lang` sits here: the button's name is in the
          interface's own. */}
      <span aria-hidden lang={next} className="text-[13px] font-semibold leading-none">
        {LOCALE_CHIP[locale]}
      </span>
    </button>
  )
}

/** Once a header has shown the chip it keeps it for the visit, so switching
 *  back to English does not pull the button out from under the finger. */
let chipShown = false

/** Whether this visitor gets the chip in header rows (src/i18n/chip.ts). */
export function useLanguageChip(): boolean {
  const locale = useLocale()
  if (chipShown) return true
  const languages = typeof navigator !== 'undefined' ? (navigator.languages ?? [navigator.language]) : []
  const search = typeof location !== 'undefined' ? location.search : ''
  chipShown = showLanguageChip({ languages: languages.filter(Boolean), locale, search })
  return chipShown
}

/** The chip as a header shows it: only for a visitor who has a reason to want
 *  Persian. Everyone else has the Language row of a menu. */
export function HeaderLanguageChip({ className }: { className?: string }) {
  return useLanguageChip() ? <LanguageToggle className={className} /> : null
}

/** Switch the interface to the language it is not in. updateSettings loads
 *  Persian first, so the switch never shows a sentence still on its way. */
export function switchLanguage(): Promise<void> {
  const { settings, updateSettings } = useAppStore.getState()
  return updateSettings({ locale: settings.locale === 'fa' ? 'en' : 'fa' })
}

/** The footer's quiet way in: the other language, named in that language
 *  («فارسی» from English, "English" from Persian). It is there for the visitor
 *  who gets no header chip and, on a wide screen, has no menu row in reach. */
export function FooterLanguageLink() {
  const locale = useLocale()
  const next: Locale = locale === 'fa' ? 'en' : 'fa'
  return (
    <button type="button" className="transition hover:text-foreground" lang={next} onClick={() => void switchLanguage()}>
      {LOCALE_NAME[next]}
    </button>
  )
}
