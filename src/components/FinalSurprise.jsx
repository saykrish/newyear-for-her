import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, RotateCcw, Sparkles } from 'lucide-react';

const FIREWORK_PALETTES = [
  ['#FFF6DF', '#F3C87B', '#D5AF72', '#FFE8B6'],
  ['#FFF3F6', '#F4D7DD', '#E199AE', '#F7C1D0'],
  ['#FFF8E6', '#F9C97E', '#EC9A68', '#FFE4B8'],
  ['#FFF7ED', '#EED39B', '#F4D7DD', '#FFFFFF'],
];

/**
 * Draws a single realistic glowing paper sky lantern / candle rising into the night sky
 * (inspired by real warm amber sky lanterns with flickering flames at the base).
 */
function drawSkyLantern(ctx, lantern, time) {
  const { x, y, width, height, swayPhase, tilt, flickerPhase, depth } = lantern;
  const flicker = 0.88 + 0.12 * Math.sin(time * 0.0085 + flickerPhase) + 0.05 * Math.sin(time * 0.021 + flickerPhase);
  const angle = Math.sin(time * 0.0009 + swayPhase) * tilt;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Soft outer warm halo
  const haloRadius = width * (depth === 'near' ? 2.4 : depth === 'mid' ? 2.0 : 1.7);
  const halo = ctx.createRadialGradient(0, height * 0.15, 1, 0, height * 0.15, haloRadius);
  halo.addColorStop(0, `rgba(255, 198, 112, ${0.42 * flicker})`);
  halo.addColorStop(0.38, `rgba(235, 146, 72, ${0.18 * flicker})`);
  halo.addColorStop(1, 'rgba(235, 146, 72, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, height * 0.15, haloRadius, 0, Math.PI * 2);
  ctx.fill();

  // Distant lanterns render as crisp glowing warm embers
  if (depth === 'far') {
    const core = ctx.createRadialGradient(0, 0, 0.5, 0, 0, width * 0.9);
    core.addColorStop(0, `rgba(255, 240, 195, ${0.92 * flicker})`);
    core.addColorStop(0.55, `rgba(244, 168, 86, ${0.65 * flicker})`);
    core.addColorStop(1, 'rgba(218, 116, 48, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.ellipse(0, 0, width * 0.65, height * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const hw = width / 2;
  const hh = height / 2;
  const botW = hw * 0.72;

  // Tapered translucent paper lantern silhouette
  ctx.beginPath();
  ctx.moveTo(-hw * 0.85, -hh);
  ctx.quadraticCurveTo(0, -hh - height * 0.16, hw * 0.85, -hh);
  ctx.quadraticCurveTo(hw * 1.08, -hh * 0.05, botW, hh);
  ctx.quadraticCurveTo(0, hh + height * 0.12, -botW, hh);
  ctx.quadraticCurveTo(-hw * 1.08, -hh * 0.05, -hw * 0.85, -hh);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(0, hh, 0, -hh);
  bodyGrad.addColorStop(0, `rgba(255, 236, 174, ${0.98 * flicker})`);
  bodyGrad.addColorStop(0.28, `rgba(248, 178, 94, ${0.94 * flicker})`);
  bodyGrad.addColorStop(0.72, `rgba(212, 118, 62, ${0.86 * flicker})`);
  bodyGrad.addColorStop(1, `rgba(148, 68, 42, ${0.78 * flicker})`);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Delicate vertical paper rib lines
  ctx.strokeStyle = 'rgba(130, 56, 32, 0.2)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-hw * 0.28, -hh - 2);
  ctx.quadraticCurveTo(-hw * 0.34, 0, -botW * 0.32, hh + 1);
  ctx.moveTo(hw * 0.28, -hh - 2);
  ctx.quadraticCurveTo(hw * 0.34, 0, botW * 0.32, hh + 1);
  ctx.stroke();

  // Subtle dark wire rim at base opening
  ctx.strokeStyle = 'rgba(84, 34, 22, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, hh, botW, height * 0.09, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner bright candle flame glow right inside the bottom opening
  const flame = ctx.createRadialGradient(0, hh - height * 0.08, 0.5, 0, hh - height * 0.08, hw * 0.75);
  flame.addColorStop(0, 'rgba(255, 255, 240, 0.98)');
  flame.addColorStop(0.45, `rgba(255, 214, 120, ${0.82 * flicker})`);
  flame.addColorStop(1, 'rgba(255, 160, 70, 0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.ellipse(0, hh - height * 0.06, hw * 0.55, height * 0.26, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function SkyLanternsAndFireworksCanvas({ onLaunchReady }) {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const sparksRef = useRef([]);

  const burstAt = useCallback((x, y) => {
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const count = 46 + Math.floor(Math.random() * 24);
    for (let i = 0; i < count; i += 1) {
      const ring = i % 3 === 0 ? 0.62 : 1;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = (1.6 + Math.random() * 2.8) * ring;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.01,
        gravity: 0.036,
        radius: 1.3 + Math.random() * 1.9,
        color: palette[i % palette.length],
        trail: [],
      });
    }
    if (sparksRef.current.length > 420) {
      sparksRef.current.splice(0, sparksRef.current.length - 420);
    }
  }, []);

  const launchRocket = useCallback((targetX, targetY) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    const x = targetX ?? width * (0.14 + Math.random() * 0.72);
    const goalY = targetY ?? height * (0.12 + Math.random() * 0.3);
    rocketsRef.current.push({
      x,
      y: height + 10,
      targetY: goalY,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -(7.8 + Math.random() * 2.2),
      trail: [],
    });
  }, []);

  useEffect(() => {
    if (onLaunchReady) onLaunchReady({ launchRocket, burstAt });
  }, [burstAt, launchRocket, onLaunchReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let stars = [];
    let lanterns = [];
    let lastFirework = performance.now();

    const makeLantern = (depth, randomY = true) => {
      const widthBase =
        depth === 'near' ? 28 + Math.random() * 16 : depth === 'mid' ? 14 + Math.random() * 10 : 5 + Math.random() * 4;
      const aspect = depth === 'far' ? 1.05 : 1.32;
      const speed =
        depth === 'near' ? 0.52 + Math.random() * 0.25 : depth === 'mid' ? 0.32 + Math.random() * 0.16 : 0.16 + Math.random() * 0.1;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * (height + 80) : height + 40 + Math.random() * 90,
        width: widthBase,
        height: widthBase * aspect,
        vy: speed,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: depth === 'near' ? 0.38 : depth === 'mid' ? 0.22 : 0.1,
        tilt: depth === 'near' ? 0.11 : 0.08,
        flickerPhase: Math.random() * Math.PI * 2,
        depth,
      };
    };

    const init = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const starCount = Math.min(115, Math.max(60, Math.floor((width * height) / 10000)));
      stars = Array.from({ length: starCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        r: i % 10 === 0 ? 1.9 : 1.0,
        alpha: 0.2 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      }));

      lanterns = [
        ...Array.from({ length: 28 }, () => makeLantern('far', true)),
        ...Array.from({ length: 14 }, () => makeLantern('mid', true)),
        ...Array.from({ length: 5 }, () => makeLantern('near', true)),
      ];
    };

    const render = (time) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle twinkling night stars
      stars.forEach((s) => {
        const tw = prefersReduced ? 0.8 : 0.5 + 0.5 * Math.sin(time * 0.0018 + s.phase);
        ctx.globalAlpha = s.alpha * tw;
        ctx.fillStyle = '#FFF6E8';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Far lanterns behind fireworks
      lanterns.forEach((l) => {
        if (!prefersReduced) {
          l.y -= l.vy;
          l.x += Math.sin(time * 0.0006 + l.swayPhase) * l.swayAmp;
          if (l.y < -l.height * 2) {
            Object.assign(l, makeLantern(l.depth, false));
          }
        }
        if (l.depth === 'far') drawSkyLantern(ctx, l, time);
      });

      // Fireworks rockets & blooming sparks
      if (!prefersReduced) {
        if (time - lastFirework > 2200 + Math.random() * 1400) {
          launchRocket();
          lastFirework = time;
        }

        rocketsRef.current = rocketsRef.current.filter((r) => {
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();
          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.985;

          if (r.trail.length > 1) {
            const grad = ctx.createLinearGradient(r.x, r.y, r.trail[0].x, r.trail[0].y);
            grad.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
            grad.addColorStop(1, 'rgba(213, 175, 114, 0)');
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            ctx.lineTo(r.x, r.y);
            ctx.stroke();
          }

          if (r.y <= r.targetY || r.vy > -1.2) {
            burstAt(r.x, r.y);
            return false;
          }
          return true;
        });

        sparksRef.current = sparksRef.current.filter((sp) => {
          sp.trail.push({ x: sp.x, y: sp.y });
          if (sp.trail.length > 6) sp.trail.shift();
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.972;
          sp.vy = sp.vy * 0.972 + sp.gravity;
          sp.alpha -= sp.decay;
          if (sp.alpha <= 0) return false;

          if (sp.trail.length > 1) {
            ctx.strokeStyle = sp.color;
            ctx.globalAlpha = sp.alpha * 0.36;
            ctx.lineWidth = sp.radius * 0.85;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(sp.trail[0].x, sp.trail[0].y);
            ctx.lineTo(sp.x, sp.y);
            ctx.stroke();
          }

          ctx.globalAlpha = sp.alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.radius, 0, Math.PI * 2);
          ctx.fill();
          return true;
        });
        ctx.globalAlpha = 1;
      }

      // Mid & near glowing sky lanterns floating above the horizon
      lanterns.forEach((l) => {
        if (l.depth === 'mid' || l.depth === 'near') {
          drawSkyLantern(ctx, l, time);
        }
      });

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    init();
    render(performance.now());

    // Celebratory opening firework salvo
    let t1 = null;
    let t2 = null;
    if (!prefersReduced) {
      t1 = window.setTimeout(() => launchRocket(width * 0.28, height * 0.24), 450);
      t2 = window.setTimeout(() => launchRocket(width * 0.72, height * 0.2), 950);
    }

    const onResize = () => init();
    window.addEventListener('resize', onResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
      window.removeEventListener('resize', onResize);
    };
  }, [burstAt, launchRocket]);

  return <canvas ref={canvasRef} className="lantern-canvas" aria-hidden="true" />;
}

export default function FinalSurprise({ onReliveJourney, onReplay }) {
  const skyApiRef = useRef(null);
  const [wished, setWished] = useState(false);

  const handleReady = useCallback((api) => {
    skyApiRef.current = api;
  }, []);

  const handleSkyTap = useCallback((event) => {
    if (event.target.closest('button')) return;
    if (skyApiRef.current) {
      skyApiRef.current.burstAt(event.clientX, event.clientY);
      setWished(true);
    }
  }, []);

  const handleFireworkSalute = useCallback((event) => {
    event.stopPropagation();
    if (!skyApiRef.current) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    skyApiRef.current.launchRocket(w * 0.24, h * 0.22);
    window.setTimeout(() => skyApiRef.current?.launchRocket(w * 0.76, h * 0.2), 200);
    window.setTimeout(() => skyApiRef.current?.launchRocket(w * 0.5, h * 0.16), 420);
    setWished(true);
  }, []);

  return (
    <motion.section
      className="lantern-ending-stage"
      aria-label="New Year 2027 night sky finale"
      onClick={handleSkyTap}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="lantern-horizon-glow" aria-hidden="true" />
      <SkyLanternsAndFireworksCanvas onLaunchReady={handleReady} />

      {/* Subtle dark center radial scrim so text reads with crystal clarity over glowing lanterns */}
      <div className="lantern-text-scrim" aria-hidden="true" />

      <div className="lantern-ending-content">
        <motion.div
          className="ending-ornament"
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        />

        <motion.p
          className="lantern-year"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          2026 ✦ 2027
        </motion.p>

        <motion.h1
          className="lantern-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
        >
          Happy New Year, My Love.
        </motion.h1>

        <motion.p
          className="lantern-subtext"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        >
          Here’s to the memories we’ve made and the moments still ahead.
        </motion.p>

        <motion.div
          className="lantern-actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <button type="button" className="btn-editorial btn-editorial--gold" onClick={handleFireworkSalute}>
            <Sparkles size={15} strokeWidth={1.75} />
            <span>Light the Sky</span>
          </button>

          <button type="button" className="btn-ghost-light" onClick={onReliveJourney}>
            <BookOpen size={14} strokeWidth={1.75} />
            <span>Relive Our Journey</span>
          </button>

          {onReplay && (
            <button type="button" className="btn-ghost-light" onClick={onReplay}>
              <RotateCcw size={14} strokeWidth={1.75} />
              <span>Replay</span>
            </button>
          )}
        </motion.div>

        <motion.p
          className="lantern-whisper"
          initial={{ opacity: 0 }}
          animate={{ opacity: wished ? 0.55 : 0.78 }}
          transition={{ delay: wished ? 0 : 1.7, duration: 0.8 }}
        >
          {wished ? 'Make a wish under the lanterns.' : 'Tap anywhere in the sky to burst fireworks ✦'}
        </motion.p>
      </div>
    </motion.section>
  );
}
