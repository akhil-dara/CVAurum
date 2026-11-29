/**
 * The interface's words, in English: the public pages past the landing page: templates, examples and prompts.
 *
 * Imported by every module that uses one of these keys, so the words load
 * with the chunk that renders them and never with the first page (see en.ts).
 * Importing this file is what adds them to the lookup.
 */
import { registerEnglish } from './core'

export const enSite = {
  // ------------------------------------------------------------ site chrome
  'nav.guides': 'Guides',
  'footer.local': '100% local · AGPL-3.0',

  // ------------------------------------------------------- the Design panel
  'design.useDesign': 'Use this design',

  // ------------------------------------------------------- the dashboard and its dialogs
  'tpl.title': '{n} resume templates, all free',
  'tpl.intro':
    'Every design below is shown on the same example resume, so what changes between cards is the layout and nothing else. Pick one to start editing — your content carries over if you switch later.',
  'tpl.count': '{n} designs',
  'tpl.matches': '{n} matches',
  'tpl.matchOne': '1 match',
  'tpl.clear': 'Clear filters',
  'tpl.noneTitle': 'No design matches those filters',
  'tpl.noneBody':
    'Every filter has to hold at once, and some tags never appear together — a design is single-column or two-column, not both.',
  'tpl.searchAria': 'Search templates by name or description',
  'tpl.searchPlaceholder': 'Search designs…',
  'tpl.filters': 'Filters',
  'tpl.filterAria': 'Filter by style',
  'tpl.strict': 'Strictest layouts',
  'tpl.strictTip':
    'Every design exports selectable text; this narrows to the plainest single-column layouts, the safest bet with a strict parser.',
  'tpl.use': 'Use',
  'tpl.aboutDesign': 'About this design',
  'tpl.fullSizeAria': 'See the {name} design full size',
  'tpl.fullSizeTitle': 'See {name} full size',
  'tpl.aboutTemplate': 'About the {name} template',
  'tpl.useTemplate': 'Use the {name} template',
  'tpl.startAria': 'Start a resume in {name} — {description}',
  'tpl.guidesLead': 'Writing what goes in it?',

  // ------------------------------------------------------- examples and prompts
  'ex.title': '{n} resume examples, written out in full',
  'ex.intro':
    'Complete resumes for real jobs — every bullet naming something that happened and what it changed. Open any one in the editor and put your own history in its place.',
  'ex.filters': 'Filters',
  'ex.clear': 'Clear',
  'ex.legendField': 'Field',
  'ex.legendStage': 'Career stage',
  'ex.legendRegion': 'Written for',
  'ex.search': 'Search a job title, a skill, a field…',
  'ex.searchAria': 'Search the examples',
  'ex.sort': 'Sort',
  'ex.sortAria': 'Sort the examples',
  'ex.count': '{n} examples',
  'ex.countOne': '{n} example',
  'ex.removeFilter': 'Remove the {label} filter',
  'ex.clearSearch': 'Clear the search',
  'ex.noneTitle': 'Nothing matches all of those at once',
  'ex.noneBody':
    'Each filter narrows the last, so a field and a career stage that never occur together land here. Drop one and the shelf fills again.',
  'ex.caption': '{stage} · written for {region} · set in the {design} design',
  'ex.readFull': 'Read it in full',
  'ex.useThis': 'Use this example',
  'ex.fullSizeAria': 'See the {role} example full size',
  'ex.cardTitle': 'Read the {role} example',
  'pr.title': '{n} prompts for your AI assistant',
  'pr.intro':
    'Copy a prompt, paste it into the assistant you already use, then paste the answer back here — it opens as a resume you can edit.',
  'pr.jsonBefore': 'Every prompt asks for',
  'pr.jsonMiddle': ', the open format this app reads and writes, and sends the assistant to',
  'pr.fieldList': 'the field list',
  'pr.jsonAfter': 'rather than letting it guess.',
  'pr.privacy':
    "Nothing here is sent anywhere: the copying, the pasting and the import all happen in your browser. What you type into someone else's assistant is between you and them — leave out anything you would not want stored there, and put it in the editor instead.",
  'pr.browseDesigns': 'Browse the designs',
  'pr.readExamples': 'Read complete examples',
  'pr.schema': 'The document shape, for an assistant',
  'pr.copyAria': 'Copy the prompt: {title}',
  'pr.copied': 'Copied',
  'pr.selectInstead': 'Select it instead',
  'pr.copy': 'Copy this prompt',
  'pr.afterLabel': 'What to do with the answer:',
  'pr.pasteAnswer': 'Paste the answer',
  'pr.copiedLive': 'Prompt copied to the clipboard',
  'pr.pasteTitle': 'Paste the answer here',
  'pr.pasteNote': 'It opens as a resume you can edit. Leaving the code fence on is fine.',
  'pr.pasteAria': 'The JSON Resume document your assistant produced',
  'pr.openIt': 'Open it as a resume',
  'tpl.docTitle': 'All {n} Resume Templates — Free & ATS-Ready · CVAurum',
  'ex.docTitle': '{n} Resume Examples by Job — Free to Edit · CVAurum',
} as const

export type SiteKey = keyof typeof enSite

registerEnglish(enSite)
