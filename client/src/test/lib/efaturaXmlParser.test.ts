import { describe, it, expect, beforeAll } from 'vitest';
import { parseEfaturaXml } from '../../../../client/src/lib/scanner/efaturaXmlParser';

// jsdom may not implement File.text() in all versions
beforeAll(() => {
  if (typeof File !== 'undefined' && !File.prototype.text) {
    File.prototype.text = function () {
      return Promise.resolve(this._text || '');
    };
  }
});

describe('efaturaXmlParser', () => {
  function createXmlFile(xml: string, name = 'invoice.xml', type = 'application/xml'): File {
    const file = new File([xml], name, { type });
    // Store text content for polyfill
    (file as any)._text = xml;
    return file;
  }

  describe('parseEfaturaXml - file validation', () => {
    it('should reject non-xml files', async () => {
      const file = createXmlFile('<x/>', 'invoice.pdf', 'application/pdf');
      const result = await parseEfaturaXml(file);
      expect(result).toBeNull();
    });

    it('should accept .xml extension regardless of mime', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
          <cbc:ID xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">INV-001</cbc:ID>
        </Invoice>`;
      const file = createXmlFile(xml, 'invoice.xml', '');
      const result = await parseEfaturaXml(file);
      expect(result).not.toBeNull();
    });

    it('should return null for malformed XML', async () => {
      const file = createXmlFile('not valid xml <<<', 'broken.xml');
      const result = await parseEfaturaXml(file);
      expect(result).toBeNull();
    });

    it('should return null for non-invoice XML', async () => {
      const xml = `<?xml version="1.0"?>
        <SomethingElse xmlns="urn:other">
          <cbc:ID>123</cbc:ID>
        </SomethingElse>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result).toBeNull();
    });
  });

  describe('parseEfaturaXml - basic fields', () => {
    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
      <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
               xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
               xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
        <cbc:ID>FTR2026000000001</cbc:ID>
        <cbc:UUID>12345678-1234-1234-1234-123456789012</cbc:UUID>
        <cbc:IssueDate>2026-06-15</cbc:IssueDate>

        <cac:AccountingSupplierParty>
          <cac:Party>
            <cac:PartyName>
              <cbc:Name>ABC Tedarik AŞ</cbc:Name>
            </cac:PartyName>
            <cac:PartyIdentification>
              <cbc:ID>1234567890</cbc:ID>
            </cac:PartyIdentification>
          </cac:Party>
        </cac:AccountingSupplierParty>

        <cac:AccountingCustomerParty>
          <cac:Party>
            <cac:PartyName>
              <cbc:Name>XYZ Müşteri Ltd</cbc:Name>
            </cac:PartyName>
          </cac:Party>
        </cac:AccountingCustomerParty>

        <cac:TaxTotal>
          <cbc:TaxAmount>180.00</cbc:TaxAmount>
          <cac:TaxSubtotal>
            <cbc:TaxableAmount>1000.00</cbc:TaxableAmount>
            <cbc:TaxAmount>180.00</cbc:TaxAmount>
            <cac:TaxCategory>
              <cbc:Percent>18.0</cbc:Percent>
            </cac:TaxCategory>
          </cac:TaxSubtotal>
        </cac:TaxTotal>

        <cac:LegalMonetaryTotal>
          <cbc:LineExtensionAmount>1000.00</cbc:LineExtensionAmount>
          <cbc:TaxExclusiveAmount>1000.00</cbc:TaxExclusiveAmount>
          <cbc:TaxInclusiveAmount>1180.00</cbc:TaxInclusiveAmount>
          <cbc:PayableAmount>1180.00</cbc:PayableAmount>
        </cac:LegalMonetaryTotal>
      </Invoice>`;

    it('should extract invoice ID', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result).not.toBeNull();
      expect(result?.invoiceNumber).toBe('FTR2026000000001');
    });

    it('should extract supplier name', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.supplierName).toContain('ABC');
    });

    it('should extract supplier VKN (CompanyID)', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.supplierVkn).toBe('1234567890');
    });

    it('should extract buyer name', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.buyerName).toContain('XYZ');
    });

    it('should extract monetary total (subtotal)', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.subtotal).toBe(1000);
    });

    it('should extract tax amount (KDV)', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.kdvTotal).toBe(180);
    });

    it('should extract payable amount (total)', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.total).toBe(1180);
    });

    it('should parse issue date as ISO', async () => {
      const file = createXmlFile(sampleXml);
      const result = await parseEfaturaXml(file);
      expect(result?.invoiceDate).toBe('2026-06-15');
    });
  });

  describe('parseEfaturaXml - invoice lines', () => {
    it('should extract single invoice line', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
                 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
                 xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
          <cbc:ID>INV-1</cbc:ID>
          <cac:InvoiceLine>
            <cbc:ID>1</cbc:ID>
            <cbc:InvoicedQuantity>5</cbc:InvoicedQuantity>
            <cbc:LineExtensionAmount>500.00</cbc:LineExtensionAmount>
            <cac:Item>
              <cbc:Description>Test Ürün</cbc:Description>
            </cac:Item>
            <cac:Price>
              <cbc:PriceAmount>100.00</cbc:PriceAmount>
            </cac:Price>
          </cac:InvoiceLine>
        </Invoice>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result?.lineItems).toBeDefined();
    });

    it('should extract multiple invoice lines', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
                 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
                 xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
          <cbc:ID>INV-2</cbc:ID>
          <cac:InvoiceLine>
            <cbc:ID>1</cbc:ID>
            <cbc:LineExtensionAmount>100.00</cbc:LineExtensionAmount>
          </cac:InvoiceLine>
          <cac:InvoiceLine>
            <cbc:ID>2</cbc:ID>
            <cbc:LineExtensionAmount>200.00</cbc:LineExtensionAmount>
          </cac:InvoiceLine>
        </Invoice>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result?.lineItems.length).toBe(2);
    });
  });

  describe('parseEfaturaXml - edge cases', () => {
    it('should handle empty invoice gracefully', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
        </Invoice>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result).not.toBeNull();
      expect(result?.invoiceNumber).toBeNull();
      expect(result?.supplierName).toBeNull();
    });

    it('should return extraction with rawText', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
          <cbc:ID xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">X1</cbc:ID>
        </Invoice>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result?.rawText).toContain('Invoice');
    });

    it('should compute confidence > 0 for complete invoice', async () => {
      const xml = `<?xml version="1.0"?>
        <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
                 xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
                 xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2">
          <cbc:ID>INV-X</cbc:ID>
          <cbc:IssueDate>2026-06-15</cbc:IssueDate>
          <cac:LegalMonetaryTotal>
            <cbc:PayableAmount>100.00</cbc:PayableAmount>
          </cac:LegalMonetaryTotal>
        </Invoice>`;
      const file = createXmlFile(xml);
      const result = await parseEfaturaXml(file);
      expect(result?.confidence).toBeGreaterThan(0);
    });
  });
});
