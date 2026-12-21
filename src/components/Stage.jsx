import React, {
  useEffect,
  useRef,
  useState,
  useImperativeHandle,
  forwardRef
} from 'react';
import gsap from 'gsap';
import { animate as motionAnimate, stagger as motionStagger } from 'motion';
import Lenis from 'lenis';
import { BOX_CONFIGS, PORTFOLIO_DATA } from '../data/portfolioData';
import Box3D from './Box3D';
import Claw from './Claw';
import HomeView from '../views/HomeView';
import AboutView from '../views/AboutView';
import SkillsView from '../views/SkillsView';
import ExpView from '../views/ExpView';
import PortView from '../views/PortView';
import ContactView from '../views/ContactView';
import TeamView from '../views/TeamView';

const Stage = forwardRef(function Stage(
  {
    currentBoxIndex,
    setCurrentBoxIndex,
    filters,
    onFilterChange,
    onOpenLightbox,
    onScrollTop
  },
  ref
) {
  const stageRef = useRef(null);
  const clawRef = useRef(null);
  const prRef = useRef(null);
  const boxRefs = useRef([]);

  const [showBack, setShowBack] = useState(false);
  const [boxStatus, setBoxStatus] = useState(() =>
    BOX_CONFIGS.map(() => ({ pile: true, open: false, inside: false, gone: false }))
  );
  const boxStatusRef = useRef(
    BOX_CONFIGS.map(() => ({ pile: true, open: false, inside: false, gone: false }))
  );

  const updateBoxStatus = (updater) => {
    const next = typeof updater === 'function' ? updater(boxStatusRef.current) : updater;
    boxStatusRef.current = next;
    setBoxStatus(next);
  };

  const curRef = useRef(null);
  const busyRef = useRef(false);
  const queueRef = useRef(null);
  const insideRef = useRef(false);
  const initialTimerRef = useRef(null);
  const idleTweenRef = useRef(null);
  const lenisRef = useRef(null);
  const lenisRafRef = useRef(null);
  const GRef = useRef(null);

  const destroyLenis = () => {
    if (lenisRafRef.current) {
      cancelAnimationFrame(lenisRafRef.current);
      lenisRafRef.current = null;
    }
    if (lenisRef.current) {
      lenisRef.current.destroy();
      lenisRef.current = null;
    }
  };

  const initLenis = (inEl) => {
    if (isReducedMotion() || !inEl) return;
    destroyLenis();
    const lenis = new Lenis({
      wrapper: inEl,
      content: inEl,
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      overscroll: false,
      autoRaf: false
    });
    lenisRef.current = lenis;
    const raf = (time) => {
      if (!lenisRef.current) return;
      lenisRef.current.raf(time);
      lenisRafRef.current = requestAnimationFrame(raf);
    };
    lenisRafRef.current = requestAnimationFrame(raf);
  };

  const animatePanelEntrance = (inEl) => {
    if (!inEl || isReducedMotion()) return;
    const children = Array.from(inEl.children);
    if (children.length) {
      motionAnimate(
        children,
        { opacity: [0, 1], y: [14, 0] },
        { delay: motionStagger(0.05), duration: 0.35 }
      );
    }
  };
  const boxDataRef = useRef(
    BOX_CONFIGS.map(() => ({ x: 0, top: 0, h: 0, w: 0 }))
  );

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const wait = (ms) =>
    new Promise((resolve) => setTimeout(resolve, isReducedMotion() ? 0 : ms));

  const TABLET_POS = {
    5: [-1.0, 0, -5, 5, 2.8, -0.01],
    0: [0.0, 0, -5, -4, -1.8, 0.01],
    6: [1.0, 0, -5, -5, -3.0, -0.01],
    1: [-0.5, 1, -5, 5, -2.4, 0.01],
    2: [0.5, 1, -5, -5, 2.2, -0.01],
    3: [-0.5, 2, -5, 5, -2.0, 0.01],
    4: [0.5, 2, -5, -5, 3.0, -0.01]
  };
  const MOBILE_POS = {
    0: [-0.5, 0],
    1: [0.5, 0],
    2: [-0.5, 1],
    3: [0.5, 1],
    4: [-0.5, 2],
    5: [0.5, 2],
    6: [0.0, 3]
  };

  const geo = () => {
    const st = stageRef.current;
    if (!st) return;
    const sw = st.clientWidth;
    const baseStageH = Math.max(560, window.innerHeight - 72 - 48);
    const isMobile = sw < 768;
    const isTablet = sw >= 768 && sw < 1024;
    const bgEl = st.querySelector('.bg');
    const bgBottom = bgEl
      ? bgEl.offsetTop + bgEl.offsetHeight
      : isMobile
        ? 84
        : Math.round(
            Math.min(86, Math.max(42, window.innerHeight * 0.075)) +
              Math.min(178, Math.max(40, sw * 0.106)) * 0.84
          );

    let W, H, D, gapX, gapY, topProj, stepX, rowYs, lastRowBottom;

    if (isMobile) {
      gapX = 24;
      gapY = 24;
      const gridW = Math.max(260, sw - 32);
      W = Math.floor((gridW - gapX) / 2);
      H = Math.round(W * 0.64);
      D = Math.round(W * 0.34);
      topProj = 0;
      stepX = W + gapX;
      const row0Top = bgBottom + 42;
      const rowStepY = H + gapY;
      rowYs = [0, 1, 2, 3].map((r) => row0Top + H / 2 + r * rowStepY);
      lastRowBottom = row0Top + 3 * rowStepY + H;
    } else if (isTablet) {
      gapX = 24;
      gapY = 26;
      const gridW = Math.min(sw * 0.88, 860);
      W = Math.floor((gridW - 2 * gapX) / 3);
      H = Math.round(W * 0.60);
      D = Math.round(W * 0.42);
      topProj = Math.round(D * 0.14);
      stepX = W + gapX;
      const row0Top = bgBottom + 44 + topProj;
      const rowStepY = H + gapY + topProj;
      rowYs = [0, 1, 2].map((r) => row0Top + H / 2 + r * rowStepY);
      lastRowBottom = row0Top + 2 * rowStepY + H;
    } else {
      gapX = Math.round(Math.min(32, Math.max(24, sw * 0.02)));
      gapY = gapX;
      const gridW = Math.min(sw * 0.85, 1400);
      W = Math.floor((gridW - 3 * gapX) / 4);
      H = Math.round(W * 0.58);
      D = Math.round(W * 0.44);
      topProj = Math.round(D * 0.14);
      stepX = W + gapX;
      const row0Top = bgBottom + 46 + topProj;
      const row1Top = row0Top + H + gapY + topProj;
      rowYs = [row0Top + H / 2, row1Top + H / 2];
      lastRowBottom = row1Top + H;
    }

    const neededH = Math.round(lastRowBottom + 66);
    const sh = Math.max(baseStageH, neededH);
    st.style.height = sh + 'px';

    const extraY = Math.max(0, Math.round((sh - neededH) * 0.86));
    if (extraY > 0) {
      rowYs = rowYs.map((y) => y + extraY);
    }

    // Ukuran kardus saat diangkat/dibuka dipertahankan sama persis seperti sebelumnya
    const origW = isMobile
      ? Math.min(110, Math.max(82, Math.min(sw * 0.225, baseStageH * 0.19)))
      : Math.min(245, Math.max(132, Math.min(sw * 0.175, baseStageH * 0.28)));
    const origH = origW * (isMobile ? 0.66 : 0.58);
    const origD = origW * (isMobile ? 0.52 : 0.50);
    let k = isMobile ? 2.8 : 1.95;
    if (origW * k > sw - 16) k = (sw - 16) / origW;
    const liftW = origW * k;
    const liftH = origH * k;
    const liftD = origD * k;

    const idleClawTop = -Math.round(H * 0.35 + 160);
    GRef.current = {
      sw,
      sh,
      viewH: baseStageH,
      W,
      H,
      D,
      k,
      liftW,
      liftH,
      liftD,
      stepX,
      mode: isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop',
      rowYs,
      backY: rowYs[0],
      frontY: rowYs[rowYs.length - 1],
      idleClawTop
    };
  };

  const pilePos = (i) => {
    const G = GRef.current;
    if (G.mode === 'mobile') {
      const [col, row] = MOBILE_POS[i];
      const x = G.sw * 0.5 + col * G.stepX;
      const y = G.rowYs[row];
      const z = 14 + row * 6 + i;
      return { x, y, rx: 0, ry: 0, rz: 0, z };
    }
    if (G.mode === 'tablet') {
      const [col, row, rx, ry, rz, dyH] = TABLET_POS[i];
      const x = G.sw * 0.5 + col * G.stepX;
      const y = G.rowYs[row] + dyH * G.H;
      const z = 14 + row * 10 + Math.round(col + 2);
      return { x, y, rx, ry, rz, z };
    }
    const [col, row, rx, ry, rz, dyH] = BOX_CONFIGS[i].pos;
    const x = G.sw * 0.5 + col * G.stepX;
    const y = G.rowYs[row] + dyH * G.H;
    const z = Math.min(54, Math.max(10, 12 + row * 18 + Math.round(col + 3)));
    return { x, y, rx, ry, rz, z };
  };

  const put = (i, m, dur) => {
    const b = boxDataRef.current[i];
    const G = GRef.current;
    if (!G) return;
    const pp = pilePos(i);
    const lift = m > 0;
    const el = boxRefs.current[i];
    if (!el) return;

    let s = 1;
    let x = m ? G.sw / 2 : pp.x;
    let w = m ? G.liftW : G.W;
    let h = m ? G.liftH : G.H;
    let d = m ? G.liftD : G.D;
    let y = m ? 120 + h / 2 : pp.y;

    if (m === 2) {
      const A = G.sw - (G.sw < 768 ? 16 : 48);
      const B = G.viewH - (G.sw < 768 ? 16 : 32);
      d = Math.min(200, A * 0.15);
      s = 1400 / (1400 + d / 2);
      w = A / s;
      h = B / s;
      y = G.viewH / 2;
    }

    const liftZ = m === 2 ? 85 : 65;
    el.style.setProperty('--dur', dur + 's');
    el.style.setProperty('--W', w + 'px');
    el.style.setProperty('--H', h + 'px');
    el.style.setProperty('--D', d + 'px');
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.zIndex = lift ? liftZ.toString() : pp.z.toString();
    el.style.transform =
      'translate(-50%,-50%) ' +
      (m === 2
        ? 'rotateX(0deg) rotateY(0deg) rotateZ(0deg)'
        : lift
          ? 'rotateX(-7deg) rotateY(-11deg) rotateZ(0deg)'
          : `rotateX(${pp.rx}deg) rotateY(${pp.ry}deg) rotateZ(${pp.rz}deg)`);

    b.x = x;
    b.top = y - h / 2;
    b.h = h;
    b.w = w;
  };

  const claw = (x, top, w, h, dur, open) => {
    const cl = clawRef.current;
    const pr = prRef.current;
    if (!cl || !pr) return;
    cl.style.setProperty('--cd', dur + 's');
    cl.style.left = x + 'px';
    cl.style.top = top - 46 + 'px';
    pr.style.width = w * (open ? 1.3 : 1.06) + 'px';
    pr.style.setProperty('--ph', h * 0.3 + 16 + 'px');
  };

  const zoomIn = async () => {
    const i = curRef.current;
    if (i === null) return;
    insideRef.current = true;
    const st = stageRef.current;
    if (!st) return;
    st.classList.add('in-box');
    st.style.perspectiveOrigin = '50% 50%';

    boxRefs.current.forEach((el, j) => {
      if (!el) return;
      if (j !== i) {
        el.style.setProperty('--dur', '.6s');
        el.classList.add('gone');
      }
    });

    updateBoxStatus((prev) =>
      prev.map((s, idx) =>
        idx === i
          ? { ...s, inside: true, open: true, pile: false, gone: false }
          : { ...s, gone: true }
      )
    );

    const activeEl = boxRefs.current[i];
    if (activeEl) {
      activeEl.classList.add('inside');
      put(i, 2, 0.9);
    }
    const G = GRef.current;
    if (G) {
      claw(G.sw / 2, -260, G.W, G.H, 0.9, false);
    }
    setShowBack(true);
    await wait(900);
  };

  const zoomOut = async () => {
    const i = curRef.current;
    if (i === null) return;
    insideRef.current = false;
    destroyLenis();
    setShowBack(false);
    const st = stageRef.current;
    if (!st) return;
    st.classList.remove('in-box');
    st.style.perspectiveOrigin = '';

    boxRefs.current.forEach((el) => {
      if (!el) return;
      el.style.setProperty('--dur', '.6s');
      el.classList.remove('gone');
    });

    updateBoxStatus((prev) =>
      prev.map((s, idx) =>
        idx === i
          ? { ...s, inside: false }
          : { ...s, gone: false }
      )
    );

    const activeEl = boxRefs.current[i];
    if (activeEl) {
      activeEl.classList.remove('inside');
      put(i, 1, 0.9);
      const b = boxDataRef.current[i];
      claw(b.x, b.top, b.w, b.h, 0.9, false);
    }
    await wait(900);
  };

  const select = async (i) => {
    if (initialTimerRef.current) {
      clearTimeout(initialTimerRef.current);
      initialTimerRef.current = null;
    }
    if (busyRef.current) {
      queueRef.current = i;
      return;
    }
    if (i === curRef.current && i !== null) return;
    busyRef.current = true;
    idleTweenRef.current?.pause();

    if (insideRef.current) {
      await zoomOut();
    }

    if (curRef.current !== null) {
      const prev = curRef.current;
      updateBoxStatus((prevStatuses) =>
        prevStatuses.map((s, idx) => (idx === prev ? { ...s, open: false } : s))
      );
      const o = boxRefs.current[prev];
      if (o) {
        o.classList.remove('open');
      }
      await wait(450);

      updateBoxStatus((prevStatuses) =>
        prevStatuses.map((s, idx) => (idx === prev ? { ...s, pile: true } : s))
      );
      if (o) {
        o.classList.add('pile');
        put(prev, 0, 0.85);
        o.style.zIndex = '60';
        const bPrev = boxDataRef.current[prev];
        claw(bPrev.x, bPrev.top, bPrev.w, bPrev.h, 0.85, false);
      }
      await wait(850);

      if (o) {
        o.style.zIndex = pilePos(prev).z.toString();
        const bPrev = boxDataRef.current[prev];
        claw(bPrev.x, bPrev.top, bPrev.w, bPrev.h, 0.24, true);
      }
      await wait(240);
    }

    if (i === null) {
      curRef.current = null;
      setCurrentBoxIndex(null);
      const G = GRef.current;
      if (G) {
        claw(G.sw / 2, G.idleClawTop, G.W, G.H, 0.75, true);
      }
      await wait(750);
      busyRef.current = false;
      if (!isReducedMotion()) idleTweenRef.current?.play();
      return;
    }

    const t = boxDataRef.current[i];
    curRef.current = i;
    setCurrentBoxIndex(i);

    claw(t.x, t.top - 130, t.w, t.h, 0.75, true);
    await wait(750);

    claw(t.x, t.top, t.w, t.h, 0.56, true);
    await wait(560);

    claw(t.x, t.top, t.w, t.h, 0.24, false);
    await wait(240);

    updateBoxStatus((prevStatuses) =>
      prevStatuses.map((s, idx) => (idx === i ? { ...s, pile: false } : s))
    );
    const targetEl = boxRefs.current[i];
    if (targetEl) {
      targetEl.classList.remove('pile');
      targetEl.style.zIndex = '65';
      put(i, 1, 0.95);
      claw(boxDataRef.current[i].x, boxDataRef.current[i].top, boxDataRef.current[i].w, boxDataRef.current[i].h, 0.95, false);
    }
    await wait(950);

    updateBoxStatus((prevStatuses) =>
      prevStatuses.map((s, idx) => (idx === i ? { ...s, open: true } : s))
    );
    if (targetEl) {
      targetEl.classList.add('open');
      targetEl.style.zIndex = '80';
    }
    await wait(750);
    await zoomIn();

    const inEl = document.getElementById('in-' + BOX_CONFIGS[i].id);
    const h2 = inEl ? inEl.querySelector('h2') : null;
    if (h2) h2.focus({ preventScroll: true });
    initLenis(inEl);
    animatePanelEntrance(inEl);

    busyRef.current = false;
    if (queueRef.current !== null) {
      const q = queueRef.current;
      queueRef.current = null;
      select(q);
    }
  };

  const layout = () => {
    geo();
    const st = stageRef.current;
    if (!st || !GRef.current) return;
    st.style.setProperty('--dur', '0s');

    BOX_CONFIGS.forEach((b, i) => {
      const el = boxRefs.current[i];
      if (!el) return;
      el.style.transition = 'none';
      const isCur = i === curRef.current;
      const isPile = boxStatusRef.current[i]?.pile ?? true;
      put(i, isCur && !isPile ? (insideRef.current ? 2 : 1) : 0, 0);
    });

    const G = GRef.current;
    if (curRef.current === null || (boxStatusRef.current[curRef.current]?.pile ?? true)) {
      claw(G.sw / 2, G.idleClawTop, G.W, G.H, 0, true);
    } else if (insideRef.current) {
      claw(G.sw / 2, G.idleClawTop - 120, G.W, G.H, 0, false);
    } else {
      const b = boxDataRef.current[curRef.current];
      claw(b.x, b.top, b.w, b.h, 0, false);
    }

    requestAnimationFrame(() => {
      BOX_CONFIGS.forEach((b, i) => {
        const el = boxRefs.current[i];
        if (el) el.style.transition = '';
      });
    });
  };

  useImperativeHandle(ref, () => ({
    select: (i) => select(i),
    layout: () => layout()
  }));

  useEffect(() => {
    layout();
    initialTimerRef.current = setTimeout(() => {
      initialTimerRef.current = null;
      select(0);
    }, 500);

    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 120);
    };
    const handleOrientation = () => {
      setTimeout(layout, 200);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientation);

    if (!isReducedMotion() && clawRef.current) {
      idleTweenRef.current = gsap.to(clawRef.current, {
        rotation: 0.6,
        transformOrigin: 'center -200px',
        duration: 2.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        paused: true
      });
    }

    return () => {
      if (initialTimerRef.current) clearTimeout(initialTimerRef.current);
      clearTimeout(resizeTimer);
      destroyLenis();
      idleTweenRef.current?.kill();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientation);
    };
  }, []);

  const renderViewContent = (configId) => {
    switch (configId) {
      case 'home':
        return (
          <HomeView
            onSelectBox={select}
            onSelectMember={(mId) => onFilterChange('ab', mId)}
          />
        );
      case 'about':
        return (
          <AboutView
            selectedMemberId={filters.ab}
            onSelectMember={(mId) => onFilterChange('ab', mId)}
            onSelectProject={(pId) => onFilterChange('pd', pId)}
            onSelectBox={select}
          />
        );
      case 'skills':
        return (
          <SkillsView filters={filters} onFilterChange={onFilterChange} />
        );
      case 'exp':
        return <ExpView filters={filters} onFilterChange={onFilterChange} />;
      case 'port':
        return (
          <PortView
            selectedProjectId={filters.pd}
            onSelectProject={(pId) => onFilterChange('pd', pId)}
            filters={filters}
            onFilterChange={onFilterChange}
            onOpenLightbox={onOpenLightbox}
          />
        );
      case 'contact':
        return <ContactView />;
      case 'team':
        return <TeamView onSelectBox={select} onScrollTop={onScrollTop} />;
      default:
        return null;
    }
  };

  return (
    <main id="stage" ref={stageRef} tabIndex="-1">
      <p className="meta" aria-hidden="true">
        {PORTFOLIO_DATA.team.name.toUpperCase()} · <b>7 KARDUS</b> · 2026
      </p>
      <div className="bg" aria-hidden="true">
        PORTOFOLIO
      </div>
      <div className="pill" aria-hidden="true">
        PILIH KARDUS ↓
      </div>

      <button
        className="btn"
        id="back"
        type="button"
        hidden={!showBack}
        onClick={() => select(null)}
      >
        ← Pilih kardus lain
      </button>

      {BOX_CONFIGS.map((config, index) => (
        <Box3D
          key={config.id}
          config={config}
          index={index}
          status={boxStatus[index]}
          boxRef={(el) => (boxRefs.current[index] = el)}
          onHitClick={(idx) => select(idx)}
        >
          {renderViewContent(config.id)}
        </Box3D>
      ))}

      <Claw clawRef={clawRef} prRef={prRef} />
    </main>
  );
});

export default Stage;
