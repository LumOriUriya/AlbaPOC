// ALBA: a fictional boutique dental studio in Tel Aviv (Lumou sector demo). No address, no phone number, no real names.
// "LumOU DB" (Supabase). The anon key is public by design; RLS lets anon read available treatments and insert appointments only.
window.DB = {
  url: "https://hjlxuihsfsmnypzvrpwr.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqbHh1aWhzZnNtbnlwenZycHdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTUwMjMsImV4cCI6MjExMTg5MTAyM30.Y1mDdNGX3MtqXDED7kO2zLrP9juIHU2zxB2YaG1a4V4",
  schema: "alba",
};

// Contact for the accessibility statement and privacy page. A placeholder is never shown.
window.SITE = { email: "accessibility@example.com", a11yChecked: "2026-12-18" };
window.isPlaceholder = (s) => !s || /example|sample|placeholder|test@|הדוגמה|примерн|المثال/i.test(String(s));

// Fallback for alba.treatments (the site works before setup.sql is run). Same rows as the seed in supabase/setup.sql.
// details: three short factual lines per language. image: a photo for the dialog (only aligners has one); else the line icon.
window.TREATMENTS = [
  { slug: "checkup", sort: 1, price_from: 350, image: null, available: true,
    name: { en: "Check-up and cleaning", he: "בדיקה וניקוי", ru: "Осмотр и чистка", ar: "فحص وتنظيف" },
    line: { en: "A full check, X-rays only if needed, and a cleaning.", he: "בדיקה מלאה, צילום רק אם צריך, וניקוי.", ru: "Полный осмотр, снимки только при необходимости и чистка.", ar: "فحص كامل، وصور أشعة عند الحاجة فقط، وتنظيف." },
    details: {
      en: ["We check your teeth, gums and bite, and take X-rays only if they are needed.", "A hygienist removes plaque and tartar, then polishes.", "You leave with a short written summary and what we suggest next."],
      he: ["בודקים שיניים, חניכיים וסגירה, ומצלמים רק אם צריך.", "שיננית מסירה רובד ואבנית, ואחר כך מלטשת.", "יוצאים עם סיכום כתוב קצר ומה אנחנו מציעים בהמשך."],
      ru: ["Мы проверяем зубы, дёсны и прикус и делаем снимки, только если они нужны.", "Гигиенист снимает налёт и камень, затем полирует.", "Вы уходите с коротким письменным итогом и нашими рекомендациями."],
      ar: ["نفحص الأسنان واللثة والإطباق، ونصوّر بالأشعة فقط عند الحاجة.", "تزيل أخصائية الصحة الفموية البلاك والجير ثم تلمّع الأسنان.", "تغادرون مع ملخص مكتوب قصير وما نقترحه بعد ذلك."],
    },
    visits: { en: "One visit, about 60 minutes", he: "ביקור אחד, כ־60 דקות", ru: "Один визит, около 60 минут", ar: "زيارة واحدة، نحو 60 دقيقة" } },
  { slug: "aligners", sort: 2, price_from: 9500, image: "d5", available: true,
    name: { en: "Aligners", he: "יישור שיניים שקוף", ru: "Элайнеры", ar: "تقويم شفاف" },
    line: { en: "Clear trays that move teeth in small steps.", he: "קשתיות שקופות שמזיזות שיניים בצעדים קטנים.", ru: "Прозрачные капы, которые двигают зубы небольшими шагами.", ar: "قوالب شفافة تحرّك الأسنان بخطوات صغيرة." },
    details: {
      en: ["A 3D scan of your teeth instead of impression putty.", "A plan that shows every stage before you decide.", "A new set of trays every one to two weeks."],
      he: ["סריקה תלת־ממדית של השיניים במקום מסת מטבע.", "תוכנית שמראה כל שלב לפני שמחליטים.", "סט קשתיות חדש כל שבוע עד שבועיים."],
      ru: ["3D-скан зубов вместо слепочной массы.", "План, который показывает каждый этап до вашего решения.", "Новый комплект кап каждые одну-две недели."],
      ar: ["مسح ثلاثي الأبعاد للأسنان بدل معجون الطبعات.", "خطة تعرض كل مرحلة قبل أن تقرّروا.", "مجموعة قوالب جديدة كل أسبوع إلى أسبوعين."],
    },
    visits: { en: "A scan, then a check-in every 6 to 8 weeks", he: "סריקה, ואחר כך ביקור מעקב כל 6 עד 8 שבועות", ru: "Скан, затем контроль раз в 6–8 недель", ar: "مسح، ثم زيارة متابعة كل 6 إلى 8 أسابيع" } },
  { slug: "whitening", sort: 3, price_from: 1400, image: null, available: true,
    name: { en: "Whitening", he: "הלבנה", ru: "Отбеливание", ar: "تبييض" },
    line: { en: "Whitening in the studio, after a check.", he: "הלבנה בסטודיו, אחרי בדיקה.", ru: "Отбеливание в студии, после осмотра.", ar: "تبييض في العيادة، بعد فحص." },
    details: {
      en: ["We check for cavities and sensitivity first.", "A whitening gel is applied in the studio in short rounds.", "You take home trays and gel for later top-ups."],
      he: ["קודם בודקים עששת ורגישות.", "ג׳ל הלבנה מונח בסטודיו בכמה סבבים קצרים.", "לוקחים הביתה קשתיות וג׳ל לחידוש בהמשך."],
      ru: ["Сначала проверяем кариес и чувствительность.", "Отбеливающий гель наносится в студии короткими сеансами.", "Вы забираете домой капы и гель для поддержки."],
      ar: ["نفحص أولًا التسوّس والحساسية.", "يوضع جل التبييض في العيادة على جولات قصيرة.", "تأخذون إلى البيت قوالب وجلًا للتجديد لاحقًا."],
    },
    visits: { en: "One or two visits", he: "ביקור אחד או שניים", ru: "Один или два визита", ar: "زيارة أو زيارتان" } },
  { slug: "fillings", sort: 4, price_from: 450, image: null, available: true,
    name: { en: "Fillings", he: "סתימות", ru: "Пломбы", ar: "حشوات" },
    line: { en: "Tooth-coloured fillings for small cavities.", he: "סתימות בצבע השן לחורים קטנים.", ru: "Пломбы цвета зуба для небольшого кариеса.", ar: "حشوات بلون السن للتسوّس الصغير." },
    details: {
      en: ["A local anaesthetic, if you want one.", "The decay is removed and the tooth is cleaned.", "A tooth-coloured composite is shaped and polished."],
      he: ["הרדמה מקומית, אם רוצים.", "מסירים את העששת ומנקים את השן.", "חומר מרוכב בצבע השן מעוצב ומלוטש."],
      ru: ["Местная анестезия, если вы хотите.", "Кариес удаляется, зуб очищается.", "Композит цвета зуба моделируется и полируется."],
      ar: ["تخدير موضعي إن رغبتم.", "يُزال التسوّس ويُنظّف السن.", "تُشكَّل حشوة مركّبة بلون السن وتُلمَّع."],
    },
    visits: { en: "One visit, 30 to 60 minutes", he: "ביקור אחד, 30 עד 60 דקות", ru: "Один визит, 30–60 минут", ar: "زيارة واحدة، من 30 إلى 60 دقيقة" } },
  { slug: "crowns", sort: 5, price_from: 3200, image: null, available: true,
    name: { en: "Crowns and veneers", he: "כתרים וציפויים", ru: "Коронки и виниры", ar: "تيجان وقشور" },
    line: { en: "Porcelain made to fit, in two visits.", he: "פורצלן שמותאם לשן, בשני ביקורים.", ru: "Керамика по мерке, за два визита.", ar: "خزف مصنوع على المقاس، في زيارتين." },
    details: {
      en: ["We scan the tooth and agree the shape and shade with you.", "A temporary goes on while the lab makes yours.", "The final crown or veneer is fitted and checked."],
      he: ["סורקים את השן ובוחרים איתכם צורה וגוון.", "שן זמנית מותקנת בזמן שהמעבדה מכינה את שלכם.", "הכתר או הציפוי הסופי מותקן ונבדק."],
      ru: ["Мы сканируем зуб и вместе с вами выбираем форму и оттенок.", "Пока лаборатория делает вашу, ставим временную.", "Готовую коронку или винир устанавливаем и проверяем."],
      ar: ["نمسح السن ونتفق معكم على الشكل واللون.", "نركّب تاجًا مؤقتًا بينما يصنع المختبر تاجكم.", "يُركَّب التاج أو القشرة النهائية ويُفحص."],
    },
    visits: { en: "Two visits, about two weeks apart", he: "שני ביקורים, בהפרש של כשבועיים", ru: "Два визита с перерывом около двух недель", ar: "زيارتان، بفارق أسبوعين تقريبًا" } },
  { slug: "children", sort: 6, price_from: 250, image: null, available: true,
    name: { en: "Children's dentistry", he: "רפואת שיניים לילדים", ru: "Детская стоматология", ar: "طب أسنان الأطفال" },
    line: { en: "Unhurried visits for children from age two.", he: "ביקורים בלי לחץ זמן לילדים מגיל שנתיים.", ru: "Неспешные визиты для детей с двух лет.", ar: "زيارات بلا عجلة للأطفال من عمر سنتين." },
    details: {
      en: ["A first visit just to meet the room and the chair.", "A check and a cleaning, explained as we go.", "Simple advice for parents on brushing and snacks."],
      he: ["ביקור ראשון רק כדי להכיר את החדר והכיסא.", "בדיקה וניקוי, עם הסבר תוך כדי.", "עצות פשוטות להורים על צחצוח ונשנושים."],
      ru: ["Первый визит, чтобы просто познакомиться с кабинетом и креслом.", "Осмотр и чистка с объяснением каждого шага.", "Простые советы родителям о чистке зубов и перекусах."],
      ar: ["زيارة أولى للتعرّف إلى الغرفة والكرسي فقط.", "فحص وتنظيف، مع شرح خلال العمل.", "نصائح بسيطة للأهل حول التنظيف والوجبات الخفيفة."],
    },
    visits: { en: "One visit, about 30 minutes", he: "ביקור אחד, כ־30 דקות", ru: "Один визит, около 30 минут", ar: "زيارة واحدة، نحو 30 دقيقة" } },
];

// Scroll film: hold 1 (d1), clip k1, hold 2 (d2), clip k2, hold 3 (d3). 121 frames per clip (24 fps, 5 s).
// Frames live in sprite atlases of 8 (4 x 2): film/d = 1920x1080 per frame, film/m = 608x1080 (9:16 crop on the focal points).
// The clip frames were warped in tools/assets.py so that each clip's last frame lines up with its 4K still.
// hold: share of the viewport height each hold lasts.
window.FILM = { frames: 121, hold: { d: 0.42, m: 0.38 } };
