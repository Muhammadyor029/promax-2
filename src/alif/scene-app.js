let THREE;
import gsap from 'gsap';
import { createQuestCatalog } from './quest-catalog.js';
import { penguinArt, seasonForMonth } from './penguin.js';
import { scenePaths } from './routes.ts';
import { loadCatalogOrder, orderCatalog } from './catalog-order.ts';
window.gsap = gsap;
    import { createPortalLaunch } from './portal-launch.js';
    import { loadPortalLandscape } from './portal-frame.js';
    import { EDU_ITEMS, drawEduCardFrame, openEduGame, closeEduGame, isEduGameOpen } from './edu-engine.js';
    import { t as ct, st } from './senior-content.js';
    import { createAlphabetView } from './alphabet-view.ts';
    import { createMathView } from './math-view.ts';
    import { initLiquidGlassNavbar, setLivingBgRoute, spawnBgPulse } from './living-bg.ts';

    import { getTheme, isDayMode, onThemeChange } from './theme.ts';
    import { initMotionSensor, getMotionParallax } from './motion-sensor.ts';
    import { isLowEndDevice } from './perf.ts';
    window.__alifBoot = 'modules-ok';

    const page = document.body.dataset.scene;
    const currentRoute = page && Object.hasOwn(scenePaths, page) ? page : 'gallery';
    const needs3D = currentRoute === 'gallery' || currentRoute === 'about';
    const isSoftwareGl = needs3D && (() => {
      try {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();
    const lowEnd = isLowEndDevice() || isSoftwareGl;
    document.body.classList.toggle('is-low-end', lowEnd);

    if (needs3D) initMotionSensor();
    const syncDockPill = initLiquidGlassNavbar();

    // ── 1. Media Data & Helpers ───────────────────────────────────────────
    let ITEMS = EDU_ITEMS;
    const catalogReady = loadCatalogOrder(import.meta.env.VITE_VESNA_CATALOG_URL).then(() => {
      ITEMS = orderCatalog(EDU_ITEMS, 'games', (item) => item.id);
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice = () => ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    const getCapDpr = (desktopMax = 1.5) => (
      lowEnd
        ? 1
        : Math.min(window.devicePixelRatio || 1, window.innerWidth >= 1440 ? 1.25 : (isTouchDevice() ? 1.5 : desktopMax))
    );

    function createEduCardCanvas(item, w = 480, h = 270, drawFrame = drawEduCardFrame, active = 0) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      drawFrame(ctx, w, h, item, 0, active);
      return { canvas: c, ctx, w, h };
    }

    function makeLoopDriver(renderer, onFrame) {
      let running = false;
      let rafId = 0;
      let timerId = 0;
      let lastTime = 0;
      let lastDraw = 0;
      const minFrameMs = lowEnd && !isSoftwareGl ? 1000 / 30 : 0;

      function afterDraw(cb) {
        const gl = renderer.getContext();
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (!running) {
              try { gl.deleteSync(sync); } catch {}
              return;
            }
            const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (st === gl.UNSIGNALED) {
              timerId = window.setTimeout(poll, 5);
            } else {
              try { gl.deleteSync(sync); } catch {}
              timerId = window.setTimeout(cb, 80);
            }
          };
          timerId = window.setTimeout(poll, 5);
        } else {
          timerId = window.setTimeout(cb, 80);
        }
      }

      function tick(now) {
        if (!running || document.hidden) return;
        const t = typeof now === 'number' ? now : performance.now();
        if (minFrameMs && lastDraw && t - lastDraw < minFrameMs - 1) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastDraw = t;
        const dt = lastTime ? Math.min((t - lastTime) / 1000, 0.05) : 1 / 60;
        lastTime = t;
        onFrame(dt, t / 1000);
        if (!running) return;
        if (isSoftwareGl) {
          afterDraw(() => tick(performance.now()));
        } else {
          rafId = requestAnimationFrame(tick);
        }
      }

      return {
        start() {
          if (running || document.hidden) return;
          running = true;
          lastTime = performance.now();
          lastDraw = 0;
          rafId = requestAnimationFrame(tick);
        },
        stop() {
          running = false;
          cancelAnimationFrame(rafId);
          clearTimeout(timerId);
        }
      };
    }

    // ── 2. Shared Dock & Router ───────────────────────────────────────────
    const dockEl = document.getElementById('dock');
    const menuBtn = document.getElementById('dock-menu-btn');
    const menuPanel = document.getElementById('dock-menu-panel');
    menuPanel.inert = true;
    menuBtn.setAttribute('aria-controls', menuPanel.id);
    const tabEls = Array.from(dockEl.querySelectorAll('.dock-tab'));
    let dockRevealed = false;
    let menuOpen = false;

    function revealDock(immediate = false) {
      if (dockRevealed) return;
      dockRevealed = true;
      dockEl.style.pointerEvents = 'auto';
      if (immediate || reducedMotion) {
        gsap.set(dockEl, { y: 0, opacity: 1 });
        syncDockPill();
      } else {
        gsap.fromTo(dockEl, { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'expo.out', onComplete: syncDockPill });
      }
      requestAnimationFrame(syncDockPill);
    }

    function setMenuOpen(open) {
      menuOpen = open;
      menuBtn.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuPanel.classList.toggle('is-open', open);
      menuPanel.setAttribute('aria-hidden', String(!open));
      menuPanel.inert = !open;
    }

    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setMenuOpen(!menuOpen);
      if (menuOpen && e.detail === 0) menuPanel.querySelector('#btn-guide-open')?.focus();
    });

    document.addEventListener('pointerdown', (e) => {
      if (menuOpen && !menuPanel.contains(e.target) && !menuBtn.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    function tryWebGLRenderer(options) {
      try {
        return new THREE.WebGLRenderer(options);
      } catch {
        return null;
      }
    }

    function createSimpleView(el, route) {
      const panel = document.createElement('div');
      panel.className = 'scene-fallback';
      const title = document.createElement('h1');
      const actions = document.createElement('div');
      actions.className = 'scene-fallback-actions';

      function useDockLabel(element, key) {
        const label = tabEls.find((tab) => tab.dataset.route === key)?.querySelector('.dock-tab-label');
        if (!label) return;
        element.textContent = label.textContent;
        if (label.dataset.i18n) element.dataset.i18n = label.dataset.i18n;
      }

      if (route === 'gallery') title.textContent = 'VESNA KIDS';
      else useDockLabel(title, route);
      if (route === 'projects') {
        for (const item of ITEMS) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'pill-btn';
          button.textContent = item.title;
          button.addEventListener('click', () => openEduGame(item));
          actions.appendChild(button);
        }
      } else {
        for (const target of ['alphabet', 'math', 'projects']) {
          const link = document.createElement('a');
          link.className = 'pill-btn';
          link.href = scenePaths[target];
          useDockLabel(link, target);
          actions.appendChild(link);
        }
      }

      panel.append(title, actions);
      el.appendChild(panel);
      el.classList.add('is-simple-view');
      return { el, enter() {}, leave() {} };
    }

    const viewBuilders = {};
    let activeViewDriver = null;

    window.addEventListener('alif:gamemodal', () => {
      if (!activeViewDriver) return;
      if (isEduGameOpen()) activeViewDriver.stop();
      else if (!document.hidden) activeViewDriver.start();
    });

    document.addEventListener('visibilitychange', () => {
      if (!activeViewDriver) return;
      if (document.hidden) activeViewDriver.stop();
      else if (!isEduGameOpen()) activeViewDriver.start();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || document.getElementById('lang-pop')?.classList.contains('is-open')) return;
      const ag = document.getElementById('about-guide-panel');
      if (ag && ag.classList.contains('is-open')) return;
      if (menuOpen) {
        setMenuOpen(false);
        menuBtn.focus();
        return;
      }
      if (isEduGameOpen()) {
        closeEduGame();
      }
    });

    function updateDockTabs(route) {
      for (const tab of tabEls) {
        const active = tab.dataset.route === route;
        tab.classList.toggle('is-active', active);
        if (active) tab.setAttribute('aria-current', 'page');
        else tab.removeAttribute('aria-current');
      }
      requestAnimationFrame(syncDockPill);
    }

    // ── 3. View 1: Gallery (Sphere of Videos) ─────────────────────────────
    viewBuilders.gallery = () => {
      const section = document.getElementById('view-gallery');
      const host = document.getElementById('gal-canvas');
      const sideInners = Array.from(section.querySelectorAll('.gal-side-inner'));
      const counterEl = document.getElementById('gal-counter');
      const hintEl = document.getElementById('gal-hint');
      const captionInner = document.getElementById('gal-caption-inner');
      const cursorLabel = document.getElementById('gal-cursor-label');
      const overviewEl = document.getElementById('gal-overview');
      const ovTitle = document.getElementById('ov-title');
      const ovSub = document.getElementById('ov-sub');
      const ovDesc = document.getElementById('ov-desc');
      const ovClose = document.getElementById('ov-close');

      const galleryItems = ITEMS.slice(0, 20);
      const N = galleryItems.length;
      const touch = isTouchDevice();

      const renderer = tryWebGLRenderer({ alpha: true, antialias: !touch && !lowEnd, powerPreference: lowEnd ? 'default' : 'high-performance' });
      if (!renderer) return createSimpleView(section, 'gallery');
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x0c0c0d, 0);
      renderer.setPixelRatio(getCapDpr());
      renderer.setSize(window.innerWidth, window.innerHeight);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
      camera.position.set(0, 0, 12);

      const px = (v) => v * (2 * 12 * Math.tan(Math.PI / 6)) / Math.max(1, window.innerHeight);

      function getLayout() {
        const vw = window.innerWidth;
        const vh = Math.max(1, window.innerHeight);
        const isPhone = vw <= 640;
        const isMid = vw >= 1025 && vw <= 1440;
        const bigScale = vw > 1440 ? Math.min(1.55, Math.min(vw / 1380, vh / 860)) : (isMid ? 0.84 : 1);
        const planeSize = isPhone ? Math.min(84, vw * .216) : Math.round(130 * bigScale);
        const phoneRad = Math.max(90, vw / 2 - 24 - planeSize / 2);
        const radX = isPhone ? phoneRad : Math.round(255 * bigScale);
        const radY = isPhone ? phoneRad : Math.round(255 * bigScale);
        const radZ = isPhone ? phoneRad : Math.round(255 * bigScale);
        const centerScale = planeSize * (120 / 82);
        const circleRadius = isPhone ? Math.min(180, phoneRad) : Math.round(240 * Math.max(1, bigScale * 0.92));
        return { vw, vh, isPhone, planeSize, radX, radY, radZ, centerScale, circleRadius };
      }

      let layout = getLayout();

      // Wordmark canvas plane
      function createWordmarkMesh() {
        const dpr = getCapDpr(1.5);
        const c = document.createElement('canvas');
        const ctx = c.getContext('2d');
        ctx.font = '600 64px "Nunito", ui-sans-serif, sans-serif';
        const text = 'VESNA';
        const m = ctx.measureText(text);
        const w = Math.ceil(m.width + 24);
        const h = 92;
        c.width = w * dpr;
        c.height = h * dpr;
        ctx.scale(dpr, dpr);
        ctx.font = '600 64px "Nunito", ui-sans-serif, sans-serif';
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, w / 2, h / 2 + 2);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;

        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          color: isDayMode() ? 0x0f172a : 0xededeb,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          depthTest: false
        });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        const worldW = px(90);
        mesh.scale.set(worldW, worldW * (h / w), 1);
        mesh.renderOrder = 2;
        return mesh;
      }

      const wordmarkMesh = createWordmarkMesh();
      scene.add(wordmarkMesh);

      const sphereGroup = new THREE.Group();
      scene.add(sphereGroup);

      const planeGeo = new THREE.PlaneGeometry(1, 1);
      let auraProgress = 0;
      const auraCanvas = document.createElement('canvas');
      auraCanvas.width = 384;
      auraCanvas.height = 256;
      const auraCtx = auraCanvas.getContext('2d');
      auraCtx.fillStyle = '#fffcf6';
      auraCtx.beginPath();
      auraCtx.roundRect(64, 66, 256, 124, 16);
      for (const radius of [34, 13]) {
        auraCtx.shadowBlur = radius;
        auraCtx.shadowColor = '#fffaf3';
        auraCtx.fill();
      }
      const glowMap = new THREE.CanvasTexture(auraCanvas);
      glowMap.colorSpace = THREE.SRGBColorSpace;
      const aura = new THREE.Mesh(planeGeo, new THREE.MeshBasicMaterial({
        map: glowMap, transparent: true, opacity: 0, depthWrite: false
      }));
      aura.scale.set(1.5, 256 / 124, 1);
      aura.position.z = -.003;
      aura.visible = false;
      const planes = [];

      function refreshCards() {
        const day = isDayMode();
        wordmarkMesh.material.color.setHex(day ? 0x0f172a : 0xededeb);
        planes.forEach((p) => {
          if (p.card && p.texture) {
            drawEduCardFrame(p.card.ctx, p.card.w, p.card.h, p.item, p.index * 0.55, 0);
            p.texture.needsUpdate = true;
          } else if (p.mat) {
            p.mat.color.setHex(day ? 0xdbeafe : 0x1b1b1d);
          }
        });
      }
      onThemeChange(refreshCards);
      loadPortalLandscape(refreshCards);

      function fibonacciUnit(i, total) {
        const y = i * (2 / total) - 1 + 1 / total;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const angle = Math.PI * (3 - Math.sqrt(5)) * i;
        return new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r);
      }

      for (let i = 0; i < N; i++) {
        const item = galleryItems[i];
        const unit = fibonacciUnit(i, N);
        const mat = new THREE.MeshBasicMaterial({
          color: isDayMode() ? 0xdbeafe : 0x1b1b1d,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const mesh = new THREE.Mesh(planeGeo, mat);
        const state = {
          index: i,
          item,
          mesh,
          mat,
          unit,
          aspect: 2.06,
          texture: null,
          hasFrame: false,
          loadStarted: false,
          sizePx: layout.planeSize,
          baseOpacity: 0,
          localPos: new THREE.Vector3(0, 0, 0),
          fibPos: new THREE.Vector3(unit.x * px(layout.radX), unit.y * px(layout.radY), unit.z * px(layout.radZ)),
          isCircleIntro: i < 10
        };
        mesh.userData.planeState = state;
        sphereGroup.add(mesh);
        planes.push(state);
      }

      // Video management
      let circleLoadedCount = 0;
      const counterObj = { val: 1 };
      let introPhase = reducedMotion ? 'sphere' : 'loading';
      let introStartTime = 0;
      let circleStarted = false;
      let circleSpinFactor = 0;
      let videosStarted = false;
      let lastHemisphereCheck = 0;

      function updateCounterDisplay() {
        const v = Math.max(1, Math.min(100, Math.round(counterObj.val)));
        counterEl.textContent = String(v).padStart(3, '0');
      }

      function startLoadingVideos() {
        if (videosStarted) return;
        videosStarted = true;
        planes.forEach((p, idx) => {
          window.setTimeout(() => {
            if (p.hasFrame) return;
            p.hasFrame = true;
            const texW = window.innerWidth >= 1440 ? 520 : 400;
            const texH = Math.round(texW / p.aspect);
            const card = createEduCardCanvas(p.item, texW, texH);
            p.card = card;
            const tex = new THREE.CanvasTexture(card.canvas);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.generateMipmaps = false;
            p.texture = tex;
            p.mat.map = tex;
            p.mat.color.setHex(0xffffff);
            p.mat.needsUpdate = true;

            if (idx < 10) {
              circleLoadedCount++;
              if (introPhase === 'loading') {
                const target = Math.min(99, Math.round((circleLoadedCount / 10) * 99));
                gsap.to(counterObj, {
                  val: Math.max(counterObj.val, target),
                  duration: 0.35,
                  ease: 'power1.out',
                  onUpdate: updateCounterDisplay
                });
              }
            }
          }, idx * 80);
        });

      }

      // Spin state
      let velX = 0;
      let velY = 0;
      let targetYaw = 0;
      let targetPitch = 0;
      let smoothYaw = 0;
      let smoothPitch = 0;
      let userInteracted = false;
      const idleAxis = new THREE.Vector3(Math.sin(23 * Math.PI / 180), Math.cos(23 * Math.PI / 180), 0).normalize();
      const AXIS_X = new THREE.Vector3(1, 0, 0);
      const AXIS_Y = new THREE.Vector3(0, 1, 0);
      const AXIS_Z = new THREE.Vector3(0, 0, 1);
      const _qYaw = new THREE.Quaternion();
      const _qPitch = new THREE.Quaternion();
      const _qIdle = new THREE.Quaternion();
      const _invGroupQuat = new THREE.Quaternion();
      const depthAxis = new THREE.Vector3();
      const _wp = new THREE.Vector3();
      const _dir = new THREE.Vector3();
      const _localTarget = new THREE.Vector3();

      // Expand & Overview state
      let expandedIndex = null;
      let overviewOpen = false;
      const zoomState = { expand: 0, overview: 0 };

      // Cursor label quickTo
      const labelQuickX = gsap.quickTo(cursorLabel, 'x', { duration: 0.5, ease: 'power3.out' });
      const labelQuickY = gsap.quickTo(cursorLabel, 'y', { duration: 0.5, ease: 'power3.out' });
      let labelVisible = false;

      function setCursorLabelVisible(show, text) {
        if (touch) return;
        if (text) cursorLabel.textContent = text;
        if (show === labelVisible) return;
        labelVisible = show;
        gsap.to(cursorLabel, {
          opacity: show ? 1 : 0,
          scale: show ? 1 : 0.6,
          duration: show ? 0.6 : 0.35,
          ease: 'power4.out'
        });
      }

      // Hover caption
      let hoveredIndex = null;
      let captionText = '';

      function updateCaption(planeState) {
        const nextText = planeState ? `${planeState.item.title}|${planeState.item.category}` : '';
        if (nextText === captionText) return;
        captionText = nextText;

        gsap.killTweensOf(captionInner);
        if (!planeState) {
          gsap.to(captionInner, {
            yPercent: -110,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: () => { captionInner.innerHTML = ''; }
          });
          return;
        }

        const renderNext = () => {
          captionInner.innerHTML = `<span class="gal-cap-title">${planeState.item.title}</span><span class="gal-cap-cat">${planeState.item.category}</span>`;
          gsap.fromTo(captionInner, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' });
        };

        if (captionInner.innerHTML) {
          gsap.to(captionInner, {
            yPercent: -110,
            duration: 0.25,
            ease: 'power2.in',
            onComplete: renderNext
          });
        } else {
          renderNext();
        }
      }

      const launch = createPortalLaunch();
      const topLeft = new THREE.Vector3();
      const bottomRight = new THREE.Vector3();

      function launchZoomed() {
        if (expandedIndex === null || launch.light) return;
        const item = planes[expandedIndex].item;
        launch.start(host, () => {
          closeZoom();
          if (currentRoute === 'gallery' && !isEduGameOpen()) openEduGame(item);
        });
      }

      function positionLight(light, plane) {
        const dx = .5 - .025 / plane.aspect;
        plane.mesh.localToWorld(topLeft.set(-dx,.475,0)).project(camera);
        plane.mesh.localToWorld(bottomRight.set(dx,-.475,0)).project(camera);
        const height = (topLeft.y - bottomRight.y) * layout.vh / 2;
        light.style.left = (1 + topLeft.x) * layout.vw / 2 + 'px';
        light.style.top = (1 - topLeft.y) * layout.vh / 2 + 'px';
        light.style.width = (bottomRight.x - topLeft.x) * layout.vw / 2 + 'px';
        light.style.height = height + 'px';
        light.style.setProperty('--trace-radius', height * .105 / .95 + 'px');
      }

      function openZoom(idx) {
        expandedIndex = idx;
        section.classList.add("card-zoomed");
        overviewOpen = false;
        updateCaption(null);
        hoveredIndex = null;
        planes[idx].mesh.renderOrder = 25;
        planes[idx].mat.depthTest = false;
        gsap.to(zoomState, { expand: 1, duration: 0.8, ease: 'power4.out' });
        gsap.to(hintEl, { opacity: 0, duration: 0.35 });
      }

      function openOverview() {
        if (expandedIndex === null) return;
        launch.cancel();
        overviewOpen = true;
        const item = planes[expandedIndex].item;
        ovTitle.textContent = item.title;
        ovSub.textContent = `${item.category}, ${item.year}`;
        ovDesc.textContent = item.desc;
        overviewEl.classList.add('is-open');
        overviewEl.inert = false;
        overviewEl.setAttribute('aria-hidden', 'false');
        ovPlay.focus({preventScroll:true});

        gsap.to(zoomState, { overview: 1, duration: 0.8, ease: 'power4.out' });
        gsap.killTweensOf(overviewEl);
        gsap.fromTo(overviewEl, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out', delay: 0.12 });
        if (labelVisible) cursorLabel.textContent = 'Yopiş';
      }

      function closeOverview() {
        if (!overviewOpen) return;
        overviewOpen = false;
        overviewEl.classList.remove('is-open');
        overviewEl.inert = true;
        overviewEl.setAttribute('aria-hidden', 'true');
        gsap.to(zoomState, { overview: 0, duration: 0.8, ease: 'power4.out' });
        gsap.killTweensOf(overviewEl);
        gsap.to(overviewEl, { opacity: 0, y: 10, duration: 0.35, ease: 'power2.in' });
        if (labelVisible) cursorLabel.textContent = "Ma'lumot";
      }

      function closeZoom() {
        launch.cancel();
        if (expandedIndex === null) return;
        const prevIdx = expandedIndex;
        section.classList.remove("card-zoomed");
        expandedIndex = null;
        if (overviewOpen) closeOverview();
        setCursorLabelVisible(false);
        gsap.to(zoomState, {
          expand: 0,
          overview: 0,
          duration: 0.8,
          ease: 'power4.out',
          onComplete: () => {
            if (expandedIndex === null && planes[prevIdx]) {
              planes[prevIdx].mesh.renderOrder = 0;
              planes[prevIdx].mat.depthTest = true;
            }
          }
        });
        lastHemisphereCheck = 0;
      }

      const ovPlay = document.getElementById('ov-play');
      ovPlay.addEventListener('click', (e) => {
        e.stopPropagation();
        if (expandedIndex !== null) {
          closeOverview();
          launchZoomed();
        }
      });

      ovClose.addEventListener('click', (e) => {
        e.stopPropagation();
        closeZoom();
      });

      // Pointer & Raycaster
      const raycaster = new THREE.Raycaster();
      const cardMeshes = planes.map(p => p.mesh);
      const pointerNdc = new THREE.Vector2(-99, -99);
      let pointerClientX = window.innerWidth / 2;
      let pointerClientY = window.innerHeight / 2;
      let pointerDirty = false;
      let canHoverCard = false;
      let lastHoverCheck = 0;
      function clearCardHover() {
        canHoverCard = false;
        pointerDirty = false;
        hoveredIndex = null;
        updateCaption(null);
        setCursorLabelVisible(false);
      }
      host.addEventListener('pointerleave', clearCardHover);
      window.addEventListener('blur', clearCardHover);
      let isDragging = false;
      let downX = 0;
      let downY = 0;
      let prevX = 0;
      let prevY = 0;
      let totalPath = 0;
      let pinchDist = 0;

      function updateCursorStyle(hitPlane) {
        if (isDragging) {
          host.style.cursor = 'grabbing';
          return;
        }
        if (hitPlane) {
          host.style.cursor = 'pointer';
          return;
        }
        if (expandedIndex !== null) {
          host.style.cursor = 'default';
          return;
        }
        const dx = pointerClientX - window.innerWidth / 2;
        const dy = pointerClientY - window.innerHeight / 2;
        host.style.cursor = (dx * dx + dy * dy <= 250 * 250) ? 'grab' : 'default';
      }

      function raycastAt(clientX, clientY) {
        if (introPhase !== 'sphere') return null;
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(cardMeshes, false);
        if (!hits.length) return null;
        if (expandedIndex !== null) {
          const zHit = hits.find((h) => h.object.userData.planeState.index === expandedIndex);
          return zHit ? zHit.object.userData.planeState : null;
        }
        return hits[0].object.userData.planeState;
      }

      host.addEventListener('pointerdown', (e) => {
        if (introPhase !== 'sphere') return;
        clearCardHover();
        isDragging = true;
        downX = prevX = e.clientX;
        downY = prevY = e.clientY;
        totalPath = 0;
        pointerClientX = e.clientX;
        pointerClientY = e.clientY;
        if (expandedIndex === null) updateCursorStyle(null);
      });

      window.addEventListener('pointermove', (e) => {
        if (currentRoute !== 'gallery') return;
        pointerClientX = e.clientX;
        pointerClientY = e.clientY;
        canHoverCard = e.pointerType !== 'touch' && host.contains(e.target);
        pointerDirty = canHoverCard;

        if (!touch) {
          labelQuickX(e.clientX + 14);
          labelQuickY(e.clientY + 14);
        }

        if (isDragging && expandedIndex === null && introPhase === 'sphere') {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          totalPath += Math.hypot(dx, dy);
          prevX = e.clientX;
          prevY = e.clientY;
          if (Math.hypot(e.clientX - downX, e.clientY - downY) > 2) {
            userInteracted = true;
            gsap.to(hintEl, { opacity: 0, duration: 0.4 });
          }
          velX += dx * 0.001;
          velY += dy * 0.001;
        } else if (isDragging) {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          totalPath += Math.hypot(dx, dy);
          prevX = e.clientX;
          prevY = e.clientY;
        }
      });

      window.addEventListener('pointerup', (e) => {
        if (!isDragging || currentRoute !== 'gallery') return;
        isDragging = false;
        const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
        const isClick = moved < 6 && totalPath < 10;

        if (isClick && introPhase === 'sphere') {
          const hit = raycastAt(e.clientX, e.clientY);
          if (expandedIndex === null) {
            if (hit) {
              userInteracted = true;
              spawnBgPulse(e.clientX, e.clientY, hit.item?.accent);
              openZoom(hit.index);
              openOverview();
            }
          } else {
            if (launch.light && zoomState.expand < .95) return;
            if (hit && hit.index === expandedIndex) {
              if (overviewOpen) closeOverview();
              else openOverview();
            } else {
              closeZoom();
            }
          }
        }
        canHoverCard = e.pointerType !== 'touch' && host.contains(e.target);
        pointerDirty = canHoverCard;
      });

      window.addEventListener('pointercancel', () => { isDragging = false; });
      host.addEventListener('wheel', (e) => {
        if (introPhase !== 'sphere' || expandedIndex !== null) return;
        e.preventDefault();
        userInteracted = true;
        gsap.to(hintEl, { opacity: 0, duration: 0.4 });
        velX += e.deltaY * 0.0002;
      }, { passive: false });

      host.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      }, { passive: true });

      host.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && introPhase === 'sphere' && expandedIndex === null) {
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const delta = pinchDist - d;
          pinchDist = d;
          userInteracted = true;
          velX += delta * 0.0002;
        }
      }, { passive: true });

      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !isEduGameOpen() && currentRoute === 'gallery' && expandedIndex !== null) {
          closeZoom();
        }
      });

      // Intro orchestration
      let introInitialized = false;

      function runIntro() {
        if (introInitialized) return;
        introInitialized = true;

        if (reducedMotion) {
          introPhase = 'sphere';
          wordmarkMesh.material.opacity = 0;
          wordmarkMesh.visible = false;
          counterEl.style.display = 'none';
          sideInners.forEach((s) => gsap.set(s, { yPercent: 0, transform: 'none' }));
          planes.forEach((p) => {
            p.localPos.copy(p.fibPos);
            p.sizePx = layout.planeSize;
            p.baseOpacity = 1;
          });
          startLoadingVideos();
          revealDock(true);
          return;
        }

        introStartTime = performance.now();
        gsap.to(wordmarkMesh.material, { opacity: 1, duration: 0.6, delay: 0.2, ease: 'power2.out' });
        gsap.fromTo(sideInners, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.5 });
        gsap.fromTo(counterEl, { yPercent: 110 }, { yPercent: 0, duration: 0.75, ease: 'power4.out', delay: 0.5 });

        window.setTimeout(() => {
          startLoadingVideos();
        }, 200);
      }

      function triggerCircleIntro() {
        if (circleStarted) return;
        circleStarted = true;
        introPhase = 'circle';

        gsap.to(counterObj, {
          val: 100,
          duration: 0.25,
          ease: 'power1.out',
          onUpdate: updateCounterDisplay,
          onComplete: () => {
            gsap.to(counterEl, { yPercent: -120, autoAlpha: 0, duration: 0.5, ease: 'power2.in' });
          }
        });

        circleSpinFactor = 1;
        const circleR = px(layout.circleRadius);

        for (let i = 0; i < 10; i++) {
          const p = planes[i];
          const a = -Math.PI / 2 + i * (Math.PI * 2 / 10);
          p.localPos.set(Math.cos(a) * circleR, Math.sin(a) * circleR, 0);
          p.sizePx = 0.01;
          p.baseOpacity = 0;

          gsap.to(p, {
            baseOpacity: 1,
            duration: 1.0,
            ease: 'power3.out',
            delay: i * 0.1
          });
          gsap.to(p, {
            sizePx: 70,
            duration: 1.0,
            ease: 'back.out(1.7)',
            delay: i * 0.1
          });
        }

        // 1.3s later ramp spin up to 7.3x over 1s (power2.in)
        const spinProxy = { mult: 1 };
        gsap.to(spinProxy, {
          mult: 7.3,
          duration: 1.0,
          delay: 1.3,
          ease: 'power2.in',
          onUpdate: () => { circleSpinFactor = spinProxy.mult; }
        });

        // 0.8s after that: fade wordmark, slide out side labels, collapse 10 planes
        const collapseDelay = 1.3 + 1.0 + 0.8;
        gsap.to(wordmarkMesh.material, {
          opacity: 0,
          duration: 0.75,
          delay: collapseDelay,
          ease: 'power2.inOut',
          onComplete: () => { wordmarkMesh.visible = false; }
        });

        gsap.to(sideInners, {
          yPercent: -105,
          duration: 0.65,
          delay: collapseDelay,
          ease: 'power2.inOut'
        });

        for (let i = 0; i < 10; i++) {
          const p = planes[i];
          const zStack = (9 - i) * px(1.5);
          gsap.to(p.localPos, {
            x: 0,
            y: 0,
            z: zStack,
            duration: 1.25,
            delay: collapseDelay + i * 0.05,
            ease: 'power2.inOut'
          });
          gsap.to(p, {
            sizePx: layout.centerScale,
            duration: 1.25,
            delay: collapseDelay + i * 0.05,
            ease: 'power2.inOut'
          });
        }

        // 0.2s after collapse ends -> explode into sphere
        const collapseEnd = collapseDelay + 1.25 + 9 * 0.05;
        const explodeDelay = collapseEnd + 0.2;

        gsap.delayedCall(explodeDelay, () => {
          introPhase = 'explode';
          circleSpinFactor = 0;
          sphereGroup.quaternion.identity();

          for (let i = 0; i < N; i++) {
            const p = planes[i];
            const startPos = p.localPos.clone();
            const endPos = p.fibPos;
            const prog = { t: 0 };

            if (i >= 10) {
              p.sizePx = 0.01;
              p.baseOpacity = 0;
              gsap.to(p, { baseOpacity: 1, duration: 0.9, ease: 'power3.out' });
            }

            gsap.to(p, {
              sizePx: layout.planeSize,
              duration: 1.0,
              ease: 'power3.out'
            });

            gsap.to(prog, {
              t: 1,
              duration: 1.0,
              ease: 'power3.out',
              onUpdate: () => {
                const overshoot = 1 + 0.1 * Math.sin(Math.PI * prog.t);
                p.localPos.lerpVectors(startPos, endPos, prog.t).multiplyScalar(overshoot);
              },
              onComplete: () => {
                p.localPos.copy(p.fibPos);
                if (i === N - 1) {
                  introPhase = 'sphere';
                }
              }
            });
          }

          gsap.fromTo(sideInners, { yPercent: 105 }, { yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 });
          revealDock(false);
          gsap.to(hintEl, { opacity: 1, duration: 0.9, ease: 'expo.out', delay: 0.2 });
        });
      }

      const driver = makeLoopDriver(renderer, (dt, elapsed) => {
        const frameScale = dt * 60;

        if (introPhase === 'loading') {
          const ms = performance.now() - introStartTime;
          if (ms >= 2000 && (circleLoadedCount >= 10 || ms >= 30000)) {
            triggerCircleIntro();
          }
        }

        if (introPhase === 'circle' && circleSpinFactor > 0) {
          const dRot = (0.5 * Math.PI / 180) * circleSpinFactor * frameScale;
          _qYaw.setFromAxisAngle(AXIS_Z, -dRot);
          sphereGroup.quaternion.premultiply(_qYaw).normalize();
        }

        if (introPhase === 'sphere') {
          if (expandedIndex === null) {
            const friction = Math.pow(0.94, frameScale);
            velX *= friction;
            velY *= friction;
            targetYaw += velX * frameScale;
            targetPitch += velY * frameScale;

            const smoothAmt = 1 - Math.pow(1 - 0.11, frameScale);
            const prevSY = smoothYaw;
            const prevSP = smoothPitch;
            smoothYaw += (targetYaw - smoothYaw) * smoothAmt;
            smoothPitch += (targetPitch - smoothPitch) * smoothAmt;

            const dYaw = smoothYaw - prevSY;
            const dPitch = smoothPitch - prevSP;

            if (Math.abs(dYaw) > 1e-7) {
              _qYaw.setFromAxisAngle(AXIS_Y, dYaw);
              sphereGroup.quaternion.premultiply(_qYaw);
            }
            if (Math.abs(dPitch) > 1e-7) {
              _qPitch.setFromAxisAngle(AXIS_X, dPitch);
              sphereGroup.quaternion.premultiply(_qPitch);
            }

            if (!userInteracted && !reducedMotion && hoveredIndex === null) {
              _qIdle.setFromAxisAngle(idleAxis, 0.001 * frameScale);
              sphereGroup.quaternion.premultiply(_qIdle);
            }
            sphereGroup.quaternion.normalize();
          }

          const skipCardAnimation = lowEnd && isDragging;
          const activeEvery = lowEnd ? 120 : 46;
          const ambientEvery = lowEnd ? 320 : 115;
          if (!reducedMotion && !skipCardAnimation && N > 0 && !isEduGameOpen()) {
            const nowMs = performance.now();
            const activeIdx = expandedIndex !== null ? expandedIndex : hoveredIndex;
            if (activeIdx !== null) {
              const ap = planes[activeIdx];
              if (ap && ap.card && ap.texture && (!ap.lastAnimMs || nowMs - ap.lastAnimMs > activeEvery)) {
                ap.lastAnimMs = nowMs;
                drawEduCardFrame(ap.card.ctx, ap.card.w, ap.card.h, ap.item, elapsed * 1.35 + ap.index * 0.7, 1);
                ap.texture.needsUpdate = true;
              }
            }
            if (typeof makeLoopDriver.__galAnimCursor !== 'number') makeLoopDriver.__galAnimCursor = 0;
            let updated = 0;
            for (let step = 0; step < N && updated < 1; step++) {
              const idx = (makeLoopDriver.__galAnimCursor + step) % N;
              if (idx === activeIdx) continue;
              const p = planes[idx];
              if (p && p.hasFrame && p.card && p.texture && (!p.lastAnimMs || nowMs - p.lastAnimMs > ambientEvery)) {
                p.lastAnimMs = nowMs;
                drawEduCardFrame(p.card.ctx, p.card.w, p.card.h, p.item, elapsed * 1.2 + p.index * 0.55, 0);
                p.texture.needsUpdate = true;
                updated++;
              }
            }
            makeLoopDriver.__galAnimCursor = (makeLoopDriver.__galAnimCursor + 1) % N;
          }

          // Batched hover raycast
          if (canHoverCard && !isDragging && (pointerDirty || elapsed - lastHoverCheck > .1)) {
            lastHoverCheck = elapsed;
            pointerDirty = false;
            const hit = raycastAt(pointerClientX, pointerClientY);
            updateCursorStyle(hit);
            if (expandedIndex === null) {
              const hitIdx = hit ? hit.index : null;
              if (hitIdx !== hoveredIndex) {
                hoveredIndex = hitIdx;
                updateCaption(hit);
              }
              setCursorLabelVisible(false);
            } else {
              const overZoomed = hit && hit.index === expandedIndex;
              setCursorLabelVisible(Boolean(overZoomed), overviewOpen ? 'Yopiş' : "Ma'lumot");
            }
          }
        }

        // Update plane transforms and opacities
        _invGroupQuat.copy(sphereGroup.quaternion).invert();
        depthAxis.set(0, 0, 1).applyQuaternion(_invGroupQuat);
        const exp = zoomState.expand;
        const ov = zoomState.overview;
        const target = expandedIndex === null && hoveredIndex !== null ? planes[hoveredIndex].mesh : null;
        if (target && target !== aura.parent) {
          target.add(aura);
          auraProgress = 0;
        }
        const step = reducedMotion ? 1 : dt / 1.12;
        auraProgress = THREE.MathUtils.clamp(auraProgress + (target ? step : -step), 0, 1);
        aura.material.opacity = THREE.MathUtils.smoothstep(auraProgress, 0, 1);
        aura.visible = aura.material.opacity > .004;

        for (let i = 0; i < N; i++) {
          const p = planes[i];
          p.mesh.quaternion.copy(_invGroupQuat);

          if (exp > 0.0001 && expandedIndex !== null) {
            if (i === expandedIndex) {
              const ovLift = Math.min(310, Math.max(240, layout.vh * 0.28));
              const availH = layout.vh - ovLift * ov;
              let targetH = availH * 0.76;
              let targetW = targetH * p.aspect;
              if (targetW > layout.vw - 24) {
                targetW = layout.vw - 24;
                targetH = targetW / p.aspect;
              }
              const currW = THREE.MathUtils.lerp(layout.planeSize, targetW, exp);
              const currH = THREE.MathUtils.lerp(layout.planeSize / p.aspect, targetH, exp);
              p.mesh.scale.set(px(currW), px(currH), 1);

              _localTarget.set(0, px(ovLift * 0.48 * ov), 0);
              sphereGroup.worldToLocal(_localTarget);
              p.mesh.position.lerpVectors(p.localPos, _localTarget, exp);
              p.mat.opacity = 1;
            } else {
              const push = 1 + (1.8 - 1) * exp;
              p.mesh.position.copy(p.localPos).multiplyScalar(push);
              const wPx = p.sizePx;
              p.mesh.scale.set(px(wPx), px(wPx / p.aspect), 1);
              p.mat.opacity = p.baseOpacity * (1 - (1 - 0.1) * exp);
            }
          } else {
            p.mesh.position.copy(p.localPos);
            const emphasis = hoveredIndex === i ? 1 : 0;
            p.lift = reducedMotion ? 0 : THREE.MathUtils.lerp(p.lift || 0, emphasis, 1 - Math.pow(.83, frameScale));
            const wPx = p.sizePx * (1 + .095 * p.lift);
            p.mesh.scale.set(px(wPx), px(wPx / p.aspect), 1);
            const depth = introPhase === 'sphere' ? THREE.MathUtils.smoothstep(p.unit.dot(depthAxis), -.95, .2) : 1;
            p.mat.opacity = p.baseOpacity * (.62 + .38 * Math.max(depth, emphasis));
          }
        }

        const motion = getMotionParallax();
        const camFactor = expandedIndex === null ? 1 : Math.max(0, 1 - zoomState.expand);
        camera.position.x = motion.x * 0.72 * camFactor;
        camera.position.y = -motion.y * 0.48 * camFactor;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        if (launch.light && expandedIndex !== null) positionLight(launch.light, planes[expandedIndex]);
      });

      function onResize() {
        layout = getLayout();
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getCapDpr());
        renderer.setSize(window.innerWidth, window.innerHeight);

        const worldW = px(90);
        const mapImg = wordmarkMesh.material.map?.image;
        if (mapImg) {
          wordmarkMesh.scale.set(worldW, worldW * (mapImg.height / mapImg.width), 1);
        }

        for (let i = 0; i < N; i++) {
          const p = planes[i];
          p.fibPos.set(
            p.unit.x * px(layout.radX),
            p.unit.y * px(layout.radY),
            p.unit.z * px(layout.radZ)
          );
          if (introPhase === 'sphere') {
            p.localPos.copy(p.fibPos);
            p.sizePx = layout.planeSize;
          }
        }
      }

      window.addEventListener('resize', onResize);

      return {
        el: section,
        enter() {
          onResize();
          runIntro();
          activeViewDriver = driver;
          if (!isEduGameOpen()) driver.start();
        },
        leave() {
          closeZoom();
          if (activeViewDriver === driver) activeViewDriver = null;
          driver.stop();
          clearCardHover();
        }
      };
    };

    viewBuilders.projects = () => createQuestCatalog(document.getElementById("view-projects"), ITEMS);

    function createGuideFallback() {
      const el = document.getElementById('view-about');
      const story = el.querySelector('.guide-story');
      function renderStory() {
        const portrait = document.createElement('figure');
        portrait.className = 'guide-qirov';
        portrait.innerHTML = penguinArt(seasonForMonth(new Date().getMonth()));
        const name = document.createElement('figcaption');
        name.textContent = 'Qirov';
        portrait.append(name);
        const fragment = document.createDocumentFragment();
        fragment.append(portrait);
        function section(title, lines) {
          const block = document.createElement('section');
          const heading = document.createElement('h2');
          heading.textContent = title;
          block.append(heading);
          for (const text of lines) {
            const p = document.createElement('p');
            p.textContent = text;
            block.append(p);
          }
          fragment.append(block);
          return block;
        }
        section(st('hero1'), [st('hero2'), st('about')]);
        section(st('sections'), st('sectionsRows').split('|'));
        section(st('chapter1'), [st('chapter1Body'), st('quote1'), st('quote1Note')]);
        section(st('stats'), st('statsRows').split('|'));
        section(ct('math') + ' · ' + ct('logic'), [st('mathBody')]);
        section(st('chapter2'), [st('chapter2Body'), st('quote2'), st('quote2Note')]);
        section(st('signs'), st('signsRows').split('|'));
        const start = section(st('start'), [st('startRows').split('|')[2]]);
        for (const [title, href] of [[ct('nav_letters'), scenePaths.alphabet], [st('startRows').split('|')[1], scenePaths.projects]]) {
          const a = document.createElement('a');
          a.className = 'pill-btn';
          a.href = href;
          a.textContent = title;
          start.append(a);
        }
        story.replaceChildren(fragment);
      }
      return { el, enter() {
        renderStory();
        window.addEventListener('alif:lang', renderStory);
      }, leave() { window.removeEventListener('alif:lang', renderStory); } };
    };


    viewBuilders.about = () => {
      const section = document.getElementById('view-about');
      const host = document.getElementById('about-canvas');
      const scrollHint = document.getElementById('about-scroll-hint');
      if (!THREE) return createGuideFallback();

      const renderer = tryWebGLRenderer({ antialias: !lowEnd, powerPreference: lowEnd ? 'default' : 'high-performance' });
      if (!renderer) return createGuideFallback();
      renderer.setClearColor(isDayMode() ? 0xe4edfa : 0x05070e, 1);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      const getDpr = () => getCapDpr();
      renderer.setPixelRatio(getDpr());
      renderer.setSize(window.innerWidth, window.innerHeight);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(isDayMode() ? 0xe4edfa : 0x05070e);

      const fov = 45;
      const camera = new THREE.PerspectiveCamera(fov, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
      camera.position.set(0, 0, 13);

      // Photorealistic Living 3D Quartz Crystal Backdrop + Multi-Depth Dust inside About scene
      const aboutCrystal = THREE.createCrystalField({
        renderer,
        scale: 1.5,
        shardCount: 14,
        spreadX: 17,
        spreadY: 9.5,
        spreadZ: 5,
        opacity: 0.9,
        includeFlanks: true,
        theme: getTheme()
      });
      aboutCrystal.group.position.set(0, 0, -14);
      scene.add(aboutCrystal.group);

      const portrait = section.querySelector('.guide-qirov-stage');
      portrait.innerHTML = penguinArt(seasonForMonth(new Date().getMonth()));
      section.classList.add('has-guide-track');
      section.querySelector('.guide-story').hidden = true;

      // ── Text Layer at z = -8 ─────────────────────────────────────────
      const textGroup = new THREE.Group();
      scene.add(textGroup);

      const Z_TEXT = -8;
      const distText = 13 - Z_TEXT; // 21
      const visHText = 2 * distText * Math.tan((fov * Math.PI / 180) / 2);
      const px8 = (v) => (v * visHText) / Math.max(1, window.innerHeight);

      function createTextLineMesh(drawFn, wPx, hPx) {
        const dpr = getDpr();
        const c = document.createElement('canvas');
        c.width = Math.max(2, Math.ceil(wPx * dpr));
        c.height = Math.max(2, Math.ceil(hPx * dpr));
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.scale(dpr, dpr);
        drawFn(ctx, wPx, hPx);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.generateMipmaps = false;

        const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 1, depthWrite: false });
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        mesh.scale.set(px8(wPx), px8(hPx), 1);
        return { mesh, mat, tex, wPx, hPx };
      }

      const measureCtx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });

      function wrapLines(text, font, maxWidthPx) {
        measureCtx.font = font;
        const words = text.split(' ');
        const lines = [];
        let curr = '';
        for (const w of words) {
          const test = curr ? curr + ' ' + w : w;
          if (measureCtx.measureText(test).width <= maxWidthPx || !curr) {
            curr = test;
          } else {
            lines.push(curr);
            curr = w;
          }
        }
        if (curr) lines.push(curr);
        return lines;
      }

      let trackBlocks = [];
      let interactiveMeshes = [];

      let headlineMeshes = [];
      let trackLengthPx = 3000;
      let currentTrackPx = 0;
      let targetTrackPx = 0;
      let trackVel = 0;
      let hasScrolledTrack = false;

      function buildTextWorld() {
        while (textGroup.children.length) {
          const ch = textGroup.children[0];
          textGroup.remove(ch);
          if (ch.material?.map) ch.material.map.dispose();
          if (ch.material) ch.material.dispose();
          if (ch.geometry) ch.geometry.dispose();
        }
        trackBlocks = [];
        interactiveMeshes = [];
        headlineMeshes = [];


        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isPhone = vw <= 640;
        const isNarrow = vw <= 1024;
        const day = isDayMode();
        const inkCol = day ? '#0f172a' : '#ededeb';
        const muteCol = day ? '#475569' : '#8a8a88';

        // 1. Headline (full-viewport canvas centred on screen at baseX = 0)
        {
          let hSize = isPhone ? 62 : 75;
          if (isNarrow) {
            measureCtx.font = `300 ${hSize}px "Nunito", ui-serif, serif`;
            const testWords = ['raqamlar', 'öyinlar', 'birinçi', 'qadam.'];
            const widest = Math.max(...testWords.map((w) => measureCtx.measureText(w).width));
            const maxW = vw - 48;
            if (widest > maxW) hSize = Math.floor(hSize * (maxW / widest));
          }
          const tmSize = isNarrow ? 16 : 24;
          const lineStep = hSize * 1.18;
          const subSize = isPhone ? 12 : 14;
          const fontH = `300 ${hSize}px "Nunito", ui-serif, serif`;
          const fontTm = `400 ${tmSize}px "Nunito", ui-sans-serif, sans-serif`;
          const fontSub = `500 ${subSize}px "Nunito", ui-sans-serif, sans-serif`;

          const drawTrackedLine = (ctx, text, cx, cy, tracking) => {
            ctx.font = fontH;
            let total = 0;
            for (let i = 0; i < text.length; i++) {
              total += ctx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
            }
            let x = cx - total / 2;
            ctx.textAlign = 'left';
            for (let i = 0; i < text.length; i++) {
              ctx.fillText(text[i], x, cy);
              x += ctx.measureText(text[i]).width + tracking;
            }
          };

          const measureTrackedLine = (text, font, tracking) => {
            measureCtx.font = font;
            let total = 0;
            for (let i = 0; i < text.length; i++) {
              total += measureCtx.measureText(text[i]).width + (i < text.length - 1 ? tracking : 0);
            }
            return total;
          };

          const tracking = -0.01 * hSize;
          let linesSpec;
          const heroA = st('hero1');
          const heroB = st('hero2');
          if (!isNarrow) {
            linesSpec = [
              { type: 'text', text: heroA },
              { type: 'text', text: heroB },
              { type: 'motion' }
            ];
          } else {
            const maxW = vw - 48;
            const l1 = wrapLines(heroA, fontH, maxW);
            const l2 = wrapLines(heroB, fontH, maxW);
            linesSpec = [...l1.map((t) => ({ type: 'text', text: t })), ...l2.map((t) => ({ type: 'text', text: t }))];
            const wMotionPlus = measureTrackedLine('VESNA', fontH, tracking) + 8 + measureTrackedLine('™', fontTm, 0) + measureTrackedLine(` · ${st('short')}`, fontH, tracking);
            if (wMotionPlus <= maxW) {
              linesSpec.push({ type: 'motion' });
            } else {
              linesSpec.push({ type: 'motionOnly' });
              const l3 = wrapLines(st('short'), fontH, maxW);
              l3.forEach((t) => linesSpec.push({ type: 'text', text: t }));
            }
          }

          const totalTextH = linesSpec.length * lineStep;
          const totalBlockH = totalTextH + 56 + subSize;
          const topY = -totalBlockH / 2 + lineStep / 2;
          const subY = topY + (linesSpec.length - 1) * lineStep + lineStep * 0.45 + 56;

          let nfBounds = { x: 0, y: 0, w: 100, h: 20 };

          const hObj = createTextLineMesh((ctx, w, h) => {
            ctx.fillStyle = inkCol;
            ctx.textBaseline = 'middle';
            const cx = w / 2;
            const cyOff = h / 2;

            linesSpec.forEach((spec, idx) => {
              const ly = cyOff + topY + idx * lineStep;
              if (spec.type === 'text') {
                drawTrackedLine(ctx, spec.text, cx, ly, tracking);
              } else if (spec.type === 'motion' || spec.type === 'motionOnly') {
                const mW = measureTrackedLine('VESNA', fontH, tracking);
                ctx.font = fontTm;
                const tmW = ctx.measureText('™').width;
                const rest = spec.type === 'motion' ? ' sari birinçi qadam.' : '';
                const restW = rest ? measureTrackedLine(rest, fontH, tracking) : 0;
                const fullW = mW + 8 + tmW + restW;
                let sx = cx - fullW / 2;

                ctx.font = fontH;
                ctx.textAlign = 'left';
                for (let i = 0; i < 'Bilim'.length; i++) {
                  ctx.fillText('Bilim'[i], sx, ly);
                  sx += ctx.measureText('Bilim'[i]).width + tracking;
                }
                sx += 8;
                ctx.font = fontTm;
                ctx.fillText('™', sx, ly - 0.2 * hSize);
                sx += tmW;
                if (rest) {
                  ctx.font = fontH;
                  for (let i = 0; i < rest.length; i++) {
                    ctx.fillText(rest[i], sx, ly);
                    sx += ctx.measureText(rest[i]).width + tracking;
                  }
                }
              }
            });

            const prefix = `${st('hero1')} · `;
            const brand = 'Ş · Ç · Ö · Ğ';
            ctx.font = fontSub;
            ctx.textAlign = 'left';
            const pW = ctx.measureText(prefix).width;
            const bW = ctx.measureText(brand).width;
            const sx = cx - (pW + bW) / 2;
            const sy = cyOff + subY;
            ctx.fillStyle = inkCol;
            ctx.fillText(prefix + brand, sx, sy);

            nfBounds = {
              x: sx + pW - w / 2 + bW / 2,
              y: -(sy - h / 2),
              w: bW + 6,
              h: subSize + 10
            };
          }, vw, vh);

          hObj.mesh.position.set(0, 0, Z_TEXT);
          textGroup.add(hObj.mesh);
          headlineMeshes.push({ mesh: hObj.mesh, baseXPx: 0 });

          // Hit area for the alphabet link.
          const nfMat = new THREE.MeshBasicMaterial({ color: day ? 0xe4edfa : 0x0c0c0d, transparent: true, opacity: 0, depthWrite: false });
          const nfMesh = new THREE.Mesh(new THREE.PlaneGeometry(px8(nfBounds.w), px8(nfBounds.h)), nfMat);
          nfMesh.position.set(px8(nfBounds.x), px8(nfBounds.y), Z_TEXT + 0.02);
          nfMesh.renderOrder = 2;
          nfMesh.userData.action = 'alphabet';
          nfMesh.userData.onHover = (over) => {
            gsap.to(nfMat, { opacity: over ? 0.5 : 0, duration: 0.55, ease: 'expo.out' });
          };
          textGroup.add(nfMesh);
          headlineMeshes.push({ mesh: nfMesh, baseXPx: nfBounds.x });
          interactiveMeshes.push(nfMesh);
        }

        // 2. 10 Track Stops
        const maxBlockW = isPhone ? Math.min(vw - 56, 300) : 440;
        const bandGapPx = isPhone ? 64 : 78;
        let cursorX = vw / 2 + (isPhone ? 70 : 200);

        const stops = [
          {
            kind: 'paragraph', side: 'top',
            heading: st('hero1'),
            body: st('about'),
            wrapW: Math.min(320, maxBlockW)
          },
          {
            kind: 'list', side: 'bottom',
            heading: st('sections'),
            rows: st('sectionsRows').split('|')
          },
          {
            kind: 'chapter', side: 'top',
            heading: st('chapter1'),
            numeral: 'I',
            body: st('chapter1Body'),
            wrapW: Math.min(300, maxBlockW)
          },
          {
            kind: 'quote', side: 'bottom',
            quote: st('quote1'),
            note: st('quote1Note'),
            wrapW: Math.min(440, maxBlockW)
          },
          {
            kind: 'stats', side: 'top',
            heading: st('stats'),
            rows: st('statsRows').split('|')
          },
          {
            kind: 'paragraph', side: 'bottom',
            heading: `${ct('math')} · ${ct('logic')}`,
            body: st('mathBody'),
            wrapW: Math.min(320, maxBlockW)
          },
          {
            kind: 'chapter', side: 'top',
            heading: st('chapter2'),
            numeral: 'II',
            body: st('chapter2Body'),
            wrapW: Math.min(300, maxBlockW)
          },
          {
            kind: 'list', side: 'bottom',
            heading: st('signs'),
            rows: st('signsRows').split('|')
          },
          {
            kind: 'quote', side: 'top',
            quote: st('quote2'),
            note: st('quote2Note'),
            wrapW: Math.min(440, maxBlockW)
          },
          {
            kind: 'links', side: 'bottom',
            heading: st('start'),
            rows: [
              { text: `${ct('nav_letters')} →`, action: 'alphabet', color: inkCol },
              { text: `${st('startRows').split('|')[1]} →`, action: 'projects', color: inkCol },
              { text: st('startRows').split('|')[2], action: null, color: muteCol }
            ]
          }
        ];

        const headFont = '500 12px "Nunito", ui-sans-serif, sans-serif';

        for (const stop of stops) {
          // Build lines top-to-bottom in local block px
          const rawLines = [];
          let blockW = 0;

          if (stop.kind === 'paragraph') {
            rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 16 });
            const pFont = '300 22px "Nunito", ui-serif, serif';
            const wrapped = wrapLines(stop.body, pFont, stop.wrapW);
            wrapped.forEach((ln, idx) => {
              rawLines.push({ text: ln, font: pFont, color: inkCol, h: 29, gapAfter: idx < wrapped.length - 1 ? 0 : 0 });
            });
          } else if (stop.kind === 'list') {
            rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
            const lFont = '400 18px "Nunito", ui-serif, serif';
            stop.rows.forEach((r, idx) => {
              rawLines.push({ text: r, font: lFont, color: inkCol, h: 22, gapAfter: idx < stop.rows.length - 1 ? 7 : 0 });
            });
          } else if (stop.kind === 'chapter') {
            rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 12 });
            rawLines.push({ text: stop.numeral, font: '300 72px "Nunito", ui-serif, serif', color: inkCol, h: 74, gapAfter: 12 });
            const cFont = '300 19px "Nunito", ui-serif, serif';
            const wrapped = wrapLines(stop.body, cFont, stop.wrapW);
            wrapped.forEach((ln) => {
              rawLines.push({ text: ln, font: cFont, color: inkCol, h: 26, gapAfter: 0 });
            });
          } else if (stop.kind === 'quote') {
            const qSize = isPhone ? 30 : 40;
            const qFont = `italic 300 ${qSize}px "Nunito", ui-serif, serif`;
            const qStep = Math.round(qSize * 1.12);
            const wrapped = wrapLines(stop.quote, qFont, stop.wrapW);
            wrapped.forEach((ln, idx) => {
              rawLines.push({ text: ln, font: qFont, color: inkCol, h: qStep, gapAfter: idx === wrapped.length - 1 ? 14 : 0 });
            });
            rawLines.push({ text: stop.note, font: headFont, color: muteCol, h: 16, gapAfter: 0 });
          } else if (stop.kind === 'stats') {
            rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
            const sFont = '400 18px "Nunito", ui-sans-serif, sans-serif';
            stop.rows.forEach((r, idx) => {
              rawLines.push({ text: r, font: sFont, color: inkCol, h: 22, gapAfter: idx < stop.rows.length - 1 ? 9 : 0 });
            });
          } else if (stop.kind === 'links') {
            rawLines.push({ text: stop.heading, font: headFont, color: muteCol, h: 16, gapAfter: 14 });
            const kFont = '300 22px "Nunito", ui-serif, serif';
            stop.rows.forEach((r, idx) => {
              rawLines.push({ text: r.text, font: kFont, color: r.color, h: 28, gapAfter: idx < stop.rows.length - 1 ? 8 : 0, action: r.action });
            });
          }

          let totalH = 0;
          rawLines.forEach((l) => {
            measureCtx.font = l.font;
            l.w = Math.ceil(measureCtx.measureText(l.text).width + 8);
            blockW = Math.max(blockW, l.w);
            totalH += l.h + l.gapAfter;
          });

          // Position block vertically
          // top block: bottom at +bandGapPx above centre; bottom block: top at -bandGapPx below centre
          const blockTopYWorldPx = stop.side === 'top' ? (bandGapPx + totalH) : (-bandGapPx);
          let yCursor = blockTopYWorldPx;

          const lineObjects = [];
          for (const l of rawLines) {
            const obj = createTextLineMesh((ctx, w, h) => {
              ctx.font = l.font;
              ctx.fillStyle = l.color;
              ctx.textBaseline = 'middle';
              ctx.fillText(l.text, 2, h / 2);
            }, l.w, l.h);

            const baseCenterXPx = cursorX + l.w / 2;
            const baseCenterYWorld = px8(yCursor - l.h / 2);
            obj.mesh.position.set(px8(baseCenterXPx), baseCenterYWorld, Z_TEXT);
            textGroup.add(obj.mesh);

            if (l.action) {
              obj.mesh.userData.action = l.action;
              obj.mesh.userData.onHover = (over) => {
                gsap.to(obj.mat, { opacity: over ? 0.5 : 1, duration: 0.55, ease: 'expo.out' });
              };
              interactiveMeshes.push(obj.mesh);
            }

            lineObjects.push({
              mesh: obj.mesh,
              baseCenterXPx,
              baseY: baseCenterYWorld,
              halfWWorld: px8(l.w / 2),
              halfHWorld: px8(l.h / 2),
              shift: 0
            });

            yCursor -= (l.h + l.gapAfter);
          }

          // Order lines from inside (nearest centre y = 0) outward
          const orderedLines = stop.side === 'top' ? [...lineObjects].reverse() : [...lineObjects];
          trackBlocks.push({ side: stop.side, lines: orderedLines });

          const adv = Math.max(0.62 * blockW, isPhone ? 150 : 200) + (isPhone ? 60 : 90);
          cursorX += adv;
        }

        const endOfLastBlock = cursorX;
        trackLengthPx = endOfLastBlock + (isPhone ? 140 : 260) + vw / 2;
      }

      const syncTheme = (theme) => {
        const day = theme === 'light';
        const bgHex = day ? 0xe4edfa : 0x05070e;
        scene.background.setHex(bgHex);
        renderer.setClearColor(bgHex, 1);
        aboutCrystal.setTheme(theme);
        buildTextWorld();
      };

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();
      function linkAt(event) {
        const face = portrait.getBoundingClientRect();
        if (event.clientX >= face.left && event.clientX <= face.right && event.clientY >= face.top && event.clientY <= face.bottom) return null;
        const rect = host.getBoundingClientRect();
        pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
        raycaster.setFromCamera(pointer, camera);
        return raycaster.intersectObjects(interactiveMeshes, false)[0]?.object;
      }

      let dragging = null;
      let lastX = 0, lastY = 0, moved = 0;
      let hoveredLink;
      function scrollBy(delta) {
        if (!delta) return;
        targetTrackPx += delta;
        if (!hasScrolledTrack) {
          hasScrolledTrack = true;
          scrollHint.hidden = true;
        }
      }
      host.addEventListener('wheel', event => {
        event.preventDefault();
        const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
        scrollBy(delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? host.clientWidth : 1));
      }, {passive: false});
      host.addEventListener('keydown', event => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        scrollBy(host.clientWidth * .65 * (event.key === 'ArrowRight' ? 1 : -1));
      });
      host.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0) return;
        dragging = event.pointerId;
        lastX = event.clientX;
        lastY = event.clientY;
        moved = trackVel = 0;
        host.setPointerCapture(event.pointerId);
      });
      host.addEventListener('pointermove', event => {
        if (dragging === event.pointerId) {
          const dx = lastX - event.clientX, dy = lastY - event.clientY;
          lastX = event.clientX;
          lastY = event.clientY;
          moved += Math.hypot(dx, dy);
          trackVel = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          if (moved > 5) scrollBy(trackVel);
        } else if (event.pointerType === 'mouse') {
          const next = linkAt(event);
          if (next !== hoveredLink) {
            hoveredLink?.userData.onHover(false);
            next?.userData.onHover(true);
            hoveredLink = next;
          }
          host.style.cursor = next ? 'pointer' : 'grab';
        }
      });
      host.addEventListener('lostpointercapture', () => { dragging = null; });
      host.addEventListener('pointercancel', () => { dragging = null; trackVel = 0; });
      host.addEventListener('pointerup', event => {
        if (event.pointerId !== dragging) return;
        dragging = null;
        if (moved > 5) return;
        trackVel = 0;
        const action = linkAt(event)?.userData.action;
        if (action === 'alphabet' || action === 'projects') location.assign(scenePaths[action]);
      });

      const driver = makeLoopDriver(renderer, (dt, elapsed) => {
        const frameScale = dt * 60;
        const motion = getMotionParallax();
        camera.position.x = motion.x * .55;
        camera.position.y = -motion.y * .36;
        camera.lookAt(0, 0, -1);
        aboutCrystal.update(elapsed, motion.x, motion.y);
        // Track scroll & wrap
        if (dragging === null && !reducedMotion && Math.abs(trackVel) > 0.05) {
          trackVel *= Math.pow(0.95, frameScale);
          targetTrackPx += trackVel * frameScale;
        }
        const trackEase = 1 - Math.pow(1 - 0.12, frameScale);
        currentTrackPx += (targetTrackPx - currentTrackPx) * (reducedMotion ? 1 : trackEase);

        const wrapPx = (rawX) => {
          const L = trackLengthPx;
          return (((rawX + L / 2) % L) + L) % L - L / 2;
        };

        headlineMeshes.forEach((hm) => {
          hm.mesh.position.x = px8(wrapPx(hm.baseXPx - currentTrackPx));
        });

        // Magnetic make-space
        const isPhone = window.innerWidth <= 640;
        const ovalScale = isPhone ? 0.7875 : 1;
        const Rx = 3.4 * ovalScale;
        const Ry = 4.0543 * ovalScale;
        const pad = 0.35;

        for (const block of trackBlocks) {
          let prevShift = 0;
          const lines = block.lines;
          for (let k = 0; k < lines.length; k++) {
            const ln = lines[k];
            const wx = px8(wrapPx(ln.baseCenterXPx - currentTrackPx));
            ln.mesh.position.x = wx;

            const left = wx - ln.halfWWorld;
            const right = wx + ln.halfWWorld;
            const d = (0 >= left && 0 <= right) ? 0 : Math.min(Math.abs(left), Math.abs(right));

            let need = 0;
            if (d < Rx) {
              const h = Ry * Math.sqrt(Math.max(0, 1 - (d / Rx) * (d / Rx))) + pad;
              if (block.side === 'top') {
                const baseBottom = ln.baseY - ln.halfHWorld;
                need = Math.max(0, h - baseBottom);
              } else {
                const baseTop = ln.baseY + ln.halfHWorld;
                need = Math.max(0, baseTop + h);
              }
            }
            if (k > 0) {
              need = Math.max(need, prevShift);
            }
            const factor = Math.max(0.1, 0.14 - 0.012 * k);
            const stepFactor = 1 - Math.pow(1 - factor, frameScale);
            ln.shift += (need - ln.shift) * stepFactor;
            prevShift = ln.shift;

            ln.mesh.position.y = ln.baseY + (block.side === 'top' ? ln.shift : -ln.shift);
          }
        }

        renderer.render(scene, camera);
      });
      function resize() {
        camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getDpr());
        renderer.setSize(window.innerWidth, window.innerHeight);
        buildTextWorld();
      }
      let removeTheme;
      return { el: section,
        enter() {
          removeTheme = onThemeChange(syncTheme);
          window.addEventListener('resize', resize);
          window.addEventListener('alif:lang', buildTextWorld);
          activeViewDriver = driver;
          if (!document.hidden && !isEduGameOpen()) driver.start();
        },
        leave() {
          driver.stop();
          if (activeViewDriver === driver) activeViewDriver = null;
          window.removeEventListener('resize', resize);
          window.removeEventListener('alif:lang', buildTextWorld);
          removeTheme?.();
        }
      };
    };

    // ── 5b. View 3: 28-Letter + ʼ Alphabet Studio ───────────────────────
    viewBuilders.alphabet = () => createAlphabetView();

    // ?? 5c. View 4: Matematika Studio ???????????????????????????????????????
    viewBuilders.math = () => createMathView();

    // ── 6. Boot ───────────────────────────────────────────────────────────
    function redirectLegacyRoute() {
      const route = location.hash.slice(1).toLowerCase();
      if (!Object.hasOwn(scenePaths, route)) return false;
      location.replace(scenePaths[route]);
      return true;
    }

    async function boot() {
      if (currentRoute === 'gallery') {
        if (redirectLegacyRoute()) return;
        window.addEventListener('hashchange', redirectLegacyRoute);
      }
      updateDockTabs(currentRoute);
      setLivingBgRoute(currentRoute);
      revealDock(true);

      const graphics = needs3D ? import('./scene-graphics.js').then(module => { THREE = module; }).catch(() => null) : null;
      const fontsReady = !needs3D ? null : Promise.race([
        Promise.allSettled([
          document.fonts.load('800 24px Nunito'),
          document.fonts.load('600 64px Nunito'),
          document.fonts.load('500 16px Nunito'),
          document.fonts.load('400 18px Nunito'),
          document.fonts.load('300 75px Nunito'),
          document.fonts.load('italic 300 40px Nunito')
        ]),
        new Promise((resolve) => setTimeout(resolve, 1500))
      ]);
      await Promise.all([catalogReady, fontsReady, graphics]);
      const view = currentRoute === 'gallery' && !THREE
        ? createSimpleView(document.getElementById('view-'+currentRoute),currentRoute)
        : viewBuilders[currentRoute]();
      view.el.style.visibility = 'visible';
      view.el.style.opacity = '1';
      view.enter(true);
      if (currentRoute === 'about') {
        import('./qirov-chat.js').then(({ initQirovChat }) => {
          initQirovChat(view.el, EDU_ITEMS, openEduGame);
        }).catch(error => console.error(error));
      }
      document.querySelector('.quest-loading')?.remove();
      window.dispatchEvent(new Event('alif:ready'));
    }

    boot().catch(error => {
      const loader = document.querySelector('.quest-loading');
      if (loader) {
        loader.replaceChildren();
        const retry = document.createElement('a');
        retry.href = location.href;
        retry.textContent = 'O‘yinlarni qayta yuklash';
        retry.style.cssText = 'pointer-events:auto;color:inherit;padding:12px';
        loader.append(retry);
      }
      console.error(error);
    });
