export const GIFT_CONFIG = {
  /**
   * Unlock date & time in ISO 8601 format (+05:00 = Pokachi / Yekaterinburg time).
   * Adjust timezone offset (e.g., +03:00, +07:00) or hour if needed.
   */
  unlockDateIso: '2026-12-31T00:00:00+05:00',
  unlockDateLabel: '31 декабря 2026, 00:00 (Покачи)',

  /**
   * SHA-256 hash of the normalized code word (default: "зима2026").
   * Change anytime with: npm run set-code -- "твоё слово"
   */
  accessCodeHash:
    '7dbf0104dbfaf551914550a638fd948f2cb18bcb14b0f9c69ed27baf4e6bf16f',

  /**
   * Keep false until your final December 31 gift is ready in src/features/gift/GiftExperience.tsx.
   */
  giftReady: false,

  gate: {
    title: 'Введи кодовое слово',
    subtitle: 'Оно спрятано внутри посылки.',
    placeholder: 'Кодовое слово',
    buttonLabel: 'Открыть',
    errorMessage: 'Не подходит. Проверь слово на открытке.',
  },

  teaser: {
    title: 'Откроется 31 декабря',
    message:
      'Посылка уже у тебя, а её цифровая часть ещё собирается. Сохрани эту страницу и вернись сюда в последний день года.',
    readyFallback:
      'Время пришло. Обнови страницу чуть позже, подарок уже загружается.',
  },
} as const;
