import { useCallback, useMemo, useState } from 'react';
import { AmbientCanvas } from './components/AmbientCanvas';
import { CountdownTeaser } from './components/CountdownTeaser';
import { PasscodeGate } from './components/PasscodeGate';
import { GIFT_CONFIG } from './config/gift';
import { GiftExperience } from './features/gift/GiftExperience';
import { getCountdown } from './lib/time';

function readInitialUnlock(storageKey: string): boolean {
  try {
    return window.localStorage.getItem(storageKey) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const storageKey = useMemo(
    () => `gift-unlocked-${GIFT_CONFIG.accessCodeHash.slice(0, 12)}`,
    [],
  );

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() =>
    readInitialUnlock(storageKey),
  );
  const [isExpired, setIsExpired] = useState<boolean>(
    () => getCountdown(GIFT_CONFIG.unlockDateIso).isExpired,
  );

  const isDevGiftPreview = useMemo(() => {
    if (!import.meta.env.DEV) return false;
    return new URLSearchParams(window.location.search).get('preview') === 'gift';
  }, []);

  const handleUnlock = useCallback(() => {
    try {
      window.localStorage.setItem(storageKey, '1');
    } catch {
      // Ignore storage failures in private browsing modes.
    }
    setIsUnlocked(true);
  }, [storageKey]);

  const handleLock = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage failures in private browsing modes.
    }
    setIsUnlocked(false);
  }, [storageKey]);

  const handleExpire = useCallback(() => {
    setIsExpired(true);
  }, []);

  const showGift = isDevGiftPreview || (GIFT_CONFIG.giftReady && isExpired);

  return (
    <div className="relative flex min-h-dvh flex-col justify-center overflow-x-hidden px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] sm:px-10">
      <AmbientCanvas />
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center justify-center">
        {!isUnlocked && !isDevGiftPreview ? (
          <PasscodeGate onUnlock={handleUnlock} />
        ) : showGift ? (
          <GiftExperience />
        ) : (
          <CountdownTeaser onLock={handleLock} onExpire={handleExpire} />
        )}
      </main>
    </div>
  );
}
