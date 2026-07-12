/**
 * e-Fatura / e-Arşiv XML parser.
 *
 * Turkish e-Fatura follows UBL 2.1 (Universal Business Language).
 * Common namespaces: urn:oasis:names:specification:ubl:schema:xsd:Invoice-2
 *
 * Key fields we extract:
 *   - Invoice ID & UUID
 *   - Issue date
 *   - Supplier (cac:AccountingSupplierParty)
 *   - Customer (cac:AccountingCustomerParty)
 *   - Tax totals (cac:TaxTotal)
 *   - Legal monetary total (cac:LegalMonetaryTotal)
 *   - Invoice lines (cac:InvoiceLine)
 */

import { parseTrNumber } from './trNumberParser';
import type { InvoiceExtraction, InvoiceLineItem } from './invoiceParser';

const NS = {
  cac: 'urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2',
  cbc: 'urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2',
  invoice: 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2',
};

function readText(
  node: Element | null | undefined,
  tag: string,
  ns: 'cbc' | 'cac' = 'cbc',
): string | null {
  if (!node) return null;
  const el = node.getElementsByTagNameNS(NS[ns], tag)[0];
  if (!el) return null;
  const txt = el.textContent?.trim();
  return txt || null;
}

function readNum(
  node: Element | null | undefined,
  tag: string,
  ns: 'cbc' | 'cac' = 'cbc',
): number | null {
  return parseTrNumber(readText(node, tag, ns));
}

function firstChildByLocalName(root: Element | null, localName: string): Element | null {
  if (!root) return null;
  const all = root.getElementsByTagName('*');
  for (const el of all) {
    if (el.localName === localName) return el;
  }
  return null;
}

function childrenByLocalName(root: Element | null, localName: string): Element[] {
  if (!root) return [];
  const out: Element[] = [];
  const all = root.getElementsByTagName('*');
  for (const el of all) {
    if (el.localName === localName) out.push(el);
  }
  return out;
}

export async function parseEfaturaXml(file: File): Promise<InvoiceExtraction | null> {
  if (
    !file.name.toLowerCase().endsWith('.xml') &&
    file.type !== 'application/xml' &&
    file.type !== 'text/xml'
  ) {
    return null;
  }

  const fileText = await file.text();
  const doc = new DOMParser().parseFromString(fileText, 'application/xml');

  if (doc.getElementsByTagName('parsererror').length > 0) {
    return null;
  }

  const root = doc.documentElement;
  if (!root || !root.localName.toLowerCase().includes('invoice')) {
    return null;
  }

  // Supplier
  const supplier = firstChildByLocalName(root, 'AccountingSupplierParty');
  const supplierName = supplier
    ? (readText(firstChildByLocalName(supplier, 'PartyName') as Element | null, 'Name') ??
      readText(supplier, 'RegistrationName'))
    : null;
  const supplierVkn =
    readText(supplier, 'VKN') ??
    readText(supplier, 'TaxID') ??
    readText(firstChildByLocalName(supplier, 'PartyIdentification'), 'ID');

  // Customer
  const customer = firstChildByLocalName(root, 'AccountingCustomerParty');
  const buyerName = customer
    ? (readText(firstChildByLocalName(customer, 'PartyName') as Element | null, 'Name') ??
      readText(customer, 'RegistrationName'))
    : null;

  // Dates
  const issueDateText = readText(root, 'IssueDate');
  const invoiceDate = issueDateText ?? null;

  // Invoice ID
  const invoiceNumber = readText(root, 'ID');

  // Tax totals — find all TaxSubtotal under TaxTotal
  const taxTotals = childrenByLocalName(root, 'TaxTotal');
  let kdvTotal = 0;
  let kdvRate: number | null = null;
  for (const tt of taxTotals) {
    const subs = childrenByLocalName(tt, 'TaxSubtotal');
    for (const s of subs) {
      const taxAmount = readNum(s, 'TaxAmount') ?? 0;
      kdvTotal += taxAmount;
      if (kdvRate === null) {
        const percentEl =
          s.getElementsByTagNameNS(NS.cbc, 'Percent')[0] ??
          s.getElementsByTagNameNS(NS.cac, 'Percent')[0];
        const percent = percentEl ? parseFloat(percentEl.textContent ?? '0') : 0;
        if (percent > 0) kdvRate = percent;
      }
    }
  }

  // Legal monetary total
  const legalMonetary = firstChildByLocalName(root, 'LegalMonetaryTotal');
  const subtotal =
    readNum(legalMonetary, 'TaxExclusiveAmount') ?? readNum(legalMonetary, 'LineExtensionAmount');
  const total = readNum(legalMonetary, 'PayableAmount') ?? readNum(legalMonetary, 'GrandTotal');
  const kdvTotalFromLine = readNum(legalMonetary, 'TaxInclusiveLineExtensionAmount');

  // Invoice lines
  const lines = childrenByLocalName(root, 'InvoiceLine');
  const lineItems: InvoiceLineItem[] = lines.slice(0, 20).map((line) => {
    const desc = readText(line, 'Description') ?? readText(line, 'Name');
    const qty = readNum(line, 'InvoicedQuantity');
    const unitPrice = readNum(line, 'Price');
    const amount = readNum(line, 'LineExtensionAmount');

    // KDV per line
    let lineKdv: number | null = null;
    let lineKdvRate: number | null = null;
    const lineTaxTotal = firstChildByLocalName(line, 'TaxTotal');
    if (lineTaxTotal) {
      const sub = firstChildByLocalName(lineTaxTotal, 'TaxSubtotal');
      if (sub) {
        lineKdv = readNum(sub, 'TaxAmount');
        const percentEl =
          sub.getElementsByTagNameNS(NS.cbc, 'Percent')[0] ??
          sub.getElementsByTagNameNS(NS.cac, 'Percent')[0];
        if (percentEl) lineKdvRate = parseFloat(percentEl.textContent ?? '0');
      }
    }

    return {
      description: desc?.trim().replace(/\s+/g, ' ') ?? '',
      quantity: qty,
      unitPrice,
      amount,
      kdvRate: lineKdvRate,
      kdvAmount: lineKdv,
    };
  });

  const result: InvoiceExtraction = {
    subtotal,
    kdvTotal: kdvTotal || kdvTotalFromLine || null,
    total,
    kdvRate,
    invoiceNumber,
    invoiceDate,
    supplierName: supplierName?.trim().replace(/\s+/g, ' ') ?? null,
    supplierVkn,
    supplierTaxId: supplierVkn,
    buyerName: buyerName?.trim().replace(/\s+/g, ' ') ?? null,
    lineItems,
    confidence: 0,
    foundFields: [],
    rawText: fileText.slice(0, 4000), // truncated for history
  };

  // Compute confidence — XML parse is more reliable
  const found: Array<InvoiceExtraction['foundFields'][number]> = [];
  if (result.subtotal !== null) found.push('subtotal');
  if (result.kdvTotal !== null) found.push('kdvTotal');
  if (result.total !== null) found.push('total');
  if (result.kdvRate !== null) found.push('kdvRate');
  if (result.invoiceNumber !== null) found.push('invoiceNumber');
  if (result.invoiceDate !== null) found.push('invoiceDate');
  if (result.supplierName !== null) found.push('supplierName');
  if (result.supplierVkn !== null) found.push('supplierVkn');
  if (result.buyerName !== null) found.push('buyerName');
  if (lineItems.length > 0) found.push('lineItems');
  result.foundFields = found;

  // Sum check
  let pass = true;
  if (result.subtotal !== null && result.kdvTotal !== null && result.total !== null) {
    const expected = result.subtotal + result.kdvTotal;
    if (Math.abs(expected - result.total) > Math.max(1, result.total * 0.01)) {
      pass = false;
    }
  }

  const fieldFactor = found.length / 9;
  result.confidence = Math.min(1, fieldFactor * 0.6 + (pass ? 0.4 : 0.1));

  return result;
}
