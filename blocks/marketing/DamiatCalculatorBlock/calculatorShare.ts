import { STORAGE_MONTHS } from './calculatorConfig';
import type { DamiatCalculatorFormValues } from './DamiatCalculatorBlock.types';
import type { SalesPlanMode } from './calculatorSchedule';

export const CALCULATOR_HASH_ANCHOR = 'calculator';

type ShareParamKey =
  | 'area'
  | 'productivity'
  | 'price'
  | 'adjust'
  | 'device'
  | 'plan'
  | 'sales'
  | 'opex';

function serializeMonthArray(values: readonly string[]): string {
  return values.map((value) => value.trim()).join(',');
}

function parseMonthArray(raw: string | undefined): string[] | undefined {
  if (!raw) return undefined;
  const parts = raw.split(',');
  if (parts.length !== STORAGE_MONTHS) return undefined;
  return parts;
}

function parseSalesPlanMode(raw: string | undefined): SalesPlanMode | undefined {
  if (raw === 'uniform' || raw === 'custom') return raw;
  return undefined;
}

/** Сериализует значения формы в query-параметры для hash-ссылки. */
export function serializeCalculatorShareParams(
  values: DamiatCalculatorFormValues,
): Partial<Record<ShareParamKey, string>> {
  const params: Partial<Record<ShareParamKey, string>> = {};

  const area = values.hectares.trim();
  if (area) params.area = area;

  const productivity = values.yieldTonsPerHa.trim();
  if (productivity) params.productivity = productivity;

  const price = values.manualBasePricePerTon.trim();
  if (price) params.price = price;

  if (values.priceAdjustPercent !== 0) {
    params.adjust = String(values.priceAdjustPercent);
  }

  if (!values.device1) {
    params.device = '0';
  }

  if (values.salesPlanMode === 'custom') {
    params.plan = 'custom';
    if (values.salesTonsByMonth.length === STORAGE_MONTHS) {
      params.sales = serializeMonthArray(values.salesTonsByMonth);
    }
  }

  if (values.opexRubByMonth.some((value) => value.trim())) {
    if (values.opexRubByMonth.length === STORAGE_MONTHS) {
      params.opex = serializeMonthArray(values.opexRubByMonth);
    }
  }

  return params;
}

/** Парсит `#calculator&area=…&productivity=…` в частичные значения формы. */
export function parseCalculatorShareParams(hash: string): Partial<DamiatCalculatorFormValues> | null {
  const raw = hash.replace(/^#/, '');
  if (!raw) return null;

  const segments = raw.split('&');
  const anchor = segments[0];
  if (anchor !== CALCULATOR_HASH_ANCHOR) return null;

  const kv: Partial<Record<ShareParamKey, string>> = {};
  for (const segment of segments.slice(1)) {
    if (!segment) continue;
    const eq = segment.indexOf('=');
    if (eq === -1) continue;
    const key = segment.slice(0, eq) as ShareParamKey;
    const value = decodeURIComponent(segment.slice(eq + 1));
    kv[key] = value;
  }

  if (Object.keys(kv).length === 0) return null;

  const parsed: Partial<DamiatCalculatorFormValues> = {};

  if (kv.area !== undefined) parsed.hectares = kv.area;
  if (kv.productivity !== undefined) parsed.yieldTonsPerHa = kv.productivity;
  if (kv.price !== undefined) parsed.manualBasePricePerTon = kv.price;

  if (kv.adjust !== undefined) {
    const adjust = Number(kv.adjust);
    if (Number.isFinite(adjust)) parsed.priceAdjustPercent = adjust;
  }

  if (kv.device !== undefined) {
    parsed.device1 = kv.device !== '0' && kv.device !== 'false';
  }

  const plan = parseSalesPlanMode(kv.plan);
  if (plan) parsed.salesPlanMode = plan;

  const sales = parseMonthArray(kv.sales);
  if (sales) {
    parsed.salesTonsByMonth = sales;
    parsed.salesPlanMode = 'custom';
  }

  const opex = parseMonthArray(kv.opex);
  if (opex) parsed.opexRubByMonth = opex;

  return parsed;
}

export function buildCalculatorShareUrl(
  values: DamiatCalculatorFormValues,
  base?: Pick<Location, 'origin' | 'pathname'>,
): string {
  const origin = base?.origin ?? (typeof window !== 'undefined' ? window.location.origin : '');
  const pathname = base?.pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  const params = serializeCalculatorShareParams(values);

  const segments = [CALCULATOR_HASH_ANCHOR];
  for (const [key, value] of Object.entries(params)) {
    if (value) segments.push(`${key}=${encodeURIComponent(value)}`);
  }

  return `${origin}${pathname}#${segments.join('&')}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}
