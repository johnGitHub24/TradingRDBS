/**
 * 【職責】TradingRDBS 操作手冊劇本（自動截圖＋紅框標註）。
 * 【技巧】run 只寫「使用者做什麼」；共用動作在 build-manual.mjs 的 createUi／projectUi。
 * 【概念】EOS 機制 5 同埠裁剪（最小 3 章）；真開埠後 .\docs\run-manual.ps1 重產。
 */

export const meta = {
  title: 'TradingRDBS 操作手冊',
  subtitle: '3NF 關聯模型 Account(1)→Order(N)→Symbol(1) ＋ JWT 登入（自動截圖）',
  startLabel: 'JWT 登入\n→ 建帳戶／標的／委託',
  prereq: [
    { item: '網址', value: 'http://localhost:8095/', note: 'Gradle bootRun（勿對 *Application 綠箭頭）' },
    { item: '登入', value: 'demo / demo123', note: '或 admin / admin123；前台預填 demo' },
    { item: '驗證', value: 'check.ps1', note: '單元＋整合不進本手冊' }
  ]
};

export const chapters = [
  { id: 'start', title: '開始：Demo 入口與登入卡' },
  { id: 'rdbs', title: '3NF 主流程：登入 → 帳戶 → 標的 → 委託' },
  { id: 'learn', title: '延伸：名詞小辭典' }
];

export const outcomes = [
  { key: 'order', label: '委託已建立（FK 關聯）', step: 'order', tone: 'ok', detail: (v) => `order id=${v?.id ?? '?'}` }
];

export const steps = [
  {
    id: 'overview',
    chapter: 'start',
    title: '首頁全貌：Demo 入口與 OAuth 登入卡',
    shot: 'full',
    async run({ ui }) {
      await ui.open();
    },
    callouts: [
      { sel: '#health-badge', text: '服務狀態：health UP' },
      { sel: '[data-testid="nav-glossary"]', text: '名詞小辭典（連結列最前）' },
      { sel: '[data-testid="nav-manual"]', text: '操作手冊：開啟本截圖教學' },
      { sel: '[data-testid="in-username"]', text: 'username（預填 demo）' },
      { sel: '[data-testid="btn-login"]', text: '登入：POST /api/v1/auth/login 取 Bearer JWT' }
    ],
    purpose: '未登入時只看得到登入卡；所有業務 API 都要帶 Bearer JWT。',
    ops: ['開啟 http://localhost:8095/', '確認 health UP', '帳密預填 demo / demo123'],
    expect: '首頁載入；登入卡可見，三個分頁尚未出現。',
    cases: ['AUTH-001'],
    api: 'GET /actuator/health',
    traceKey: null
  },
  {
    id: 'login',
    chapter: 'rdbs',
    title: '登入：取得 JWT，解鎖三個分頁',
    shot: 'full',
    async run({ ui }) {
      await ui.login();
    },
    callouts: [
      { sel: '[data-testid="tab-accounts"]', text: '帳戶分頁（登入成功後出現）' },
      { sel: '[data-testid="tab-symbols"]', text: '標的分頁' },
      { sel: '[data-testid="tab-orders"]', text: '委託分頁' },
      { sel: '.badge-user', text: '已登入使用者（demo）' }
    ],
    purpose: '登入成功後 token 存 localStorage，後續 fetch 自動帶 Authorization。',
    ops: ['按「登入」', '看到「歡迎 demo」與三個分頁'],
    expect: '登入卡消失，出現帳戶／標的／委託分頁。',
    cases: ['AUTH-001', 'AUTH-002'],
    api: 'POST /api/v1/auth/login → 200 { token }',
    traceKey: null
  },
  {
    id: 'account',
    chapter: 'rdbs',
    title: '新增帳戶（1 端）',
    shot: 'full',
    async run({ ui, state }) {
      state.account = await ui.createAccount();
    },
    callouts: [
      { sel: '[data-testid="in-account-no"]', text: (s) => `accountNo：${s.account?.accountNo ?? 'ACC-MAN-…'}（每次唯一）` },
      { sel: '[data-testid="btn-create-account"]', text: '建立帳戶' },
      { sel: '[data-testid="accounts-table"]', text: '帳戶列表：新帳戶出現在表中' }
    ],
    purpose: 'Account 是 1 端；owner_name 只存在 accounts 表，不會重複寫進 orders。',
    ops: ['在「帳戶」分頁填 accountNo／ownerName', '按「建立」'],
    expect: (s) => `toast「帳戶已建立」；id=${s.account?.id ?? '?'}。`,
    cases: ['RDBS-001'],
    api: 'POST /api/v1/accounts → 201',
    traceKey: null
  },
  {
    id: 'symbol',
    chapter: 'rdbs',
    title: '新增標的（另一個 1 端）',
    shot: 'full',
    async run({ ui, state }) {
      state.symbol = await ui.createSymbol();
    },
    callouts: [
      { sel: '[data-testid="in-ticker"]', text: (s) => `ticker：${s.symbol?.ticker ?? 'MAN…'}（每次唯一）` },
      { sel: '[data-testid="btn-create-symbol"]', text: '建立標的' }
    ],
    purpose: 'Symbol 獨立成表；多筆委託共用同一標的（N→1），公司名只存一份。',
    ops: ['切到「標的」分頁', '填 ticker／companyName', '按「建立」'],
    expect: (s) => `toast「標的已建立」；ticker=${s.symbol?.ticker ?? '?'}。`,
    cases: ['RDBS-002'],
    api: 'POST /api/v1/symbols → 201',
    traceKey: null
  },
  {
    id: 'order',
    chapter: 'rdbs',
    title: '新增委託（N 端：只存 FK）',
    shot: 'full',
    async run({ ui, state }) {
      state.order = await ui.createOrder();
    },
    callouts: [
      { sel: '[data-testid="sel-order-account"]', text: 'account（ManyToOne）：選剛建的帳戶' },
      { sel: '[data-testid="sel-order-symbol"]', text: 'symbol（ManyToOne）：選剛建的標的' },
      { sel: '[data-testid="btn-create-order"]', text: '建立委託' },
      { sel: '[data-testid="orders-table"]', text: '委託列表：join 出 accountNo／ticker' }
    ],
    purpose: 'orders 表只存 account_id／symbol_id；列表上的 accountNo／ticker 是 join 出來的（3NF）。',
    ops: ['切到「委託」分頁', '下拉選帳戶與標的', '按「建立委託」'],
    expect: (s) => `toast「委託已建立」；order id=${s.order?.id ?? '?'}。`,
    cases: ['RDBS-003', 'RDBS-004'],
    api: 'POST /api/v1/orders → 201；GET /api/v1/orders',
    traceKey: null
  },
  {
    id: 'glossary',
    chapter: 'learn',
    title: '名詞小辭典：3NF／FK／JWT 白話對照',
    shot: 'full',
    async run({ ui }) {
      await ui.openGlossary();
    },
    callouts: [
      { sel: 'h1', text: '名詞小辭典（/docs/glossary.html）' },
      { sel: 'table', text: '本倉名詞白話表' }
    ],
    purpose: '看不懂畫面名詞時，回首頁連結列最前的「名詞小辭典」。',
    ops: ['首頁點「名詞小辭典」', '對照表格白話說明'],
    expect: '顯示名詞表。',
    cases: [],
    api: 'GET /docs/glossary.html（靜態）',
    traceKey: null
  }
];
