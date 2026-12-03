export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

const MS_SECOND = 1000;
const MS_MINUTE = MS_SECOND * 60;
const MS_HOUR = MS_MINUTE * 60;
const MS_DAY = MS_HOUR * 24;

/** Calculates remaining days, hours, minutes, and seconds until targetIso. */
export function getCountdown(
  targetIso: string,
  nowMs: number = Date.now(),
): CountdownParts {
  const targetMs = Date.parse(targetIso);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false };
  }

  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(diff / MS_DAY);
  const hours = Math.floor((diff % MS_DAY) / MS_HOUR);
  const minutes = Math.floor((diff % MS_HOUR) / MS_MINUTE);
  const seconds = Math.floor((diff % MS_MINUTE) / MS_SECOND);

  return { days, hours, minutes, seconds, isExpired: false };
}

/** Returns the Russian plural form for a non-negative integer. */
export function pluralizeRu(
  value: number,
  forms: [string, string, string],
): string {
  const abs = Math.abs(value) % 100;
  const lastDigit = abs % 10;
  if (abs >= 11 && abs <= 19) {
    return forms[2];
  }
  if (lastDigit === 1) {
    return forms[0];
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return forms[1];
  }
  return forms[2];
}
