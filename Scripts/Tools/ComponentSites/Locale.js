const languages = new Map([
  ['zh-CN', '🇨🇳 简体中文'],
  ['zh-TW', '🇨🇳 繁體中文'],
  ['bo', '🇨🇳 བོད་ཡིག'],
  ['en', '🇬🇧 English'],
  ['ja', '🇯🇵 日本語'],
  ['fr', '🇫🇷 Français'],
  ['es', '🇪🇸 Español'],
  ['de', '🇩🇪 Deutsch'],
  ['ru', '🇷🇺 Русский'],
  ['ko', '🇰🇷 한국어'],
]);

function labels(traditional, bo, en, ja, fr, es, de, ru, ko) {
  return { 'zh-TW': traditional, bo, en, ja, fr, es, de, ru, ko };
}

// 只翻译标记过的界面元素，保留技术说明、包名和示例源码。
const messages = {
  "进阶列表": labels("進階清單", "རིམ་མཐོའི་ཐོ།", "Advanced list", "高度なリスト", "Liste avancée", "Lista avanzada", "Erweiterte Liste", "Расширенный список", "고급 목록"),
  "二维码与条形码": labels("QR 碼與條碼", "QR ཨང་དང་ཐིག་ཨང་།", "QR codes and barcodes", "QR コードとバーコード", "QR codes et codes-barres", "Códigos QR y de barras", "QR- und Barcodes", "QR- и штрихкоды", "QR 코드 및 바코드"),
  "目录与路由查找": labels("目錄與路由搜尋", "དཀར་ཆག་དང་ལམ་འཚོལ།", "Catalog and route lookup", "一覧とルート検索", "Catalogue et routage", "Catálogo y rutas", "Katalog und Routensuche", "Каталог и поиск маршрутов", "목록 및 경로 검색"),
  "演示页面分发": labels("範例頁面分派", "དཔེ་སྟོན་ཤོག་ངོས།", "Demo page routing", "デモ画面の振り分け", "Routage des démos", "Rutas de las demos", "Demo-Navigation", "Навигация по демо", "데모 페이지 연결"),
  "脚本错误记录": labels("指令碼錯誤記錄", "ཡིག་ཆའི་ནོར་འཁྲུལ་ཐོ།", "Script error log", "スクリプトエラー履歴", "Journal des erreurs", "Registro de errores", "Skriptfehlerprotokoll", "Журнал ошибок скриптов", "스크립트 오류 기록"),
  "媒体九宫格": labels("媒體九宮格", "སྨྱན་སྦྱོར་དྲ་མིག", "Media grid", "メディアグリッド", "Grille de médias", "Cuadrícula multimedia", "Medienraster", "Сетка медиафайлов", "미디어 그리드"),
  "媒体来源菜单": labels("媒體來源選單", "སྨྱན་སྦྱོར་ཁུངས་འདེམས།", "Media source menu", "メディアの取得元", "Sources multimédias", "Origen multimedia", "Medienquellen", "Выбор источника медиа", "미디어 소스 메뉴"),
  "主题与偏好": labels("主題與偏好", "བརྗོད་གཞི་དང་སྒྲིག་འགོད།", "Theme and preferences", "テーマと設定", "Thème et préférences", "Tema y preferencias", "Design und Einstellungen", "Тема и настройки", "테마 및 환경 설정"),
  "三端记录存储": labels("跨平台記錄儲存", "ལས་སྟེགས་གསུམ་གྱི་གསོག་ཉར།", "Cross-platform storage", "クロスプラットフォーム保存", "Stockage multiplateforme", "Almacenamiento multiplataforma", "Plattformübergreifender Speicher", "Хранение данных на трёх платформах", "크로스 플랫폼 저장소"),
  "文本压缩与恢复": labels("文字壓縮與還原", "ཡིག་ཆ་བསྡུ་གསོག་དང་སླར་གསོ།", "Text compression and recovery", "テキスト圧縮と復元", "Compression et restauration", "Compresión y restauración", "Textkomprimierung und Wiederherstellung", "Сжатие и восстановление текста", "텍스트 압축 및 복원"),
  "触点与命中判断": labels("觸控點與命中測試", "རེག་གནས་ཚོད་ལྟ།", "Touch and hit testing", "タッチと当たり判定", "Détection tactile", "Detección táctil", "Berührung und Treffertest", "Касания и попадания", "터치 및 적중 판정"),
  "输入校验与验证码": labels("輸入驗證與驗證碼", "ནང་འཇུག་དང་ར་སྤྲོད་ཨང་།", "Input validation and CAPTCHA", "入力検証と認証コード", "Validation et CAPTCHA", "Validación y CAPTCHA", "Eingabeprüfung und CAPTCHA", "Проверка ввода и капча", "입력 검사 및 인증 코드"),
  "包边界": labels("套件邊界", "ཐུམ་བུའི་མཚམས།", "Package boundaries", "パッケージ境界", "Limites du paquet", "Límites del paquete", "Paketgrenzen", "Границы пакета", "패키지 경계"),
  "组件测试": labels("元件測試", "གྲུབ་ཆ་ཚོད་ལྟ།", "Component tests", "コンポーネントテスト", "Tests du composant", "Pruebas del componente", "Komponententests", "Тесты компонента", "구성 요소 테스트"),
  "构建接入": labels("建置整合", "བཟོ་སྐྲུན་སྦྲེལ་མཐུད།", "Build integration", "ビルド統合", "Intégration", "Integración", "Build-Integration", "Интеграция сборки", "빌드 통합"),
  "H5 实屏": labels("H5 實測", "H5 ཚོད་ལྟ།", "H5 browser", "H5 実測", "Navigateur H5", "Navegador H5", "H5-Browser", "Браузер H5", "H5 브라우저"),
  "设备验证": labels("裝置驗證", "འཕྲུལ་ཆས་ཚོད་ལྟ།", "Device testing", "実機確認", "Sur appareil", "Dispositivos", "Gerätetest", "Тест на устройстве", "기기 검증"),
  "按功能查找私有包、接入示例和测试结果。": labels("依功能尋找私有套件、整合範例和測試結果。", "བྱེད་ནུས་ལྟར་ཐུམ་བུ་དང་དཔེ་མཚོན། ཚོད་ལྟའི་འབྲས་བུ་འཚོལ།", "Find private packages, integration examples and test results by feature.", "機能別にパッケージ、導入例、テスト結果を検索できます。", "Consultez les paquets privés, les exemples et les résultats par fonction.", "Busca paquetes privados, ejemplos y resultados por función.", "Private Pakete, Beispiele und Testergebnisse nach Funktion durchsuchen.", "Поиск пакетов, примеров и результатов тестов по функциям.", "기능별로 비공개 패키지, 연동 예제와 테스트 결과를 찾아보세요."),
  主题: labels('主題', 'བརྗོད་གཞི།', 'Theme', 'テーマ', 'Thème', 'Tema', 'Design', 'Тема', '테마'),
  语言: labels('語言', 'སྐད་ཡིག', 'Language', '言語', 'Langue', 'Idioma', 'Sprache', 'Язык', '언어'),
  跟随系统: labels('跟隨系統', 'མ་ལག་ལ་བསྟུན།', 'System', 'システムに従う', 'Système', 'Sistema', 'System', 'Как в системе', '시스템 설정'),
  白天: labels('白天', 'འོད་གསལ།', 'Light', 'ライト', 'Clair', 'Claro', 'Hell', 'Светлая', '라이트'),
  黑夜: labels('黑夜', 'མུན་ནག', 'Dark', 'ダーク', 'Sombre', 'Oscuro', 'Dunkel', 'Тёмная', '다크'),
  组件目录: labels('元件目錄', 'གྲུབ་ཆའི་དཀར་ཆག', 'Component catalog', 'コンポーネント一覧',
    'Catalogue de composants', 'Catálogo de componentes', 'Komponentenkatalog', 'Каталог компонентов', '컴포넌트 목록'),
  运行环境: labels('執行環境', 'འཁོར་སྐྱོད་ཁོར་ཡུག', 'Runtime', '動作環境',
    'Environnement', 'Entorno de ejecución', 'Laufzeitumgebung', 'Среда выполнения', '실행 환경'),
  接入示例: labels('整合範例', 'སྦྲེལ་མཐུད་དཔེ་མཚོན།', 'Integration example', '導入例',
    'Exemple d’intégration', 'Ejemplo de integración', 'Integrationsbeispiel', 'Пример интеграции', '연동 예제'),
  架构与流程: labels('架構與流程', 'སྒྲོམ་གཞི་དང་ལས་རིམ།', 'Architecture and flow', '構成と処理の流れ',
    'Architecture et flux', 'Arquitectura y flujo', 'Architektur und Ablauf', 'Архитектура и процессы', '구조 및 흐름'),
  工程评分: labels('專案評分', 'ལས་གཞིའི་སྐར་གྲངས།', 'Project score', 'プロジェクト評価',
    'Note du projet', 'Puntuación del proyecto', 'Projektbewertung', 'Оценка проекта', '프로젝트 평가'),
  数据库与版本: labels('資料庫與版本', 'གཞི་གྲངས་མཛོད་དང་པར་གཞི།', 'Databases and versions', 'データベースとバージョン',
    'Bases de données et versions', 'Bases de datos y versiones', 'Datenbanken und Versionen', 'Базы данных и версии', '데이터베이스 및 버전'),
  组件索引: labels('元件索引', 'གྲུབ་ཆའི་དཀར་ཆག', 'Component index', 'コンポーネント索引',
    'Index des composants', 'Índice de componentes', 'Komponentenindex', 'Указатель компонентов', '컴포넌트 색인'),
  全部: labels('全部', 'ཚང་མ།', 'All', 'すべて', 'Tout', 'Todo', 'Alle', 'Все', '전체'),
  界面: labels('介面', 'འཆར་ངོས།', 'UI', '画面', 'Interface', 'Interfaz', 'Oberfläche', 'Интерфейс', '화면'),
  基础能力: labels('基礎功能', 'གཞི་རྩའི་ནུས་པ།', 'Core', '基本機能', 'Fonctions de base',
    'Funciones básicas', 'Grundfunktionen', 'Базовые функции', '기본 기능'),
  应用: labels('應用程式', 'ཉེར་སྤྱོད།', 'App', 'アプリ', 'Application', 'Aplicación', 'App', 'Приложение', '앱'),
  筛选组件: labels('篩選元件', 'གྲུབ་ཆ་འདེམས།', 'Filter components', 'コンポーネントを絞り込む',
    'Filtrer les composants', 'Filtrar componentes', 'Komponenten filtern', 'Фильтр компонентов', '컴포넌트 필터'),
  搜索包名或功能: labels('搜尋套件名稱或功能', 'ཐུམ་མིང་ངམ་བྱེད་ནུས་འཚོལ།', 'Search by package or feature', 'パッケージ名や機能で検索',
    'Rechercher un paquet ou une fonction', 'Buscar por paquete o función', 'Paket oder Funktion suchen', 'Поиск по пакету или функции', '패키지명 또는 기능 검색'),
  返回页首: labels('回到頁首', 'ཤོག་ངོས་ཀྱི་མགོར་ལོག', 'Back to top', 'ページの先頭へ',
    'Haut de page', 'Volver al inicio', 'Zum Seitenanfang', 'К началу страницы', '맨 위로'),
  跳至页尾: labels('前往頁尾', 'ཤོག་ངོས་ཀྱི་མཐར་སྐྱོད།', 'Go to bottom', 'ページの末尾へ',
    'Bas de page', 'Ir al final', 'Zum Seitenende', 'В конец страницы', '맨 아래로'),
  复制: labels('複製', 'འདྲ་བཤུས།', 'Copy', 'コピー', 'Copier', 'Copiar', 'Kopieren', 'Копировать', '복사'),
  已复制: labels('已複製', 'འདྲ་བཤུས་ཟིན།', 'Copied', 'コピーしました', 'Copié', 'Copiado', 'Kopiert', 'Скопировано', '복사됨'),
  放大: labels('放大', 'ཆེར་གཏོང་།', 'Zoom in', '拡大', 'Agrandir', 'Ampliar', 'Vergrößern', 'Увеличить', '확대'),
  缩小: labels('縮小', 'ཆུང་གཏོང་།', 'Zoom out', '縮小', 'Réduire', 'Reducir', 'Verkleinern', 'Уменьшить', '축소'),
  复位: labels('重設', 'སླར་གསོ།', 'Reset', 'リセット', 'Réinitialiser', 'Restablecer', 'Zurücksetzen', 'Сбросить', '초기화'),
  源码: labels('原始碼', 'ཁུངས་ཨང་།', 'Source', 'ソース', 'Code source', 'Código fuente', 'Quellcode', 'Исходный код', '소스 코드'),
  版本: labels('版本', 'པར་གཞི།', 'Version', 'バージョン', 'Version', 'Versión', 'Version', 'Версия', '버전'),
  直接依赖: labels('直接相依套件', 'ཐད་ཀར་བརྟེན་ས།', 'Direct dependencies', '直接依存',
    'Dépendances directes', 'Dependencias directas', 'Direkte Abhängigkeiten', 'Прямые зависимости', '직접 의존성'),
  适用平台: labels('支援平台', 'འོས་འཚམ་གྱི་ལས་སྟེགས།', 'Supported platforms', '対応プラットフォーム',
    'Plateformes prises en charge', 'Plataformas compatibles', 'Unterstützte Plattformen', 'Платформы', '지원 플랫폼'),
  目录: labels('目錄', 'དཀར་ཆག', 'Contents', '目次', 'Sommaire', 'Índice', 'Inhalt', 'Оглавление', '목차'),
  切换模型: labels('切換模型', 'དཔེ་གཟུགས་བརྗེ།', 'Switch model', 'モデルを切り替える',
    'Changer de modèle', 'Cambiar modelo', 'Modell wechseln', 'Сменить модель', '모델 전환'),
  未找到匹配组件: labels('找不到相符的元件', 'མཐུན་པའི་གྲུབ་ཆ་མ་རྙེད།', 'No matching components', '該当するコンポーネントはありません',
    'Aucun composant correspondant', 'Ningún componente coincide', 'Keine passenden Komponenten', 'Нет подходящих компонентов', '일치하는 컴포넌트가 없습니다'),
  接入: labels('整合', 'སྦྲེལ་མཐུད།', 'Integration', '導入', 'Intégration', 'Integración', 'Integration', 'Интеграция', '연동'),
  模型为交互示意: labels('模型為互動示意', 'དཔེ་གཟུགས་ནི་ཕན་ཚུན་སྤེལ་རེས་ཀྱི་དཔེ་མཚོན་ཡིན།', 'Interactive illustration', '操作イメージ',
    'Illustration interactive', 'Ilustración interactiva', 'Interaktives Beispiel', 'Интерактивная иллюстрация', '상호작용 예시'),
  查看代码: labels('檢視程式碼', 'ཨང་རྟགས་ལ་ལྟ།', 'View code', 'コードを見る', 'Voir le code',
    'Ver código', 'Code ansehen', 'Посмотреть код', '코드 보기'),
};

const summaries = {
  "为消息列表提供多选、置顶、侧滑操作和删除确认。可切换网格并替换单元格与页脚。": {"zh-TW":"為訊息清單提供多選、置頂、側滑操作和刪除確認。可切換網格並替換單元格與頁腳。","en":"Select multiple messages, pin items, swipe for actions or confirm deletion. Switch to a grid and customize cells and footers."},
  "将文本转为二维码布尔矩阵或 Code 128 码元串。画布尺寸、留白和标志由调用方决定。": {"zh-TW":"將文字轉為QR 碼布爾矩陣或 Code 128 碼元串。畫布尺寸、留白和標誌由調用方決定。","en":"Convert text into a QR code matrix or Code 128 symbols. The caller controls canvas size, margins and logos."},
  "从首页分组查找子目录和叶子，按系统候选或指定语言翻译目录文字，并将五个旧数据库入口归一。": {"zh-TW":"從首頁分組查找子目錄和葉子，按系統候選或指定語言翻譯目錄文字，並將五個舊資料庫入口歸一。","en":"Find folders and pages in home groups. Localize the catalog using system preferences or a selected language and merge five legacy database routes."},
  "在同一个详情页内按目录 ID 分发各类实验。页面文案跟随宿主语言，未接入的条目显示来源和待移植提示。": {"zh-TW":"在同一個詳情頁內按目錄 ID 分發各類實驗。頁面文案跟隨宿主語言，未接入的條目顯示來源和待移植提示。","en":"Open demos by catalog ID on a shared detail page. Labels follow the host language. Entries awaiting migration show their source and status."},
  "把异常和未处理的异步拒绝记录在本机，供侧栏查看、复制和清空。相同首行在一秒内去重。": {"zh-TW":"把異常和未處理的非同步拒絕記錄在本機，供側欄查看、複製和清空。相同首行在一秒內去重。","en":"Keep a local log of exceptions and unhandled promise rejections. View, copy or clear entries from the sidebar. Identical first lines are deduplicated within one second."},
  "以三列展示图片、动图和视频。编辑时可添加、换位与删除，只读时点按预览。": {"zh-TW":"以三列展示圖片、動圖和影片。編輯時可添加、換位與刪除，只讀時點按預覽。","en":"Show images, animations and videos in three columns. Add, reorder and remove items while editing or tap to preview in read-only mode."},
  "将相册、拍照和取消组合为底部菜单，向宿主返回选择或关闭事件。": {"zh-TW":"將相冊、拍照和取消組合為底部選單，向宿主返回選擇或關閉事件。","en":"Choose the gallery, camera or cancel in a bottom sheet. The host receives the selection or a dismissal event."},
  "共享语言、主题、首页顺序、浮钟与搜索记录。按路由去重最近使用。通过 scheme 读取生效外观，shellStyle 提供控件配色。": {"zh-TW":"共享語言、主題、首頁順序、浮鐘與搜索記錄。按路由去重最近使用。通過 scheme 讀取生效外觀，shellStyle 提供控件配色。","en":"Share language, theme, home order, floating clock and search history. Deduplicate recent items by route. Read the active theme with scheme and get control colors from shellStyle."},
  "通过同一套增删改查和年龄筛选接口，访问键值数据、浏览器对象仓或原生 SQL 表。": {"zh-TW":"通過同一套增刪改查和年齡篩選接口，訪問鍵值資料、瀏覽器物件倉或原生 SQL 表。","en":"Use the same create, read, update, delete and age filter operations for key-value storage, browser object stores and native SQL tables."},
  "压缩多语言文本并还原已有归档，兼容旧版二进制属性列表。遇到损坏或超限数据时给出错误。": {"zh-TW":"壓縮多語言文字並還原已有歸檔，兼容舊版二進制屬性清單。遇到損壞或超限資料時給出錯誤。","en":"Compress multilingual text and restore archives, including legacy binary property lists. Report damaged data or size limit errors."},
  "归一触摸、鼠标和组件事件坐标，限制拖动范围，并用多边形判断命中。": {"zh-TW":"歸一觸摸、滑鼠和元件事件坐標，限制拖動範圍，並用多邊形判斷命中。","en":"Normalize touch, mouse and component coordinates. Constrain dragging and use polygon hit testing."},
  "检查证件号码格式、出生日期和校验位，或按字符组生成本地演示验证码。": {"zh-TW":"檢查證件號碼格式、出生日期和校驗位，或按字符組生成本地演示驗證碼。","en":"Check ID number format, birth date and check digit, or generate local demo verification codes from character groups."}
};

function preferredLanguage() {
  for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
    const [base, ...parts] = String(tag).toLowerCase().split(/[-_]/);
    if (base === 'zh') {
      if (parts.includes('hans')) return 'zh-CN';
      return parts.some(part => ['hant', 'hk', 'tw', 'mo'].includes(part)) ? 'zh-TW' : 'zh-CN';
    }
    if (languages.has(base)) return base;
  }
  return 'zh-CN';
}

function restore(select, key) {
  let value;
  try {
    value = localStorage.getItem(key);
  } catch {
    // Some file:// viewers disallow storage.
  }
  select.value = Array.from(select.options).some(option => option.value === value) ? value : 'system';
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Keep the current selection for this page.
  }
}

export function setupLocale(onChange) {
  const root = document.documentElement;
  const theme = document.querySelector('#theme');
  const language = document.querySelector('#language');
  const appearance = window.matchMedia('(prefers-color-scheme: dark)');
  const themeKey = 'jobs.uni.docs.theme';
  const languageKey = 'jobs.uni.docs.language';
  const modes = { system: '跟随系统', light: '白天', dark: '黑夜' };
  theme.replaceChildren(...Object.entries(modes).map(([value, label]) => new Option(label, value)));
  language.replaceChildren(new Option('跟随系统', 'system'), ...Array.from(languages, ([value, name]) => {
    const option = new Option(name, value);
    option.lang = value;
    return option;
  }));
  restore(language, languageKey);

  const translate = key => messages[key]?.[root.lang] ?? key;
  function applyTheme() {
    root.dataset.theme = theme.value === 'system' ? (appearance.matches ? 'dark' : 'light') : theme.value;
  }
  function restoreTheme() {
    restore(theme, themeKey);
    applyTheme();
  }
  function apply() {
    root.lang = language.value === 'system' ? preferredLanguage() : language.value;
    theme.setAttribute('aria-label', translate('主题'));
    language.setAttribute('aria-label', translate('语言'));
    for (const option of theme.options) option.text = ({ system: '◐ ', light: '☀ ', dark: '☾ ' })[option.value] + translate(modes[option.value]);
    language.options[0].text = '🌐 ' + translate('跟随系统');
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.dataset.i18n ||= element.textContent.trim();
      element.textContent = translate(element.dataset.i18n);
    }
    for (const element of document.querySelectorAll('[data-summary]')) {
      const key = element.dataset.summary ||= element.textContent.trim();
      const text = summaries[key]?.[root.lang];
      element.lang = text ? root.lang : 'zh-CN';
      element.textContent = text ?? key;
    }
    for (const element of document.querySelectorAll('[data-aria]')) {
      element.setAttribute('aria-label', translate(element.dataset.aria));
    }
    for (const element of document.querySelectorAll('[data-placeholder]')) {
      element.placeholder = translate(element.dataset.placeholder);
    }
    onChange?.(root.lang);
  }

  theme.addEventListener('change', () => {
    save(themeKey, theme.value);
    applyTheme();
  });
  window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage) return;
    if (event.key === themeKey || event.key === null) restoreTheme();
    if (event.key === languageKey || event.key === null) {
      restore(language, languageKey);
      apply();
    }
  });
  language.addEventListener('change', () => {
    save(languageKey, language.value);
    apply();
  });
  appearance.addEventListener('change', () => {
    if (theme.value === 'system') applyTheme();
  });
  window.addEventListener('languagechange', () => {
    if (language.value === 'system') apply();
  });
  restoreTheme();
  apply();
  return translate;
}
