const ARABIC_INDIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const EASTERN_ARABIC_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

const toWesternDigits = (value: string) => {
  return value.replace(/[٠-٩۰-۹]/g, (char) => {
    const arabicIndex = ARABIC_INDIC_DIGITS.indexOf(char);
    if (arabicIndex >= 0) return String(arabicIndex);

    const easternIndex = EASTERN_ARABIC_DIGITS.indexOf(char);
    if (easternIndex >= 0) return String(easternIndex);

    return char;
  });
};

const digitsOnly = (value: string) => toWesternDigits(value).replace(/\D/g, "");

export const normalizePhone = (value?: string | null) => {
  const digits = digitsOnly(value?.trim() || "");

  if (!digits) return "";

  if (digits.startsWith("0020")) {
    const rest = digits.slice(4);
    return rest ? `0${rest}` : "";
  }

  if (digits.startsWith("20") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }

  if (digits.startsWith("1") && digits.length === 10) {
    return `0${digits}`;
  }

  return digits;
};

export const phoneCandidates = (value?: string | null) => {
  const raw = toWesternDigits(value?.trim() || "");
  const rawDigits = digitsOnly(raw);
  const normalized = normalizePhone(raw);

  const values = new Set<string>();

  if (raw) values.add(raw);
  if (rawDigits) values.add(rawDigits);
  if (normalized) values.add(normalized);

  if (normalized.startsWith("0") && normalized.length === 11) {
    const international = `20${normalized.slice(1)}`;
    values.add(international);
    values.add(`+${international}`);
    values.add(`00${international}`);
  }

  if (normalized.startsWith("20") && normalized.length === 12) {
    values.add(`0${normalized.slice(2)}`);
  }

  return Array.from(values).filter(Boolean);
};
