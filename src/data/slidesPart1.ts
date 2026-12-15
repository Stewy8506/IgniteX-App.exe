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

  // SLIDE 2: NATIVE, CROSS-PLATFORM, OR WEB (PDF Slide 3 + Live "Ship One Feature" Sync Simulator!)
  {
    id: 'three-kinds-of-apps',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Native, cross-platform, or web.',
    steps: 4,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">THREE KINDS OF APPS</div>
              <h2 class="title">Native, <span class="hl-yellow">cross-platform</span>, or web.</h2>
            </div>
            <button id="s2-ship-btn" class="btn btn-yellow">🚀 Ship One Feature</button>
          </div>

          <!-- Compact PDF Trade-Off Strip -->
          <div class="grid-3" style="gap:14px;">
            <div class="card" data-step="1" style="padding:14px 18px;">
              <div class="between"><strong style="font-family:var(--font-display); font-size:1.15rem;">Native</strong><span class="badge rose">build it twice</span></div>
              <div class="small muted mt-sm">Kotlin (Android) + Swift (iPhone). <strong>Fastest</strong>, full phone access.</div>
            </div>
            <div class="card card-yellow" data-step="2" style="padding:14px 18px;">
              <div class="between"><strong style="font-family:var(--font-display); font-size:1.15rem;">Cross-platform</strong><span class="badge ink">WE'RE HERE</span></div>
              <div class="small mt-sm" style="color:var(--ink-soft);">React Native, Flutter. <strong>One codebase</strong>, close to native, almost full access.</div>
            </div>
            <div class="card" data-step="3" style="padding:14px 18px;">
              <div class="between"><strong style="font-family:var(--font-display); font-size:1.15rem;">Web</strong><span class="badge">no app store</span></div>
              <div class="small muted mt-sm">Runs in the browser. <strong>Slowest</strong>, limited phone access.</div>
            </div>
          </div>

          <!-- Live Interactive Visual: Native Desync vs Cross-Platform Lockstep -->
          <canvas id="s2-canvas" class="sim-canvas" style="height:285px;"></canvas>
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

      let rafId = 0;
      let shipTick = -1;
      let themeIdx = 0;
      const colors = ['#F7C948', '#1BA89B', '#F05D9B', '#8FA8FF'];
      let iosColor = '#EEF2FF';
      let andColor = '#EEF2FF';
      let crossColor = '#EEF2FF';
      let targetColor = colors[0];

      const triggerShip = () => {
        targetColor = colors[themeIdx % colors.length];
        themeIdx += 1;
        shipTick = 0;
      };
      document.getElementById('s2-ship-btn')?.addEventListener('click', triggerShip);
      (this as unknown as { _ship?: () => void })._ship = triggerShip;

      const drawPhone = (x: number, y: number, label: string, color: string, status: string, sBg: string) => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, 82, 114, 14);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y, 82, 114, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x + 7, y + 18, 68, 68, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x + 41, y + 13);

        ctx.fillStyle = sBg;
        ctx.beginPath();
        ctx.roundRect(x + 8, y + 91, 66, 17, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillText(status, x + 41, y + 102);
        ctx.textAlign = 'left';
      };

      const draw = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const mid = w / 2;
        ctx.clearRect(0, 0, w, h);

        if (shipTick >= 0 && shipTick < 165) {
          shipTick += 1;
          if (shipTick === 32) crossColor = targetColor;
          if (shipTick === 60) iosColor = targetColor;
          if (shipTick === 138) andColor = targetColor;
        }

        // Divider
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(mid, 18);
        ctx.lineTo(mid, h - 18);
        ctx.stroke();
        ctx.setLineDash([]);

        const box = (x: number, y: number, bw: number, txt: string, bg: string) => {
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(x, y, bw, 38, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(txt, x + bw / 2, y + 23);
          ctx.textAlign = 'left';
        };

        // LEFT: NATIVE
        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.fillText('NATIVE · 2 pipelines drift out of sync', 26, 30);

        const lw = mid - 52;
        box(26, 46, lw / 2 - 8, 'Swift (iOS)', '#FDEBF3');
        box(26 + lw / 2 + 8, 46, lw / 2 - 8, 'Kotlin (Android)', '#FEF6D8');

        const p1x = 26 + (lw / 2 - 8) / 2 - 41;
        const p2x = 26 + lw / 2 + 8 + (lw / 2 - 8) / 2 - 41;
        const py = 152;

        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1x + 41, 84);
        ctx.lineTo(p1x + 41, py);
        ctx.moveTo(p2x + 41, 84);
        ctx.lineTo(p2x + 41, py);
        ctx.stroke();

        if (shipTick >= 0 && shipTick < 60) {
          ctx.fillStyle = targetColor;
          ctx.beginPath();
          ctx.arc(p1x + 41, 84 + (shipTick / 60) * (py - 84), 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        if (shipTick >= 0 && shipTick < 138) {
          ctx.fillStyle = shipTick > 65 && shipTick < 105 ? '#F05D9B' : targetColor;
          ctx.beginPath();
          ctx.arc(p2x + 41, 84 + (shipTick / 138) * (py - 84), 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (shipTick > 65 && shipTick < 108) {
            ctx.fillStyle = '#d6286e';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillText('Gradle bug...', p2x + 52, 124);
          }
        }

        drawPhone(p1x, py, 'iPhone', iosColor, shipTick >= 0 && shipTick < 60 ? 'BUILD...' : 'LIVE ✓', '#E3F7F4');
        drawPhone(p2x, py, 'Android', andColor, shipTick >= 0 && shipTick < 138 ? 'LAGGING' : 'LIVE ✓', shipTick >= 0 && shipTick < 138 ? '#FDEBF3' : '#E3F7F4');

        // RIGHT: CROSS-PLATFORM
        const rx = mid + 26;
        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.fillText('CROSS-PLATFORM · 1 edit updates both together', rx, 30);

        box(rx + 46, 46, lw - 92, '1× React Native Codebase', '#E3F7F4');
        const hubX = rx + lw / 2;
        const hubY = 114;
        const rp1 = rx + lw * 0.25 - 41;
        const rp2 = rx + lw * 0.75 - 41;

        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(hubX, 84);
        ctx.lineTo(hubX, hubY);
        ctx.lineTo(rp1 + 41, hubY);
        ctx.lineTo(rp1 + 41, py);
        ctx.moveTo(hubX, hubY);
        ctx.lineTo(rp2 + 41, hubY);
        ctx.lineTo(rp2 + 41, py);
        ctx.stroke();

        if (shipTick >= 0 && shipTick < 32) {
          const p = shipTick / 32;
          ctx.fillStyle = targetColor;
          if (p < 0.45) {
            ctx.beginPath();
            ctx.arc(hubX, 84 + (p / 0.45) * (hubY - 84), 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else {
            const sub = (p - 0.45) / 0.55;
            const yPos = hubY + sub * (py - hubY);
            [rp1 + 41, rp2 + 41].forEach((px) => {
              ctx.beginPath();
              ctx.arc(px, yPos, 7, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            });
          }
        }

        drawPhone(rp1, py, 'iPhone', crossColor, shipTick >= 0 && shipTick < 32 ? 'SYNCING' : 'IN SYNC ✓', '#E3F7F4');
        drawPhone(rp2, py, 'Android', crossColor, shipTick >= 0 && shipTick < 32 ? 'SYNCING' : 'IN SYNC ✓', '#E3F7F4');

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step === 4) (this as unknown as { _ship?: () => void })._ship?.();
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

  // SLIDE 4: WHY REACT NATIVE + EXPO (PDF Slide 6 + Interactive Expo QR Hot-Reload Pulse!)
  {
    id: 'why-rn-expo',
    actIndex: 1,
    actLabel: '01 / HOW APPS WORK',
    title: 'Four reasons we picked React Native + Expo.',
    steps: 4,
    notes: '',
    render() {
      const reasons = [
        { n: '01', badge: 'yellow', title: 'One language everywhere', body: 'JavaScript runs your app, your website (React) and your backend (Node).' },
        { n: '02', badge: 'teal', title: 'Expo skips the setup pain', body: 'Scan a QR code with Expo Go and the app runs on your phone. No Android Studio on day one.' },
        { n: '03', badge: 'blue', title: 'A huge ecosystem', body: 'Ready-made packages for maps, camera and payments, and an answer online for almost every error.' },
        { n: '04', badge: 'rose', title: 'AI is very good at React', body: 'Copilot, Cursor and Claude write solid React Native. We use that in round 4.' },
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
              <div class="card" data-step="${idx + 1}" style="padding:18px 22px;">
                <span class="badge ${r.badge}">${r.n}</span>
                <h3 style="font-family:var(--font-display); font-size:1.35rem; margin:10px 0 6px;">${r.title}</h3>
                <p class="small muted" style="margin:0; line-height:1.5;">${r.body}</p>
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
];
