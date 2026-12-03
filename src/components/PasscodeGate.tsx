import { FormEvent, useRef, useState } from 'react';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import { GIFT_CONFIG } from '../config/gift';
import { verifyAccessCode } from '../lib/crypto';

interface PasscodeGateProps {
  onUnlock: () => void;
}

/** Passcode entry screen verifying the secret word against a SHA-256 hash. */
export function PasscodeGate({ onUnlock }: PasscodeGateProps) {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const triggerShake = () => {
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isChecking) return;

    setIsChecking(true);
    setError('');

    try {
      const ok = await verifyAccessCode(code, GIFT_CONFIG.accessCodeHash);
      if (ok) {
        onUnlock();
        return;
      }
      setError(GIFT_CONFIG.gate.errorMessage);
      triggerShake();
      inputRef.current?.focus();
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <section className="animate-fade-up flex w-full max-w-2xl flex-col items-center text-center">
      <h1 className="font-serif text-[clamp(2.75rem,8vw,5.25rem)] leading-[0.96] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
        {GIFT_CONFIG.gate.title}
      </h1>

      <p className="mt-4 max-w-[42ch] text-base leading-relaxed text-[var(--text-muted)]">
        {GIFT_CONFIG.gate.subtitle}
      </p>

      <form
        onSubmit={handleSubmit}
        onAnimationEnd={() => setIsShaking(false)}
        className={`mt-10 w-full max-w-sm space-y-4 ${isShaking ? 'animate-shake' : ''}`}
        noValidate
      >
        <div className="relative">
          <input
            ref={inputRef}
            type={showCode ? 'text' : 'password'}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError('');
            }}
            placeholder={GIFT_CONFIG.gate.placeholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            aria-label={GIFT_CONFIG.gate.title}
            aria-invalid={Boolean(error)}
            className={`w-full rounded-2xl border bg-[var(--bg-surface)] py-3.5 pr-12 pl-4 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 transition-[border-color,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none ${
              error
                ? 'border-[var(--error)]/70 focus:border-[var(--error)]'
                : 'border-[var(--border-hairline)] focus:border-[var(--accent)]/70'
            }`}
          />
          <button
            type="button"
            onClick={() => setShowCode((prev) => !prev)}
            aria-label={showCode ? 'Скрыть кодовое слово' : 'Показать кодовое слово'}
            className="absolute inset-y-0 right-1.5 flex w-10 cursor-pointer items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors duration-200 hover:text-[var(--text-primary)]"
          >
            {showCode ? (
              <EyeOff className="h-4 w-4" strokeWidth={1.7} />
            ) : (
              <Eye className="h-4 w-4" strokeWidth={1.7} />
            )}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="text-center text-sm font-normal text-[var(--error)]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isChecking || code.trim().length === 0}
          className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[var(--accent)] px-5 py-3.5 text-base font-medium text-[#0b1110] transition-[background-color,transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[var(--accent-hover)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isChecking ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <span>{GIFT_CONFIG.gate.buttonLabel}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                strokeWidth={1.8}
              />
            </>
          )}
        </button>
      </form>
    </section>
  );
}
