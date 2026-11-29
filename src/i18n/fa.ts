/**
 * The interface's words, in Persian.
 *
 * Written as Persian, not as English with Persian words in the slots: the
 * verb ends the sentence, «را» follows its object, and the «…» of a running
 * task sits where Persian puts it. Sentence case throughout, like the English
 * table, and no sentence longer than it has to be — Persian runs longer than
 * English at the same font size, and the editor's bar is a narrow one.
 *
 * This file holds the first page's share (en.ts); faSite.ts, faApp.ts and
 * faAts.ts hold the rest. Typed as `Record<ShellKey, string>`, so a key
 * missing here is a compile error. All four travel in the Persian chunk
 * (faPack.ts).
 */
import type { ShellKey } from './en'

export const fa: Record<ShellKey, string> = {
  // ------------------------------------------------------------ the interface
  'ui.language': 'زبان',
  'ui.persianUnavailable': 'فارسی بارگیری نشد. اتصالت را بررسی کن و دوباره امتحان کن.',
  'ui.switchToPersian': 'تغییر زبان برنامه به فارسی',
  'ui.switchToEnglish': 'تغییر زبان برنامه به انگلیسی',
  'ui.darkMode': 'رفتن به حالت تاریک',
  'ui.lightMode': 'رفتن به حالت روشن',
  'ui.darkModeRow': 'حالت تاریک',
  'ui.lightModeRow': 'حالت روشن',

  // ------------------------------------------------------------ shared words
  'common.createResume': 'ساخت رزومه',
  'common.myResumes': 'رزومه‌های من',
  'common.myResumesCount': 'رزومه‌های من ({n})',

  // ------------------------------------------------------------- site chrome
  'nav.home': 'خانه',
  'nav.templates': 'قالب‌ها',
  'nav.examples': 'نمونه‌ها',
  'nav.prompts': 'پرامپت‌ها',
  'nav.how': 'چطور کار می‌کند',
  'nav.compare': 'مقایسه',
  'nav.privacy': 'حریم خصوصی',
  'nav.github': 'GitHub',
  'nav.menu': 'منو',
  'nav.closeMenu': 'بستن منو',
  'nav.site': 'سایت',
  'nav.viewSource': 'دیدن کد در GitHub',
  'footer.builtFor': 'ساخته‌شده برای هر کسی که دنبال کار می‌گردد.',
  'nav.guides': 'راهنماها',
  'footer.local': '۱۰۰٪ محلی · AGPL-3.0',

  // ------------------------------------------------------------- the top bar
  'top.downloadPdf': 'دانلود PDF',

  // ------------------------------------------------------- صفحهٔ اول
  'land.heroTitle': 'یک سازندهٔ رزومهٔ رایگان و متن‌باز که هیچ‌وقت از مرورگرت بیرون نمی‌رود.',
  'land.heroSub':
    'رزومه‌ای به این زیبایی، ساخته و نگه‌داری‌شده روی دستگاه خودت: {n} طراحی، ارزیابی ATS درون‌برنامه و یک PDF واقعی برداری، بدون هیچ ثبت‌نامی.',
  'land.tryIt': 'امتحانش کن: نامت را بنویس و ببین صفحه‌ها چه می‌شوند.',
  'land.yourName': 'نامت',
  'land.exampleName': 'علی رضایی',
  'land.exampleRole': 'مهندس نرم‌افزار ارشد',
  'land.jobTitle': 'عنوان شغلی',
  'land.startWith': 'شروع با {template}',
  'land.startWithExample': 'شروع با یک نمونه',
  'land.staysLocal': 'هرچه بنویسی در همین مرورگر می‌ماند. هیچ‌جا فرستاده نمی‌شود.',
  'land.haveOne': 'از قبل رزومه داری؟',
  'land.importPdf': 'PDF خودت را وارد کن',
  'land.importRest': 'تا همین‌جا ویرایشش کنی و روی دستگاه خودت بخوانی.',
  'land.designPicker': 'طراحی برای شروع',
  'land.singleColumn': 'یک‌ستونی',
  'land.twoColumns': 'دو‌ستونی',
  'land.templatesTitle': 'با یک قالب مناسب کارفرما شروع کن',
  'land.templatesBody':
    'هر طراحی متن واقعی و قابل انتخاب بیرون می‌دهد که ATS کلمه‌به‌کلمه می‌خواند. یکی را برای شروع انتخاب کن؛ هر وقت خواستی عوضش کن و محتوایت سر جایش می‌ماند. نمی‌دانی چه بنویسی؟',
  'land.readExamples': '{n} نمونهٔ کامل را ببین',
  'land.seeAll': 'دیدن همهٔ {n}',
  'land.signatureTitle': 'مجموعهٔ Signature',
  'land.signatureBody':
    '{n} طراحی با ساختار صفحهٔ اختصاصی، ساختهٔ همین برنامه و پایبند به همان قاعدهٔ بقیه: متنی که ATS می‌خواند کلمه‌به‌کلمه همان است که نوشتی.',
  'land.signature': 'Signature',
  'land.signatureDesigns': 'طراحی‌های Signature',
  'land.howTitle': 'سه قدم تا یک رزومهٔ مرتب',
  'land.howBody': 'بدون ثبت‌نام، بدون تنظیمات. همه‌چیز همین‌جا در مرورگرت انجام می‌شود.',
  'land.step1Title': 'یک قالب انتخاب کن',
  'land.step1Body': 'از میان {n} طراحی مناسب کارفرما انتخاب کن. هر وقت خواستی عوضش کن — محتوایت منتقل می‌شود.',
  'land.step2Title': 'پرش کن',
  'land.step2Body': 'همان روی صفحه ویرایش کن. امتیاز زندهٔ ATS و تطبیق کلیدواژه‌ها حواست را جمع می‌کنند.',
  'land.step3Title': 'خروجی بگیر و بفرست',
  'land.step3Body': 'با یک کلیک یک PDF واضح و قابل انتخاب یا فایل Word سازگار با ATS دانلود کن.',
  'land.proofTitle': 'PDF همان‌طور ساخته می‌شود که چاپ می‌شود.',
  'land.proofBody':
    'تصویری از یک صفحهٔ وب نیست: هر خروجی از حروف و خطوط ساخته می‌شود و هر طراحی، نسخه پس از نسخه، برای هر سه مورد زیر بررسی می‌شود.',
  'land.proofAlt': 'صفحه‌ای که از طراحی Keystone بیرون آمده',
  'land.proofFig': 'یک صفحه همان‌طور که خروجی می‌گیرد: Keystone، یکی از طراحی‌های Signature.',
  'land.proof1Term': 'متن واقعی',
  'land.proof1Body':
    'هر واژه قابل انتخاب و جست‌وجوست، و متنی که ATS می‌خواند همان است که نوشتی — روی هر طراحی کلمه‌به‌کلمه بررسی می‌شود.',
  'land.proof2Term': 'حدود ۶۰ کیلوبایت',
  'land.proof2Body':
    'یک رزومهٔ یک‌صفحه‌ای به اندازهٔ یک ایمیل کوتاه است: برداری کشیده می‌شود و فقط حروفی که به کار رفته درونش جاسازی می‌شود.',
  'land.proof3Term': 'دسترس‌پذیر و آرشیوی',
  'land.proof3Body': 'خروجی‌ها از PDF/UA (استانداردی که صفحه‌خوان‌ها بر آن تکیه دارند) و PDF/A (استاندارد آرشیو) پیروی می‌کنند.',
  'land.compareTitle': 'مقایسهٔ صادقانه',
  'land.compareBody':
    'حریم خصوصی، متن‌باز بودن، طراحی، ATS، کار آفلاین: اینکه CVAurum در هر مورد چه می‌کند، اندازه‌گیری‌شده، و پرسشی که ارزش دارد از هر سازندهٔ دیگری بپرسی.',
  'land.askOthers': 'از هر سازندهٔ دیگری بپرس',
  'land.privacyTitle': 'سازندهٔ رزومهٔ خصوصی: رزومه‌ات هرگز از دستگاهت بیرون نمی‌رود',
  'land.privacy1':
    'بیشتر سازنده‌های آنلاین سابقهٔ کاری‌ات را روی سرور خودشان می‌گذارند. CVAurum سروری ندارد. محتوا، عکس و خروجی‌هایت در مرورگر خودت ساخته و نگه‌داری می‌شوند.',
  'land.privacy2':
    'یک فایل پشتیبان همهٔ رزومه‌ها را نگه می‌دارد و هر جا بازشان می‌کند. کد باز است، پس خودت می‌توانی همهٔ اینها را بررسی کنی.',
  'land.readSource': 'کد را ببین',
  'land.faqTitle': 'پرسش‌ها',
  'land.closingTitle': 'مال خودت را شروع کن. همین‌جا می‌ماند.',
  'land.closingBody': 'بدون حساب، بدون بارگذاری، بدون پرداخت. رزومه‌ات همان‌طور که می‌نویسی در همین مرورگر ذخیره می‌شود.',
  'land.createMine': 'رزومه‌ام را بساز',

  // ------------------------------------------------------- تناسب جادویی و پانویس
  'foot.words': 'واژه‌ها',
  'foot.pageNumber': 'شمارهٔ صفحه',
  'foot.place': 'جا',
  'foot.remove': 'حذف پانویس',
  'foot.decoration': 'فقط تزئین: ATS هرگز پانویس را نمی‌خواند.',
  'foot.noneNumber': 'بدون شمارهٔ صفحه.',
  'foot.onePage': 'فقط یک صفحه است، پس هنوز شماره‌ای چاپ نمی‌شود. با آمدن صفحهٔ دوم، روی هر صفحه ظاهر می‌شود.',
  'foot.allPages': 'روی همهٔ {pages} صفحه چاپ می‌شود: {first} … {last}.',
  'foot.noLabel': 'هیچ — شماره تنها می‌ایستد',
  'foot.addName': 'نامت را اضافه کن',
  'foot.useYourName': 'از نام خودت استفاده کن',
  'foot.useDefaults': 'از پیش‌فرض‌ها استفاده کن',
  'foot.kickerNote':
    'فقط تزئین — واژه‌های خودت، هرگز خوانده‌شده توسط ATS. یک سمت را خالی بگذار تا خالی بماند.',

  // ------------------------------------------------------- داشبورد و دیالوگ‌هایش
  'ui.close': 'بستن',
  'shelf.prev': 'طرح‌های پیشین',
  'shelf.next': 'طرح‌های بعدی',
  'shelf.useThis': 'از همین استفاده کن',
  'shelf.startWith': 'با طرح {name} شروع کن',
  'shelf.pageIn': 'صفحه‌ای با طرح {name}',

  // ------------------------------------------------------- نمونه‌ها و پرامپت‌ها
  'time.now': 'همین حالا',
  'time.minOne': '۱ دقیقه پیش',
  'time.minMany': '{n} دقیقه پیش',
  'time.hourOne': '۱ ساعت پیش',
  'time.hourMany': '{n} ساعت پیش',
  'time.dayOne': '۱ روز پیش',
  'time.dayMany': '{n} روز پیش',
  'time.monthOne': '۱ ماه پیش',
  'time.monthMany': '{n} ماه پیش',
  'time.yearOne': '۱ سال پیش',
  'time.yearMany': '{n} سال پیش',
  'new.title': 'ساخت رزومه',
  'new.body': 'از یک صفحهٔ خالی شروع کن، یا از یک نمونهٔ پرشده که می‌توانی ویرایشش کنی.',
  'new.blank': 'رزومهٔ خالی',
  'new.blankBody': 'صفحه‌ای خالی با بخش‌های اصلی، آمادهٔ پر شدن.',
  'new.example': 'از یک نمونه',
  'new.exampleBody': 'یک رزومهٔ نمونهٔ کامل — فقط جزئیات خودت را جایش بگذار.',
  'new.importPdf': 'رزومهٔ PDF موجودت را وارد کن',
  'new.parsed': 'کاملاً در مرورگر خودت خوانده می‌شود — رزومه‌ات هرگز بارگذاری نمی‌شود.',
  'new.importJson': 'یا یک فایل JSON Resume وارد کن',
  'new.importFailed': 'آن فایل وارد نشد. قالب JSON Resume انتظار می‌رود.',
  'new.importedOcr': 'با OCR وارد شد — لطفاً فیلدها را دقیق بازبینی کن',
  'new.importedPdf': 'از PDF وارد شد — فیلدها را بازبینی و مرتب کن',
  'new.readingPdf': 'PDF را می‌خوانم — همه‌اش روی دستگاه خودت…',
  'new.scanReading': 'اسکن‌شده به‌نظر می‌رسد — با OCR روی دستگاه می‌خوانمش (چند ثانیه)…',
  'new.ocrFailed':
    'موتور تشخیص متن روی دستگاه بالا نیامد (آفلاین یا مسدود در مرورگر). صفحه را دوباره بارگذاری کن — یا از PDF متنی استفاده کن.',
  'new.pdfUnreadable':
    'این PDF حتی با OCR خوانده نشد — اسکن ممکن است کیفیت پایینی داشته باشد. اسکن واضح‌تر یا PDF متنی را امتحان کن.',
  'new.pdfReadFailed': 'آن PDF خوانده نشد. فایل دیگری یا یک PDF متنی را امتحان کن.',
  'sample.title': 'یک نمونه برای شروع انتخاب کن',
  'sample.body':
    'یک رزومهٔ کامل برای آن شغل، تمام و کمال — جزئیات خودت را جایش بگذار و هر وقت خواستی طرح را عوض کن. همه‌چیز در آن ساختگی است.',
  'sample.search': 'عنوان شغل، یک مهارت، یک حوزه…',
  'sample.searchAria': 'جست‌وجو در نمونه‌ها',
  'sample.fields': 'حوزه‌ها',
  'sample.count': '{shown} از {total} نمونه',
  'sample.loading': 'نمونه‌ها بارگذاری می‌شوند…',
  'sample.readFull': 'همه را کامل بخوان',
  'sample.noneTitle': 'هیچ نمونه‌ای با آن نمی‌خواند',
  'sample.noneBody': 'عنوان شغل را تنها امتحان کن، یا چیپ‌های حوزه را پاک کن.',

  // ------------------------------------------------------- چیپ‌ها و کارت خرابی
  'err.title': 'این بخش بارگذاری نشد',
  'err.body':
    'بخشی از برنامه دانلود نشد — معمولاً یک اختلال شبکه یا به‌روزرسانی تازه. بارگذاری دوباره درستش می‌کند. رزومه‌های ذخیره‌شده‌ات در همین مرورگر سالم‌اند.',
  'err.reload': 'بارگذاری دوباره',

  // -------------------------------------- برگهٔ سبک یک بخش
  'gear.aria': '{section} — سبک و تنظیمات',
  'gear.painterCopied': 'سبک کپی شد — اینجا بچسبانش، یا یک‌جا روی همهٔ بخش‌ها بکش.',
  'gear.painterCopy': 'ظاهر این بخش (سرفصل، چیدمان، بولت‌ها…) را کپی کن، بعد پنل سبک بخش دیگری را باز کن و آنجا بچسبان.',
  'gear.copyStyleTitle': 'کپی سبک این بخش',
  'gear.pasteTitle': 'چسباندن سبک کپی‌شده روی این بخش',
  'gear.allTitle': 'کشیدن سبک کپی‌شده روی همهٔ بخش‌ها',
  'gear.linkLineNote': '«خودکار» از سند پیروی می‌کند (پنل طراحی). «پنهان» نشانی را از صفحه، فایل Word و کپی متنی برمی‌دارد؛ عنوان پیوندش را نگه می‌دارد.',
  'gear.footerMeterNote': 'در نوار پانویس این بخش به شکل یک خط برای هر گروه چاپ می‌شود. برای انتخاب سبک یا نمودار به تنهٔ اصلی منتقلش کن.',
  'gear.ringsNeedLevel': 'حلقه‌ها به مهارتی با سطح نیاز دارند',
  'gear.ringsNeedLevelLong': 'حلقه‌ها دست‌کم به سطح یکی از مهارت‌ها نیاز دارند.',
  'canvas.addEntry': '+ افزودن {label}',
  'canvas.addEntryTitle': 'افزودن {label}',
  'canvas.addEntryFirst': 'افزودن {label}. بخش خالی در PDF نمی‌آید.',
  'canvas.moveEarlier': 'بردن {label} به بالا',
  'canvas.moveUp': 'بردن {label} به بالا',
  'canvas.moveLater': 'بردن {label} به پایین',
  'canvas.moveDown': 'بردن {label} به پایین',
  'canvas.removeEntry': 'حذف {label}',
  'gear.iconAutoTitle': 'نشانه‌ای که عنوان این بخش پیشنهاد می‌کند ({glyph})',
  'gear.iconAria': 'نشانک {name}',
  'common.myResumesSaved': 'رزومه‌های من، {n} ذخیره‌شده',
  'land.docTitle': 'CVAurum — سازندهٔ رزومهٔ رایگان و متن‌باز (محلی، خصوصی، مناسب ATS)',
  'notFound.docTitle': 'صفحه پیدا نشد · CVAurum',
}