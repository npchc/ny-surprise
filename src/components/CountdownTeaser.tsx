import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import { GIFT_CONFIG } from '../config/gift';
import { CountdownParts, getCountdown, pluralizeRu } from '../lib/time';

interface CountdownTeaserProps {
  onLock: () => void;
  onExpire?: () => void;
}

/** Stage 0 teaser screen showing a live countdown until December 31. */
export function CountdownTeaser({ onLock, onExpire }: CountdownTeaserProps) {
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdown(GIFT_CONFIG.unlockDateIso),
  );

  useEffect(() => {
    let timerId: number | undefined;
    let expiredNotified = false;

    const tick = () => {
      const next = getCountdown(GIFT_CONFIG.unlockDateIso);
      setCountdown(next);
      if (next.isExpired) {
        if (timerId !== undefined) {
          window.clearInterval(timerId);
          timerId = undefined;
        }
        if (!expiredNotified && onExpire) {
          expiredNotified = true;
          onExpire();
        }
      }
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        tick();
      }
    };

    tick();
    if (!getCountdown(GIFT_CONFIG.unlockDateIso).isExpired) {
      timerId = window.setInterval(tick, 1000);
      document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
      if (timerId !== undefined) {
        window.clearInterval(timerId);
      }
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [onExpire]);

  const units: Array<{
    id: 'days' | 'hours' | 'minutes' | 'seconds';
    value: number;
    label: string;
  }> = [
    {
      id: 'days',
      value: countdown.days,
      label: pluralizeRu(countdown.days, ['день', 'дня', 'дней']),
    },
    {
      id: 'hours',
      value: countdown.hours,
      label: pluralizeRu(countdown.hours, ['час', 'часа', 'часов']),
    },
    {
      id: 'minutes',
      value: countdown.minutes,
      label: pluralizeRu(countdown.minutes, ['минута', 'минуты', 'минут']),
    },
    {
      id: 'seconds',
      value: countdown.seconds,
      label: pluralizeRu(countdown.seconds, ['секунда', 'секунды', 'секунд']),
    },
  ];

  return (
    <section className="animate-fade-up flex w-full max-w-2xl flex-col items-center text-center">
      <h1 className="font-serif text-[clamp(2.75rem,8vw,5.25rem)] leading-[0.96] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
        {GIFT_CONFIG.teaser.title}
      </h1>

      <p className="mt-4 text-sm font-normal text-[var(--text-muted)]">
        {GIFT_CONFIG.unlockDateLabel}
      </p>

      {countdown.isExpired ? (
        <p className="mt-10 max-w-[44ch] border-y border-[var(--border-hairline)] py-7 text-base leading-relaxed text-[var(--accent)]">
          {GIFT_CONFIG.teaser.readyFallback}
        </p>
      ) : (
        <div className="mt-10 grid w-full grid-cols-4 divide-x divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] py-6 sm:py-8">
          {units.map((unit) => (
            <div key={unit.id} className="flex flex-col items-center justify-center px-1 sm:px-4">
              <span className="font-serif text-4xl leading-none font-medium tracking-tight text-[var(--text-primary)] tabular-nums sm:text-6xl lg:text-7xl">
                {String(unit.value).padStart(2, '0')}
              </span>
              <span className="mt-2.5 text-sm font-normal text-[var(--text-muted)]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      )}

      <p className="mt-8 max-w-[46ch] text-base leading-relaxed text-[var(--text-muted)]">
        {GIFT_CONFIG.teaser.message}
      </p>

      <button
        type="button"
        onClick={onLock}
        className="mt-10 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm text-[var(--text-muted)] transition-[color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.6} />
        <span>Выйти</span>
      </button>
    </section>
  );
}
