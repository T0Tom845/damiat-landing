import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SectionShell } from '../../_shared/SectionShell';
import { BlockSectionHeader } from '../../_shared/BlockSectionHeader';
import {
  BLOCK_CALCULATOR_AMBIENT_CLASS,
  BLOCK_CALCULATOR_GRID_CLASS,
  BLOCK_CALCULATOR_WORKSPACE_CLASS,
} from '../../_shared/blockLayout';
import { getMockPotatoCrop } from './calculatorPriceApi';
import { useCalculatorCropData } from './useCalculatorCropData';
import type { ScheduleValidation } from './calculatorSchedule';
import {
  computeFullResult,
  formatRubCompact,
  formatTons,
  getComparisonChartSeries,
  parseManualBasePrice,
  totalTonsFromFields,
} from './calculatorEngine';
import {
  buildUniformSalesStrings,
  emptyOpexStrings,
  redistributeSalesFromMonth,
} from './calculatorSchedule';
import { STORAGE_MONTHS } from './calculatorConfig';
import { DamiatCalculatorForm } from './DamiatCalculatorForm';
import { DamiatCalculatorHarvestChart } from './DamiatCalculatorHarvestChart';
import { DamiatCalculatorSummary } from './DamiatCalculatorSummary';
import {
  buildCalculatorShareUrl,
  CALCULATOR_HASH_ANCHOR,
  copyTextToClipboard,
  parseCalculatorShareParams,
} from './calculatorShare';
import type {
  DamiatCalculatorBlockProps,
  DamiatCalculatorFormValues,
  DamiatCalculatorSummaryData,
} from './DamiatCalculatorBlock.types';

export type {
  DamiatCalculatorBlockProps,
  DamiatCalculatorFormValues,
  DamiatCalculatorSummaryData,
} from './DamiatCalculatorBlock.types';

const INITIAL_VALUES: DamiatCalculatorFormValues = {
  hectares: '',
  yieldTonsPerHa: String(getMockPotatoCrop().defaultYieldTonsPerHa),
  device1: true,
  manualBasePricePerTon: '',
  priceAdjustPercent: 0,
  salesTonsByMonth: [],
  opexRubByMonth: emptyOpexStrings(),
  salesPlanMode: 'uniform',
};

function buildInitialValues(
  defaultValues?: Partial<DamiatCalculatorFormValues>,
): DamiatCalculatorFormValues {
  const fromUrl =
    typeof window !== 'undefined' ? parseCalculatorShareParams(window.location.hash) : null;

  return {
    ...INITIAL_VALUES,
    ...defaultValues,
    ...fromUrl,
    salesTonsByMonth:
      fromUrl?.salesTonsByMonth ??
      defaultValues?.salesTonsByMonth ??
      INITIAL_VALUES.salesTonsByMonth,
    opexRubByMonth:
      fromUrl?.opexRubByMonth ?? defaultValues?.opexRubByMonth ?? INITIAL_VALUES.opexRubByMonth,
    salesPlanMode: fromUrl?.salesPlanMode ?? defaultValues?.salesPlanMode ?? INITIAL_VALUES.salesPlanMode,
  };
}

function buildSummaryData(
  result: NonNullable<ReturnType<typeof computeFullResult>>,
): DamiatCalculatorSummaryData {
  const { without, with: withScenario } = result;
  const savedMassTons = without.totalLossTons - withScenario.totalLossTons;

  return {
    moneyWithRub: formatRubCompact(Math.max(0, result.profitDelta)),
    moneyWithoutRub: formatRubCompact(without.totalLossRub),
    massWithTons: formatTons(Math.max(0, savedMassTons)),
    massWithoutTons: formatTons(without.totalLossTons),
    deviceCostRub: formatRubCompact(result.deviceCostTotal),
    deviceCostHint: `${result.volumeTons.toLocaleString('ru-RU')} т × 250 ₽/т`,
  };
}

function CalculatorAmbientLayer() {
  return (
    <div className={BLOCK_CALCULATOR_AMBIENT_CLASS} aria-hidden>
      <div
        className="absolute -left-[18%] top-[8%] h-[min(420px,52vw)] w-[min(420px,52vw)] rounded-full opacity-50 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-brand-muted) 70%, transparent) 0%, transparent 70%)',
        }}
      />
      <div
        className="absolute -right-[12%] bottom-[0%] h-[min(360px,48vw)] w-[min(360px,48vw)] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-success-subtle) 65%, transparent) 0%, transparent 72%)',
        }}
      />
      <div
        className="absolute left-[35%] top-[55%] h-[min(280px,40vw)] w-[min(280px,40vw)] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, color-mix(in srgb, var(--color-brand-primary) 35%, transparent) 0%, transparent 68%)',
        }}
      />
    </div>
  );
}

export const DamiatCalculatorBlock: React.FC<DamiatCalculatorBlockProps> = ({
  title = 'Рассчитайте стоимость урожая и выгоду от хранения',
  subtitle,
  devicesTitle,
  defaultValues,
  priceApiUrl,
  className,
}) => {
  const { crop: activeCrop } = useCalculatorCropData(priceApiUrl);
  const [values, setValues] = useState<DamiatCalculatorFormValues>(() => buildInitialValues(defaultValues));
  const prevVolumeTonsRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash.startsWith(CALCULATOR_HASH_ANCHOR)) return;

    const scrollTarget = document.getElementById(CALCULATOR_HASH_ANCHOR);
    if (!scrollTarget) return;

    const frame = window.requestAnimationFrame(() => {
      scrollTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const volumeTons = useMemo(() => {
    const ha = Number(values.hectares) || 0;
    const y = Number(values.yieldTonsPerHa) || 0;
    return totalTonsFromFields(ha, y);
  }, [values.hectares, values.yieldTonsPerHa]);

  useEffect(() => {
    const prevVolume = prevVolumeTonsRef.current;
    prevVolumeTonsRef.current = volumeTons;
    const volumeChanged = prevVolume !== undefined && prevVolume !== volumeTons;

    if (volumeTons <= 0) {
      if (volumeChanged && prevVolume! > 0) {
        setValues((v) => ({
          ...v,
          salesTonsByMonth: Array(STORAGE_MONTHS).fill(''),
          salesPlanMode: 'uniform',
        }));
      }
      return;
    }

    setValues((v) => {
      if (volumeChanged) {
        return {
          ...v,
          salesTonsByMonth: buildUniformSalesStrings(volumeTons),
          salesPlanMode: 'uniform',
        };
      }
      if (v.salesPlanMode === 'uniform' || v.salesTonsByMonth.length !== STORAGE_MONTHS) {
        return {
          ...v,
          salesTonsByMonth: buildUniformSalesStrings(volumeTons),
          salesPlanMode: 'uniform',
        };
      }
      return v;
    });
  }, [volumeTons]);

  const manualBase = useMemo(
    () => parseManualBasePrice(values.manualBasePricePerTon),
    [values.manualBasePricePerTon],
  );

  const result = useMemo(() => {
    if (volumeTons <= 0) return null;
    return computeFullResult(
      activeCrop,
      volumeTons,
      values.priceAdjustPercent,
      manualBase,
      values.salesTonsByMonth,
      values.opexRubByMonth,
    );
  }, [activeCrop, volumeTons, values.priceAdjustPercent, manualBase, values.salesTonsByMonth, values.opexRubByMonth]);

  const scheduleValidation: ScheduleValidation | null = result?.scheduleValidation ?? null;

  const chartSeries = useMemo(
    () => (result ? getComparisonChartSeries(result) : null),
    [result],
  );

  const summaryData = useMemo(() => (result ? buildSummaryData(result) : null), [result]);

  const seasonProfitRub = useMemo(() => {
    if (!result || volumeTons <= 0) return null;
    const profit = values.device1 ? result.totalProfitWith : result.totalProfitWithout;
    return formatRubCompact(Math.max(0, profit));
  }, [result, volumeTons, values.device1]);

  const onSalesCellChange = useCallback((monthIndex: number, raw: string) => {
    setValues((v) => {
      const sales = [...(v.salesTonsByMonth.length === STORAGE_MONTHS ? v.salesTonsByMonth : buildUniformSalesStrings(volumeTons))];
      sales[monthIndex] = raw;
      return { ...v, salesTonsByMonth: sales, salesPlanMode: 'custom' };
    });
  }, [volumeTons]);

  const onSalesCellCommit = useCallback(
    (monthIndex: number, raw: string) => {
      if (volumeTons <= 0) return;
      setValues((v) => {
        const sales = [...(v.salesTonsByMonth.length === STORAGE_MONTHS ? v.salesTonsByMonth : buildUniformSalesStrings(volumeTons))];
        sales[monthIndex] = raw;
        return {
          ...v,
          salesTonsByMonth: redistributeSalesFromMonth(volumeTons, sales, monthIndex),
          salesPlanMode: 'custom',
        };
      });
    },
    [volumeTons],
  );

  const onOpexCellChange = useCallback((monthIndex: number, raw: string) => {
    setValues((v) => {
      const opex = [...(v.opexRubByMonth.length === STORAGE_MONTHS ? v.opexRubByMonth : emptyOpexStrings())];
      opex[monthIndex] = raw;
      return { ...v, opexRubByMonth: opex };
    });
  }, []);

  const onResetUniformSales = useCallback(() => {
    if (volumeTons <= 0) return;
    setValues((v) => ({
      ...v,
      salesTonsByMonth: buildUniformSalesStrings(volumeTons),
      salesPlanMode: 'uniform',
    }));
  }, [volumeTons]);

  const onShareCalculation = useCallback(async () => {
    const url = buildCalculatorShareUrl(values);
    return copyTextToClipboard(url);
  }, [values]);

  return (
    <SectionShell recipe="section.calculator" appearance="base" className={className} aria-label="DAMIAT calculator">
      <BlockSectionHeader title={title} subtitle={subtitle} />

      <div className="relative w-full min-w-0">
        <CalculatorAmbientLayer />

        <div className={BLOCK_CALCULATOR_WORKSPACE_CLASS}>
          <div className={BLOCK_CALCULATOR_GRID_CLASS}>
            <DamiatCalculatorForm
              crop={activeCrop}
              values={values}
              onValuesChange={setValues}
              devicesTitle={devicesTitle}
              onDeviceChange={(device1) => setValues((v) => ({ ...v, device1 }))}
              onResetUniformSales={onResetUniformSales}
              onShareCalculation={onShareCalculation}
            />

            <div className="flex min-h-full min-w-0 flex-col">
              <DamiatCalculatorHarvestChart
                className="min-h-0 flex-1"
                series={chartSeries}
                scenarioWithout={result?.without ?? null}
                scenarioWith={result?.with ?? null}
                withGenerator={values.device1}
                volumeTons={volumeTons}
                salesTonsByMonth={values.salesTonsByMonth}
                opexRubByMonth={values.opexRubByMonth}
                scheduleValidation={scheduleValidation}
                onSalesCellChange={onSalesCellChange}
                onSalesCellCommit={onSalesCellCommit}
                onOpexCellChange={onOpexCellChange}
              />
            </div>
          </div>

          <DamiatCalculatorSummary
            className="pt-[var(--space-section-content-l)]"
            data={summaryData}
            device1={values.device1}
            seasonProfitRub={seasonProfitRub}
            hasVolume={volumeTons > 0}
          />
        </div>
      </div>
    </SectionShell>
  );
};

DamiatCalculatorBlock.displayName = 'DamiatCalculatorBlock';
