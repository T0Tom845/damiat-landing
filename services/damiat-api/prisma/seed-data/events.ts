import type { EventItemContent } from '../../src/types/event.js';

export const AGROTECH_SLUG = 'agrotech';

export const agrotechEventContent: EventItemContent = {
  anchorNav: [{ id: 'event-body', label: 'Описание' }],
  format: 'offline',
  date: '2026-03-14',
  eventTitle: 'AgroTech — стенд DAMIAT, демонстрация КГС и генератора этилена',
  location: 'Москва',
  href: '#events-agrotech',
  paragraphs: [
    'На выставке AgroTech команда DAMIAT покажет работу генератора этилена и платформы мониторинга газовой среды на реальном стенде.',
    'Посетители смогут обсудить расчёт экономического эффекта под свой объём хранения.',
  ],
};

export const GOLDEN_POTATO_SLUG = 'golden-potato';

export const goldenPotatoEventContent: EventItemContent = {
  anchorNav: [{ id: 'event-body', label: 'Описание' }],
  format: 'hybrid',
  date: '2026-04-22',
  eventTitle: 'Golden Potato: практики хранения и снижение потерь',
  location: 'Краснодар',
  href: '#events-golden-potato',
  paragraphs: [
    'Конференция для агропроизводителей Юга России: кейсы внедрения КГС, расчёт ROI и практики сезонного хранения.',
  ],
};

export const WEBINAR_INDEX_SLUG = 'webinar-index';

export const webinarIndexEventContent: EventItemContent = {
  anchorNav: [{ id: 'event-body', label: 'Описание' }],
  format: 'online',
  date: '2026-05-10',
  eventTitle: 'Вебинар: управляйте экономикой хранения под ваш объём',
  location: 'Онлайн',
  href: '#events-webinar',
  paragraphs: [
    'Онлайн-сессия с инженерами DAMIAT: как связать мониторинг микроклимата с решением о продаже урожая.',
  ],
};
