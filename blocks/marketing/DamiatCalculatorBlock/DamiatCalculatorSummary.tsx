import React, { useMemo } from 'react';

import { cn } from '../../../components/primitives/_shared';
import { BLOCK_CALCULATOR_SUMMARY_GRID_CLASS } from '../../_shared/blockLayout';

import type { DamiatCalculatorSummaryData } from './DamiatCalculatorBlock.types';

export interface DamiatCalculatorSummaryProps {
  data: DamiatCalculatorSummaryData | null;
  device1: boolean;
  /** Суммарная прибыль за сезон по активному сценарию; null — нет объёма */
  seasonProfitRub?: string | null;
  hasVolume?: boolean;
  className?: string;
}

type SummaryChip = {
  id: string;
  label: string;
  value: string;
  hint?: string;
  primary?: boolean;
  neutral?: boolean;
};

function SummaryChipCard({ chip, withDamiat }: { chip: SummaryChip; withDamiat: boolean }) {
  const isPrimary = chip.primary === true;
  const isNeutral = chip.neutral === true;
  const isProfit = chip.id === 'profit';
  const isBenefit = chip.id === 'money' && withDamiat;
  const isSaved = chip.id === 'mass';
  const isDeviceCost = chip.id === 'cost';
  const isFirstTwo = chip.id === 'profit' || chip.id === 'money';

  return (
    <div
      className={cn(
        'flex h-full min-h-[var(--space-92)] min-w-0 flex-col rounded-[var(--radius-medium)] px-[var(--space-inset-m)] py-[var(--space-12)]',
        'max-[1023px]:min-h-[88px]',
        isFirstTwo && 'justify-end border',
        isFirstTwo &&
          isPrimary &&
          withDamiat &&
          'border-[var(--color-brand-primary)] bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-brand-muted)_92%,white)_0%,color-mix(in_srgb,var(--color-brand-muted)_72%,white)_100%)] shadow-elevation-1',
        isFirstTwo &&
          isPrimary &&
          !withDamiat &&
          'border-[var(--color-danger-base)] bg-[var(--color-danger-subtle)] shadow-elevation-1',
        isSaved &&
          withDamiat &&
          'justify-end border border-[var(--color-brand-primary)] bg-[var(--color-surface-2)]',
        isSaved &&
          !withDamiat &&
          'justify-end border border-[var(--color-danger-base)] bg-[var(--color-surface-2)]',
        isDeviceCost && 'justify-end border border-transparent bg-[var(--color-surface-2)]',
      )}
    >
      <span className="text-style-body font-medium leading-snug text-[var(--color-text-muted)] max-[767px]:text-style-body-sm">
        {chip.label}
      </span>
      <span
        className={cn(
          'text-style-h3 text-style-tabular mt-[var(--space-4)] block font-semibold leading-none tracking-tight',
          'max-[767px]:text-style-h4',
          isProfit && withDamiat && 'text-[var(--color-brand-primary)]',
          isBenefit && 'text-[var(--color-brand-primary)]',
          isPrimary && !withDamiat && 'text-[var(--color-danger-base)]',
          isNeutral && 'text-[var(--color-text-primary)]',
          isSaved && withDamiat && 'text-[var(--color-brand-primary)]',
          !isPrimary && !isNeutral && !withDamiat && 'text-[var(--color-danger-base)]',
        )}
      >
        {chip.value}
      </span>
      {chip.hint ? (
        <span className="mt-[var(--space-4)] text-style-body font-normal leading-snug text-[var(--color-text-muted)] max-[767px]:text-style-caption max-[767px]:whitespace-normal min-[1024px]:whitespace-nowrap">
          {chip.hint}
        </span>
      ) : null}
    </div>
  );
}

function buildChips(
  data: DamiatCalculatorSummaryData,
  device1: boolean,
  seasonProfitRub: string | null,
): SummaryChip[] {
  const profitChip: SummaryChip = {
    id: 'profit',
    label: 'Прибыль за сезон',
    value: seasonProfitRub ?? '—',
    hint: seasonProfitRub ? 'продажи − потери − расходы' : undefined,
    primary: true,
  };

  if (device1) {
    return [
      profitChip,
      {
        id: 'money',
        label: 'Выгода',
        value: data.moneyWithRub,
        hint: 'Выгода с DAMIAT',
        primary: true,
      },
      {
        id: 'mass',
        label: 'Сохранено',
        value: data.massWithTons,
        hint: 'Тонн урожая с DAMIAT',
      },
      {
        id: 'cost',
        label: 'Расходы на DAMIAT',
        value: data.deviceCostRub,
        hint: data.deviceCostHint,
        neutral: true,
      },
    ];
  }

  return [
    profitChip,
    {
      id: 'money',
      label: 'Потеряно',
      value: data.moneyWithoutRub,
      hint: 'Убытки без DAMIAT',
      primary: true,
    },
    {
      id: 'mass',
      label: 'Потеряно',
      value: data.massWithoutTons,
      hint: 'Тонн урожая без DAMIAT',
    },
    {
      id: 'cost',
      label: 'Расходы на DAMIAT',
      value: '0 ₽',
      hint: 'Генератор не используется',
      neutral: true,
    },
  ];
}

export const DamiatCalculatorSummary: React.FC<DamiatCalculatorSummaryProps> = ({
  data,
  device1,
  seasonProfitRub = null,
  hasVolume = false,
  className,
}) => {
  const chips = useMemo(
    () => (data ? buildChips(data, device1, seasonProfitRub) : []),
    [data, device1, seasonProfitRub],
  );

  if (!hasVolume || !data) {
    return (
      <p className={cn('m-0 text-style-caption text-[var(--color-text-muted)]', className)}>
        Заполните параметры урожая — итоги появятся ниже
      </p>
    );
  }

  return (
    <div className={cn('flex w-full min-w-0 flex-col', className)}>
      <div className={BLOCK_CALCULATOR_SUMMARY_GRID_CLASS}>
        {chips.map((chip) => (
          <SummaryChipCard key={`${device1}-${chip.id}`} chip={chip} withDamiat={device1} />
        ))}
      </div>
    </div>
  );
};

DamiatCalculatorSummary.displayName = 'DamiatCalculatorSummary';
