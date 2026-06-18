import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DamiatCaseDetailPage } from '../../../../blocks/marketing/DamiatCaseDetailPage';
import { buildCaseDetailPageProps } from '../../../../blocks/marketing/damiatCaseDisplay';
import { damiatLandingHeroBackgrounds } from '../../../../blocks/marketing/demo-assets/damiatLandingHeroBackgrounds';
import {
  createDamiatContactSubmitHandler,
  createDamiatLoginHandler,
} from '../../../../blocks/marketing/damiatLandingIntegrations';
import {
  damiatContactHeroContent,
  damiatFooterContent,
  damiatNavbarFixture,
} from '../../../../blocks/marketing/damiatLandingFixtures';
import { getContactApiUrl } from '../api';
import { ApiError } from '../api/http';
import { getPublishedCase, listPublishedCases } from '../api/publicCases';

export function CaseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [pageProps, setPageProps] = useState<ReturnType<typeof buildCaseDetailPageProps> | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const handleLoginClick = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  const onContactSubmit = useMemo(
    () =>
      createDamiatContactSubmitHandler({
        contactApiUrl: getContactApiUrl(),
      }),
    [],
  );
  const onLogin = useMemo(() => createDamiatLoginHandler(handleLoginClick), [handleLoginClick]);

  useEffect(() => {
    if (!slug) {
      setError('Кейс не найден');
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadCase() {
      setIsLoading(true);
      setError(null);

      try {
        const [caseStudy, allCases] = await Promise.all([
          getPublishedCase(slug!),
          listPublishedCases(),
        ]);

        if (cancelled) return;

        setPageProps(
          buildCaseDetailPageProps(caseStudy, {
            navbar: {
              ...damiatNavbarFixture,
              accountCta: {
                ...damiatNavbarFixture.accountCta!,
                href: undefined,
                onClick: onLogin,
              },
            },
            contactHero: {
              ...damiatContactHeroContent,
              onSubmit: onContactSubmit,
            },
            footer: damiatFooterContent,
            heroBackgroundImage: damiatLandingHeroBackgrounds.case,
            closingBackgroundImage: damiatLandingHeroBackgrounds.closing,
            relatedCases: allCases,
          }),
        );
      } catch (loadError) {
        if (!cancelled) {
          const message =
            loadError instanceof ApiError
              ? loadError.message
              : loadError instanceof Error
                ? loadError.message
                : 'Не удалось загрузить кейс';
          setError(message);
          setPageProps(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadCase();

    return () => {
      cancelled = true;
    };
  }, [slug, onLogin, onContactSubmit]);

  if (isLoading) {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[var(--color-surface-1)] text-style-body text-[var(--color-text-secondary)]">
        Загрузка кейса…
      </div>
    );
  }

  if (error || !pageProps) {
    return (
      <div className="flex min-h-[100svh] flex-col items-center justify-center gap-[var(--space-section-stack-m)] bg-[var(--color-surface-1)] px-[var(--space-page-inline)] text-center">
        <p className="m-0 text-style-body text-[var(--color-text-secondary)]">
          {error ?? 'Кейс не найден'}
        </p>
        <button
          type="button"
          className="text-style-body text-[var(--color-text-brand)] underline"
          onClick={() => navigate('/#case')}
        >
          Вернуться к кейсам
        </button>
      </div>
    );
  }

  return <DamiatCaseDetailPage {...pageProps} className="min-h-screen" />;
}
