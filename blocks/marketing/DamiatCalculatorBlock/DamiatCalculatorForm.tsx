import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Slider } from '../../../components/primitives/Slider';
import { Button } from '../../../components/primitives/Button';
import { Switch } from '../../../components/primitives/Switch';
import { ShareIcon } from '../../../components/icons';
import { cn } from '../../../components/primitives/_shared';
import { BLOCK_CALCULATOR_FIELD_CARD_CLASS } from '../../_shared/blockLayout';
import type { CalculatorCropData } from './calculatorCropsData';
import { getMockPotatoCrop } from './calculatorPriceApi';
import { PRICE_ADJUST_MAX, PRICE_ADJUST_MIN } from './calculatorConfig';
import {
  averagePricePerTon,
  buildPriceForecast,
  defaultSeptemberPricePerTon,
  formatTons,
  totalTonsFromFields,
} from './calculatorEngine';
import type { DamiatCalculatorBlockProps, DamiatCalculatorFormValues } from './DamiatCalculatorBlock.types';

function SidebarSection({
  title,
  children,
  divided,
  className,
}: {
  title: string;
  children: React.ReactNode;
  divided?: boolean;
  className?: string;
}) {
  return (
    <section
      className={cn(
        divided
          ? 'border-t border-[var(--color-border-base)] pt-[var(--space-section-content-m)]'
          : undefined,
        className,
      )}
    >
      <h3 className="m-0 mb-[var(--space-section-stack-s)] text-style-h4 text-[var(--color-text-primary)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FieldLabel({
  children,
  unit,
  className,
}: {
  children: React.ReactNode;
  unit?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'mb-[var(--space-6)] block text-style-body font-medium text-[var(--color-text-secondary)]',
        className,
      )}
    >
      {children}
      {unit ? <span className="font-normal text-[var(--color-text-muted)]">, {unit}</span> : null}
    </span>
  );
}

function FieldCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn(BLOCK_CALCULATOR_FIELD_CARD_CLASS, className)}>{children}</div>;
}

function FlatFieldInput({
  value,
  placeholder,
  onChange,
  className,
}: {
  value: string;
  placeholder: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}) {
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      className={cn(
        'block w-full border-0 bg-transparent p-0 outline-none',
        'text-style-body text-style-tabular font-normal leading-[var(--line-height-24)] text-[var(--color-text-primary)]',
        'placeholder:font-normal placeholder:text-[var(--color-text-primary)]',
        className,
      )}
    />
  );
}

export interface DamiatCalculatorFormProps
  extends Pick<DamiatCalculatorBlockProps, 'devicesTitle'> {
  crop?: CalculatorCropData;
  values: DamiatCalculatorFormValues;
  onValuesChange: (values: DamiatCalculatorFormValues) => void;
  onDeviceChange: (device1: boolean) => void;
  onResetUniformSales: () => void;
  onShareCalculation?: () => boolean | Promise<boolean>;
}

/** Левая панель калькулятора (параметры урожая + цена). */
export const DamiatCalculatorForm: React.FC<DamiatCalculatorFormProps> = ({
  crop = getMockPotatoCrop(),
  values,
  onValuesChange,
  onDeviceChange,
  onResetUniformSales,
  onShareCalculation,
  devicesTitle = 'Генератор DAMIAT',
}) => {
  const update = useCallback(
    (patch: Partial<DamiatCalculatorFormValues>) => {
      onValuesChange({ ...values, ...patch });
    },
    [onValuesChange, values],
  );

  const totalTons = useMemo(() => {
    const ha = Number(values.hectares) || 0;
    const y = Number(values.yieldTonsPerHa) || 0;
    return totalTonsFromFields(ha, y);
  }, [values.hectares, values.yieldTonsPerHa]);

  const defaultBasePrice = useMemo(() => defaultSeptemberPricePerTon(crop), [crop]);

  const pricePreview = useMemo(() => {
    const manual = Number(String(values.manualBasePricePerTon).replace(/\s/g, '').replace(',', '.'));
    const manualBase = Number.isFinite(manual) && manual > 0 ? manual : undefined;
    return buildPriceForecast(crop, values.priceAdjustPercent, manualBase);
  }, [crop, values.manualBasePricePerTon, values.priceAdjustPercent]);

  const avgPriceYear = useMemo(() => averagePricePerTon(pricePreview), [pricePreview]);

  const adjustLabel =
    values.priceAdjustPercent !== 0
      ? `${values.priceAdjustPercent > 0 ? '+' : ''}${values.priceAdjustPercent}%`
      : '0%';

  const [shareCopied, setShareCopied] = useState(false);
  const shareResetTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(
    () => () => {
      if (shareResetTimerRef.current) clearTimeout(shareResetTimerRef.current);
    },
    [],
  );

  const handleShareClick = useCallback(async () => {
    if (!onShareCalculation) return;
    const copied = await onShareCalculation();
    if (!copied) return;

    setShareCopied(true);
    if (shareResetTimerRef.current) clearTimeout(shareResetTimerRef.current);
    shareResetTimerRef.current = setTimeout(() => setShareCopied(false), 2500);
  }, [onShareCalculation]);

  return (
    <aside className="flex h-full min-h-full w-full min-w-0 flex-col text-style-body">
      <div className="flex min-h-0 flex-1 flex-col">
        <SidebarSection title="Параметры урожая">
          <div className="flex flex-col gap-[var(--space-20)] max-[767px]:gap-[var(--space-12)]">
            <div className="grid grid-cols-2 gap-[var(--space-10)] max-[479px]:gap-[var(--space-8)]">
              <div className="min-w-0">
                <FieldLabel unit="га">Площадь</FieldLabel>
                <FieldCard>
                  <FlatFieldInput
                    placeholder="500"
                    value={values.hectares}
                    onChange={(e) => update({ hectares: e.target.value })}
                  />
                </FieldCard>
              </div>
              <div className="min-w-0">
                <FieldLabel unit="т/га">Урожайность</FieldLabel>
                <FieldCard>
                  <FlatFieldInput
                    placeholder={String(crop.defaultYieldTonsPerHa)}
                    value={values.yieldTonsPerHa}
                    onChange={(e) => update({ yieldTonsPerHa: e.target.value })}
                  />
                </FieldCard>
              </div>
            </div>
            <div className="min-w-0">
              <FieldLabel unit="т">Общий объём урожая</FieldLabel>
              <span className="text-style-tabular mt-[var(--space-4)] block text-[length:var(--font-size-16)] font-medium leading-[var(--line-height-24)] text-[var(--color-brand-primary)]">
                {totalTons > 0 ? formatTons(totalTons) : '—'}
              </span>
              <button
                type="button"
                className="mt-[var(--space-4)] cursor-pointer border-0 bg-transparent p-0 text-left text-style-body font-normal text-[var(--color-text-primary)] disabled:cursor-not-allowed disabled:opacity-[var(--opacity-disabled)]"
                onClick={onResetUniformSales}
                disabled={totalTons <= 0}
              >
                Распределить продажи
              </button>
            </div>
          </div>
        </SidebarSection>

        <SidebarSection
          title="Параметры стоимости"
          className="mt-[var(--space-24)] min-[1024px]:mt-[var(--space-48)] max-[767px]:mt-[var(--space-16)]"
        >
          <div className="flex flex-col gap-[var(--space-16)] max-[767px]:gap-[var(--space-10)]">
            <div className="flex flex-col gap-[var(--space-12)]">
              <div className="min-w-0">
                <FieldLabel unit="₽/т">Цена при сборке урожая</FieldLabel>
                <FieldCard>
                  <FlatFieldInput
                    placeholder={defaultBasePrice > 0 ? String(Math.round(defaultBasePrice)) : '15600'}
                    value={values.manualBasePricePerTon}
                    onChange={(e) => update({ manualBasePricePerTon: e.target.value })}
                  />
                </FieldCard>
              </div>

              <div className="flex min-w-0 flex-col gap-[var(--space-8)] max-[767px]:gap-[var(--space-6)]">
                <div className="flex min-w-0 items-baseline justify-between gap-[var(--space-8)] max-[479px]:flex-col max-[479px]:items-start max-[479px]:gap-[var(--space-2)]">
                  <FieldLabel unit="₽/т" className="mb-0 shrink min-w-0">
                    Средняя цена за год
                  </FieldLabel>
                  <span className="shrink-0 whitespace-nowrap text-style-h4 text-style-tabular font-semibold leading-none text-[var(--color-brand-primary)] max-[767px]:text-style-h4">
                    {avgPriceYear}
                  </span>
                </div>

                <div>
                  <div className="mb-[var(--space-6)]">
                    <FieldLabel className="mb-0">Корректировка цены</FieldLabel>
                  </div>
                  <div className="flex items-center gap-[var(--space-8)] max-[767px]:gap-0">
                    <span className="w-[var(--space-36)] shrink-0 text-style-body-sm text-[var(--color-text-muted)] min-[768px]:block max-[767px]:hidden">
                      {PRICE_ADJUST_MIN}%
                    </span>
                    <Slider
                      size="md"
                      className="min-h-[var(--space-44)] w-full flex-1 max-[767px]:min-h-[var(--space-36)]"
                      min={PRICE_ADJUST_MIN}
                      max={PRICE_ADJUST_MAX}
                      step={1}
                      value={values.priceAdjustPercent}
                      onChange={(v) => update({ priceAdjustPercent: v })}
                    />
                    <span className="w-[var(--space-36)] shrink-0 text-right text-style-body-sm text-[var(--color-text-muted)] min-[768px]:block max-[767px]:hidden">
                      +{PRICE_ADJUST_MAX}%
                    </span>
                  </div>
                  <div className="mt-[var(--space-4)] hidden justify-between text-style-caption text-[var(--color-text-muted)] max-[767px]:flex">
                    <span>{PRICE_ADJUST_MIN}%</span>
                    <span className="font-medium text-[var(--color-text-secondary)]">{adjustLabel}</span>
                    <span>+{PRICE_ADJUST_MAX}%</span>
                  </div>
                  <p className="m-0 mt-[var(--space-6)] text-center text-style-body-sm font-medium text-[var(--color-text-secondary)] max-[767px]:hidden">
                    {adjustLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SidebarSection>
      </div>

      <div className="mt-auto shrink-0 pt-[var(--space-12)]">
        <div className="flex flex-col items-center gap-[var(--space-10)]">
          <label className="flex cursor-pointer items-center gap-[var(--space-10)]">
            <span className="text-style-body-sm font-medium leading-snug text-[var(--color-text-primary)]">
              {devicesTitle}
            </span>
            <Switch
              size="md"
              state={values.device1 ? 'on' : 'off'}
              onToggle={onDeviceChange}
              aria-label={devicesTitle}
            />
          </label>

          <Button
            type="button"
            appearance="outline"
            size="sm"
            className="min-h-[var(--space-36)] rounded-[var(--radius-pill)] border-[var(--color-brand-primary)] px-[var(--space-12)] text-[var(--color-brand-primary)]"
            iconLeft={<ShareIcon />}
            onClick={handleShareClick}
          >
            {shareCopied ? 'Скопировано' : 'Поделиться расчётом'}
          </Button>
        </div>
      </div>
    </aside>
  );
};

DamiatCalculatorForm.displayName = 'DamiatCalculatorForm';
