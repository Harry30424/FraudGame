/**
 * 防詐大家來找碴 — 題庫資料
 * 涵蓋三種題型：網址比對 (url)、QR Code 轉址預覽 (qr)、假客服 ID (support)
 * 破綻類型：'子網域' | '錯字' | '短網址'
 */
const GAME_ROUNDS = [
  {
    id: 'round-1',
    type: 'url',
    categoryLabel: '網址來找碴',
    timeLimit: 35,
    title: '簡訊通知：7-ELEVEN 賣貨便包裹地址異常',
    description: '您收到一封催領包裹的簡訊，以下 4 組高度相似的網址中，哪些是官方正版、哪些藏有詐騙破綻？',
    items: [
      {
        id: 'r1-a',
        display: 'https://myship.7-11.com.tw/order/confirm',
        isSafe: true,
        flaw: null,
        highlightPart: '7-11.com.tw',
        explanation: '安全！主網域為官方正版 7-11.com.tw，myship 為賣貨便合法子網域。'
      },
      {
        id: 'r1-b',
        display: 'https://7-11.com.tw.verify-parcel.xyz/order',
        isSafe: false,
        flaw: '子網域',
        highlightPart: '.verify-parcel.xyz',
        explanation: '可疑（子網域）：把 7-11.com.tw 偽裝成前段子網域，實際主網域是來路不明的 verify-parcel.xyz。'
      },
      {
        id: 'r1-c',
        display: 'https://myship.7-ll.com.tw/order/confirm',
        isSafe: false,
        flaw: '錯字',
        highlightPart: '7-ll',
        explanation: '可疑（錯字）：將數字「11」替換成外觀極相似的小寫字母「ll」，誘騙點擊。'
      },
      {
        id: 'r1-d',
        display: 'https://reurl.cc/7kM9pQ',
        isSafe: false,
        flaw: '短網址',
        highlightPart: 'reurl.cc/7kM9pQ',
        explanation: '可疑（短網址）：利用免費短網址隱藏真實目的地，官方物流通知不會以短網址寄送驗證頁。'
      }
    ]
  },
  {
    id: 'round-2',
    type: 'qr',
    categoryLabel: 'QR Code 轉址預覽',
    timeLimit: 30,
    title: '路邊停車繳費單：掃描 QR Code 預覽轉址',
    description: '擋風玻璃上夾著一張停車費催繳單，掃描 QR Code 後手機跳出以下 3 組轉址預覽，請揪出陷阱！',
    items: [
      {
        id: 'r2-a',
        display: 'https://parking.taipei.gov.tw/pay/A92831',
        qrSeed: 'parking.taipei.gov.tw/pay/A92831',
        isSafe: true,
        flaw: null,
        highlightPart: 'taipei.gov.tw',
        explanation: '安全！結尾為政府機關專屬的 .gov.tw 網域，屬於臺北市政府官方停車繳費網址。'
      },
      {
        id: 'r2-b',
        display: 'https://taipei-gov.tw.bill-pay.cc/A92831',
        qrSeed: 'taipei-gov.tw.bill-pay.cc/A92831',
        isSafe: false,
        flaw: '子網域',
        highlightPart: '.bill-pay.cc',
        explanation: '可疑（子網域）：把「taipei-gov.tw」塞進子網域混淆視聽，真正網域是 bill-pay.cc。'
      },
      {
        id: 'r2-c',
        display: 'https://bit.ly/3xTaipeiPay',
        qrSeed: 'bit.ly/3xTaipeiPay',
        isSafe: false,
        flaw: '短網址',
        highlightPart: 'bit.ly/3xTaipeiPay',
        explanation: '可疑（短網址）：政府繳費單不會透過 bit.ly 短網址轉址，極可能導向盜刷信用卡的釣魚頁。'
      }
    ]
  },
  {
    id: 'round-3',
    type: 'support',
    categoryLabel: '假客服 ID 比對',
    timeLimit: 35,
    title: '銀行帳號異常：辨識真假 LINE 客服與驗證連結',
    description: '自稱國泰世華客服人員聯繫您解除帳號鎖定，請從以下 4 組客服資訊中分辨安全與可疑項目。',
    items: [
      {
        id: 'r3-a',
        supportTitle: '國泰世華官方認證帳號',
        display: '@cathaybk_tw（官網 cathaybk.com.tw）',
        isSafe: true,
        flaw: null,
        highlightPart: 'cathaybk.com.tw',
        explanation: '安全！官方帳號與主網域 cathaybk.com.tw 完全相符。'
      },
      {
        id: 'r3-b',
        supportTitle: '國泰線上客服驗證中心',
        display: 'https://cathaybk.com.tw-security.info/login',
        isSafe: false,
        flaw: '子網域',
        highlightPart: 'tw-security.info',
        explanation: '可疑（子網域）：看似包含 cathaybk.com.tw，實際上主網域是 tw-security.info（連字號陷阱）。'
      },
      {
        id: 'r3-c',
        supportTitle: '國泰世華專屬客服專員',
        display: '@cathaybķ_tw（官網 cathaybķ.com.tw）',
        isSafe: false,
        flaw: '錯字',
        highlightPart: 'cathaybķ',
        explanation: '可疑（錯字）：使用特殊形近字元「ķ」取代英文「k」，肉眼不仔細看極容易中招。'
      },
      {
        id: 'r3-d',
        supportTitle: '國泰客服快速解鎖通道',
        display: 'https://tinyurl.com/cathay-unlock',
        isSafe: false,
        flaw: '短網址',
        highlightPart: 'tinyurl.com/cathay-unlock',
        explanation: '可疑（短網址）：銀行客服絕不會要求客戶點擊 tinyurl.com 短網址進行帳號解鎖。'
      }
    ]
  },
  {
    id: 'round-4',
    type: 'qr',
    categoryLabel: 'QR Code 活動海報',
    timeLimit: 30,
    title: '社群廣告：掃碼領取玉山銀行 500 元開戶禮',
    description: '網路上流傳活動海報，長按辨識 QR Code 後顯示以下 3 組轉址預覽，請找出真正的官方活動頁！',
    items: [
      {
        id: 'r4-a',
        display: 'https://www.esunbank.com.tw/event/gift500',
        qrSeed: 'www.esunbank.com.tw/event/gift500',
        isSafe: true,
        flaw: null,
        highlightPart: 'esunbank.com.tw',
        explanation: '安全！esunbank.com.tw 為玉山銀行官方主網域，路徑結構正常。'
      },
      {
        id: 'r4-b',
        display: 'https://www.esunbamk.com.tw/event/gift500',
        qrSeed: 'www.esunbamk.com.tw/event/gift500',
        isSafe: false,
        flaw: '錯字',
        highlightPart: 'esunbamk',
        explanation: '可疑（錯字）：將 esunbank 偷偷拼成「esunbamk」（n 變成 m），屬於典型的字母替換詐騙。'
      },
      {
        id: 'r4-c',
        display: 'https://pse.is/esun500',
        qrSeed: 'pse.is/esun500',
        isSafe: false,
        flaw: '短網址',
        highlightPart: 'pse.is/esun500',
        explanation: '可疑（短網址）：透過 pse.is 短網址隱藏真實跳轉目標，掃碼前無法驗證是否為官方網域。'
      }
    ]
  }
];
