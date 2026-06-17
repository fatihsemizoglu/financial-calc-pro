import { parseTrNumber, parseTrDate } from './trNumberParser';

export type TransactionCategory =
  | 'salary' // maaş
  | 'transfer' // havale/EFT
  | 'food' // yemek/market
  | 'transport' // ulaşım/akaryakıt
  | 'bill' // fatura (elektrik, su, doğalgaz, internet)
  | 'shopping' // alışveriş
  | 'rent' // kira
  | 'tax' // vergi
  | 'atm' // ATM/nisp
  | 'subscription' // abonelik
  | 'health' // sağlık
  | 'education' // eğitim
  | 'entertainment' // eğlence
  | 'other';

export interface BankTransaction {
  date: string; // ISO YYYY-MM-DD
  description: string;
  amount: number; // positive = income, negative = expense
  balance: number | null;
  category: TransactionCategory;
}

export interface BankStatementExtraction {
  bankName: string | null;
  accountHolder: string | null;
  iban: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  openingBalance: number | null;
  closingBalance: number | null;
  totalIncome: number | null;
  totalExpense: number | null;
  transactions: BankTransaction[];
  confidence: number;
  foundFields: string[];
  rawText: string;
}

// ---------- Categorization ----------

const CATEGORY_KEYWORDS: Array<{ category: TransactionCategory; patterns: RegExp[] }> = [
  {
    category: 'salary',
    patterns: [
      /\bmaa[şs]\w*/i,
      /\bmaa[şs]\s*ödemesi/i,
      /\bsalary\b/i,
      /\b(?:net|br[uü]t)\s*[öo]dem/i,
      /\bpersonel\s*[öo]demesi/i,
      /\b[iı]ş[uü]cret/i,
    ],
  },
  {
    category: 'transfer',
    patterns: [
      /\b(?:eft|fast|havale)\b/i,
      /\bg[öo]nder[ıi]c[ıi]\b/i,
      /\bal[ıi]c[ıi]\b/i,
      /\bvirman\b/i,
      /\btransfer\b/i,
    ],
  },
  {
    category: 'food',
    patterns: [
      /\bmarket\b/i,
      /\bmigros\b/i,
      /\ba101\b/i,
      /\bbim\b/i,
      /\bcarrefour\b/i,
      /\byemeksepeti\b/i,
      /\bgetir\b/i,
      /\btrendyol\s*yemek\b/i,
      /\bşok\b/i,
      /\bo[ğg]uz[ıi]?\b/i,
      /\bstarbucks\b/i,
      /\bmcdonald\b/i,
      /\bburger\b/i,
      /\bpizza\b/i,
      /\bkafe\b/i,
      /\brestor[an]n?\b/i,
    ],
  },
  {
    category: 'transport',
    patterns: [
      /\bakaryak[ıi]t\b/i,
      /\bopet\b/i,
      /\bpetrol\s*ofisi\b/i,
      /\bbp\b/i,
      /\bshell\b/i,
      /\buber\b/i,
      /\bbitaksi\b/i,
      /\btaksi\b/i,
      /\bmetro\b/i,
      /\biett\b/i,
      /\bkkart\b/i,
      /\boto[ğg]ol\b/i,
      /\bopla[şs]\b/i,
      /\bulas[ıi]m\b/i,
    ],
  },
  {
    category: 'bill',
    patterns: [
      /\belektrik\b/i,
      /\bck\s*enerji\b/i,
      /\beda[şs]\b/i,
      /\bbedas\b/i,
      /\bsu\s*faturas[ıi]\b/i,
      /\bisk[iı]\b/i,
      /\bdo[ğg]algaz\b/i,
      /\b[ıi]gdas\b/i,
      /\binternet\b/i,
      /\bt[üu]rkcell\b/i,
      /\bvodafone\b/i,
      /\bturk\s*telekom\b/i,
      /\bfiber\b/i,
      /\by[ıi]ld[ıi]z\s*kablo\b/i,
      /\bd[ıi]g[ıi]t[üu]rk\b/i,
      /\bnfatura\b/i,
    ],
  },
  {
    category: 'shopping',
    patterns: [
      /\btrendyol\b/i,
      /\bhepsiburada\b/i,
      /\bn11\b/i,
      /\bgittigidiyor\b/i,
      /\bamazon\b/i,
      /\bal[ıi][şs]ver[ıi]ş\b/i,
      /\bmoda\b/i,
      /\bg[ıi]y[ıi]m\b/i,
      /\bzek[ıi]\b/i,
      /\blc\s*waikiki\b/i,
      /\bkoton\b/i,
      /\bmavi\b/i,
    ],
  },
  {
    category: 'rent',
    patterns: [/\bkira\b/i, /\bkira\s*[öo]demesi\b/i, /\bkonut\s*kira/i, /\b[iı]şyeri\s*kira/i],
  },
  {
    category: 'tax',
    patterns: [
      /\bvergi\b/i,
      /\bg[iı]b\b/i,
      /\bmaliye\b/i,
      /\bsgk\b/i,
      /\bba[ğg]kur\b/i,
      /\be[ğg]tim\s*vergisi/i,
      /\bmotorlu\s*ta[şs][ıi]t/i,
      /\btapu\s*harc[ıi]\b/i,
    ],
  },
  {
    category: 'atm',
    patterns: [/\batm\b/i, /\bnakit\s*[çc]ek[ıi]m[ıi]/i, /\bnakit\s*avans/i, /\bpos\b/i],
  },
  {
    category: 'subscription',
    patterns: [
      /\babone[li]?l[ıi]k\b/i,
      /\bnetflix\b/i,
      /\bspotify\b/i,
      /\byoutube\b/i,
      /\bdisney\b/i,
      /\bexxen\b/i,
      /\bblutv\b/i,
      /\bapple\b/i,
      /\bgoogle\s*(?:one|play)/i,
      /\bmicrosoft\b/i,
      /\bgithub\b/i,
    ],
  },
  {
    category: 'health',
    patterns: [
      /\beczane\b/i,
      /\bhastane\b/i,
      /\bt[ıi]p\b/i,
      /\bdoktor\b/i,
      /\bsa[ğg]l[ıi]k\b/i,
      /\bmedikal\b/i,
      /\bsigorta\b/i,
    ],
  },
  {
    category: 'education',
    patterns: [/\be[ğg]itim\b/i, /\bokul\b/i, /\b[üu]niversite\b/i, /\bkurs\b/i, /\bkitap\b/i],
  },
  {
    category: 'entertainment',
    patterns: [
      /\bsinema\b/i,
      /\btheater\b/i,
      /\bkonser\b/i,
      /\bbileti\b/i,
      /\b[eE]\s*glence\b/i,
      /\bkumar\b/i,
      /\bcasino\b/i,
    ],
  },
];

export function categorizeTransaction(description: string): TransactionCategory {
  const text = description.toLowerCase();
  for (const { category, patterns } of CATEGORY_KEYWORDS) {
    for (const pat of patterns) {
      if (pat.test(text)) return category;
    }
  }
  return 'other';
}

// ---------- Bank identification ----------

const BANK_PATTERNS: Array<{ name: string; pattern: RegExp }> = [
  { name: 'Ziraat Bankası', pattern: /ziraat\s*bankas[ıi]|ziraat\s*kat[ıi]l[ıi]m/i },
  { name: 'İş Bankası', pattern: /[iı]\u015f\s*bankas[ıi]|t[üu]rkiye\s*[iı]\u015f\s*bankas[ıi]/i },
  { name: 'Garanti BBVA', pattern: /garanti\s*bbva|garanti\s*bankas[ıi]/i },
  { name: 'Yapı Kredi', pattern: /yap[ıi]\s*kredi|yap[ıi]\s*ve\s*kredi/i },
  { name: 'Akbank', pattern: /akbank/i },
  { name: 'QNB Finansbank', pattern: /qnb\s*finansbank|finansbank/i },
  { name: 'DenizBank', pattern: /denizbank|deniz\s*bank/i },
  { name: 'TEB', pattern: /t[üu]rk\s*ekonomi\s*bankas[ıi]|^teb\b/i },
  { name: 'ING', pattern: /\bing\b/i },
  { name: 'HSBC', pattern: /hsbc/i },
  { name: 'Enpara', pattern: /enpara/i },
  { name: 'CEPTETEB', pattern: /cepteteb/i },
  { name: 'Papara', pattern: /papara/i },
  { name: 'Halkbank', pattern: /halk\s*bankas[ıi]|halkbank/i },
  { name: 'Vakıfbank', pattern: /vak[ıi]f\s*bankas[ıi]|vak[ıi]fbank/i },
];

function detectBank(text: string): string | null {
  for (const { name, pattern } of BANK_PATTERNS) {
    if (pattern.test(text)) return name;
  }
  return null;
}

// ---------- Transaction extraction ----------

// Common Turkish bank header patterns
const HEADER_PATTERNS = {
  iban: /(?:iban[\s:]*|tr[\s:]*)?tr\d{2}\s*\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\s*\d{2}/i,
  period:
    /(?:d[öo]nem|tarih\s*aral[ıi][ğg][ıi])[\s:]*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})\s*[-–]\s*(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/i,
  opening:
    /(?:d[öo]nem\s*ba[şs][ıi]|a[çc][ıi]l[ıi]\s*bakiye|ba[şs]lang[ıi][çc]\s*bakiye)[\s:]*([\d.,-]+)/i,
  closing: /(?:d[öo]nem\s*son[ıi]|kapan[ıi]\u015f\s*bakiye|son\s*bakiye)[\s:]*([\d.,-]+)/i,
  accountHolder:
    /(?:hesap\s*sahibi|ad[ıi]\s*soyad[ıi]|m[üu]\u015fteri)[\s:]+([a-zA-Z\u00e7\u011f\u0131\u00f6\u015f\u00fc\u00c7\u011e\u0130\u00d6\u015e\u00dc\s]{3,50})/i,
};

export function looksLikeBankStatement(text: string): boolean {
  const lower = text.toLowerCase();
  const kws = ['ekstre', 'hesap hareketi', 'işlem', 'bakiye', 'banka', 'eft', 'atm', 'havale'];
  return kws.filter((k) => lower.includes(k)).length >= 2;
}

export function parseBankStatement(rawText: string): BankStatementExtraction {
  const text = rawText
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/[ıIİ]/g, (c) => (c === 'I' ? 'ı' : c === 'İ' ? 'i' : c));

  // Extract header info
  const bankName = detectBank(text);
  let iban: string | null = null;
  const ibanMatch = text.match(HEADER_PATTERNS.iban);
  if (ibanMatch) {
    iban = ibanMatch[0].replace(/\s+/g, '').toUpperCase();
    if (!iban.startsWith('TR')) iban = 'TR' + iban;
  }
  const accountHolder = findFirstStringBank(text, HEADER_PATTERNS.accountHolder);

  let periodStart: string | null = null;
  let periodEnd: string | null = null;
  const periodMatch = text.match(HEADER_PATTERNS.period);
  if (periodMatch) {
    const d1 = parseTrDate(periodMatch[1]);
    const d2 = parseTrDate(periodMatch[2]);
    if (d1)
      periodStart = `${d1.getFullYear()}-${String(d1.getMonth() + 1).padStart(2, '0')}-${String(d1.getDate()).padStart(2, '0')}`;
    if (d2)
      periodEnd = `${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(2, '0')}-${String(d2.getDate()).padStart(2, '0')}`;
  }

  const openingBalance = parseTrNumber(text.match(HEADER_PATTERNS.opening)?.[1]) ?? null;
  const closingBalance = parseTrNumber(text.match(HEADER_PATTERNS.closing)?.[1]) ?? null;

  // Extract transactions
  const transactions = extractTransactions(text);

  // Totals
  let totalIncome = 0;
  let totalExpense = 0;
  for (const t of transactions) {
    if (t.amount > 0) totalIncome += t.amount;
    else totalExpense += Math.abs(t.amount);
  }

  const result: BankStatementExtraction = {
    bankName,
    accountHolder,
    iban,
    periodStart,
    periodEnd,
    openingBalance,
    closingBalance,
    totalIncome: transactions.length > 0 ? totalIncome : null,
    totalExpense: transactions.length > 0 ? totalExpense : null,
    transactions,
    confidence: 0,
    foundFields: [],
    rawText: text,
  };

  // Confidence
  const found: string[] = [];
  if (bankName) found.push('bankName');
  if (accountHolder) found.push('accountHolder');
  if (iban) found.push('iban');
  if (periodStart && periodEnd) found.push('period');
  if (openingBalance !== null) found.push('openingBalance');
  if (closingBalance !== null) found.push('closingBalance');
  if (transactions.length > 0) found.push('transactions');
  result.foundFields = found;

  const transactionScore = Math.min(transactions.length / 5, 1); // 5+ transactions = max
  const fieldScore = found.length / 6;
  result.confidence = Math.min(1, transactionScore * 0.5 + fieldScore * 0.5);

  return result;
}

function findFirstStringBank(text: string, pattern: RegExp): string | null {
  const m = text.match(pattern);
  if (m && m[1]) return m[1].trim().replace(/\s+/g, ' ');
  return null;
}

function extractTransactions(text: string): BankTransaction[] {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const txs: BankTransaction[] = [];
  const seen = new Set<string>();
  const MAX_TX = 200;

  // Common formats:
  // 1. "DD.MM.YYYY  AÇIKLAMA  TUTAR  BAKİYE"
  // 2. "DD.MM.YYYY  AÇIKLAMA  BORÇ  ALACAK  BAKİYE"
  // 3. "DD.MM.YYYY  AÇIKLAMA  -TUTAR  BAKİYE" (negative for expense)

  for (const line of lines) {
    if (txs.length >= MAX_TX) break;

    // Skip header/footer/empty lines
    if (
      /^(?:tarih|hesap|iban|bakiye|ekstre|banka|şube|müşteri|no[\s:]|sayfa|toplam|devir)/i.test(
        line,
      )
    )
      continue;
    if (line.length < 10) continue;

    // Try to extract date at start
    const dateMatch = line.match(/^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})/);
    if (!dateMatch) continue;

    const date = parseTrDate(dateMatch[1]);
    if (!date) continue;

    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    // Remove date from line
    const rest = line.slice(dateMatch[0].length).trim();

    // Extract all numbers from the rest
    const numbers = rest.match(/(-?[\d.]+,\d+|-?[\d.]+)/g);
    if (!numbers || numbers.length === 0) continue;

    // Heuristic: last number is usually balance (if 2+ numbers)
    // First number is amount (or last if only 1)
    let amount: number | null = null;
    let balance: number | null = null;

    if (numbers.length === 1) {
      amount = parseTrNumber(numbers[0]);
    } else if (numbers.length === 2) {
      amount = parseTrNumber(numbers[0]);
      balance = parseTrNumber(numbers[1]);
    } else if (numbers.length >= 3) {
      // Could be: borç alacak bakiye
      // First is debocredit, second is credit/debit, third is balance
      // Try: amount = sum of first two, balance = last
      const a = parseTrNumber(numbers[0]) ?? 0;
      const b = parseTrNumber(numbers[1]) ?? 0;
      // If one is negative and other positive, take the non-zero one
      if (a !== 0 && b === 0) amount = a;
      else if (a === 0 && b !== 0) amount = b;
      else if (Math.sign(a) !== Math.sign(b) && a !== 0 && b !== 0) {
        // Different signs — use the non-zero or both combined
        amount = a + b;
      } else {
        amount = a; // Same sign, take first
      }
      balance = parseTrNumber(numbers[numbers.length - 1]);
    }

    if (amount === null || amount === 0) continue;

    // Description is the rest of the line minus numbers
    const description = rest
      .replace(/(-?[\d.]+,\d+|-?[\d.]+)/g, '')
      .replace(/\s+/g, ' ')
      .replace(/[+\-*/]/g, ' ')
      .trim();

    if (!description) continue;

    // Sign convention: extract sign from description or from amount
    const hasExpense = /\bbor[çc]\b|^-|g[öo]nder/i.test(description + ' ' + rest);
    const hasIncome = /\balacak\b|havale\s*gel[di]i|maa[şs]|yatan|tahsilat/i.test(description);

    let signedAmount = amount;
    if (hasExpense && !hasIncome) signedAmount = -Math.abs(amount);
    else if (hasIncome && !hasExpense) signedAmount = Math.abs(amount);
    else if (amount < 0) signedAmount = amount; // Already signed

    // Dedupe
    const key = `${dateStr}|${description}|${signedAmount}`;
    if (seen.has(key)) continue;
    seen.add(key);

    txs.push({
      date: dateStr,
      description: description.slice(0, 200),
      amount: Math.round(signedAmount * 100) / 100,
      balance: balance !== null ? Math.round(balance * 100) / 100 : null,
      category: categorizeTransaction(description),
    });
  }

  return txs;
}
