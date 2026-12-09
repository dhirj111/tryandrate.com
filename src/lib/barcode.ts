export interface BarcodeValidationResult {
  valid: boolean;
  format?: "EAN-8" | "UPC-A" | "EAN-13";
  normalized?: string;
  error?: string;
}

/**
 * Computes GS1 check digit for EAN-8, UPC-A (12), or EAN-13.
 */
function verifyGs1CheckDigit(digits: string): boolean {
  const nums = digits.split("").map((d) => Number.parseInt(d, 10));
  const checkDigit = nums[nums.length - 1];
  const payload = nums.slice(0, -1);

  let sum = 0;
  // Weight from right to left of payload: 3, 1, 3, 1...
  for (let i = 0; i < payload.length; i++) {
    const fromRight = payload.length - 1 - i;
    const weight = fromRight % 2 === 0 ? 3 : 1;
    sum += payload[i] * weight;
  }

  const expected = (10 - (sum % 10)) % 10;
  return checkDigit === expected;
}

/**
 * Validates EAN-8, UPC-A (12 digits), and EAN-13 barcodes with check-digit verification.
 */
export function validateBarcode(raw: string): BarcodeValidationResult {
  const cleaned = raw.replace(/[\s-]+/g, "").trim();
  if (!/^\d+$/.test(cleaned)) {
    return {
      valid: false,
      error: "Barcode must contain only digits (8, 12, or 13 digits).",
    };
  }

  if (cleaned.length === 8) {
    if (!verifyGs1CheckDigit(cleaned)) {
      return { valid: false, error: "Invalid EAN-8 check digit." };
    }
    return { valid: true, format: "EAN-8", normalized: cleaned };
  }

  if (cleaned.length === 12) {
    if (!verifyGs1CheckDigit(cleaned)) {
      return { valid: false, error: "Invalid UPC-A check digit." };
    }
    return { valid: true, format: "UPC-A", normalized: cleaned };
  }

  if (cleaned.length === 13) {
    if (!verifyGs1CheckDigit(cleaned)) {
      return { valid: false, error: "Invalid EAN-13 check digit." };
    }
    return { valid: true, format: "EAN-13", normalized: cleaned };
  }

  return {
    valid: false,
    error: "Unsupported barcode length. Enter an 8-digit (EAN-8), 12-digit (UPC-A), or 13-digit (EAN-13) code.",
  };
}
