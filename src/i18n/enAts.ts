/**
 * The interface's words, in English: the ATS check, the fit readout, the contrast check and export.
 *
 * Imported by every module that uses one of these keys, so the words load
 * with the chunk that renders them and never with the first page (see en.ts).
 * Importing this file is what adds them to the lookup.
 */
import { registerEnglish } from './core'

export const enAts = {
  // ------------------------------------------------------- Magic fit and the foot
  'fit.details': 'Details',
  'fit.hideDetails': 'Hide details',
  'fit.pageOne': '1 page',
  'fit.pagesMany': '{n} pages',
  'fit.summaryMeasuring': 'Measuring…',
  'fit.summaryOff': 'Off',
  'fit.summaryOffAt': 'Off · {pages} at your {pt}',
  'fit.summaryCant': "Can't fit {target} within your rules · {pages} at {body}",
  'fit.summarySmaller': 'Fits {pages} · text {body}, a little smaller than your {set}',
  'fit.summaryAt': 'Fits {pages} · text at your {set}',
  'fit.fillOne': '{pct} full',
  'fit.fillPage': 'page {n} is {pct} full',
  'fit.headFitted': 'Fitted',
  'fit.headAsSet': 'As set',
  'fit.leadFrom': ', leading {lead} from {set}',
  'fit.outOfReachOne': ' · {target} is out of reach within your rules',
  'fit.outOfReachMany': ' · {target} are out of reach within your rules',
  'fit.cramped': ' · {body} is below what prints legibly — a page more would keep it readable',
  'fit.readoutLine':
    '{head}: body {body}{lead}, headings {heading}, name {name}, gaps {gap} / {entryGap} · {pages}, {fill}{short}{cramped}',
  'fit.offReadout': 'Off · {pages}, {fill}',
  'fit.onNote':
    'Shrinks text and spacing, as little as it can, to reach the pages you choose — never below the smallest size you set.',
  'fit.offNote':
    'Off: the text prints at the size you set and flows onto a new page when it needs one. Turn it on to fit a page count.',
  'fit.pages': 'Pages',
  'fit.pagesNote':
    'Sizes type and spacing to reach this many pages inside your rules, and says what it did. Margins, alignment and fonts stay yours.',
  'fit.fitRules': 'Fit rules',
  'fit.bodyFloor': 'Body size never below',
  'fit.floorAuto': 'Not set: on this body size the fit stops at {pt}.',
  'fit.floorSet': 'Set by you: the fit never goes below it.',
  'fit.unset': 'Unset',
  'fit.shrinkFirst': 'Shrink first',
  'fit.priorityNote': 'What gives when the page is over: the gaps, the type, or both together.',
  'fit.keepAsSet': 'Keep as set',
  'fit.keepSet': 'Keep as set',
  'fit.keepNote': 'A kept size stays exactly what its slider says; the fit works around it.',
  'fit.apply': 'Apply',
  'fit.measuringMoves': 'Measuring moves…',
  'fit.nothingBetter': 'Nothing better within your rules.',
  'fit.checkAgain': 'Check again',
  'fit.suggestMoves': 'Suggest moves',
  'fit.theseGetThere': 'These would get there:',
  'fit.shortenInstead': 'Shorten a few bullets, or leave a section out from its ⋯ menu.',
  'fit.shortBody': '{pages} needs text at {body}, below your {floor} floor.',
  'fit.shortAny': "{pages} can't be reached at any text size: there is more on the page than fits.",
  'contrast.runOne': '1 run of text',
  'contrast.runsMany': '{n} runs of text',
  'contrast.noteInk': '{runs} in this colour measure {measured}. Needs {needed}.',
  'contrast.noteGround': '{runs} on this colour measure {measured}. Needs {needed}.',
  'contrast.where': 'Design › {group}',
  'contrast.eg': 'e.g.',
  'contrast.use': 'Use {color}',
  'contrast.fixesAll': '{ratio} · fixes all',
  'contrast.fixesSome': '{ratio} · fixes {n}',
  'contrast.derived': 'The design derives this colour itself, so no setting changes it.',

  // ------------------------------------------------------- chips & the crash card
  'chip.magicFit': 'Magic fit',
  'chip.openMagicFit': 'Open Magic fit',
  'chip.text': 'Text {pt}',
  'chip.fits': 'Fits {pages} · text {pt}',
  'chip.pagesText': '{pages} · text {pt}',
  'chip.page': 'page',
  'chip.pages': 'pages',
  'chip.outOfReach': '{pages} · {target} out of reach',
  'chip.move': 'move',
  'chip.moves': 'moves',
  'chip.shrunkTitle':
    'Magic fit made the text smaller to fit: it prints at {body}; you set {set}. Open Magic fit.',
  'chip.hardLine': '{n} line hard to read',
  'chip.hardLines': '{n} lines hard to read',
  'chip.contrastOk': 'Every line has enough contrast to read (meets WCAG AA)',
  'chip.contrastBad': 'Some text is too faint against its background. Open the fixes.',

  // ------------------------------------------------------- the score panel
  'ats.scoreLabel': 'ATS score',
  'ats.bandStrong': 'Strong — ATS-ready',
  'ats.bandGood': 'Good, a few fixes',
  'ats.bandNeedsWork': 'Needs work',
  'ats.wordsPages': '{words} words · {pages}',
  'ats.pageOne': '1 page',
  'ats.pageMany': '{n} pages',
  'ats.quantified': '{done}/{total} bullets quantified',
  'ats.analysing': 'Analysing {n} visible sections',
  'ats.analysingOne': 'Analysing 1 visible section',
  'ats.excluded': '{n} hidden sections excluded',
  'ats.excludedOne': '1 hidden section excluded',
  'ats.writingLabel': 'writing',
  'ats.onDevice': 'on-device',
  'ats.sharp': 'Sharp — recruiter-ready',
  'ats.good': 'Good — a few tweaks',
  'ats.punch': 'Punch it up',
  'ats.bulletsClean': '{clean}/{total} bullets clean',
  'ats.missingMetric': '{n} missing a metric',
  'ats.weakOpeners': '{n} weak openers',
  'ats.allClean':
    'Every bullet reads clean — strong action verbs, active voice, and concrete detail. Nice work.',
  'ats.showFewer': 'Show fewer',
  'ats.showAll': 'Show all {n} bullets with tips',
  'ats.try': 'Try: {s}.',
  'ats.jdPaste':
    'Paste a job description to see which keywords you’re matching — and which to add (where truthful).',
  'ats.jdPlaceholder': 'Paste the job description here…',
  'ats.jdLabel': 'JD match',
  'ats.jdMatched': '{matched}/{total} keywords matched',
  'ats.simTitle': 'How {n} systems parse this',
  'ats.profileExtracts': 'Profile it extracts',
  'ats.parseScoreTitle': '{name} — parse score {score}',
  'ats.roleOne': '1 role',
  'ats.roles': '{n} roles',
  'ats.roleOrderRisk': ' (order risk)',
  'ats.skillOne': '1 skill',
  'ats.skills': '{n} skills',
  'ats.skillsLost': ' ({n} lost)',
  'contrast.all': 'All {n} runs of text meet the WCAG AA contrast bar.',
  'contrast.some': '{bad} of {n} runs of text fall under the WCAG AA contrast bar.',
  'contrast.unread': '{n} stand on a ground that could not be read.',

  // ------------------------------------------------ the ATS report’s rows
  // One key per sentence the analysis can produce. `lib/ats.ts` picks a key
  // and fills the figures, rather than assembling an English sentence that a
  // second language would have to be built inside of.
  /** Between the items of a list inside a sentence: page numbers, details. */
  'ats.listSep': ', ',
  'ats.cat.file': 'Can a parser read the file',
  'ats.cat.content': 'What is on the page',
  'ats.cat.writing': 'How it is written',
  'ats.cat.format': 'How it is set',
  'ats.r.contact.label': 'Contact details',
  'ats.r.contact.ok': 'Email and phone are present.',
  'ats.r.contact.missing': 'Add both an email and a phone number so recruiters can reach you.',
  'ats.r.summary.label': 'Professional summary',
  'ats.r.summary.ok': 'A summary helps recruiters and ATS keyword-match instantly.',
  'ats.r.summary.missing': 'Add a 2–3 line summary with your title and top skills.',
  'ats.r.work.label': 'Work experience',
  'ats.r.work.ok': '{n} role(s) listed.',
  'ats.r.work.missing': 'Add at least one work experience entry.',
  'ats.r.education.label': 'Education',
  'ats.r.education.ok': 'Education is present.',
  'ats.r.education.missing': 'Most ATS expect an education section.',
  'ats.r.skills.label': 'Skills section',
  'ats.r.skills.ok': 'Skills present — great for keyword matching.',
  'ats.r.skills.missing': 'Add a skills section; ATS keyword-match heavily on it.',
  'ats.r.quantified.label': 'Quantified impact',
  'ats.r.quantified.empty': 'Add bullet points describing your achievements.',
  'ats.r.quantified.some': '{done} of {total} bullets include a number or metric. Aim for ~50%.',
  'ats.r.verbs.label': 'Strong action verbs',
  'ats.r.verbs.ok': '{n} bullets start with strong verbs.',
  'ats.r.verbs.weak':
    '{n} bullet(s) start with weak phrases like "responsible for". Lead with action verbs.',
  'ats.r.length.label': 'Length',
  'ats.r.length.detail': '{n} words. Aim for ~400–800 for a focused 1–2 page resume.',
  'ats.r.template.label': 'ATS-safe layout',
  'ats.r.template.ok': '“{name}” parses cleanly in ATS.',
  'ats.r.template.weak':
    '“{name}” is visually rich; some strict ATS may misread it. Prefer an ATS-safe template if applying to large companies.',
  'ats.r.photo.label': 'Photo',
  'ats.r.photo.detail':
    'A photo can confuse some ATS and invite bias screening in the US/UK. Consider hiding it for ATS-heavy applications.',
  'ats.r.renamed.label': 'Standard headings',
  'ats.r.renamed.detail':
    'You renamed some section headings. Keep standard names (Experience, Education, Skills) so ATS recognises them.',
  'ats.r.pages.label': 'Page count',
  'ats.r.pages.one': 'One page — what most recruiters prefer, and what every parser handles.',
  'ats.r.pages.twoEarned': 'Two pages, which a history this long earns.',
  'ats.r.pages.twoShort':
    'Two pages for a shorter history. Magic fit (Design → Page) can bring this back to one.',
  'ats.r.pages.many':
    '{n} pages. Almost no recruiter reads past the second — cut, or let Magic fit tighten it.',
  'ats.r.bodySize.label': 'Body text size',
  'ats.r.bodySize.ok': '{pt}pt — comfortable in print and on screen.',
  'ats.r.bodySize.small':
    '{pt}pt is below what a printed resume should use. Cut a little content instead of shrinking further.',
  'ats.r.bodySize.edge': '{pt}pt is on the edge of readable. 10–11pt is the range to aim for.',
  'ats.r.bulletsPerRole.label': 'Bullets per role',
  'ats.r.bulletsPerRole.ok': 'Every role carries between two and six bullets.',
  'ats.r.bulletsPerRole.none': '“{role}” has no bullets. Two to four say what the job actually was.',
  'ats.r.bulletsPerRole.one': '“{role}” has one bullet. Two to four say what the job actually was.',
  'ats.r.bulletsPerRole.many':
    '“{role}” has {n} bullets. Past six they stop being read — keep the ones with numbers in them.',
  'ats.r.bulletsPerRole.role': 'A role',
  'ats.r.dates.label': 'Dates on every entry',
  'ats.r.dates.ok': 'Every role and course is dated.',
  'ats.r.dates.one': '1 entry has no date. A parser reads an undated role as no role at all.',
  'ats.r.dates.some': '{n} entries have no date. A parser reads an undated role as no role at all.',
  'ats.r.entryLocation.label': 'Location on each role',
  'ats.r.entryLocation.ok': 'Every role says where it was.',
  'ats.r.entryLocation.some': '{missing} of {total} roles have no location. Add the city, or “Remote”.',
  'ats.r.summaryLength.label': 'Summary length',
  'ats.r.summaryLength.ok': '{n} words — two or three lines, which is what gets read.',
  'ats.r.summaryLength.short':
    '{n} words is too short to say what you do and what you are best at. Aim for 25–60.',
  'ats.r.summaryLength.long':
    '{n} words. A summary past about 60 is skipped — the detail belongs in the bullets.',
  'ats.r.skillGroups.label': 'Skills grouped',
  'ats.r.skillGroups.one': '1 named group.',
  'ats.r.skillGroups.ok': '{n} named groups.',
  'ats.r.skillGroups.unnamed':
    'Some skill groups have no name. A parser reads the name as the category.',
  'ats.r.skillGroups.big':
    'One group holds {n} skills. Split it — a reader scans for a category, not a paragraph.',
  'ats.r.linkedin.label': 'LinkedIn profile',
  'ats.r.linkedin.none':
    'No LinkedIn profile. It is the first thing most recruiters look for after the resume itself.',
  'ats.r.linkedin.notLink':
    'Your LinkedIn line is not a link. Put the address in its “Goes to” field — linkedin.com/in/your-name is enough.',
  'ats.r.linkedin.short': 'Linked in the short form recruiters expect.',
  'ats.r.linkedin.trim':
    'Trim the address to linkedin.com/in/your-name — the tracking tail after it is noise on a printed page.',
  'ats.r.bulletDepth.label': 'Bullets that say something',
  'ats.r.bulletDepth.ok': 'No bullet is too short to carry a result.',
  'ats.r.bulletDepth.one': '1 bullet is a fragment — e.g. “{text}”. Say what changed, and by how much.',
  'ats.r.bulletDepth.short':
    '{n} bullets are a fragment — e.g. “{text}”. Say what changed, and by how much.',
  'ats.r.punctuation.label': 'Consistent punctuation',
  'ats.r.punctuation.okNone': 'No bullet ends in a full stop — consistent.',
  'ats.r.punctuation.okAll': 'Every bullet ends in a full stop — consistent.',
  'ats.r.punctuation.mixed':
    '{ended} of {total} bullets end in a full stop. Pick one and use it throughout.',
  'ats.r.pronouns.label': 'No first-person pronouns',
  'ats.r.pronouns.ok': 'Written without “I” or “we”, the way a resume is read.',
  'ats.r.pronouns.one': '1 line uses a first-person pronoun{word}{note}. Cut it — the page is already about you.',
  'ats.r.pronouns.some': '{n} lines use a first-person pronoun{word}{note}. Cut it — the page is already about you.',
  'ats.r.pronouns.word': ' (“{word}”)',
  'ats.r.pronouns.note': ', in the summary',
  'ats.r.buzzwords.label': 'Claims backed by evidence',
  'ats.r.buzzwords.ok': 'Nothing on the page asks to be believed without proof.',
  'ats.r.buzzwords.some': '“{word}” is a claim a reader cannot check{more}. Replace it with the thing that proves it.',
  'ats.r.buzzwords.more': ', and {n} more like it',
  'ats.r.passive.label': 'Active voice',
  'ats.r.passive.ok': 'Every bullet says who did the thing.',
  'ats.r.passive.one': 'A bullet opens in the passive — “…{text}…”. You did it; say so.',
  'ats.r.passive.some': '{n} bullets open in the passive — “…{text}…”. You did it; say so.',
  'ats.r.filler.label': 'Words that carry weight',
  'ats.r.filler.ok': 'No bullet leans on a filler word.',
  'ats.r.filler.one': 'A bullet leans on a vague word — “{word}” in “{text}”. A number says it better.',
  'ats.r.filler.some': '{n} bullets lean on a vague word — “{word}” in “{text}”. A number says it better.',
  'ats.r.gaps.label': 'Gaps between roles',
  'ats.r.gaps.ok': 'No unexplained gap of more than six months between roles.',
  'ats.r.gaps.some':
    '{months} months between “{before}” and “{after}”{more}. One line saying what filled it — study, caring, travel, a career break — answers the question before it is asked.',
  'ats.r.gaps.moreOne': ', and 1 more gap',
  'ats.r.gaps.more': ', and {n} more gaps',
  'ats.r.gaps.nextRole': 'the next role',
  'ats.personal.dob': 'date of birth',
  'ats.personal.age': 'age',
  'ats.personal.marital': 'marital status',
  'ats.personal.gender': 'gender',
  'ats.personal.religion': 'religion',
  'ats.personal.caste': 'caste',
  'ats.personal.nationality': 'nationality',
  'ats.personal.family': "a parent's or spouse's name",
  'ats.personal.passport': 'passport number',
  'ats.r.personal.label': 'No details that invite bias',
  'ats.r.personal.ok': 'No date of birth, marital status or other personal detail that invites bias.',
  'ats.r.personal.one':
    'The page gives your {list}. No shortlist needs it, and in most countries it invites bias; leave it out unless the employer or a visa application asks.',
  'ats.r.personal.some':
    'The page gives your {list}. No shortlist needs them, and in most countries they invite bias; leave them out unless the employer or a visa application asks.',
  'ats.r.declaration.label': 'No declaration',
  'ats.r.declaration.detail':
    'A declaration (“I hereby declare…”) spends lines a recruiter skips and a parser discards. Cut it: sending the application already vouches for it.',
  'ats.r.tense.label': 'Past roles in the past tense',
  'ats.r.tense.ok': 'Every finished role is told in the past tense.',
  'ats.r.tense.one':
    'A bullet in a finished role reads in the present — “{text}”. A job you have left is told in the past: “Led”, not “Lead”.',
  'ats.r.tense.some':
    '{n} bullets in a finished role read in the present — “{text}”. A job you have left is told in the past: “Led”, not “Lead”.',
  'ats.r.bulletLength.label': 'Bullets within two lines',
  'ats.r.bulletLength.ok': 'Every bullet fits in two lines.',
  'ats.r.bulletLength.one':
    'A bullet runs past two lines — “{text}”. Keep the result and the number; split or cut the rest.',
  'ats.r.bulletLength.some':
    '{n} bullets run past two lines — “{text}”. Keep the result and the number; split or cut the rest.',
  'ats.r.symbols.label': 'No emoji or ornaments in the text',
  'ats.r.symbols.ok': 'The text is words and punctuation only.',
  'ats.r.symbols.some':
    'The text carries {list}{more}. A parser drops them or reads a code in their place — and one beside a phone number can take the number with it.',
  'ats.r.symbols.more': ' and more',
  'ats.r.textLayer.label': 'Real, selectable text',
  'ats.r.textLayer.ok': 'Every page carries real text a parser can read.',
  'ats.r.textLayer.all':
    'The file is a picture of a resume: there is no text in it, so a parser sees a blank page. This report read it with OCR. Export the original document to PDF instead of scanning or printing it to an image.',
  'ats.r.textLayer.one':
    'Page {pages} is a picture of text, which a parser reads as blank. Export the original to PDF instead.',
  'ats.r.textLayer.some':
    'Pages {pages} are pictures of text, which a parser reads as blank. Export the original to PDF instead.',
  'ats.r.characters.label': 'Characters that decode',
  'ats.r.characters.ok': 'Every character in the file decodes to a real letter.',
  'ats.r.characters.many':
    '{bad} of {total} characters decode to nothing a parser can read — the font was embedded without its character map. Re-export, or export from another app, and check that you can copy the text out of the PDF.',
  'ats.r.characters.one':
    '1 character decodes to nothing — usually icons set in an icon font (a phone, an envelope). Harmless on paper; to a parser, noise beside your contact details.',
  'ats.r.characters.few':
    '{n} characters decode to nothing — usually icons set in an icon font (a phone, an envelope). Harmless on paper; to a parser, noise beside your contact details.',
  'ats.r.spacing.label': 'Words not spaced apart',
  'ats.r.spacing.ok': 'No word is letter-spaced into single letters.',
  'ats.r.spacing.some':
    '“{raw}” is letter-spaced in the file, so a parser reads single letters, not “{text}”{more}. A heading it cannot read is a section it cannot find. Remove the extra letter spacing.',
  'ats.r.spacing.more': ' ({n} lines like it)',
  'ats.r.readingOrder.label': 'One reading order',
  'ats.r.readingOrder.ok': 'One column: every parser reads it top to bottom.',
  'ats.r.readingOrder.two':
    'Two columns side by side. A parser that reads straight across the page joins them row by row{example}. Most modern systems cope; the strictest do not, so one column is the safe choice for large employers.',
  'ats.r.readingOrder.example': ' — here “{left}” would run into “{right}”',
  'ats.r.contactPlace.label': 'Contact details at the top',
  'ats.r.contactPlace.top':
    'Email and phone sit at the top of page one, where every parser looks first.',
  'ats.r.contactPlace.sidebar':
    'Your email and phone sit in the sidebar. Some parsers read a sidebar last or not at all — put them under your name.',
  'ats.r.contactPlace.low':
    'Your email and phone are not at the top of page one. Parsers look for them there first; move them under your name.',
  'ats.r.pageSize.label': 'A standard page size',
  'ats.r.pageSize.ok': '{paper}, portrait.',
  'ats.r.pageSize.odd':
    'A page is {w} × {h} mm, which is neither A4 nor US Letter. It prints cropped or shrunk; export at A4 (most of the world) or US Letter (North America).',
  'ats.r.pageSize.standard': 'A standard size',
  'ats.r.fileName.label': 'A file named after you',
  'ats.r.fileName.ok': '“{name}” — easy to find in a recruiter’s downloads.',
  'ats.r.fileName.working':
    '“{name}” reads like a working copy. Name it after yourself — “First-Last-Resume.pdf” — some systems show it to the recruiter.',
  'ats.r.fileName.anonymous':
    '“{name}” does not say whose it is. Name it after yourself — “First-Last-Resume.pdf” — some systems show it to the recruiter.',
  'ats.r.unknownHeadings.label': 'Headings a parser knows',
  'ats.r.unknownHeadings.one':
    '“{name}” is not a heading parsers know, so what sits under it may be filed nowhere. Use a standard name — Experience, Projects, Certifications — where one fits.',
  'ats.r.unknownHeadings.some':
    '“{name}” and {n} more are not a heading parsers know, so what sits under it may be filed nowhere. Use a standard name — Experience, Projects, Certifications — where one fits.',

  // ------------------------------------------- the five-parser simulation
  'ats.sim.workday':
    'Maps text into structured fields; leans on standard section headings.',
  'ats.sim.greenhouse':
    'Parses cleanly and does not auto-score — clarity matters more than keywords.',
  'ats.sim.lever': 'Keyword-driven and reads the document in linear order.',
  'ats.sim.taleo':
    'Legacy, strict literal matching — the least forgiving of layout and graphics.',
  'ats.sim.icims': 'ML/semantic matching — layout-tolerant and good with synonyms.',
  'ats.sim.clean.title': 'Parses cleanly',
  'ats.sim.clean.detail':
    'No structural risks detected for this system — your content maps to the expected fields.',
  'ats.sim.noEmail.title': 'No email detected',
  'ats.sim.noEmail.detail':
    'A parser maps your email to the primary contact field. Add one so recruiters can reach you.',
  'ats.sim.noPhone.title': 'No phone number',
  'ats.sim.noPhone.detail':
    'Most systems expect a phone field. Add one for completeness.',
  'ats.sim.emptySkills.one': '{n} skill group has no text',
  'ats.sim.emptySkills.many': '{n} skill groups have no text',
  'ats.sim.emptySkills.detail':
    'A rating bar with no words is invisible to every parser — add the actual skill keywords so they are captured.',
  'ats.sim.stuffing.title': 'Possible keyword stuffing ({n} skills)',
  'ats.sim.stuffing.detail':
    'A parser will read them, but a wall of keywords reads as padding to recruiters and some systems discount it. Group and prioritise the ~15–25 skills that match your target roles.',
  'ats.sim.twoCol.title': 'Two-column layout',
  'ats.sim.twoCol.risk':
    'Your PDF puts the main column ahead of the sidebar ({sidebar}), so a parser reading in order gets your name and experience first. This one rebuilds the page from where text sits instead, so a side column can still land out of order — and on a resume over one page, each page is read main-column-then-sidebar, so a sidebar section continuing overleaf arrives in two pieces. A single-column template avoids both.',
  'ats.sim.twoCol.ok':
    'Handled reasonably: your PDF emits the main column before the sidebar ({sidebar}), so the name and experience are read first. On a resume over one page, each page is read main-column-then-sidebar, so a sidebar section that continues overleaf arrives in two pieces. Check the order in "What an ATS sees".',
  'ats.sim.sidebar': 'the side column',
  'ats.sim.photo.title': 'Profile photo present',
  'ats.sim.photo.risk':
    'Legacy parsers can choke on embedded images and drop nearby text. Hiding the photo is safer for this system (and standard for US applications).',
  'ats.sim.photo.ok':
    'The image itself is ignored, but keep important text away from it.',
  'ats.sim.heading.title': 'Non-standard section headings',
  'ats.sim.heading.risk':
    'This system routes content by recognising headings like "Experience", "Education" and "Skills". Custom or renamed headings may land in the wrong field — keep at least the core sections named conventionally.',
  'ats.sim.heading.ok':
    'Custom headings are mostly fine here, but the core sections read best with conventional names.',
  'ats.sim.bullets.title': 'Decorative bullet markers',
  'ats.sim.bullets.detail':
    'The exported text stays clean, but strict literal-matching parsers occasionally keep the glyph. A plain disc/dash bullet is the most bulletproof.',
  'ats.sim.greenhouse.title': 'No automated ranking',
  'ats.sim.greenhouse.detail':
    'Greenhouse does not auto-score resumes, so keyword-stuffing gains nothing here — a clean, readable structure is what counts.',
  'ats.sim.icims.title': 'Semantic matching',
  'ats.sim.icims.detail':
    'iCIMS understands synonyms, so exact keyword phrasing matters less — but the skills still need to appear as text to be captured.',
  'ats.status.pass': 'Passed',
  'ats.status.warn': 'Worth fixing',
  'ats.status.fail': 'Needs fixing',
  'ats.foldPassed': '{n} passed — show them',
  'ats.hidePassed': 'Hide the passed checks',
  'ats.showIt': 'Show it',
  'ats.showBullet': 'Show the bullet',
  'ats.skimBody':
    'See where a ~7-second first skim lands on your page — numbered 1→6 fixations. Deterministic (size · weight · position · structure), fully on-device.',
  'ats.sim.footnote': "Honest approximations for guidance — not a claim about any vendor's current internals. Verify the extracted text in “What an ATS sees”.",

  // ---------------------------------------- what an ATS sees, and the preview
  'atsSee.title': 'What an ATS sees',
  'atsSee.body': "The raw text a parser reads from your PDF, in its true reading order. If something's missing or scrambled here, an ATS will miss it too — everything below comes straight from your resume's text layer.",
  'atsSee.copy': 'Copy text',
  'atsSee.copied': 'Copied',

  // ------------------------------------------- a section's Style popover
  'export.missingOne': 'Downloaded {file}, but 1 character could not be drawn and was left out: {chars}. No bundled font has this character yet.',
  'export.missingMany': 'Downloaded {file}, but {n} characters could not be drawn and were left out: {chars}. No bundled font has these characters yet.',
  'export.doneOne': 'Downloaded {file} · 1 page · {size}',
  'export.doneMany': 'Downloaded {file} · {n} pages · {size}',
  'export.backupOffer': '{done}. Your resumes live only in this browser - keep a backup too.',
  'export.failed': "Couldn't generate the PDF, so nothing was downloaded. {reason}",
  'export.errMultiPage': 'This resume has no place where a page can end. Try shorter entries or a different template.',
  'export.errOffline':
    'This export needs a font that is not saved on this device yet, and there is no connection to fetch it. Connect once and export again — after that this resume exports with no connection.',
  'export.errGeneric': 'The PDF renderer hit an error{detail}. Try again, or switch templates and try once more.',
  'print.back': 'Back',
  'print.save': 'Save as PDF',
  'print.notFound': 'Resume not found.',
  'ats.r.language.label': 'Writing rules in this language',
  'ats.r.language.detail':
    'The action-verb, passive-voice, filler-word, pronoun, buzzword and tense checks are English word lists, so lines written in Arabic script were left out of them rather than guessed at. Keyword matching compares your exact words, so a job description written in the same language still matches.',
  'fit.smallText': 'small text',
  'fit.smaller': 'text smaller',
  'fit.slightlySmaller': 'text slightly smaller',
  'fit.useSetTitle': 'Print the text at the {pt} you set. It may need more pages; Magic fit turns off.',
  'fit.printingToast': 'Printing at {pt}, as you set. It may run onto more pages.',
  'chip.fitsBare': 'Fits {pages}',
  'ats.simBody': 'A deterministic simulation of how major ATS platforms read your resume. The weakest one gates you — it currently scores {score}.',
  'ats.weakOpenerOne': '{n} weak opener',
} as const

export type AtsKey = keyof typeof enAts

registerEnglish(enAts)
