export type LanguageCode = 'ar' | 'en' | 'tr' | 'fa';

export interface LanguageInfo {
  code: LanguageCode;
  name: string;
  flag: string;
  dir: 'rtl' | 'ltr';
  textClass: string;
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl', textClass: 'font-arabic' },
  { code: 'en', name: 'English', flag: '🇺🇸', dir: 'ltr', textClass: 'font-sans' },
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷', dir: 'ltr', textClass: 'font-sans' },
  { code: 'fa', name: 'فارسی', flag: '🇮🇷', dir: 'rtl', textClass: 'font-arabic' }
];

export const translationDict: Record<LanguageCode, Record<string, string>> = {
  ar: {
    // Header
    appName: "Badr-Studio.AI",
    appSub: "STUDIO WEB",
    appDesc: "منصة المحادثة المحلية وتشغيل خوادم الاستدعاء المبرمجة بالكامل",
    defaultModelIndicator: "نموذج بدر فلاش الافتراضي",
    chatTab: "غرفة الدردشة",
    serverTab: "الخادم والتحكم",
    languageLabel: "اللغة",

    // Core Tabs
    tabChat: "غرفة الدردشة",
    tabSessions: "سجل الجلسات",
    tabLibrary: "المكتبة العامة",
    tabModels: "إدارة النماذج",
    tabServer: "السيرفر(الخادم)",
    tabSettings: "الإعدادات العامة",

    // Sessions operations
    pin: "تثبيت الدردشة",
    unpin: "إلغاء التثبيت",
    rename: "إعادة التسمية",
    share: "مشاركة",
    shareTxt: "تصدير كملف نصي (.txt)",
    sharePdf: "تصدير وطباعة كـ (PDF)",
    shareLink: "مشاركة كـ (رابط)",

    // Library Database
    libraryTitle: "المكتبة والمسند المرجعي العام",
    libraryDesc: "صندوق الأدوات المعرفية التفاعلي. قم برفع الكتب والمستندات والصور والمقاطع، أو استورد مقالات ويكيبيديا المباشرة لتصبح قاعدة المعرفة الفورية للنموذج في إجاباته.",
    uploadFile: "الكتب والمستندات والصور والمقاطع +",
    wikipediaHeader: "بحث واستيراد ويكيبيديا المباشر",
    wikipediaSearchPlaceholder: "ابحث في ويكيبيديا لاستيراد المقال كمرجع فورياً...",
    addAsReference: "تضمين كمرجع دائم",
    activeRefLabel: "تفعيل البحث والاسترجاع بالنموذج (RAG)",
    ragGroundedMessage: "تم الاستناد للمكتبة المرجعية",

    // Sidebar
    newChat: "محادثة جديدة",
    quickChatPrefix: "محادثة سريعة #",
    recentChats: "المحادثات الأخيرة",
    noActiveChats: "لا توجد محادثات نشطة.",
    clearAllChats: "حذف كافة المناقشات",
    deleteChatTooltip: "حذف الدردشة",

    // Welcome Box
    welcomeTitle: "مرحباً بك في Badr-Studio.AI Web Studio!",
    welcomeDesc: "هذا الفضاء ليكون ملعب ومطور نماذج الذكاء الاصطناعي الأفضل لك. قم بطرح أي أسئلة، وتحكم بالبارامترات، واستخدم الخادم المبرمج لربط تطبيقاتك البرمجية فورياً!",
    prompt1Title: "💡 كيف أقوم بتوصيل تطبيقي بالواجهة البرمجية لبدر؟",
    prompt1Text: "كيف أقوم بتوصيل تطبيقي بالواجهة البرمجية لبدر؟",
    prompt2Title: "⚙️ اشرح لي معايير التحكم بالـ Temperature والـ Top K للذكاء الاصطناعي",
    prompt2Text: "اشرح لي معايير التحكم بالـ Temperature والـ Top K للذكاء الاصطناعي",

    // Message role names
    roleUser: "أنت",
    roleAssistant: "نموذج بدر فلاش",
    typing: "جاري الكتابة حالياً...",
    initializing: "جاري معالجة التعليمات وبدء تشغيل النموذج المحلي...",

    // Errors
    errorBoundaryTitle: "عذراً! واجه النموذج فواقاً برمجياً:",
    retryBtn: "إعادة المحاولة",

    // Chat Box Input and Drawer
    insertAttachmentTitle: "إدراج مستندات أو ملفات وسائط للدردشة",
    image: "صورة",
    document: "مستند مخصص",
    audio: "ملف صوتي",
    video: "فيديو",
    allFiles: "كل الملفات",
    fullBrowse: "تصفح كامل",
    removeAttachment: "إزالة المرفق",
    insertAttachmentTooltip: "إدراج مستند أو ملف وسائط",
    download: "تحميل",
    inputPlaceholder: "تم تفعيل بدر المطور، تفضل بكتابة الاستفسار هنا...",
    stopGeneration: "إيقاف التوليد",
    send: "إرسال",

    // Theme selector
    themeHeader: "مظهر الواجهة والتنسيق",

    // Model selector
    modelHeader: "مكتبة النماذج وإعدادات المعالجة",
    readingModels: "جاري قراءة مستودع النماذج التفاعلية...",
    activePaired: "نشط ومقترن",
    selectEnable: "اختيار وتفعيل",
    filePath: "مسار الملف:",
    fileSize: "حجم الملف:",
    customizeParamsHeader: "تخصيص بارامترات التحكم بالنموذج (GGUF Options)",
    systemPromptLabel: "التعليمات البرمجية أو الموجه الأساسي (System Prompt):",
    systemPromptPlaceholder: "أكتب توجيه دور خادم الذكاء الاصطناعي هنا لحكم إجابته بالكامل...",
    tempLabel: "درجة الاستجابة (Temperature):",
    contextSizeLabel: "سياق الذاكرة الأقصى (Context Size):",
    predictLimitLabel: "عدد الرموز التنبؤية (Predict Limit):",
    threadsLabel: "أنوية المعالجة للـ CPU (Threads):",
    topPLabel: "معايير الدقة الفوقية (Top P):",
    topKLabel: "دليل الاحتمالات (Top K):",
    configAlertText: "يتم تفعيل وحفظ هذه البارامترات محلياً وفورياً لإشارات مكالمات خادم الاستدعاء الذاتي بدر.",

    // Local server
    serverHeader: "خادم محلي للربط الخارجي",
    serverSub: "واجهة برمجية متوافقة بالكامل مع بروتوكول OpenAI",
    statusTab: "الحالة والمسار",
    codeTab: "أكواد الربط",
    logsTab: "سجل الاستدعاءات",
    serverOnlineAlert: "الخادم يعمل بنجاح! يمكنك تمرير الرابط الموضح بالأسفل لأي تطبيق خارجي (مثل مكتبات Python أو NodeJS أو تطبيقات الطرف الثالث المعتمدة على OpenAI) وسوف يقوم النموذج بالاستجابة مباشرة في خوادمنا السحابية.",
    apiBaseUrlLabel: "رابط واجهة برمجة التطبيق (API Base URL):",
    copy: "نسخ",
    bearerTokenLabel: "مفتاح المصادقة المفترض (Bearer Token)",
    bearerTokenVal: "مقبول تلقائياً (أي نص)",
    streamingLabel: "دعم التدفق المستمر (Streaming)",
    streamingVal: "مدعوم بالكامل (Server-Sent Events)",
    defaultFormatLabel: "تنسيق الرد الافتراضي",
    sandboxInstruction: "اضغط بالأسفل لإرسال استعلام تجريبي ذاتي واختبار الخادم ورؤية الاستجابة والتحميل مباشرة في الملقم الخاص بك.",
    sandboxButtonText: "إرسال استعلام تجريبي فوري",
    sandboxSendingState: "جاري إرسال الاستعلام...",
    codeCurlLabel: "الاستدعاء عبر أداة cURL:",
    codePythonLabel: "الاستدعاء عبر Python (مكتبة openai):",
    codeNodeLabel: "الاستدعاء عبر Node.js (مكتبة openai):",
    copyCodeText: "نسخ الكود",
    logsHeader: "سجل المكالمات الواردة ملق تلقائياً (Logs Viewer)",
    clearLogs: "تنظيف السجل",
    logsEmptyState: "< بانتظار مكالمات خارجية للـ API... لم يتصل أي تطبيق بعد >"
  },
  en: {
    // Header
    appName: "Badr-Studio.AI",
    appSub: "WEB STUDIO",
    appDesc: "Local chat platform and fully programmable callback server executor",
    defaultModelIndicator: "Default Badr Flash Model",
    chatTab: "Chat Room",
    serverTab: "Server & Control",
    languageLabel: "Language",

    // Core Tabs
    tabChat: "Chat Room",
    tabSessions: "Sessions History",
    tabLibrary: "Public Library",
    tabModels: "Model Management",
    tabServer: "The Server (Host)",
    tabSettings: "Settings",

    // Sessions operations
    pin: "Pin Chat",
    unpin: "Unpin Chat",
    rename: "Rename Chat",
    share: "Share Conversation",
    shareTxt: "Export as text (.txt)",
    sharePdf: "Print/Save as PDF",
    shareLink: "Copy Share URL",

    // Library Database
    libraryTitle: "General Reference Library System",
    libraryDesc: "Upload books, documentation, images, and videos or add custom Wikipedia integrations to form a primary database referenced during model reasoning.",
    uploadFile: "Add Books/Docs/Media +",
    wikipediaHeader: "Live Wikipedia Reference Search",
    wikipediaSearchPlaceholder: "Search Wikipedia items to store as resources...",
    addAsReference: "Add as Reference Document",
    activeRefLabel: "Include in active context retrieval (RAG)",
    ragGroundedMessage: "Supported by library reference",

    // Sidebar
    newChat: "New Chat",
    quickChatPrefix: "Quick Chat #",
    recentChats: "Recent Conversations",
    noActiveChats: "No active chats.",
    clearAllChats: "Delete All Conversations",
    deleteChatTooltip: "Delete Chat",

    // Welcome Box
    welcomeTitle: "Welcome to Badr-Studio.AI Web Studio!",
    welcomeDesc: "This space is designed to be your ultimate sandbox and developer environment for AI. Ask questions, tweak parameters, and connect your systems instantly!",
    prompt1Title: "💡 How do I connect my app to Badr's API?",
    prompt1Text: "How do I connect my application to Badr's API?",
    prompt2Title: "⚙️ Explain Temperature and Top K parameters to me",
    prompt2Text: "Explain AI Temperature and Top K parameters to me",

    // Message role names
    roleUser: "You",
    roleAssistant: "Badr Flash Model",
    typing: "Typing response...",
    initializing: "Processing instructions and loading local model state...",

    // Errors
    errorBoundaryTitle: "Sorry! The model encountered an error:",
    retryBtn: "Retry",

    // Chat Box Input and Drawer
    insertAttachmentTitle: "Insert documents or media files to chat",
    image: "Image",
    document: "Document",
    audio: "Audio File",
    video: "Video",
    allFiles: "All Files",
    fullBrowse: "Full Browse",
    removeAttachment: "Remove Attachment",
    insertAttachmentTooltip: "Insert document or media",
    download: "Download",
    inputPlaceholder: "Badr Developer mode activated, enter your query here...",
    stopGeneration: "Stop Generation",
    send: "Send",

    // Theme selector
    themeHeader: "Theme & Custom Styles",

    // Model selector
    modelHeader: "Model Library & Control Parameters",
    readingModels: "Reading interactive models repository...",
    activePaired: "Active & Synced",
    selectEnable: "Select & Enable",
    filePath: "File Path:",
    fileSize: "File Size:",
    customizeParamsHeader: "Customize Model parameters (GGUF Options)",
    systemPromptLabel: "System instruction / Core developer message (System Prompt):",
    systemPromptPlaceholder: "Type System instructions here to govern AI responses globally...",
    tempLabel: "Temperature (Creativity/Randomness):",
    contextSizeLabel: "Maximum Memory Buffer (Context Size):",
    predictLimitLabel: "Predictive Limit (N Predict):",
    threadsLabel: "CPU Cores Allocated (Threads):",
    topPLabel: "Precision Sampling (Top P):",
    topKLabel: "Vocabulary Candidate Filter (Top K):",
    configAlertText: "These parameters are deployed instantly and stored locally to handle incoming API callbacks.",

    // Local server
    serverHeader: "Local Server Integrations",
    serverSub: "Fully compatible API endpoint powered by OpenAI protocol",
    statusTab: "Status & URL",
    codeTab: "Binding Codes",
    logsTab: "Access Logs",
    serverOnlineAlert: "Local server is actively listening! Connect any external systems (such as Python/NodeJS clients or third-party apps supporting custom OpenAI base URLs) and watch queries process in real time.",
    apiBaseUrlLabel: "API Base URL:",
    copy: "Copy",
    bearerTokenLabel: "Bearer Authentication Token",
    bearerTokenVal: "Accepted Automatically (any text)",
    streamingLabel: "Continuous Streaming Output",
    streamingVal: "Fully supported (Server-Sent Events)",
    defaultFormatLabel: "Default Response Format",
    sandboxInstruction: "Click below to trigger a simulated completion call from the workspace sandbox to verify connections.",
    sandboxButtonText: "Trigger Sandbox Text Request",
    sandboxSendingState: "Sending request...",
    codeCurlLabel: "Invoke via cURL tool:",
    codePythonLabel: "Invoke via Python (openai library):",
    codeNodeLabel: "Invoke via Node.js (openai library):",
    copyCodeText: "Copy Code",
    logsHeader: "Live Log Streams (Logs Viewer)",
    clearLogs: "Clear Stream",
    logsEmptyState: "< Listening for incoming requests... No client connected yet >"
  },
  tr: {
    // Header
    appName: "Badr-Studio.AI",
    appSub: "WEB STÜDYO",
    appDesc: "Yerel sohbet veri tabanı ve programlanabilir api sunucusu",
    defaultModelIndicator: "Varsayılan Badr Flash Modeli",
    chatTab: "Sohbet Odası",
    serverTab: "Sunucu & Kontrol",
    languageLabel: "Dil",

    // Sidebar
    tabChat: "Sohbet Odası",
    tabSessions: "Görüşme Geçmişi",
    tabLibrary: "Yerel Kütüphane",
    tabModels: "Model Yönetimi",
    tabServer: "Sunucu (Server)",
    tabSettings: "Ayarlar",
    newChat: "Yeni Sohbet",
    quickChatPrefix: "Hızlı Sohbet #",
    recentChats: "Son Görüşmeler",
    noActiveChats: "Aktif sohbet bulunmuyor.",
    clearAllChats: "Tüm Görüşmeleri Sil",
    deleteChatTooltip: "Sohbeti Sil",

    // Welcome Box
    welcomeTitle: "Badr-Studio.AI Web Stüdyosuna Hoş Geldiniz!",
    welcomeDesc: "Burası sizin yapay zeka modelleri için geliştirme alanı olacak şekilde tasarlandı. Sorular sorun, parametreleri değiştirin ve uygulamalarınızı anında bağlayın!",
    prompt1Title: "💡 Uygulamamı Badr API'sine nasıl bağlarım?",
    prompt1Text: "Uygulamamı Badr'ın API'sine nasıl bağlarım?",
    prompt2Title: "⚙️ Sıcaklık (Temperature) ve Top K parametrelerini açıkla",
    prompt2Text: "Yapay zeka Sıcaklık (Temperature) ve Top K parametrelerini bana açıkla",

    // Message role names
    roleUser: "Siz",
    roleAssistant: "Badr Flash Modeli",
    typing: "Yazıyor...",
    initializing: "Talimatlar işleniyor ve yerel model başlatılıyor...",

    // Errors
    errorBoundaryTitle: "Üzgünüz! Model bir hatayla karşılaştı:",
    retryBtn: "Yeniden Dene",

    // Chat Box Input and Drawer
    insertAttachmentTitle: "Sohbete belge veya medya dosyaları ekleyin",
    image: "Resim",
    document: "Belge",
    audio: "Ses Dosyası",
    video: "Video",
    allFiles: "Tüm Dosyalar",
    fullBrowse: "Tümüne Göz At",
    removeAttachment: "Eki Kaldır",
    insertAttachmentTooltip: "Belge veya medya ekle",
    download: "İndir",
    inputPlaceholder: "Badr Geliştirici modu etkin, sorunuzu buraya yazın...",
    stopGeneration: "Üretimi Durdur",
    send: "Gönder",

    // Theme selector
    themeHeader: "Tema ve Özel Tasarım",

    // Model selector
    modelHeader: "Model Kitaplığı ve İşlem Parametreleri",
    readingModels: "Model deposu taranıyor...",
    activePaired: "Aktif ve Eşleşti",
    selectEnable: "Seç ve Etkinleştir",
    filePath: "Dosya Yolu:",
    fileSize: "Dosya Boyutu:",
    customizeParamsHeader: "Model Kontrol Parametreleri (GGUF Seçenekleri)",
    systemPromptLabel: "Sistem yönergesi veya Geliştirici ana mesajı (System Prompt):",
    systemPromptPlaceholder: "Yapay zeka yanıtlarını küresel olarak yönetmek için yönergeler yazın...",
    tempLabel: "Yanıt Çeşitliliği (Sıcaklık):",
    contextSizeLabel: "Maksimum Bellek Arabelleği (Bağlam Boyutu):",
    predictLimitLabel: "Yaratıcı Sınır (Tahmin Sınırı):",
    threadsLabel: "Atanan CPU Çekirdekleri (İş parçacıkları):",
    topPLabel: "Hassasiyet Örneklemesi (Top P):",
    topKLabel: "Kelime Filtre Havuzu (Top K):",
    configAlertText: "Bu parametreler anında uygulanır ve gelen API çağrılarını işlemek üzere kaydedilir.",

    // Local server
    serverHeader: "Yerel Sunucu Entegratörü",
    serverSub: "OpenAI protokolü ile yüzde yüz uyumlu API bağlantı noktası",
    statusTab: "Durum ve URL",
    codeTab: "Bağlantı Kodları",
    logsTab: "Erişim Kayıtları",
    serverOnlineAlert: "Yerel sunucu başarıyla çalışıyor! API isteklerini gerçek zamanlı olarak izlemek için harici kütüphaneleri (Python veya NodeJS kütüphaneleri) bu adrese yönlendirebilirsiniz.",
    apiBaseUrlLabel: "API Adresi:",
    copy: "Kopyala",
    bearerTokenLabel: "Kimlik Doğrulama Taşıyıcısı (Bearer Token)",
    bearerTokenVal: "Otomatik Kabul Edilir (herhangi bir yazı)",
    streamingLabel: "Kesintisiz Akış Desteği (Streaming)",
    streamingVal: "Tamamen Desteklenir (Server-Sent Events)",
    defaultFormatLabel: "Varsayılan Yanıt Formatı",
    sandboxInstruction: "Yapay zeka sunucu entegrasyonunu sınamak için sandbox üzerinden hemen hızlı bir örnek çağrı yapın.",
    sandboxButtonText: "Hızlı Test İsteği Gönder",
    sandboxSendingState: "İstek gönderiliyor...",
    codeCurlLabel: "cURL ile çağır:",
    codePythonLabel: "Python (openai kütüphanesi) ile çağır:",
    codeNodeLabel: "Node.js (openai kütüphanesi) ile çağır:",
    copyCodeText: "Kodu Kopyala",
    logsHeader: "Canlı Günlük İzleyici (Logs)",
    clearLogs: "Temizle",
    logsEmptyState: "< Gelen istekler bekleniyor... Henüz hiçbir istemci bağlanmadı >"
  },
  fa: {
    // Header
    appName: "Badr-Studio.AI",
    appSub: "وب استودیو",
    appDesc: "پلتفرم چت محلی و اجرای سرور کال‌بک کاملاً قابل برنامه‌ریزی",
    defaultModelIndicator: "مدل پیش‌فرض بدر فلش",
    chatTab: "اتاق گفتگو",
    serverTab: "سرور و کنترل",
    languageLabel: "زبان",

    // Sidebar
    tabChat: "اتاق گفتگو",
    tabSessions: "تاریخچه گفتگوها",
    tabLibrary: "کتابخانه عمومی",
    tabModels: "مدیریت مدل‌ها",
    tabServer: "سرور (خادم)",
    tabSettings: "تنظیمات",
    newChat: "گفتگوی جدید",
    quickChatPrefix: "گفتگوی سریع #",
    recentChats: "گفتگوهای اخیر",
    noActiveChats: "هیچ گفتگوی فعالی وجود ندارد.",
    clearAllChats: "حذف تمام گفتگوها",
    deleteChatTooltip: "حذف چت",

    // Welcome Box
    welcomeTitle: "به Badr-Studio.AI Web Studio خوش آمدید!",
    welcomeDesc: "این فضا به عنوان زمین بازی و محیط توسعه هوش مصنوعی شما طراحی شده است. سوالات خود را بپرسید، پارامترها را تغییر دهید و سیستم‌های خود را فوراً متصل کنید!",
    prompt1Title: "💡 چگونه برنامه‌ام را به API بدر متصل کنم؟",
    prompt1Text: "چگونه برنامه‌ام را به API بدر متصل کنم؟",
    prompt2Title: "⚙️ پارامترهای دما (Temperature) و Top K را برایم توضیح بده",
    prompt2Text: "پارامترهای دما (Temperature) و Top K هوش مصنوعی را برایم توضیح ده",

    // Message role names
    roleUser: "شما",
    roleAssistant: "مدل بدر فلش",
    typing: "در حال نوشتن...",
    initializing: "دستورالعمل‌ها در حال پردازش هستند و مدل محلی راه‌اندازی می‌شود...",

    // Errors
    errorBoundaryTitle: "متاسفیم! مدل با مشکلی مواجه شد:",
    retryBtn: "تلاش مجدد",

    // Chat Box Input and Drawer
    insertAttachmentTitle: "درج اسناد یا فایل‌های رسانه‌ای به چت",
    image: "تصویر",
    document: "سند مخصص",
    audio: "فایل صوتی",
    video: "ویدیو",
    allFiles: "همه فایل‌ها",
    fullBrowse: "پیوند کامل",
    removeAttachment: "حذف پیوست",
    insertAttachmentTooltip: "درج سند یا فایل رسانه‌ای",
    download: "دانلود",
    inputPlaceholder: "بدر توسعه‌دهنده فعال شد، پرسش خود را بنویسید...",
    stopGeneration: "توقف تولید",
    send: "ارسال",

    // Theme selector
    themeHeader: "پوسته رابط و استایل",

    // Model selector
    modelHeader: "کتابخانه مدل‌ها و تنظیمات پردازش",
    readingModels: "در حال خواندن مخزن مدل‌های تعاملی...",
    activePaired: "فعال و متصل",
    selectEnable: "انتخاب و فعال‌سازی",
    filePath: "مسیر فایل:",
    fileSize: "حجم فایل:",
    customizeParamsHeader: "شخصی‌سازی پارامترهای کنترل مدل (GGUF Options)",
    systemPromptLabel: "دستورالعمل‌های سیستم یا پرامپت اصلی (System Prompt):",
    systemPromptPlaceholder: "دستورالعمل‌های نقش سرور هوش مصنوعی را اینجا بنویسید تا پاسخ آن کاملاً کنترل شود...",
    tempLabel: "درجه پاسخ‌دهی (Temperature):",
    contextSizeLabel: "حداکثر حافظه بافت (Context Size):",
    predictLimitLabel: "تعداد نمادهای پیش‌بینی‌کننده (Predict Limit):",
    threadsLabel: "هسته‌های پردازش CPU (Threads):",
    topPLabel: "معیارهای دقت بالا (Top P):",
    topKLabel: "فهرست احتمالات (Top K):",
    configAlertText: "این پارامترها به صورت محلی و فوری برای سیگنال‌های سرور کال‌بک بدر فعال و ذخیره می‌شوند.",

    // Local server
    serverHeader: "سرور محلی برای اتصال خارجی",
    serverSub: "رابط برنامه نویسی کاملا سازگار با پروتکل OpenAI",
    statusTab: "وضعیت و آدرس",
    codeTab: "کدهای اتصال",
    logsTab: "تاریخچه فراخوانی‌ها",
    serverOnlineAlert: "سرور با موفقیت در حال اجرا است! می‌توانید لینک نمایش داده شده در زیر را به هر برنامه خارجی (مانند کتابخانه‌های پایتون یا نودجی‌اس) متصل کنید تا پاسخ‌ها را در لحظه دریافت کنید.",
    apiBaseUrlLabel: "آدرس پایه API:",
    copy: "کپی",
    bearerTokenLabel: "کلید احراز هویت پیش فرض (Bearer Token)",
    bearerTokenVal: "پذیرش خودکار (هر متنی)",
    streamingLabel: "پشتیبانی از استریمینگ (Streaming)",
    streamingVal: "پشتیبانی کامل (Server-Sent Events)",
    defaultFormatLabel: "فرمت پاسخ پیش‌فرض",
    sandboxInstruction: "برای ارسال یک پرس‌وجوی آزمایشی جعبه شنی (sandbox) برای بررسی سرور روی دکمه زیر کلیک کنید.",
    sandboxButtonText: "ارسال فوری پرس‌وجو آزمایشی",
    sandboxSendingState: "در حال ارسال...",
    codeCurlLabel: "فراخوانی از طریق ابزار cURL:",
    codePythonLabel: "فراخوانی از طریق پایتون (openai kütüphanesi):",
    codeNodeLabel: "فراخوانی از طریق نودجی‌اس (openai kütüphanesi):",
    copyCodeText: "کپی کد",
    logsHeader: "لاگ‌های دریافتی (Logs Viewer)",
    clearLogs: "پاک کردن لاگ‌ها",
    logsEmptyState: "< در انتظار فراخوانی‌های خارجی API... هنوز برنامه‌ای متصل نشده است >"
  }
};
