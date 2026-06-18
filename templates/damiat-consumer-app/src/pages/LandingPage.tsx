import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PartnerItem } from '../../../../blocks/marketing/PartnersBlock/PartnersBlock.types';
import { mapPublishedCasesToCardItems } from '../../../../blocks/marketing/damiatCaseDisplay';
import { mapPublishedEventsToItems } from '../../../../blocks/marketing/damiatEventDisplay';
import { mapPublishedPartnersToItems } from '../../../../blocks/marketing/damiatPartnerDisplay';
import { DamiatLandingPage } from '../../../../blocks/marketing/DamiatLandingPage';
import { buildDamiatLandingDisplayProps } from '../../../../blocks/marketing/damiatLandingIntegrations';
import {
  damiatCaseStudiesContent,
  damiatEventsContent,
  damiatPartnersContent,
} from '../../../../blocks/marketing/damiatLandingFixtures';
import { getContactApiUrl, getPriceApiUrl } from '../api';
import { listPublishedCases } from '../api/publicCases';
import { listPublishedEvents } from '../api/publicEvents';
import { listPublishedPartners } from '../api/publicPartners';

export function LandingPage() {
  const navigate = useNavigate();
  const [publishedCases, setPublishedCases] = useState(damiatCaseStudiesContent.cases);
  const [publishedEvents, setPublishedEvents] = useState(damiatEventsContent.events);
  const [publishedPartners, setPublishedPartners] = useState<PartnerItem[]>([]);

  const handleLoginClick = useCallback(() => {
    navigate('/login');
  }, [navigate]);

  useEffect(() => {
    let cancelled = false;

    async function loadCases() {
      try {
        const items = await listPublishedCases();
        if (!cancelled && items.length > 0) {
          setPublishedCases(mapPublishedCasesToCardItems(items));
        }
      } catch {
        // Keep fixture cards when API is unavailable — layout stays intact.
      }
    }

    loadCases();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadEvents() {
      try {
        const items = await listPublishedEvents();
        if (!cancelled && items.length > 0) {
          setPublishedEvents(mapPublishedEventsToItems(items));
        }
      } catch {
        // Keep fixture events when API is unavailable.
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadPartners() {
      try {
        const items = await listPublishedPartners();
        if (!cancelled) {
          setPublishedPartners(mapPublishedPartnersToItems(items));
        }
      } catch {
        if (!cancelled) {
          // Demo fallback only when API is unavailable.
          setPublishedPartners(damiatPartnersContent.partners);
        }
      }
    }

    loadPartners();

    return () => {
      cancelled = true;
    };
  }, []);

  const landingProps = useMemo(
    () =>
      buildDamiatLandingDisplayProps({
        priceApiUrl: getPriceApiUrl(),
        contactApiUrl: getContactApiUrl(),
        onLoginClick: handleLoginClick,
      }),
    [handleLoginClick],
  );

  return (
    <DamiatLandingPage
      {...landingProps}
      caseStudies={{
        ...landingProps.caseStudies,
        cases: publishedCases,
        viewAll: { label: 'Все истории', href: '/#case' },
      }}
      events={{
        ...landingProps.events,
        events: publishedEvents,
      }}
      partners={{
        ...landingProps.partners,
        partners: publishedPartners,
      }}
    />
  );
}
