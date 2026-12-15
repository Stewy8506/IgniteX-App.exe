import type { SlideDef } from './types';

export const slidesPart1: SlideDef[] = [
  // SLIDE 0: HERO
  {
    id: 'intro',
    actIndex: 0,
    actLabel: 'INTRO',
    title: 'IgniteX // app.exe',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide hero-canvas">
          <div class="hero-center">
            <div class="hero-floating-pill">Anuvab Das · Ex-Volvo SWE</div>
            <h1 class="hero-wordmark">app<span style="color:var(--ink);">.</span><span class="hl-yellow" style="padding:0 16px; border:3px solid var(--ink); box-shadow:6px 6px 0 var(--ink); border-radius:20px;">exe</span></h1>
          </div>

          <div class="hero-footer">
            <div style="max-width:480px;" data-step="1">
              <div style="font-family:var(--font-display); font-size:1.45rem; font-weight:700; line-height:1.25;">
                How apps work, how Uber survives a crowd, then we build.
              </div>
              <div class="mono small muted mt-sm">App Lead · IgniteX &nbsp;↓</div>
            </div>

            <div class="card card-yellow" data-step="2" style="min-width:340px; padding:16px 20px;">
              <div class="mono small" style="font-weight:700; margin-bottom:10px;">AGENDA</div>
              <div class="col" style="gap:6px; font-family:var(--font-display); font-weight:700; font-size:0.98rem;">
                <div><span class="mono">01</span> &nbsp;How apps work</div>
                <div class="muted"><span class="mono">02</span> &nbsp;Inside Uber</div>
                <div class="muted"><span class="mono">03</span> &nbsp;Build a timer</div>
                <div class="muted"><span class="mono">04</span> &nbsp;Build with AI</div>
              </div>
            </div>
          </div>
        </div>
      `;
    },
  },

  // SLIDE 1: WHAT AN APP IS (PDF Slide 2 + Real Brand Logos)
  {
    id: 'what-is-an-app',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'What an app is',
    steps: 5,
    notes: '',
    render() {
      const items = [
        {
          step: 1,
          icon: '🍔',
          problem: "I'm hungry and don't want to cook.",
          apps: [
            { name: 'Zomato', logo: '/logos/zomato.svg' },
            { name: 'Swiggy', logo: '/logos/swiggy.svg' },
          ],
        },
        {
          step: 2,
          icon: '📍',
          problem: "I don't know how to get there.",
          apps: [{ name: 'Google Maps', logo: '/logos/googlemaps.svg' }],
        },
        {
          step: 3,
          icon: '💬',
          problem: 'I want to talk to my friends.',
          apps: [
            { name: 'WhatsApp', logo: '/logos/whatsapp.svg' },
            { name: 'Instagram', logo: '/logos/instagram.svg' },
          ],
        },
        {
          step: 4,
          icon: '💳',
          problem: 'I need to pay without cash.',
          apps: [
            { name: 'Google Pay', logo: '/logos/googlepay.svg' },
            { name: 'PhonePe', logo: '/logos/phonepe.svg' },
          ],
        },
      ];

      return `
        <div class="slide" style="gap:24px;">
          <div class="slide-head">
            <div>
              <div class="kicker">WHAT AN APP IS</div>
              <h2 class="title" style="font-size:clamp(2.3rem, 4vw, 3.7rem);">
                An app solves <span class="hl-yellow">one problem</span> really well.
              </h2>
            </div>
          </div>

          <div class="grid-4" style="gap:18px;">
            ${items
              .map(
                (item) => `
              <div class="card col" data-step="${item.step}" style="justify-content:space-between; min-height:230px;">
                <div>
                  <div style="font-size:1.75rem; margin-bottom:10px;">${item.icon}</div>
                  <div style="font-family:var(--font-display); font-size:1.3rem; font-weight:700; line-height:1.22;">
                    ${item.problem}
                  </div>
                </div>
                <div class="app-logo-row">
                  ${item.apps
                    .map(
                      (a) =>
                        `<div class="app-logo-tile">
                          <img src="${a.logo}" alt="${a.name}" class="app-logo-img" />
                          <span class="app-logo-name">${a.name}</span>
                        </div>`
                    )
                    .join('')}
                </div>
              </div>`
              )
              .join('')}
          </div>

          <div class="card card-blue" data-step="5" style="padding:16px 24px; text-align:center;">
            <span style="font-family:var(--font-display); font-size:1.22rem; font-weight:700;">
              The screen you tap is the small part. Most of the work happens on computers you never see.
            </span>
          </div>
        </div>
      `;
    },
  },

  // SLIDE 2: NATIVE VS CROSS-PLATFORM (Multi-Feature Compounding Drift Simulator)
  {
    id: 'three-kinds-of-apps',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Native vs. cross-platform.',
    steps: 3,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">NATIVE VS CROSS-PLATFORM</div>
              <h2 class="title">Native vs. <span class="hl-yellow">cross-platform</span>.</h2>
            </div>
            <div class="row">
              <button id="s2-ship-btn" class="btn btn-yellow">🚀 Ship Feature (0/5)</button>
              <button id="s2-reset-btn" class="btn">↺ Reset</button>
            </div>
          </div>

          <!-- 2-Column Trade-Off Strip aligned with the 50/50 Canvas below -->
          <div class="grid-2" style="gap:16px;">
            <div class="card" data-step="1" style="padding:14px 18px;">
              <div class="between"><strong style="font-family:var(--font-display); font-size:1.15rem;">Native</strong><span class="badge rose">build it twice</span></div>
              <div class="small muted mt-sm">Kotlin (Android) + Swift (iPhone). <strong>Fastest</strong>, full phone access.</div>
            </div>
            <div class="card card-yellow" data-step="2" style="padding:14px 18px;">
              <div class="between"><strong style="font-family:var(--font-display); font-size:1.15rem;">Cross-platform</strong><span class="badge ink">WE'RE HERE</span></div>
              <div class="small mt-sm" style="color:var(--ink-soft);">React Native, Flutter. <strong>One codebase</strong>, close to native, almost full access.</div>
            </div>
          </div>

          <!-- Live Interactive Visual: Compounding Native Drift vs Cross-Platform Lockstep -->
          <canvas id="s2-canvas" class="sim-canvas" style="height:300px;"></canvas>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s2-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const FEATURES = [
        { label: 'Dark Mode', color: '#F7C948', snag: 'Gradle sync...' },
        { label: 'UPI Pay', color: '#1BA89B', snag: 'XML drift...' },
        { label: 'Live Map', color: '#8FA8FF', snag: 'SDK 34 bug...' },
        { label: 'Push Alerts', color: '#F05D9B', snag: 'ProGuard fix...' },
        { label: 'Group Chat', color: '#FF9F68', snag: 'Fragment crash...' },
      ];

      type InFlight = { idx: number; tick: number; duration: number };
      type PipeState = { shipped: number[]; queue: number[]; active: InFlight | null };

      const makePipe = (): PipeState => ({ shipped: [], queue: [], active: null });

      let totalQueued = 0;
      let cross = makePipe();
      let ios = makePipe();
      let android = makePipe();
      let rafId = 0;

      // Compounding durations: Cross stays flat, iOS slows slightly, Android compounds hard
      const CROSS_DUR = [32, 32, 32, 32, 32];
      const IOS_DUR = [52, 60, 68, 76, 84];
      const ANDROID_DUR = [80, 128, 260, 360, 460];

      const updateBtn = () => {
        const btn = document.getElementById('s2-ship-btn');
        if (!btn) return;
        btn.textContent = totalQueued >= FEATURES.length ? `✓ All 5 Queued (5/5)` : `🚀 Ship Feature (${totalQueued}/5)`;
      };

      const enqueueFeature = () => {
        if (totalQueued >= FEATURES.length) return;
        const idx = totalQueued;
        totalQueued += 1;
        cross.queue.push(idx);
        ios.queue.push(idx);
        android.queue.push(idx);
        updateBtn();
      };

      const resetAll = () => {
        totalQueued = 0;
        cross = makePipe();
        ios = makePipe();
        android = makePipe();
        updateBtn();
      };

      document.getElementById('s2-ship-btn')?.addEventListener('click', enqueueFeature);
      document.getElementById('s2-reset-btn')?.addEventListener('click', resetAll);
      (this as unknown as { _ship?: () => void })._ship = () => {
        if (totalQueued === 0) enqueueFeature();
      };

      const stepPipe = (p: PipeState, durs: number[]) => {
        if (!p.active && p.queue.length > 0) {
          const nextIdx = p.queue.shift()!;
          p.active = { idx: nextIdx, tick: 0, duration: durs[nextIdx] ?? 120 };
        }
        if (p.active) {
          p.active.tick += 1;
          if (p.active.tick >= p.active.duration) {
            p.shipped.push(p.active.idx);
            p.active = null;
          }
        }
      };

      const drawPhone = (
        x: number,
        y: number,
        label: string,
        shipped: number[],
        status: string,
        statusBg: string
      ) => {
        const pw = 104;
        const ph = 132;
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, pw, ph, 14);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, pw, ph, 14);
        ctx.fill();
        ctx.stroke();

        // Phone header
        ctx.fillStyle = '#141413';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + pw / 2, y + 14);

        // 5 stacked feature slots inside phone screen
        const sx = x + 8;
        const sw = pw - 16;
        for (let i = 0; i < FEATURES.length; i += 1) {
          const sy = y + 20 + i * 17;
          const isShipped = shipped.includes(i);
          if (isShipped) {
            ctx.fillStyle = FEATURES[i].color;
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(sx, sy, sw, 14, 4);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#141413';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.fillText(`v${i + 1} ${FEATURES[i].label}`, x + pw / 2, sy + 10);
          } else {
            ctx.fillStyle = '#F4EFE6';
            ctx.strokeStyle = 'rgba(20,20,19,0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(sx, sy, sw, 14, 4);
            ctx.fill();
            ctx.stroke();
          }
        }

        // Status pill at bottom
        ctx.fillStyle = statusBg;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x + 8, y + ph - 22, pw - 16, 16, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.fillText(status, x + pw / 2, y + ph - 11);
        ctx.textAlign = 'left';
      };

      const drawBox = (x: number, y: number, bw: number, txt: string, bg: string, backlog: number) => {
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, 36, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(txt, x + bw / 2, y + 22);

        if (backlog > 0) {
          const tag = `+${backlog} QUEUED`;
          ctx.fillStyle = '#F05D9B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(x + bw - 74, y - 11, 70, 17, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText(tag, x + bw - 39, y + 0.5);
        }
        ctx.textAlign = 'left';
      };

      const draw = () => {
        stepPipe(cross, CROSS_DUR);
        stepPipe(ios, IOS_DUR);
        stepPipe(android, ANDROID_DUR);

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const mid = w / 2;
        ctx.clearRect(0, 0, w, h);

        // Divider
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(mid, 16);
        ctx.lineTo(mid, h - 16);
        ctx.stroke();
        ctx.setLineDash([]);

        const lw = mid - 48;
        const py = 152;
        const pw = 104;

        // ===== LEFT: NATIVE =====
        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.fillText('NATIVE · slowdowns compound every release', 24, 28);

        drawBox(24, 46, lw / 2 - 8, 'Swift (iOS)', '#FDEBF3', ios.queue.length);
        drawBox(24 + lw / 2 + 8, 46, lw / 2 - 8, 'Kotlin (Android)', '#FEF6D8', android.queue.length);

        const p1x = 24 + (lw / 2 - 8) / 2 - pw / 2;
        const p2x = 24 + lw / 2 + 8 + (lw / 2 - 8) / 2 - pw / 2;

        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1x + pw / 2, 82);
        ctx.lineTo(p1x + pw / 2, py);
        ctx.moveTo(p2x + pw / 2, 82);
        ctx.lineTo(p2x + pw / 2, py);
        ctx.stroke();

        // iOS in-flight dot
        if (ios.active) {
          const p = ios.active.tick / ios.active.duration;
          const yPos = 82 + p * (py - 82);
          ctx.fillStyle = FEATURES[ios.active.idx].color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p1x + pw / 2, yPos, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Android in-flight dot + compounding snag label
        if (android.active) {
          const p = android.active.tick / android.active.duration;
          const eased = p > 0.35 && p < 0.72 ? 0.35 + (p - 0.35) * 0.45 : p;
          const yPos = 82 + Math.min(1, eased) * (py - 82);
          const isStuck = p > 0.35 && p < 0.72;
          ctx.fillStyle = isStuck ? '#F05D9B' : FEATURES[android.active.idx].color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p2x + pw / 2, yPos, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (isStuck) {
            ctx.fillStyle = '#d6286e';
            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            ctx.fillText(FEATURES[android.active.idx].snag, p2x + pw / 2 + 12, yPos + 3);
          }
        }

        const iosCount = ios.shipped.length;
        const andCount = android.shipped.length;
        const drift = Math.max(0, iosCount - andCount);

        drawPhone(
          p1x,
          py,
          'iPhone',
          ios.shipped,
          ios.active ? `v${iosCount}/5 · BUILD` : iosCount > 0 ? `v${iosCount}/5 · LIVE ✓` : 'READY',
          ios.active ? '#FEF6D8' : '#E3F7F4'
        );
        drawPhone(
          p2x,
          py,
          'Android',
          android.shipped,
          drift > 0
            ? `v${andCount}/5 · -${drift} BEHIND`
            : android.active
              ? `v${andCount}/5 · LAGGING`
              : andCount > 0
                ? `v${andCount}/5 · LIVE ✓`
                : 'READY',
          drift > 0 || android.active ? '#FDEBF3' : '#E3F7F4'
        );

        // ===== RIGHT: CROSS-PLATFORM =====
        const rx = mid + 24;
        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.fillText('CROSS-PLATFORM · both phones stay in lockstep', rx, 28);

        drawBox(rx + 40, 46, lw - 80, '1× React Native Codebase', '#E3F7F4', cross.queue.length);

        const hubX = rx + lw / 2;
        const hubY = 114;
        const rp1 = rx + lw * 0.25 - pw / 2;
        const rp2 = rx + lw * 0.75 - pw / 2;

        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(hubX, 82);
        ctx.lineTo(hubX, hubY);
        ctx.lineTo(rp1 + pw / 2, hubY);
        ctx.lineTo(rp1 + pw / 2, py);
        ctx.moveTo(hubX, hubY);
        ctx.lineTo(rp2 + pw / 2, hubY);
        ctx.lineTo(rp2 + pw / 2, py);
        ctx.stroke();

        if (cross.active) {
          const p = cross.active.tick / cross.active.duration;
          ctx.fillStyle = FEATURES[cross.active.idx].color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          if (p < 0.45) {
            ctx.beginPath();
            ctx.arc(hubX, 82 + (p / 0.45) * (hubY - 82), 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            const sub = (p - 0.45) / 0.55;
            const yPos = hubY + sub * (py - hubY);
            [rp1 + pw / 2, rp2 + pw / 2].forEach((px) => {
              ctx.beginPath();
              ctx.arc(px, yPos, 7, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            });
          }
        }

        const cCount = cross.shipped.length;
        const cStatus = cross.active ? `v${cCount}/5 · SYNCING` : cCount > 0 ? `v${cCount}/5 · IN SYNC ✓` : 'READY';
        drawPhone(rp1, py, 'iPhone', cross.shipped, cStatus, '#E3F7F4');
        drawPhone(rp2, py, 'Android', cross.shipped, cStatus, '#E3F7F4');

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step === 3) (this as unknown as { _ship?: () => void })._ship?.();
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // SLIDE 3: WHY EVERY SITE SAYS "OPEN IN APP" (PDF Slide 5 + Interactive Browser Cage Live Canvas!)
  {
    id: 'why-app-not-web',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Why every site says "Open in app".',
    steps: 6,
    notes: '',
    render() {
      const rows = [
        { k: 'Notifications', app: 'On your lock screen', web: 'Limited, easy to block', appWins: true, target: 'Lock Screen', fail: 'BLOCKED', pass: 'DELIVERED 🔔' },
        { k: 'Camera, GPS, BT', app: 'Full access', web: 'Partial access', appWins: true, target: 'GPS & Sensors', fail: 'RESTRICTED', pass: 'FULL ACCESS 📡' },
        { k: 'No internet', app: 'Still opens, data saved', web: 'Mostly a blank page', appWins: true, target: 'Local Disk', fail: 'OFFLINE 🦖', pass: 'OPENS 0.8ms ✓' },
        { k: 'Feel', app: 'Smooth swipes & gestures', web: 'Feels like a page', appWins: true, target: '120Hz GPU', fail: 'PAGE SCROLL', pass: 'NATIVE 120fps' },
        { k: 'Habit', app: 'One tap from home screen', web: 'Buried in a browser tab', appWins: true, target: 'Home Screen', fail: '47 TABS DEEP', pass: '1 TAP ICON' },
        { k: 'Reach', app: 'Needs an install', web: 'Anyone with a link / Google', appWins: false, target: 'Share a Link', fail: 'INSTALL FIRST', pass: 'OPEN INSTANTLY' },
      ];

      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">WHY AN APP, NOT A WEBSITE</div>
              <h2 class="title">Why every site says <span class="hl-blue">"Open in app"</span>.</h2>
            </div>
            <span class="badge yellow">Click any row or press Space</span>
          </div>

          <div class="grid-2-wide" style="gap:18px; align-items:stretch;">
            <div class="card" style="padding:0; overflow:hidden;">
              <table class="ed-table" style="font-size:0.88rem;">
                <thead>
                  <tr>
                    <th style="padding:10px 14px;"></th>
                    <th style="padding:10px 14px; background:var(--yellow-soft);">App</th>
                    <th style="padding:10px 14px;">Website</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows
                    .map(
                      (r, i) => `
                    <tr class="s3-row" data-idx="${i}" data-step="${i + 1}" style="cursor:pointer;">
                      <td style="padding:10px 14px; font-weight:700;">${r.k}</td>
                      <td style="padding:10px 14px; background:rgba(254,246,216,0.45); font-weight:${r.appWins ? '700' : '500'};">${r.app}</td>
                      <td style="padding:10px 14px; font-weight:${!r.appWins ? '700' : '500'}; color:${!r.appWins ? 'var(--ink)' : 'var(--ink-soft)'};">${r.web}</td>
                    </tr>`
                    )
                    .join('')}
                </tbody>
              </table>
            </div>

            <canvas id="s3-canvas" class="sim-canvas" style="height:100%; min-height:310px;"></canvas>
          </div>

          <div class="card card-yellow" style="padding:12px 20px; text-align:center;">
            <span style="font-family:var(--font-display); font-size:1.18rem; font-weight:700;">
              Use the web to be found. Build an app to be used every day.
            </span>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s3-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cases = [
        { target: 'Lock Screen', appWins: true, fail: 'BLOCKED', pass: 'DELIVERED 🔔' },
        { target: 'GPS & Camera', appWins: true, fail: 'PARTIAL', pass: 'FULL ACCESS 📡' },
        { target: 'Local Disk', appWins: true, fail: 'BLANK PAGE', pass: 'SAVED DATA ✓' },
        { target: '120Hz Gestures', appWins: true, fail: 'WEB PAGE', pass: 'SMOOTH 120fps' },
        { target: 'Home Screen', appWins: true, fail: 'BURIED TAB', pass: 'ONE TAP ✓' },
        { target: 'Google / Link', appWins: false, fail: 'NEEDS INSTALL', pass: 'INSTANT LINK ✓' },
      ];

      let active = 0;
      let animT = 0;
      let rafId = 0;

      const select = (idx: number) => {
        active = Math.max(0, Math.min(cases.length - 1, idx));
        animT = 0;
        document.querySelectorAll<HTMLElement>('.s3-row').forEach((tr) => {
          tr.style.outline = Number(tr.dataset.idx) === active ? '2px solid #141413' : 'none';
        });
      };

      document.querySelectorAll<HTMLElement>('.s3-row').forEach((tr) => {
        tr.addEventListener('click', () => select(Number(tr.dataset.idx)));
      });
      (this as unknown as { _sel?: (i: number) => void })._sel = select;

      const draw = () => {
        animT = (animT + 1.5) % 120;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const c = cases[active];
        ctx.clearRect(0, 0, w, h);

        const topY = h * 0.3;
        const botY = h * 0.72;
        const sx = 72;
        const wallX = w * 0.52;
        const ex = w - 82;

        // Top = Website, Bottom = App
        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('🌐 WEBSITE (BROWSER SANDBOX)', 18, 28);
        ctx.fillText('📱 INSTALLED APP', 18, h * 0.54);

        // Sandbox dashed box on whichever side is blocked!
        const blockedY = c.appWins ? topY : botY;
        ctx.fillStyle = '#FDEBF3';
        ctx.strokeStyle = '#F05D9B';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.roundRect(16, blockedY - 40, wallX - 16, 80, 14);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        // Wires
        ctx.strokeStyle = 'rgba(20,20,19,0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx + 38, topY);
        ctx.lineTo(ex - 48, topY);
        ctx.moveTo(sx + 38, botY);
        ctx.lineTo(ex - 48, botY);
        ctx.stroke();

        const pill = (x: number, y: number, txt: string, bg: string, pw = 96) => {
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x - pw / 2, y - 20, pw, 40, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(txt, x, y + 4);
          ctx.textAlign = 'left';
        };

        pill(sx, topY, 'Browser', '#FFFFFF', 86);
        pill(sx, botY, 'App', '#F7C948', 86);
        pill(ex, topY, c.target, !c.appWins ? '#E3F7F4' : '#F4EFE6', 112);
        pill(ex, botY, c.target, c.appWins ? '#E3F7F4' : '#F4EFE6', 112);

        // Animated orbs
        const drawOrb = (y: number, blocked: boolean) => {
          let ox = sx + 48;
          if (blocked) {
            if (animT < 50) ox = sx + 48 + (animT / 50) * (wallX - sx - 58);
            else ox = wallX - 10 - Math.min(1, (animT - 50) / 30) * 55;
          } else {
            ox = sx + 48 + Math.min(1, animT / 80) * (ex - 62 - (sx + 48));
          }
          ctx.fillStyle = blocked ? '#F05D9B' : '#1BA89B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ox, y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (blocked && animT >= 46) {
            ctx.fillStyle = '#d6286e';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillText(`✕ ${c.fail}`, wallX + 10, y + 4);
          }
          if (!blocked && animT >= 75) {
            ctx.fillStyle = '#138a7f';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(c.pass, ex, y + 36);
            ctx.textAlign = 'left';
          }
        };

        drawOrb(topY, c.appWins);
        drawOrb(botY, !c.appWins);

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step >= 1) (this as unknown as { _sel?: (i: number) => void })._sel?.(step - 1);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // SLIDE 4: WHY REACT NATIVE + EXPO (PDF Slide 6 + Editorial Graphics + Live Expo Reload Bar)
  {
    id: 'why-rn-expo',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Four reasons we picked React Native + Expo.',
    steps: 4,
    notes: '',
    render() {
      const graphics = {
        js: `
          <svg viewBox="0 0 184 112" width="184" height="112" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M56 56 C78 56, 78 24, 96 24" stroke="#141413" stroke-width="2" stroke-dasharray="4 3"/>
            <path d="M56 56 L96 56" stroke="#141413" stroke-width="2"/>
            <path d="M56 56 C78 56, 78 88, 96 88" stroke="#141413" stroke-width="2" stroke-dasharray="4 3"/>
            <rect x="13" y="35" width="44" height="44" rx="10" fill="#141413"/>
            <rect x="10" y="32" width="44" height="44" rx="10" fill="#F7C948" stroke="#141413" stroke-width="2"/>
            <text x="32" y="60" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="16" font-weight="800" fill="#141413">JS</text>
            <rect x="96" y="12" width="78" height="24" rx="8" fill="#FFFFFF" stroke="#141413" stroke-width="1.8"/>
            <circle cx="107" cy="24" r="4" fill="#1BA89B" stroke="#141413" stroke-width="1.2"/>
            <text x="116" y="28" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#141413">App · RN</text>
            <rect x="96" y="44" width="78" height="24" rx="8" fill="#FFFFFF" stroke="#141413" stroke-width="1.8"/>
            <circle cx="107" cy="56" r="4" fill="#8FA8FF" stroke="#141413" stroke-width="1.2"/>
            <text x="116" y="60" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#141413">Web · React</text>
            <rect x="96" y="76" width="78" height="24" rx="8" fill="#FFFFFF" stroke="#141413" stroke-width="1.8"/>
            <circle cx="107" cy="88" r="4" fill="#F7C948" stroke="#141413" stroke-width="1.2"/>
            <text x="116" y="92" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#141413">API · Node</text>
          </svg>`,
        qr: `
          <svg viewBox="0 0 184 112" width="184" height="112" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Viewfinder corners -->
            <path d="M14 26 V14 H26 M78 14 H90 V26 M14 78 V90 H26 M78 90 H90 V78" stroke="#141413" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Crisp QR matrix -->
            <rect x="22" y="22" width="18" height="18" rx="3" stroke="#141413" stroke-width="2.4" fill="#FFFFFF"/>
            <rect x="27" y="27" width="8" height="8" rx="1" fill="#141413"/>
            <rect x="64" y="22" width="18" height="18" rx="3" stroke="#141413" stroke-width="2.4" fill="#FFFFFF"/>
            <rect x="69" y="27" width="8" height="8" rx="1" fill="#141413"/>
            <rect x="22" y="64" width="18" height="18" rx="3" stroke="#141413" stroke-width="2.4" fill="#FFFFFF"/>
            <rect x="27" y="69" width="8" height="8" rx="1" fill="#141413"/>
            <rect x="46" y="24" width="6" height="6" fill="#141413"/>
            <rect x="46" y="34" width="12" height="6" fill="#141413"/>
            <rect x="24" y="46" width="10" height="6" fill="#141413"/>
            <rect x="40" y="46" width="14" height="6" fill="#141413"/>
            <rect x="60" y="46" width="8" height="12" fill="#141413"/>
            <rect x="74" y="46" width="8" height="8" fill="#141413"/>
            <rect x="46" y="60" width="8" height="8" fill="#141413"/>
            <rect x="58" y="66" width="12" height="6" fill="#141413"/>
            <rect x="74" y="62" width="8" height="18" fill="#141413"/>
            <rect x="46" y="74" width="16" height="8" fill="#141413"/>
            <!-- Animated Teal Scan Beam -->
            <g class="qr-laser">
              <rect x="16" y="22" width="72" height="3.5" rx="2" fill="#1BA89B"/>
              <rect x="16" y="25.5" width="72" height="8" fill="#1BA89B" fill-opacity="0.22"/>
            </g>
            <!-- Arrow + Phone -->
            <path d="M98 52 H116 M112 47 L117 52 L112 57" stroke="#141413" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="128" y="18" width="44" height="66" rx="10" fill="#141413"/>
            <rect x="125" y="15" width="44" height="66" rx="10" fill="#E3F7F4" stroke="#141413" stroke-width="2"/>
            <rect x="140" y="20" width="14" height="3" rx="1.5" fill="#141413"/>
            <circle cx="147" cy="46" r="11" fill="#1BA89B" stroke="#141413" stroke-width="1.8"/>
            <path d="M142 46 L145.5 49.5 L152.5 42.5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="147" y="72" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="7.5" font-weight="700" fill="#141413">EXPO GO</text>
            <!-- Struck-through heavy IDE tag -->
            <text x="147" y="99" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" font-weight="700" fill="#847E75" text-decoration="line-through">4.2GB IDE</text>
          </svg>`,
        eco: `
          <svg viewBox="0 0 184 112" width="184" height="112" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Connector lines -->
            <line x1="92" y1="56" x2="38" y2="26" stroke="#141413" stroke-width="1.8" stroke-dasharray="3 3"/>
            <line x1="92" y1="56" x2="146" y2="26" stroke="#141413" stroke-width="1.8" stroke-dasharray="3 3"/>
            <line x1="92" y1="56" x2="38" y2="86" stroke="#141413" stroke-width="1.8" stroke-dasharray="3 3"/>
            <line x1="92" y1="56" x2="146" y2="86" stroke="#141413" stroke-width="1.8" stroke-dasharray="3 3"/>
            <!-- 4 Plug-in modules -->
            <rect x="10" y="13" width="56" height="26" rx="8" fill="#FEF6D8" stroke="#141413" stroke-width="1.8"/>
            <text x="38" y="30" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#141413">Maps</text>
            <rect x="118" y="13" width="56" height="26" rx="8" fill="#E3F7F4" stroke="#141413" stroke-width="1.8"/>
            <text x="146" y="30" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#141413">Camera</text>
            <rect x="10" y="73" width="56" height="26" rx="8" fill="#FDEBF3" stroke="#141413" stroke-width="1.8"/>
            <text x="38" y="90" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#141413">UPI Pay</text>
            <rect x="118" y="73" width="56" height="26" rx="8" fill="#FFFFFF" stroke="#141413" stroke-width="1.8"/>
            <text x="146" y="90" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="#141413">Push</text>
            <!-- Center App Hub -->
            <rect x="70" y="40" width="48" height="36" rx="10" fill="#141413"/>
            <rect x="68" y="38" width="48" height="36" rx="10" fill="#8FA8FF" stroke="#141413" stroke-width="2"/>
            <text x="92" y="60" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="800" fill="#141413">APP</text>
          </svg>`,
        ai: `
          <svg viewBox="0 0 184 112" width="184" height="112" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Prompt Pill -->
            <rect x="14" y="12" width="156" height="28" rx="9" fill="#18181B" stroke="#141413" stroke-width="2"/>
            <text x="26" y="30" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#F7C948">&gt;</text>
            <text x="38" y="30" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="600" fill="#F4F4F5">"build a timer UI"</text>
            <!-- Connector Arrow -->
            <path d="M92 42 V56 M87 52 L92 57 L97 52" stroke="#141413" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Generated React Component Card -->
            <rect x="21" y="63" width="146" height="38" rx="10" fill="#141413"/>
            <rect x="18" y="60" width="146" height="38" rx="10" fill="#FDEBF3" stroke="#141413" stroke-width="2"/>
            <text x="32" y="83" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="800" fill="#141413">&lt;Timer /&gt;</text>
            <!-- Compiles Check Badge -->
            <rect x="110" y="70" width="44" height="18" rx="9" fill="#1BA89B" stroke="#141413" stroke-width="1.5"/>
            <text x="132" y="82" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8.5" font-weight="700" fill="#FFFFFF">✓ JSX</text>
          </svg>`,
      };

      const reasons = [
        { n: '01', badge: 'yellow', title: 'One language everywhere', body: 'JavaScript runs your app, your website (React) and your backend (Node).', art: graphics.js },
        { n: '02', badge: 'teal', title: 'Expo skips the setup pain', body: 'Scan a QR code with Expo Go and the app runs on your phone. No Android Studio on day one.', art: graphics.qr },
        { n: '03', badge: 'blue', title: 'A huge ecosystem', body: 'Ready-made packages for maps, camera and payments, and an answer online for almost every error.', art: graphics.eco },
        { n: '04', badge: 'rose', title: 'AI is very good at React', body: 'Copilot, Cursor and Claude write solid React Native. We use that in round 4.', art: graphics.ai },
      ];

      return `
        <div class="slide" style="gap:18px;">
          <div class="slide-head">
            <div>
              <div class="kicker">WHY REACT NATIVE + EXPO</div>
              <h2 class="title">Four reasons we <span class="hl-teal">picked it</span>.</h2>
            </div>
            <button id="s4-save-btn" class="btn btn-yellow">⌘S Save &amp; Hot Reload</button>
          </div>

          <div class="grid-2" style="gap:16px;">
            ${reasons
              .map(
                (r, idx) => `
              <div class="card reason-card" data-step="${idx + 1}">
                <div>
                  <span class="badge ${r.badge}">${r.n}</span>
                  <h3 style="font-family:var(--font-display); font-size:1.3rem; margin:10px 0 6px;">${r.title}</h3>
                  <p class="small muted" style="margin:0; line-height:1.45;">${r.body}</p>
                </div>
                <div class="reason-graphic">${r.art}</div>
              </div>`
              )
              .join('')}
          </div>

          <div id="s4-expo-bar" class="card card-yellow between" style="padding:14px 22px; transition:background 0.25s;">
            <div class="row">
              <span class="badge ink">EXPO GO LIVE LOOP</span>
              <span id="s4-status" class="mono small">index.tsx → Scan QR → Runs on iOS &amp; Android in 10s</span>
            </div>
            <span id="s4-reload-ms" class="badge">Ready</span>
          </div>
        </div>
      `;
    },
    onEnter() {
      let count = 0;
      document.getElementById('s4-save-btn')?.addEventListener('click', () => {
        count += 1;
        const bar = document.getElementById('s4-expo-bar');
        const st = document.getElementById('s4-status');
        const ms = document.getElementById('s4-reload-ms');
        if (bar) bar.style.background = 'var(--teal-soft)';
        if (st) st.textContent = `⚡ Fast Refresh #${count}: Bundled index.tsx → pushed over Wi-Fi to iOS & Android!`;
        if (ms) { ms.textContent = '142 ms ✓'; ms.className = 'badge teal'; }
        setTimeout(() => {
          if (bar) bar.style.background = 'var(--yellow-soft)';
        }, 700);
      });
    },
  },

  // SLIDE 5: WHY NOT FLUTTER OR RUST? (PDF Slide 7 + Live "How Each Draws Pixels" Explainer Strip!)
  {
    id: 'why-not-flutter-or-rust',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Why not Flutter or Rust?',
    steps: 4,
    notes: '',
    render() {
      const rows = [
        { k: 'Language', rn: 'JavaScript', fl: 'Dart', dt: 'Rust', gp: 'Rust' },
        { k: 'Phone apps', rn: 'Yes', fl: 'Yes', dt: 'Yes, but new', gp: 'No, desktop only' },
        { k: 'Help online', rn: 'Huge', fl: 'Big', dt: 'Small', gp: 'Small' },
        { k: 'Skills reuse', rn: 'Websites, backends', fl: 'Flutter only', dt: 'Rust only', gp: 'Rust only' },
      ];

      return `
        <div class="slide" style="gap:18px;">
          <div class="slide-head">
            <div>
              <div class="kicker">THE ALTERNATIVES</div>
              <h2 class="title">Why not <span class="hl-blue">Flutter</span> or <span class="hl-rose">Rust</span>?</h2>
            </div>
            <div class="row">
              <button class="btn btn-yellow s5-pick" data-p="rn">React Native</button>
              <button class="btn s5-pick" data-p="fl">Flutter</button>
              <button class="btn s5-pick" data-p="rs">Rust (Tauri / GPUI)</button>
            </div>
          </div>

          <div class="card" style="padding:0; overflow:hidden;">
            <table class="ed-table">
              <thead>
                <tr>
                  <th style="width:20%;"></th>
                  <th style="width:22%; background:var(--yellow-soft);">React Native</th>
                  <th style="width:18%;">Flutter</th>
                  <th style="width:20%;">Dioxus, Tauri</th>
                  <th style="width:20%;">GPUI</th>
                </tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r, idx) => `
                  <tr data-step="${idx + 1}">
                    <td class="muted" style="font-weight:600;">${r.k}</td>
                    <td style="background:rgba(254,246,216,0.5); font-weight:700;">${r.rn}</td>
                    <td class="muted">${r.fl}</td>
                    <td class="muted">${r.dt}</td>
                    <td class="muted">${r.gp}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>

          <!-- Interactive Pipeline Explainer -->
          <div class="card card-blue between" style="padding:14px 20px;">
            <div id="s5-pipe" class="pipe-flow"></div>
            <div id="s5-note" class="small" style="max-width:340px; text-align:right; font-weight:600;"></div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const pipes: Record<string, { steps: string[]; note: string }> = {
        rn: {
          steps: ['JavaScript / TS', 'JSI Bridge', 'Real iOS & Android Views'],
          note: 'For a first app, React Native gives you the most reuse and the most help online.',
        },
        fl: {
          steps: ['Dart', '🎨 Impeller Engine', 'Draws every pixel itself'],
          note: 'Flutter is great too — identical pixels everywhere, just a separate Dart ecosystem.',
        },
        rs: {
          steps: ['Rust', 'Bare Metal (0.2ms)', '42s recompile for UI tweaks'],
          note: 'Incredible for systems & desktop (GPUI), still early for mobile apps.',
        },
      };

      const renderPipe = (key: string) => {
        const p = pipes[key];
        const box = document.getElementById('s5-pipe');
        const note = document.getElementById('s5-note');
        if (box) {
          box.innerHTML = p.steps.map((s) => `<span class="pipe-box">${s}</span>`).join('<span class="pipe-arr">━━▶</span>');
        }
        if (note) note.textContent = p.note;
        document.querySelectorAll<HTMLElement>('.s5-pick').forEach((b) => {
          b.className = b.dataset.p === key ? 'btn btn-yellow s5-pick' : 'btn s5-pick';
        });
      };

      document.querySelectorAll<HTMLElement>('.s5-pick').forEach((b) => {
        b.addEventListener('click', () => renderPipe(b.dataset.p || 'rn'));
      });
      renderPipe('rn');
    },
  },

  // SLIDE 6: COMBINED PDF SLIDES 13 + 14 — BORROW, DON'T BUILD (Nobody builds everything + Interactive Razorpay Chaos!)
  {
    id: 'borrow-dont-build',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: "Nobody builds everything — build it yourself, or Razorpay?",
    steps: 4,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BORROW, DON'T BUILD</div>
              <h2 class="title">Nobody builds everything — <span class="hl-yellow">or Razorpay?</span></h2>
            </div>
            <div class="row">
              <button id="s6-tab-diy" class="btn btn-rose">🔥 Build it yourself</button>
              <button id="s6-tab-rzp" class="btn">🛡️ Use Razorpay</button>
            </div>
          </div>

          <div class="grid-2" style="gap:18px; align-items:stretch;">
            <!-- Left: PDF Slide 13 (Borrowed parts + There is no cloud) -->
            <div class="col" style="gap:12px;">
              <div class="card" data-step="1" style="padding:16px 18px;">
                <div class="mono small muted" style="font-weight:700; margin-bottom:10px;">BORROWED PARTS</div>
                <div class="grid-2" style="gap:10px;">
                  <div class="card-flat" style="padding:9px 12px;"><strong>Payments</strong><div class="small muted">Razorpay, Stripe</div></div>
                  <div class="card-flat" style="padding:9px 12px;"><strong>Maps</strong><div class="small muted">Google Maps, Mapbox</div></div>
                  <div class="card-flat" style="padding:9px 12px;"><strong>Notifications</strong><div class="small muted">Firebase, Expo push</div></div>
                  <div class="card-flat" style="padding:9px 12px;"><strong>Sign in with</strong><div class="small muted">Google, Apple</div></div>
                </div>
              </div>

              <div class="card card-blue" data-step="2" style="padding:16px 18px; flex:1;">
                <span class="badge ink">THERE IS NO CLOUD</span>
                <p style="font-family:var(--font-display); font-size:1.15rem; font-weight:700; margin:10px 0 6px;">
                  It's just someone else's computer, rented by the hour.
                </p>
                <div class="small" style="line-height:1.5; color:var(--ink-soft);">
                  <div><strong>Rent servers:</strong> AWS, Google Cloud, Azure</div>
                  <div><strong>Or the easy way:</strong> Firebase, Supabase, Vercel, Render</div>
                </div>
              </div>
            </div>

            <!-- Right: PDF Slide 14 (Live Interactive DIY Chaos vs Razorpay SDK) -->
            <div id="s6-panel" class="card card-rose col" data-step="3" style="justify-content:space-between;">
              <div id="s6-panel-body"></div>
            </div>
          </div>

          <div class="card card-yellow" style="padding:12px 22px; text-align:center;">
            <span style="font-family:var(--font-display); font-size:1.18rem; font-weight:700;">
              Build what makes your app <u>different</u>. Borrow everything else.
            </span>
          </div>
        </div>
      `;
    },
    onEnter() {
      const diyHTML = `
        <div>
          <span class="badge rose">BUILD IT YOURSELF · 3 AM FIRES</span>
          <h3 style="font-family:var(--font-display); font-size:1.38rem; margin:10px 0 10px;">Your own payment system</h3>
          <div class="col" style="gap:8px; font-size:0.9rem;">
            <div class="card-flat" style="padding:9px 12px;"><strong>RBI licence:</strong> ₹15 crore net worth just to apply.</div>
            <div class="card-flat" style="padding:9px 12px;">Card security rules (<strong>PCI-DSS</strong>) and audits.</div>
            <div class="card-flat" style="padding:9px 12px;">Tie-ups for UPI, cards, net banking, wallets.</div>
            <div class="card-flat" style="padding:9px 12px;">Fraud checks, refunds, failed payments.</div>
            <div class="card-flat" style="padding:9px 12px;">Someone awake at <strong>3 AM</strong> when payments fail.</div>
          </div>
        </div>
      `;

      const rzpHTML = `
        <div>
          <span class="badge teal">USE RAZORPAY · 6 LINES OF CODE</span>
          <h3 style="font-family:var(--font-display); font-size:1.38rem; margin:10px 0 6px;">Add their SDK and get paid</h3>
          <p class="small muted" style="margin:0 0 10px;">They hold the licence, the audits and the bank tie-ups.</p>
          <pre class="code-box" style="font-size:0.8rem;"><span class="kw">const</span> options = {
  key: <span class="str">"rzp_test_..."</span>,
  amount: <span class="num">49900</span>,   <span class="cm">// ₹499, in paise</span>
  currency: <span class="str">"INR"</span>,
  name: <span class="str">"app.exe merch"</span>,
};
RazorpayCheckout.<span class="fn">open</span>(options);</pre>
          <div class="card-flat mt-sm" style="padding:9px 12px;">
            <strong>2% per payment</strong>, plus GST, on Razorpay's standard plan.
          </div>
        </div>
      `;

      const setTab = (useRzp: boolean) => {
        const panel = document.getElementById('s6-panel');
        const body = document.getElementById('s6-panel-body');
        const bDiy = document.getElementById('s6-tab-diy');
        const bRzp = document.getElementById('s6-tab-rzp');
        if (panel) panel.className = `card ${useRzp ? 'card-teal' : 'card-rose'} col visible`;
        if (body) body.innerHTML = useRzp ? rzpHTML : diyHTML;
        if (bDiy) bDiy.className = !useRzp ? 'btn btn-rose' : 'btn';
        if (bRzp) bRzp.className = useRzp ? 'btn btn-teal' : 'btn';
      };

      document.getElementById('s6-tab-diy')?.addEventListener('click', () => setTab(false));
      document.getElementById('s6-tab-rzp')?.addEventListener('click', () => setTab(true));
      (this as unknown as { _tab?: (r: boolean) => void })._tab = setTab;
      setTab(false);
    },
    onStep(step) {
      if (step >= 4) (this as unknown as { _tab?: (r: boolean) => void })._tab?.(true);
      else if (step === 3) (this as unknown as { _tab?: (r: boolean) => void })._tab?.(false);
    },
  },

  // SLIDE 7: BRIDGE — ONE TAP, ONE HAPPY REQUEST (Leads smoothly into localhost vs 10 Lakh Users)
  {
    id: 'one-happy-request',
    actIndex: 1,
    actLabel: '01 → 02 · THE BRIDGE',
    title: 'One tap, 42 milliseconds.',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">HOW ONE TAP ACTUALLY WORKS</div>
              <h2 class="title">One tap, <span class="hl-teal">42 milliseconds</span>.</h2>
            </div>
            <div class="row">
              <span id="s7b-timer" class="badge">0 ms</span>
              <button id="s7b-run-btn" class="btn btn-yellow">🚕 Tap "Book Cab"</button>
            </div>
          </div>

          <canvas id="s7b-canvas" class="sim-canvas" style="height:255px;"></canvas>

          <div class="grid-4" style="gap:12px;">
            <div id="s7b-h1" class="hop-card">
              <div class="mono small muted" style="font-weight:700;">01 · 0–11 ms</div>
              <div style="font-family:var(--font-display); font-weight:700; margin-top:4px;">Phone sends request</div>
              <div class="small muted">POST /book { pickup }</div>
            </div>
            <div id="s7b-h2" class="hop-card">
              <div class="mono small muted" style="font-weight:700;">02 · 11–26 ms</div>
              <div style="font-family:var(--font-display); font-weight:700; margin-top:4px;">Server checks DB + APIs</div>
              <div class="small muted">Drivers DB + Maps/Razorpay</div>
            </div>
            <div id="s7b-h3" class="hop-card">
              <div class="mono small muted" style="font-weight:700;">03 · 26–36 ms</div>
              <div style="font-family:var(--font-display); font-weight:700; margin-top:4px;">Driver Ramesh matched</div>
              <div class="small muted">4 mins away · ₹180 fare</div>
            </div>
            <div id="s7b-h4" class="hop-card">
              <div class="mono small muted" style="font-weight:700;">04 · 36–42 ms</div>
              <div style="font-family:var(--font-display); font-weight:700; margin-top:4px;">Phone screen updates</div>
              <div class="small muted">✓ "Ramesh is on the way"</div>
            </div>
          </div>

          <div class="card card-yellow" data-step="2" style="padding:13px 22px; text-align:center;">
            <span style="font-family:var(--font-display); font-size:1.2rem; font-weight:700;">
              That was <u>1 person</u> on one computer. Next: what happens when 10 lakh people tap at once →
            </span>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s7b-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let rafId = 0;
      let tick = -1;
      const TOTAL = 170;

      const setHops = (phase: number) => {
        for (let i = 1; i <= 4; i += 1) {
          const el = document.getElementById(`s7b-h${i}`);
          if (!el) continue;
          el.classList.remove('active-hop', 'visited-hop');
          if (phase === i) el.classList.add('active-hop');
          else if (phase > i) el.classList.add('visited-hop');
        }
      };

      const startTrace = () => {
        tick = 0;
        setHops(1);
      };

      document.getElementById('s7b-run-btn')?.addEventListener('click', startTrace);
      (this as unknown as { _run?: () => void })._run = startTrace;

      const drawNode = (x: number, y: number, w: number, h: number, title: string, sub: string, bg: string) => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x - w / 2 + 3, y - h / 2 + 3, w, h, 14);
        ctx.fill();

        ctx.fillStyle = bg;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - w / 2, y - h / 2, w, h, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 12.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, x, y - 3);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText(sub, x, y + 14);
        ctx.textAlign = 'left';
      };

      const drawOrb = (x: number, y: number, color: string, label?: string) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (label) {
          ctx.fillStyle = '#141413';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, x, y - 14);
          ctx.textAlign = 'left';
        }
      };

      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      const draw = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        if (tick >= 0 && tick < TOTAL) {
          tick += 1;
        }

        const prog = tick < 0 ? 0 : tick / TOTAL;
        const ms = tick < 0 ? 0 : Math.min(42, Math.round(prog * 42));
        const timerEl = document.getElementById('s7b-timer');
        if (timerEl) {
          timerEl.textContent = tick >= TOTAL ? '42 ms ✓' : `${ms} ms`;
          timerEl.className = tick >= TOTAL ? 'badge teal' : 'badge';
        }

        if (tick >= 0) {
          if (prog < 0.25) setHops(1);
          else if (prog < 0.52) setHops(2);
          else if (prog < 0.76) setHops(3);
          else if (prog < 1) setHops(4);
          else setHops(5);
        }

        const pX = w * 0.13;
        const sX = w * 0.46;
        const rX = w * 0.83;
        const midY = h * 0.5;
        const topY = h * 0.26;
        const botY = h * 0.74;

        // Wires
        ctx.strokeStyle = 'rgba(20,20,19,0.22)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(pX + 76, midY);
        ctx.lineTo(sX - 84, midY);
        ctx.moveTo(sX + 84, midY);
        ctx.lineTo(rX - 88, topY);
        ctx.moveTo(sX + 84, midY);
        ctx.lineTo(rX - 88, botY);
        ctx.stroke();

        // Node highlights
        const phoneDone = tick >= TOTAL;
        const serverActive = prog >= 0.22 && prog <= 0.8;
        const backendActive = prog >= 0.45 && prog <= 0.62;

        drawNode(
          pX,
          midY,
          152,
          68,
          phoneDone ? '✓ Ramesh · 4 min' : '📱 Your Phone',
          phoneDone ? 'Booking confirmed' : 'React Native UI',
          phoneDone ? '#E3F7F4' : '#FEF6D8'
        );
        drawNode(
          sX,
          midY,
          168,
          68,
          '🖥️ Your Server',
          'localhost / rented box',
          serverActive ? '#EEF2FF' : '#FFFFFF'
        );
        drawNode(
          rX,
          topY,
          176,
          60,
          '🗄️ Database',
          'Drivers & Trips',
          backendActive ? '#FEF6D8' : '#FFFFFF'
        );
        drawNode(
          rX,
          botY,
          176,
          60,
          '🔌 Borrowed APIs',
          'Maps + Razorpay',
          backendActive ? '#FDEBF3' : '#FFFFFF'
        );

        // Moving packets
        if (tick >= 0 && tick < TOTAL) {
          if (prog < 0.25) {
            const t = prog / 0.25;
            drawOrb(lerp(pX + 76, sX - 84, t), midY, '#F7C948', 'POST /book');
          } else if (prog < 0.52) {
            const t = (prog - 0.25) / 0.27;
            drawOrb(lerp(sX + 84, rX - 88, t), lerp(midY, topY, t), '#8FA8FF', 'find driver');
            drawOrb(lerp(sX + 84, rX - 88, t), lerp(midY, botY, t), '#F05D9B', 'ETA + ₹180');
          } else if (prog < 0.76) {
            const t = (prog - 0.52) / 0.24;
            drawOrb(lerp(rX - 88, sX + 84, t), lerp(topY, midY, t), '#1BA89B', 'Ramesh ✓');
            drawOrb(lerp(rX - 88, sX + 84, t), lerp(botY, midY, t), '#1BA89B', '4 min ✓');
          } else {
            const t = (prog - 0.76) / 0.24;
            drawOrb(lerp(sX - 84, pX + 76, t), midY, '#1BA89B', '200 OK · 42ms');
          }
        }

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step === 1) (this as unknown as { _run?: () => void })._run?.();
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },
];
