/**
 * Mount point for the December 31 digital gift experience.
 * Build the final gift UI inside src/features/gift/ and set `giftReady: true`
 * in src/config/gift.ts when you are ready to publish it.
 *
 * Tip: During local development you can preview this screen anytime via:
 * http://localhost:5173/?preview=gift
 */
export function GiftExperience() {
  return (
    <section className="animate-fade-up flex w-full max-w-2xl flex-col items-center text-center">
      <h1 className="font-serif text-[clamp(2.75rem,8vw,5.25rem)] leading-[0.96] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
        С Новым годом
      </h1>
      <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[var(--text-muted)]">
        Здесь будет основная часть твоего цифрового подарка.
      </p>
    </section>
  );
}
