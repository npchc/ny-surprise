import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  alpha: number;
  warm: boolean;
}

/** Subtle ambient snow/starlight particle canvas respecting reduced-motion settings. */
export function AmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let frameId = 0;
    let lastTime = performance.now();

    const createParticles = (count: number): Particle[] =>
      Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 0.7 + Math.random() * 1.6,
        vy: 9 + Math.random() * 19,
        vx: (Math.random() - 0.5) * 11,
        alpha: 0.08 + Math.random() * 0.25,
        warm: Math.random() > 0.65,
      }));

    const particles = createParticles(width < 640 ? 34 : 56);

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (dt > 0) {
          p.y += p.vy * dt;
          p.x += p.vx * dt;
          if (p.y > height + 6) {
            p.y = -6;
            p.x = Math.random() * width;
          }
          if (p.x < -6) p.x = width + 6;
          if (p.x > width + 6) p.x = -6;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(217, 164, 91, ${p.alpha})`
          : `rgba(242, 239, 233, ${p.alpha})`;
        ctx.fill();
      }
    };

    const stopLoop = () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
    };

    const startLoop = () => {
      if (frameId || motionQuery.matches || document.hidden) {
        return;
      }
      lastTime = performance.now();
      const loop = (now: number) => {
        const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
        lastTime = now;
        drawFrame(dt);
        frameId = window.requestAnimationFrame(loop);
      };
      frameId = window.requestAnimationFrame(loop);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      for (const p of particles) {
        p.x = ((p.x % width) + width) % width;
        p.y = ((p.y % height) + height) % height;
      }

      if (motionQuery.matches) {
        drawFrame(0);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        stopLoop();
        drawFrame(0);
      } else {
        startLoop();
      }
    };

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    if (motionQuery.matches) {
      drawFrame(0);
    } else {
      startLoop();
    }

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
