/**
 * The interface's words, in English: the first page's share.
 *
 * One flat table keyed by area: a key is the sentence's JOB ("rail.content")
 * rather than its English text, so a Persian sentence can be shaped the way
 * Persian is shaped (word order, «را», the verb at the end) instead of
 * inheriting English grammar piece by piece.
 *
 * The English words are split by where they are read, so each travels in the
 * chunk that renders it, as they did when they were written inline:
 *
 *   en.ts      the shell, the landing page, the site header and menu, and the
 *              canvas the hero draws: the entry chunk.
 *   enSite.ts  the other public pages (templates, examples, prompts).
 *   enApp.ts   the dashboard and the editor.
 *   enAts.ts   the ATS check, the fit readout, the contrast check and export.
 *
 * A module that uses a key of enSite, enApp or enAts imports that file, which
 * adds its words to the lookup as it loads; src/i18n/areas.test.ts holds
 * every module to that, so no key is read before its words are here, and no
 * module imports an area it does not read. `MsgKey` is the union of all four,
 * and each Persian table is typed against its own area (fa.ts, faSite.ts,
 * faApp.ts, faAts.ts), so a key added here and forgotten there is a compile
 * error. `{n}` is a figure filled in at the call site.
 */
import type { AppKey } from './enApp'
import type { AtsKey } from './enAts'
import type { SiteKey } from './enSite'
import type { LabelKey } from './enLabel'

export const en = {
  // ------------------------------------------------------------ the interface
  'ui.language': 'Language',
  'ui.switchToPersian': 'Switch the interface to Persian',
  'ui.switchToEnglish': 'Switch the interface to English',
  // Shown in English whatever the interface: it says Persian is not here.
  'ui.persianUnavailable': 'Persian could not be loaded. Check your connection and try again.',
  'ui.darkMode': 'Switch to dark mode',
  'ui.lightMode': 'Switch to light mode',
  'ui.darkModeRow': 'Dark mode',
  'ui.lightModeRow': 'Light mode',

  // ------------------------------------------------------- shared words
  'common.createResume': 'Create resume',
  'common.myResumes': 'My resumes',
  'common.myResumesCount': 'My resumes ({n})',

  // ------------------------------------------------------------ site chrome
  'nav.home': 'Home',
  'nav.templates': 'Templates',
  'nav.examples': 'Examples',
  'nav.prompts': 'Prompts',
  'nav.how': 'How it works',
  'nav.compare': 'Compare',
  'nav.privacy': 'Privacy',
  'nav.github': 'GitHub',
  'nav.menu': 'Menu',
  'nav.closeMenu': 'Close menu',
  'nav.site': 'Site',
  'nav.viewSource': 'View source on GitHub',
  'footer.builtFor': 'Built for everyone job hunting.',
  'nav.guides': 'Guides',
  'footer.local': '100% local · AGPL-3.0',

  // ----------------------------------------------------------- the top bar
  'top.downloadPdf': 'Download PDF',

  // ------------------------------------------------------- the front door
  // The homepage (routes/Landing.tsx and the hero). The long-form copy that
  // also feeds the crawler's pages is src/data/siteCopy.ts and stays English:
  // that file is what a search engine reads, not what a Persian reader does.
  'land.heroTitle': 'A free, open-source resume builder that never leaves your browser.',
  'land.heroSub':
    'A resume this beautiful, made and kept on your own device: {n} designs, a built-in ATS check and a real vector PDF, with nothing to sign up for.',
  'land.tryIt': 'Try it: type your name and watch the pages.',
  'land.yourName': 'Your name',
  'land.exampleName': 'Alex Morgan',
  'land.exampleRole': 'Senior Software Engineer',
  'land.jobTitle': 'Job title',
  'land.startWith': 'Start with {template}',
  'land.startWithExample': 'Start with an example',
  'land.staysLocal': 'What you type stays in this browser. Nothing is sent anywhere.',
  'land.haveOne': 'Already have one?',
  'land.importPdf': 'Import your PDF',
  'land.importRest': 'to edit it here, read on your own device.',
  'land.designPicker': 'Design to start with',
  'land.singleColumn': 'Single column',
  'land.twoColumns': 'Two columns',
  'land.templatesTitle': 'Start from a recruiter-ready template',
  'land.templatesBody':
    'Every design exports real, selectable text an ATS reads word for word. Pick one to start; switch any time and your content stays. Not sure what to write?',
  'land.readExamples': 'Read {n} full examples',
  'land.seeAll': 'See all {n}',
  'land.signatureTitle': 'The Signature collection',
  'land.signatureBody':
    '{n} designs with page structures of their own, made for this app and held to the same rule as every other: the text an ATS reads is word for word what you wrote.',
  'land.signature': 'Signature',
  'land.signatureDesigns': 'Signature designs',
  'land.howTitle': 'Three steps to a polished resume',
  'land.howBody': 'No sign-up, no setup. Everything happens right here in your browser.',
  'land.step1Title': 'Pick a template',
  'land.step1Body': 'Choose from {n} recruiter-ready designs. Switch anytime — your content carries over.',
  'land.step2Title': 'Fill it in',
  'land.step2Body': 'Edit right on the page. A live ATS score and keyword match keep you on track.',
  'land.step3Title': 'Export & apply',
  'land.step3Body': 'Download a crisp, selectable PDF or an ATS-friendly Word file in one click.',
  'land.proofTitle': 'The PDF is made the way print is.',
  'land.proofBody':
    'Not a picture of a web page: every export is drawn as type and lines, and every design is checked for all three below, release after release.',
  'land.proofAlt': 'A page exported from the Keystone design',
  'land.proofFig': 'A page as it exports: Keystone, one of the Signature designs.',
  'land.proof1Term': 'Real text',
  'land.proof1Body':
    'Every word is selectable and searchable, and the text an ATS reads is the text you wrote, checked word for word on every design.',
  'land.proof2Term': 'About 60 KB',
  'land.proof2Body':
    'A one-page resume weighs about as much as a short email: drawn in vectors, with only the letters it uses embedded.',
  'land.proof3Term': 'Accessible and archive-ready',
  'land.proof3Body': 'Exports follow PDF/UA, the standard screen readers rely on, and PDF/A, the one archives keep.',
  'land.compareTitle': 'How it compares, honestly',
  'land.compareBody':
    'Privacy, open source, design, ATS, offline: what CVAurum does on each, measured, and the question worth asking of any other builder you are weighing.',
  'land.askOthers': 'Ask of any other builder',
  'land.privacyTitle': 'A private resume builder: your resume never leaves your device',
  'land.privacy1': "Most online builders upload your career history to their servers. CVAurum doesn't have a server. Your content, your photo and your exports are made and kept in your browser.",
  'land.privacy2':
    'A backup file holds every resume and restores them anywhere. The code is open, so you can check all of this yourself.',
  'land.readSource': 'Read the source',
  'land.faqTitle': 'Questions',
  'land.closingTitle': 'Start yours. It stays here.',
  'land.closingBody': 'No account, no upload, nothing to pay. Your resume is saved in this browser as you type.',
  'land.createMine': 'Create my resume',

  // ------------------------------------------------------- Magic fit and the foot
  'foot.words': 'Words',
  'foot.pageNumber': 'Page number',
  'foot.place': 'Place',
  'foot.remove': 'Remove the foot',
  'foot.decoration': 'Decoration only: an ATS never reads the foot.',
  'foot.noneNumber': 'No page number.',
  'foot.onePage': 'One page, so no number prints yet. It appears on every page once there is a second.',
  'foot.allPages': 'Prints on all {pages} pages: {first} … {last}.',
  'foot.noLabel': 'None - the number stands alone',
  'foot.addName': 'Add your name',
  'foot.useYourName': 'Use your name',
  'foot.useDefaults': 'Use the defaults',
  'foot.kickerNote':
    'Decoration only — your own words, never read by an ATS. Empty a side to leave it blank.',

  // ------------------------------------------------------- the dashboard and its dialogs
  'ui.close': 'Close',
  'shelf.prev': 'Previous designs',
  'shelf.next': 'Next designs',
  'shelf.useThis': 'Use this →',
  'shelf.startWith': 'Start with the {name} design',
  'shelf.pageIn': 'A page in the {name} design',

  // ------------------------------------------------------- examples and prompts
  'time.now': 'just now',
  'time.minOne': '1 minute ago',
  'time.minMany': '{n} minutes ago',
  'time.hourOne': '1 hour ago',
  'time.hourMany': '{n} hours ago',
  'time.dayOne': '1 day ago',
  'time.dayMany': '{n} days ago',
  'time.monthOne': '1 month ago',
  'time.monthMany': '{n} months ago',
  'time.yearOne': '1 year ago',
  'time.yearMany': '{n} years ago',
  'new.title': 'Create a resume',
  'new.body': 'Start from a clean slate, or from a filled-in example you can edit.',
  'new.blank': 'Blank resume',
  'new.blankBody': 'A clean slate with the core sections ready to fill in.',
  'new.example': 'From an example',
  'new.exampleBody': 'A complete sample resume — just swap in your details.',
  'new.importPdf': 'Import your existing PDF resume',
  'new.parsed': 'Parsed entirely in your browser — your resume is never uploaded.',
  'new.importJson': 'or import a JSON Resume file',
  'new.importFailed': 'Could not import that file. Expecting JSON Resume format.',
  'new.importedOcr': 'Imported via OCR — please review the fields closely',
  'new.importedPdf': 'Imported from PDF — review and tidy the fields',
  'new.readingPdf': 'Reading your PDF — all on your device…',
  'new.scanReading': 'Looks scanned — reading it with on-device OCR (a few seconds)…',
  'new.ocrFailed':
    "The on-device text-recognition engine couldn't start (offline or blocked by the browser). Reload the page and try again — or use a text-based PDF.",
  'new.pdfUnreadable':
    "Couldn't read this PDF, even with OCR — the scan may be very low quality. Try a sharper scan or a text-based PDF.",
  'new.pdfReadFailed': 'Could not read that PDF. Please try another file, or a text-based PDF.',
  'sample.title': 'Pick a starting example',
  'sample.body':
    'A complete resume for that job, written out in full — swap in your details, switch designs anytime. Everything in one is invented.',
  'sample.search': 'Search a job title, a skill, a field…',
  'sample.searchAria': 'Search the examples',
  'sample.fields': 'Fields',
  'sample.count': '{shown} of {total} examples',
  'sample.loading': 'Loading the examples…',
  'sample.readFull': 'Read them in full',
  'sample.noneTitle': 'No example matches that',
  'sample.noneBody': 'Try the job title on its own, or clear the field chips.',

  // ------------------------------------------------------- chips & the crash card
  'err.title': 'This part didn’t load',
  'err.body':
    'A piece of the app failed to download — usually a network hiccup or a fresh update. Reloading fixes it. Your saved resumes are safe in this browser.',
  'err.reload': 'Reload',

  // ------------------------------------------- a section's Style popover
  'gear.aria': '{section} style and settings',
  'gear.painterCopied':
    'Style copied — Paste it here, or paint it onto All sections at once.',
  'gear.painterCopy':
    'Copy this section’s look (heading, layout, bullets…), then open another section’s Style panel and Paste it there.',
  'gear.copyStyleTitle': "Copy this section's style",
  'gear.pasteTitle': 'Paste the copied style onto this section',
  'gear.allTitle': 'Paint the copied style onto every section',
  'gear.linkLineNote':
    'Auto follows the document (Design panel). Hidden drops the address from the page, the Word file and the plain-text copy; the title keeps its link.',
  'gear.footerMeterNote':
    'In the footer strip this section prints as one line per group. Move it to the main flow to choose a style or a meter.',
  'gear.ringsNeedLevel': 'Rings need a skill with a level',
  'gear.ringsNeedLevelLong': 'Rings need a level on at least one skill.',
  'canvas.addEntry': '+ Add {label}',
  'canvas.addEntryTitle': 'Add {label}',
  'canvas.addEntryFirst': 'Add {label}. An empty section is left out of the PDF.',
  'canvas.moveEarlier': 'Move {label} earlier',
  'canvas.moveUp': 'Move {label} up',
  'canvas.moveLater': 'Move {label} later',
  'canvas.moveDown': 'Move {label} down',
  'canvas.removeEntry': 'Remove {label}',
  'gear.iconAutoTitle': "The glyph this section's title suggests ({glyph})",
  'gear.iconAria': '{name} icon',
  'common.myResumesSaved': 'My resumes, {n} saved',
  'land.docTitle': 'CVAurum — Free Open-Source Resume Builder (Local, Private, ATS-Ready)',
  'notFound.docTitle': 'Page not found · CVAurum',
} as const

export type ShellKey = keyof typeof en

/** Every sentence the interface has, whichever area holds it. */
export type MsgKey = ShellKey | SiteKey | AppKey | AtsKey | LabelKey
