import type { SlideDef } from './types';

export const slidesPart2: SlideDef[] = [
  // SLIDE 7: WHAT IS SYSTEM DESIGN? (Visceral Live Server Overload & Crash Simulator)
  {
    id: 'what-is-system-design',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'What is System Design?',
    steps: 2,
    notes:
      'Step 1 slams 10 Lakh users into a single server so the room physically sees it shake, overheat, drop 503s, and flatline. Step 2 flips on the Scaled System so the exact same flood flows smoothly.',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">01 · SCALE MATTERS</div>
              <h2 class="title"><code style="font-family:var(--font-mono); font-size:0.86em;">localhost</code> vs. <span class="hl-yellow">10 Lakh Users</span></h2>
              <p class="subtitle">Crank traffic up to watch one server choke, overheat, and crash — then flip on System Design to absorb the exact same flood.</p>
            </div>
            <div class="row">
              <button id="s7-single" class="btn btn-rose">🖥️ Single Server</button>
              <button id="s7-scaled" class="btn">⚡ Scaled System</button>
            </div>
          </div>

          <div class="card" style="padding:11px 18px;">
            <div class="between" style="margin-bottom:6px;">
              <span class="mono small muted">LIVE TRAFFIC LOAD</span>
              <strong id="s7-readout" class="mono" style="font-size:0.98rem;">1 User (localhost:3000)</strong>
            </div>
            <div class="row" style="gap:8px; justify-content:space-between;">
              <button class="btn btn-yellow s7-tier" data-tier="0" style="flex:1; padding:6px 10px;">👤 1 User</button>
              <button class="btn s7-tier" data-tier="1" style="flex:1; padding:6px 10px;">👥 1,000 Users</button>
              <button class="btn s7-tier" data-tier="2" style="flex:1; padding:6px 10px;">🔥 1 Lakh (1L)</button>
              <button class="btn s7-tier" data-tier="3" style="flex:1; padding:6px 10px;">🌊 10 Lakh (10L)</button>
            </div>
          </div>

          <canvas id="s7-canvas" class="sim-canvas" style="height:282px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Server Status</div>
              <div id="s7-cpu" class="stat-v" style="color:#138a7f;">😌 Calm · 2%</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">User Wait Time</div>
              <div id="s7-lat" class="stat-v">4 ms ⚡</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Failed / Dropped</div>
              <div id="s7-err" class="stat-v" style="color:#138a7f;">0% ✓</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s7-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let tier = 0; // 0: 1 user, 1: 1k, 2: 1L, 3: 10L
      let scaled = false;
      let tick = 0;
      let spawnAcc = 0;
      let rafId = 0;

      type ReqPacket = {
        x: number;
        y: number;
        vx: number;
        vy: number;
        state: 'incoming' | 'processing' | 'ok' | 'dropped' | 'cached';
        lane: number; // 0..3 for scaled servers
        life: number;
        label?: string;
      };

      type Smoke = {
        x: number;
        y: number;
        vy: number;
        vx: number;
        r: number;
        alpha: number;
        isSpark?: boolean;
      };

      let packets: ReqPacket[] = [];
      let smokes: Smoke[] = [];
      let heat = 0; // 0..1 smooth thermal buildup for visceral feeling
      let crashed = false;
      let crashTimer = 0;

      const tierMeta = [
        { label: '1 User (localhost:3000)', spawnRate: 0.025, sCpu: '😌 Calm · 2%', sLat: '4 ms ⚡', sErr: '0% ✓', cCpu: '😌 Calm · 4%', cLat: '6 ms ⚡', cErr: '0% ✓' },
        { label: '1,000 Concurrent Users', spawnRate: 0.14, sCpu: '😅 Busy · 52%', sLat: '65 ms', sErr: '0.1%', cCpu: '😌 Smooth · 14%', cLat: '11 ms ⚡', cErr: '0% ✓' },
        { label: '1,00,000 Users (1 Lakh)', spawnRate: 0.65, sCpu: '🔥 OVERLOADING · 100%', sLat: '4.8 sec ⏳', sErr: '64% Dropped', cCpu: '😌 Balanced · 38%', cLat: '24 ms ⚡', cErr: '0% ✓' },
        { label: '10,00,000 Users (10 Lakh)', spawnRate: 1.55, sCpu: '💀 CRASHED (OOM)', sLat: '∞ TIMEOUT', sErr: '99.2% DOWN', cCpu: '✅ Scaled · 62%', cLat: '42 ms ⚡', cErr: '0.01% ✓' },
      ];

      const syncUI = () => {
        const m = tierMeta[tier];
        const set = (id: string, val: string, col?: string) => {
          const el = document.getElementById(id);
          if (!el) return;
          el.textContent = val;
          if (col) el.style.color = col;
        };
        set('s7-readout', m.label);
        if (!scaled) {
          const bad = tier >= 2;
          set('s7-cpu', m.sCpu, bad ? '#d6286e' : tier === 1 ? '#b45309' : '#138a7f');
          set('s7-lat', m.sLat, bad ? '#d6286e' : '#141413');
          set('s7-err', m.sErr, bad ? '#d6286e' : '#138a7f');
        } else {
          set('s7-cpu', m.cCpu, '#138a7f');
          set('s7-lat', m.cLat, '#141413');
          set('s7-err', m.cErr, '#138a7f');
        }

        document.querySelectorAll<HTMLElement>('.s7-tier').forEach((b) => {
          const active = Number(b.dataset.tier) === tier;
          b.className = active
            ? tier >= 2 && !scaled
              ? 'btn btn-rose s7-tier'
              : 'btn btn-yellow s7-tier'
            : 'btn s7-tier';
        });
        const bSingle = document.getElementById('s7-single');
        const bScaled = document.getElementById('s7-scaled');
        if (bSingle) bSingle.className = !scaled ? 'btn btn-rose' : 'btn';
        if (bScaled) bScaled.className = scaled ? 'btn btn-teal' : 'btn';
      };

      const setTier = (t: number) => {
        tier = t;
        if (t < 3) {
          crashed = false;
          crashTimer = 0;
        }
        syncUI();
      };

      const setScaled = (s: boolean) => {
        scaled = s;
        packets = [];
        smokes = [];
        crashed = false;
        crashTimer = 0;
        heat = s ? 0.2 : tier * 0.33;
        syncUI();
      };

      document.querySelectorAll<HTMLElement>('.s7-tier').forEach((b) => {
        b.addEventListener('click', () => setTier(Number(b.dataset.tier)));
      });
      document.getElementById('s7-single')?.addEventListener('click', () => setScaled(false));
      document.getElementById('s7-scaled')?.addEventListener('click', () => setScaled(true));

      (this as unknown as { _step?: (s: number) => void })._step = (s: number) => {
        if (s === 1) {
          scaled = false;
          tier = 3;
          crashed = false;
          crashTimer = 0;
          heat = 0.65;
          syncUI();
        } else if (s === 2) {
          tier = 3;
          setScaled(true);
        }
      };

      syncUI();

      const drawCard = (
        x: number,
        y: number,
        bw: number,
        bh: number,
        bg: string,
        border = '#141413',
        shadow = true
      ) => {
        if (shadow) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(x + 4, y + 4, bw, bh, 14);
          ctx.fill();
        }
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 14);
        ctx.fill();
        ctx.stroke();
      };

      const getPhones = (h: number, t: number): { x: number; y: number; bw: number; bh: number }[] => {
        const midY = h * 0.52;
        if (t === 0) {
          return [{ x: 20, y: midY - 52, bw: 98, bh: 104 }];
        }
        if (t === 1) {
          return [0.22, 0.52, 0.82].map((f) => ({ x: 24, y: h * f - 28, bw: 86, bh: 56 }));
        }
        if (t === 2) {
          return [
            { x: 16, y: h * 0.2 - 24, bw: 54, bh: 48 },
            { x: 76, y: h * 0.34 - 24, bw: 54, bh: 48 },
            { x: 16, y: h * 0.52 - 24, bw: 54, bh: 48 },
            { x: 76, y: h * 0.7 - 24, bw: 54, bh: 48 },
            { x: 16, y: h * 0.84 - 24, bw: 54, bh: 48 },
          ];
        }
        // Tier 3 (10 Lakh): 2×4 dense wall of phones across the entire left edge!
        const rows = [0.16, 0.39, 0.62, 0.85];
        const list: { x: number; y: number; bw: number; bh: number }[] = [];
        rows.forEach((f, rIdx) => {
          list.push({ x: 14, y: h * f - 23, bw: 50, bh: 46 });
          list.push({ x: 72, y: h * f - 23 + (rIdx % 2 === 0 ? 5 : -5), bw: 50, bh: 46 });
        });
        return list;
      };

      const draw = () => {
        tick += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const midY = h * 0.52;
        const phones = getPhones(h, tier);

        // Smooth heat / crash physics in Single Server mode
        const targetHeat = scaled ? 0.12 + tier * 0.14 : tier === 0 ? 0.04 : tier === 1 ? 0.5 : tier === 2 ? 0.96 : 1.0;
        heat += (targetHeat - heat) * 0.05;
        if (!scaled && tier === 3) {
          crashTimer += 1;
          if (crashTimer > 55) crashed = true;
        } else {
          crashed = false;
          crashTimer = 0;
        }

        // Spawn incoming user request packets directly from the active phones!
        const rate = tierMeta[tier].spawnRate;
        spawnAcc += rate;
        while (spawnAcc >= 1 && packets.length < 160) {
          spawnAcc -= 1;
          const src = phones[Math.floor(Math.random() * phones.length)];
          packets.push({
            x: src.x + src.bw + 4,
            y: src.y + src.bh / 2 + (Math.random() - 0.5) * 10,
            vx: 4.0 + Math.random() * 1.4,
            vy: 0,
            state: 'incoming',
            lane: Math.floor(Math.random() * 4),
            life: 140,
          });
        }

        // Emit smoke & red sparks when single server is overheating / crashed!
        if (!scaled && (tier >= 2 || heat > 0.78)) {
          const sx = w * 0.52;
          const sy = midY - 46;
          if (Math.random() < (crashed ? 0.55 : 0.35)) {
            smokes.push({
              x: sx + (Math.random() - 0.5) * 86,
              y: sy + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.5) * 0.9,
              vy: -1.1 - Math.random() * 1.2,
              r: 6 + Math.random() * 10,
              alpha: 0.72,
              isSpark: !crashed && Math.random() < 0.45,
            });
          }
        }

        // Advance smoke particles
        for (let i = smokes.length - 1; i >= 0; i -= 1) {
          const sm = smokes[i];
          sm.x += sm.vx;
          sm.y += sm.vy;
          sm.r += 0.14;
          sm.alpha -= 0.016;
          if (sm.alpha <= 0.02) smokes.splice(i, 1);
        }

        ctx.clearRect(0, 0, w, h);

        // Subtle graph grid
        ctx.strokeStyle = 'rgba(20, 20, 19, 0.045)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 28) {
          ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 28) {
          ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        // Left: 1 Phone (1 User) -> Multiple Phones firing from all over (1k / 1L / 10L)
        const phoneBg = !scaled && tier >= 2 ? '#FDEBF3' : '#EEF2FF';
        phones.forEach((ph, idx) => {
          drawCard(ph.x, ph.y, ph.bw, ph.bh, phoneBg, '#141413', tier <= 1);
          ctx.fillStyle = '#141413';
          ctx.textAlign = 'center';
          if (tier === 0) {
            ctx.font = '26px sans-serif';
            ctx.fillText('📱', ph.x + ph.bw / 2, ph.y + 42);
            ctx.font = '700 12px "Zimula", sans-serif';
            ctx.fillText('1 User', ph.x + ph.bw / 2, ph.y + 68);
            ctx.fillStyle = '#4E4A44';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.fillText('REQUESTS', ph.x + ph.bw / 2, ph.y + 86);
          } else if (tier === 1) {
            ctx.font = '18px sans-serif';
            ctx.fillText('📱', ph.x + ph.bw / 2, ph.y + 27);
            ctx.fillStyle = '#4E4A44';
            ctx.font = '700 8px "JetBrains Mono", monospace';
            ctx.fillText(`Group ${idx + 1}`, ph.x + ph.bw / 2, ph.y + 44);
          } else {
            ctx.font = '20px sans-serif';
            ctx.fillText('📱', ph.x + ph.bw / 2, ph.y + 30);
          }
        });

        if (tier >= 2) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(14, h - 24, 108, 19, 6);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(tier === 2 ? '1 LAKH PHONES' : '10 LAKH PHONES', 68, h - 11.5);
        }

        if (!scaled) {
          // ======================================================
          // MODE A: SINGLE SERVER (Chokes, Shakes, Overheats, CRASHES!)
          // ======================================================
          const srvW = 196;
          const srvH = 126;
          const baseSrvX = w * 0.52 - srvW / 2;
          const baseSrvY = midY - srvH / 2;
          const shakeAmt = crashed ? 0 : tier === 2 ? 5 : tier === 3 ? 8 : 0;
          const srvX = baseSrvX + (shakeAmt ? Math.sin(tick * 1.9) * shakeAmt : 0);
          const srvY = baseSrvY + (shakeAmt ? Math.cos(tick * 2.3) * (shakeAmt * 0.5) : 0);

          const dbW = 148;
          const dbH = 92;
          const dbX = w - dbW - 24;
          const dbY = midY - dbH / 2;

          // Wire: Server -> DB
          ctx.strokeStyle = crashed ? '#d6286e' : 'rgba(20,20,19,0.22)';
          ctx.lineWidth = 2.6;
          ctx.setLineDash(crashed ? [5, 5] : []);
          ctx.beginPath();
          ctx.moveTo(srvX + srvW, midY);
          ctx.lineTo(dbX, midY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Update packets hitting the single server
          for (let i = packets.length - 1; i >= 0; i -= 1) {
            const p = packets[i];
            if (p.state === 'incoming') {
              const targetY = midY + (p.y - midY) * 0.92;
              p.y += (targetY - p.y) * 0.08;
              p.x += p.vx;
              if (p.x >= baseSrvX - 8) {
                if (crashed || (tier === 2 && Math.random() < 0.65) || (tier === 3 && Math.random() < 0.96)) {
                  p.state = 'dropped';
                  p.vx = -(2.2 + Math.random() * 2.6);
                  p.vy = (Math.random() - 0.5) * 4.8;
                  p.life = 44;
                  p.label = crashed ? '💀 DOWN' : '✕ 503';
                } else {
                  p.state = 'ok';
                  p.vx = 3.8;
                  p.vy = (Math.random() - 0.5) * 0.8;
                  p.life = 55;
                }
              }
            } else if (p.state === 'ok') {
              p.x += p.vx;
              p.y += p.vy;
              p.life -= 1;
              if (p.x > dbX + 20 || p.life <= 0) packets.splice(i, 1);
            } else if (p.state === 'dropped') {
              p.x += p.vx;
              p.y += p.vy;
              p.vy += 0.12;
              p.life -= 1;
              if (p.life <= 0) packets.splice(i, 1);
            }
          }

          // Draw packets
          packets.forEach((p) => {
            ctx.save();
            if (p.state === 'incoming') {
              ctx.fillStyle = tier >= 2 ? '#F05D9B' : '#8FA8FF';
              ctx.strokeStyle = '#141413';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(p.x, p.y, tier >= 2 ? 5.2 : 6.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (p.state === 'ok') {
              ctx.fillStyle = '#1BA89B';
              ctx.strokeStyle = '#141413';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
            } else if (p.state === 'dropped') {
              ctx.globalAlpha = Math.max(0, p.life / 44);
              ctx.fillStyle = '#D90429';
              ctx.beginPath();
              ctx.roundRect(p.x - 24, p.y - 9, 48, 18, 6);
              ctx.fill();
              ctx.fillStyle = '#FFFFFF';
              ctx.font = '700 8px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(p.label || '✕ 503', p.x, p.y + 3);
            }
            ctx.restore();
          });

          // Draw smoke & sparks behind/above server
          smokes.forEach((sm) => {
            ctx.save();
            ctx.globalAlpha = sm.alpha;
            ctx.fillStyle = sm.isSpark ? '#F7C948' : crashed ? '#27272A' : '#71717A';
            ctx.beginPath();
            ctx.arc(sm.x, sm.y, sm.isSpark ? 3.5 : sm.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          // Draw Single Server Box (with thermal color shift + live CPU bar + CRASH state)
          const srvBg = crashed ? '#18181B' : tier >= 2 ? '#FDEBF3' : tier === 1 ? '#FEF6D8' : '#E3F7F4';
          const srvBorder = crashed ? '#D90429' : tier >= 2 ? '#D90429' : '#141413';
          drawCard(srvX, srvY, srvW, srvH, srvBg, srvBorder);

          ctx.textAlign = 'center';
          ctx.fillStyle = crashed ? '#FFFFFF' : '#141413';
          ctx.font = '700 13.5px "Zimula", sans-serif';
          ctx.fillText(
            crashed ? '💀 SERVER CRASHED' : tier >= 2 ? '🔥 1× API Server' : '🖥️ 1× API Server',
            srvX + srvW / 2,
            srvY + 30
          );

          ctx.fillStyle = crashed ? '#FCA5A5' : tier >= 2 ? '#D90429' : '#4E4A44';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillText(
            crashed ? 'OUT OF MEMORY (OOM)' : tier === 2 ? 'CHOKING · QUEUE FULL!' : tier === 1 ? 'Handling traffic...' : 'localhost:3000 · Idle',
            srvX + srvW / 2,
            srvY + 48
          );

          // Live CPU Meter bar inside the server
          const barX = srvX + 20;
          const barY = srvY + 66;
          const barW = srvW - 40;
          ctx.fillStyle = crashed ? '#27272A' : '#FFFFFF';
          ctx.strokeStyle = crashed ? '#52525B' : '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, 18, 9);
          ctx.fill();
          ctx.stroke();

          const fillPct = crashed ? 1 : Math.min(1, heat);
          ctx.fillStyle = crashed ? '#D90429' : heat > 0.78 ? '#D90429' : heat > 0.4 ? '#F7C948' : '#1BA89B';
          ctx.beginPath();
          ctx.roundRect(barX + 2, barY + 2, Math.max(8, (barW - 4) * fillPct), 14, 7);
          ctx.fill();

          ctx.fillStyle = crashed ? '#FFFFFF' : '#141413';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(
            crashed ? 'CPU: DEAD · 0 req/s' : `CPU: ${Math.round(fillPct * 100)}%`,
            srvX + srvW / 2,
            barY + 34
          );

          // Draw Primary DB Box (locks up under overload!)
          const dbDead = crashed || tier >= 2;
          drawCard(dbX, dbY, dbW, dbH, dbDead ? '#FDEBF3' : '#FFFFFF', dbDead ? '#D90429' : '#141413');
          ctx.fillStyle = '#141413';
          ctx.font = '700 12.5px "Zimula", sans-serif';
          ctx.fillText('🗄️ 1× Database', dbX + dbW / 2, dbY + 34);
          ctx.fillStyle = dbDead ? '#D90429' : '#138a7f';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText(crashed ? '✕ UNREACHABLE' : tier === 2 ? '🔒 CONNECTIONS FULL' : '✓ Fast queries', dbX + dbW / 2, dbY + 56);

          // Top warning banner when crashing!
          if (crashed) {
            ctx.fillStyle = '#D90429';
            ctx.beginPath();
            ctx.roundRect(w / 2 - 196, 10, 392, 26, 9);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            ctx.fillText('⚠️ APP IS DOWN — 10 LAKH USERS HITTING A DEAD SERVER', w / 2, 27);
          } else if (tier === 2) {
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(w / 2 - 188, 10, 376, 24, 8);
            ctx.fill();
            ctx.fillStyle = '#F7C948';
            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            ctx.fillText('🔥 1 server overwhelmed — users getting 503 Timeout errors!', w / 2, 26);
          }
        } else {
          // ======================================================
          // MODE B: SCALED SYSTEM (LB -> 4 Parallel Servers -> Cache + DB)
          // ======================================================
          const lbX = 186;
          const lbW = 112;
          const lbH = 92;
          const srvX = w * 0.45;
          const srvW = 138;
          const srvH = 44;
          const srvYs = [h * 0.19, h * 0.4, h * 0.61, h * 0.82];

          const cacheX = w - 210;
          const cacheW = 188;
          const cacheY = h * 0.25 - 38;
          const dbY = h * 0.72 - 38;

          // Connecting lines
          ctx.strokeStyle = 'rgba(27, 168, 155, 0.34)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(124, midY);
          ctx.lineTo(lbX, midY);
          srvYs.forEach((sy) => {
            ctx.moveTo(lbX + lbW, midY);
            ctx.lineTo(srvX, sy);
            ctx.moveTo(srvX + srvW, sy);
            ctx.lineTo(cacheX, cacheY + 38);
            ctx.moveTo(srvX + srvW, sy);
            ctx.lineTo(cacheX, dbY + 38);
          });
          ctx.stroke();

          // Update packets flowing smoothly through the scaled cluster!
          for (let i = packets.length - 1; i >= 0; i -= 1) {
            const p = packets[i];
            if (p.state === 'incoming') {
              p.x += p.vx * 1.15;
              const targetY = p.x < lbX + lbW / 2 ? midY : srvYs[p.lane];
              p.y += (targetY - p.y) * 0.14;
              if (p.x >= srvX + srvW) {
                p.state = Math.random() < 0.78 ? 'cached' : 'ok';
              }
            } else {
              const destY = p.state === 'cached' ? cacheY + 38 : dbY + 38;
              p.x += 4.6;
              p.y += (destY - p.y) * 0.14;
              if (p.x >= cacheX + 12) packets.splice(i, 1);
            }
          }

          // Draw flowing teal & yellow packets
          packets.forEach((p) => {
            ctx.fillStyle = p.state === 'cached' ? '#F7C948' : '#1BA89B';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });

          // 1. Load Balancer
          drawCard(lbX, midY - lbH / 2, lbW, lbH, '#FEF6D8');
          ctx.fillStyle = '#141413';
          ctx.textAlign = 'center';
          ctx.font = '700 12px "Zimula", sans-serif';
          ctx.fillText('🧭 Host (LB)', lbX + lbW / 2, midY - 4);
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText('Splits traffic', lbX + lbW / 2, midY + 14);

          // 2. 4 Parallel Servers (all calm & green!)
          const podLoad = tier === 0 ? 4 : tier === 1 ? 14 : tier === 2 ? 38 : 62;
          srvYs.forEach((sy, idx) => {
            drawCard(srvX, sy - srvH / 2, srvW, srvH, '#E3F7F4', '#141413', false);
            ctx.fillStyle = '#141413';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'left';
            ctx.fillText(`🖥️ Server ${idx + 1}`, srvX + 10, sy - 2);
            ctx.fillStyle = '#138a7f';
            ctx.textAlign = 'right';
            ctx.fillText(`${podLoad}%`, srvX + srvW - 10, sy - 2);

            // Tiny green load bar
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(srvX + 10, sy + 6, srvW - 20, 7, 4);
            ctx.fill();
            ctx.fillStyle = '#1BA89B';
            ctx.beginPath();
            ctx.roundRect(srvX + 10, sy + 6, Math.max(6, (srvW - 20) * (podLoad / 100)), 7, 4);
            ctx.fill();
          });

          // 3. Cache (RAM) + Sharded DB
          drawCard(cacheX, cacheY, cacheW, 76, '#FEF6D8');
          ctx.textAlign = 'center';
          ctx.fillStyle = '#141413';
          ctx.font = '700 12px "Zimula", sans-serif';
          ctx.fillText('⚡ Fast Cache (RAM)', cacheX + cacheW / 2, cacheY + 28);
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText('80% reads in 0.1ms ✓', cacheX + cacheW / 2, cacheY + 48);

          drawCard(cacheX, dbY, cacheW, 76, '#EEF2FF');
          ctx.fillStyle = '#141413';
          ctx.font = '700 12px "Zimula", sans-serif';
          ctx.fillText('🗄️ Sharded DBs', cacheX + cacheW / 2, dbY + 28);
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText('Clean writes · Zero lock', cacheX + cacheW / 2, dbY + 48);

          // Calm top status banner
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('✓ Traffic split across servers + absorbed by Cache — 10 Lakh users, 0 crashes!', w / 2, 18);
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _step?: (s: number) => void })._step?.(step);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // SLIDE 8: HLD VS LLD
  {
    id: 'hld-vs-lld',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'HLD vs. LLD: City Map vs. Room Blueprint',
    steps: 2,
    notes:
      'HLD is the City Map (servers, databases, queues). LLD is the Room Blueprint (SQL tables, API contracts, locking code).',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">02 · TWO LEVELS OF ZOOM</div>
              <h2 class="title"><span class="hl-yellow">HLD</span> vs. <span class="hl-blue">LLD</span></h2>
              <p class="subtitle">City map vs. room blueprint — great engineers zoom effortlessly between both.</p>
            </div>
          </div>

          <div class="grid-2">
            <div class="card card-yellow" data-step="1">
              <div class="between">
                <span class="badge ink">HLD · HIGH-LEVEL</span>
                <span class="mono small" style="font-weight:700;">🗺️ CITY MAP</span>
              </div>
              <h3 style="margin:10px 0 6px; font-family:var(--font-display); font-size:1.35rem;">Servers, Databases &amp; Queues</h3>
              <pre class="code-box mt-sm" style="font-size:0.78rem;">[Rider App] ──▶ [API Gateway / LB]
                     │
       ┌─────────────┴─────────────┐
       ▼                           ▼
[Matching Service]          [Location Service]
   │         │                     │
   ▼         ▼                     ▼
[Redis]   [Kafka Queue]     [Geo-Sharded DB]</pre>
              <div class="row mt-sm">
                <span class="badge">Load Balancers</span>
                <span class="badge">Caches</span>
                <span class="badge">Queues</span>
              </div>
            </div>

            <div class="card card-blue" data-step="2">
              <div class="between">
                <span class="badge ink">LLD · LOW-LEVEL</span>
                <span class="mono small" style="font-weight:700;">📐 ROOM BLUEPRINT</span>
              </div>
              <h3 style="margin:10px 0 6px; font-family:var(--font-display); font-size:1.35rem;">Tables, APIs &amp; Code</h3>
              <pre class="code-box mt-sm" style="font-size:0.78rem;"><span class="cm">// Table: rides</span>
id UUID PK, rider_id UUID, driver_id UUID,
status ENUM(<span class="str">'SEARCHING'</span>,<span class="str">'LOCKED'</span>,<span class="str">'ONGOING'</span>)

<span class="cm">// API Endpoint</span>
POST /v1/rides/book { pickup, drop, surgeId }

<span class="cm">// Atomic Lock</span>
<span class="kw">await</span> redis.<span class="fn">set</span>(<span class="str">'lock:drv:'</span> + id, riderId, <span class="str">'NX'</span>, <span class="str">'EX'</span>, <span class="num">15</span>);</pre>
              <div class="row mt-sm">
                <span class="badge">Schemas</span>
                <span class="badge">REST / gRPC</span>
                <span class="badge">Edge Cases</span>
              </div>
            </div>
          </div>
        </div>
      `;
    },
  },

  // BUILDING BLOCK 01: CLIENT, SERVER & API (Customer, Waiter & Kitchen — Clean Stateful Lifecycle)
  {
    id: 'bb-client-server-api',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 1: Client, Server & API',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 01 · CLIENT, SERVER &amp; API</div>
              <h2 class="title">Customer, <span class="hl-blue">Waiter</span> &amp; Kitchen.</h2>
              <p class="subtitle">Your phone (<strong>Client</strong>) orders through the <strong>API</strong> (Waiter) — it never walks straight into the Kitchen (<strong>Server &amp; DB</strong>).</p>
            </div>
            <div class="row">
              <button id="bb1-order" class="btn btn-yellow">🍽️ Order via Waiter</button>
              <button id="bb1-rush" class="btn btn-rose">🚫 Walk into Kitchen</button>
            </div>
          </div>

          <canvas id="bb1-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Customer = Client</div>
              <div id="bb1-cust" class="stat-v" style="font-size:1.08rem;">Ordering Biryani...</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Waiter = API</div>
              <div id="bb1-status" class="stat-v" style="font-size:1.08rem;">Carrying Request →</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Kitchen = Server + DB</div>
              <div id="bb1-kit" class="stat-v" style="font-size:1.08rem;">Protected behind door</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('bb1-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let mode: 'waiter' | 'breach' = 'waiter';
      let tick = 0;
      let rafId = 0;
      const WAITER_CYCLE = 250; // 0..65 walk to kitchen, 65..135 chef cooks, 135..200 walk back, 200..250 served pause
      const BREACH_CYCLE = 150; // 0..55 walk to door, 55..95 bonk + 403, 95..150 walk back

      const setTxt = (id: string, txt: string, color?: string) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = txt;
        if (color) el.style.color = color;
      };

      const trigger = (m: 'waiter' | 'breach') => {
        mode = m;
        tick = 0;
        const b1 = document.getElementById('bb1-order');
        const b2 = document.getElementById('bb1-rush');
        if (b1) b1.className = m === 'waiter' ? 'btn btn-yellow' : 'btn';
        if (b2) b2.className = m === 'breach' ? 'btn btn-rose' : 'btn';
      };

      document.getElementById('bb1-order')?.addEventListener('click', () => trigger('waiter'));
      document.getElementById('bb1-rush')?.addEventListener('click', () => trigger('breach'));
      (this as unknown as { _trig?: (m: 'waiter' | 'breach') => void })._trig = trigger;
      trigger('waiter');

      const drawZone = (x: number, y: number, bw: number, bh: number, title: string, sub: string, bg: string) => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 4, y + 4, bw, bh, 16);
        ctx.fill();
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 14px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + bw / 2, y + 32);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + 50);
        ctx.textAlign = 'left';
      };

      const drawBubble = (x: number, y: number, text: string, bg: string, border = '#141413', textColor = '#141413') => {
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        const tw = Math.max(110, ctx.measureText(text).width + 24);
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - tw / 2, y - 16, tw, 30, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = textColor;
        ctx.textAlign = 'center';
        ctx.fillText(text, x, y + 3);
        ctx.textAlign = 'left';
      };

      const draw = () => {
        tick += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h * 0.54;
        const custX = 32;
        const custW = 196;
        const kitW = 212;
        const kitX = w - kitW - 32;
        const wallX = kitX - 40;

        // Security wall + pass-through window
        ctx.strokeStyle = mode === 'breach' ? '#F05D9B' : '#141413';
        ctx.lineWidth = mode === 'breach' ? 3 : 2.2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(wallX, 34);
        ctx.lineTo(wallX, h - 22);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = mode === 'breach' ? '#FDEBF3' : '#FFFFFF';
        ctx.strokeStyle = mode === 'breach' ? '#F05D9B' : '#141413';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(wallX - 66, 12, 132, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = mode === 'breach' ? '#d6286e' : '#141413';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('🔒 STAFF / API ONLY', wallX, 26);

        // Floor path
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(custX + custW, cy);
        ctx.lineTo(kitX, cy);
        ctx.stroke();

        const isServed = mode === 'waiter' && (tick % WAITER_CYCLE) >= 200;
        const isCooking = mode === 'waiter' && (tick % WAITER_CYCLE) >= 65 && (tick % WAITER_CYCLE) < 135;

        drawZone(custX, cy - 68, custW, 136, '📱 Customer Table', 'CLIENT (Phone App)', isServed ? '#E3F7F4' : '#FEF6D8');
        drawZone(kitX, cy - 68, kitW, 136, '🍳 Kitchen', 'SERVER + DATABASE', isCooking ? '#FEF6D8' : '#EEF2FF');

        // Inside Customer Table
        ctx.textAlign = 'center';
        if (isServed) {
          ctx.font = '26px sans-serif';
          ctx.fillText('🍛', custX + custW / 2, cy + 28);
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText('✓ Dish served!', custX + custW / 2, cy + 52);
        } else {
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText(mode === 'waiter' ? 'Waiting at table...' : 'Leaving table!', custX + custW / 2, cy + 32);
        }

        // Inside Kitchen: Chef cooking bar
        if (isCooking) {
          const cookPct = ((tick % WAITER_CYCLE) - 65) / 70;
          ctx.fillStyle = '#141413';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('🔥 Chef querying DB & cooking', kitX + kitW / 2, cy + 16);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(kitX + 22, cy + 26, kitW - 44, 16, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#1BA89B';
          ctx.beginPath();
          ctx.roundRect(kitX + 24, cy + 28, Math.max(8, (kitW - 48) * cookPct), 12, 6);
          ctx.fill();
        } else {
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('DB safe behind door', kitX + kitW / 2, cy + 32);
        }

        if (mode === 'waiter') {
          const t = tick % WAITER_CYCLE;
          const startX = custX + custW + 26;
          const endX = wallX - 18;
          let wx = startX;
          let bg = '#F7C948';
          let bubble = '';

          if (t < 65) {
            wx = startX + (t / 65) * (endX - startX);
            bg = '#F7C948';
            bubble = '📝 POST /order { biryani }';
            setTxt('bb1-cust', 'Sent order to Waiter', '#141413');
            setTxt('bb1-status', 'POST /order → Kitchen', '#141413');
            setTxt('bb1-kit', 'Waiting for ticket', '#4E4A44');
          } else if (t < 135) {
            wx = endX;
            bg = '#8FA8FF';
            bubble = '⏳ Waiting at pass-through...';
            setTxt('bb1-cust', 'Relaxing at table', '#141413');
            setTxt('bb1-status', 'Order handed to Chef', '#141413');
            setTxt('bb1-kit', '🔥 Cooking Biryani...', '#138a7f');
          } else if (t < 200) {
            wx = endX - ((t - 135) / 65) * (endX - startX);
            bg = '#1BA89B';
            bubble = '🍛 200 OK · Hot Biryani!';
            setTxt('bb1-cust', 'Food incoming!', '#138a7f');
            setTxt('bb1-status', '200 OK → Bringing JSON', '#138a7f');
            setTxt('bb1-kit', 'Plated & handed off ✓', '#138a7f');
          } else {
            wx = startX;
            bg = '#1BA89B';
            bubble = '✓ Served at table!';
            setTxt('bb1-cust', 'Eating Biryani ✓', '#138a7f');
            setTxt('bb1-status', 'Ready for next order', '#138a7f');
            setTxt('bb1-kit', 'Protected behind door', '#141413');
          }

          // Waiter Avatar
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(wx, cy, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = bg === '#1BA89B' ? '#FFFFFF' : '#141413';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('API', wx, cy + 4);
          drawBubble(wx, cy - 48, bubble, '#FFFFFF');
        } else {
          const t = tick % BREACH_CYCLE;
          const startX = custX + custW + 24;
          const hitX = wallX - 24;
          let ux = startX;
          let hit = false;

          if (t < 55) {
            ux = startX + (t / 55) * (hitX - startX);
            setTxt('bb1-cust', 'Walking into Kitchen!', '#d6286e');
            setTxt('bb1-status', 'Bypassed Waiter (API)', '#d6286e');
            setTxt('bb1-kit', 'Locking door...', '#d6286e');
          } else if (t < 95) {
            const shake = Math.sin((t - 55) * 1.1) * 4;
            ux = hitX - 4 + shake;
            hit = true;
            setTxt('bb1-cust', 'Bounced off door!', '#d6286e');
            setTxt('bb1-status', '403 FORBIDDEN ✕', '#d6286e');
            setTxt('bb1-kit', 'DB Safe (Blocked)', '#138a7f');
          } else {
            ux = hitX - ((t - 95) / 55) * (hitX - startX);
          }

          if (hit) {
            ctx.strokeStyle = '#F05D9B';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(wallX, cy, 26 + ((t - 55) % 14), 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.fillStyle = '#F05D9B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(ux, cy, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('USER', ux, cy + 4);

          if (t >= 52 && t < 115) {
            drawBubble(wallX - 20, cy - 54, '✕ 403 FORBIDDEN · NO DIRECT DB ACCESS', '#FDEBF3', '#F05D9B', '#d6286e');
          }
        }
        ctx.textAlign = 'left';

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _trig?: (m: 'waiter' | 'breach') => void })._trig?.(step >= 2 ? 'breach' : 'waiter');
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // BUILDING BLOCK 02: LOAD BALANCER (The Restaurant Host — Real Seat Capacity + Real 503 Drops)
  {
    id: 'bb-load-balancer',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 2: Load Balancer',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 02 · LOAD BALANCER</div>
              <h2 class="title">The <span class="hl-yellow">Restaurant Host</span>.</h2>
              <p class="subtitle">Each server only has <strong>4 seats</strong>. Without a host, everyone piles onto Server A and gets dropped (503) while B &amp; C sit empty.</p>
            </div>
            <div class="row">
              <button id="bb2-no" class="btn btn-rose">❌ No Host</button>
              <button id="bb2-yes" class="btn">✅ With Host (LB)</button>
              <button id="bb2-rush" class="btn btn-yellow">👥 Rush (+6)</button>
            </div>
          </div>

          <canvas id="bb2-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Seated Right Now</div>
              <div id="bb2-seats" class="stat-v">A: 0/4 · B: 0/4 · C: 0/4</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Served Successfully</div>
              <div id="bb2-served" class="stat-v" style="color:#138a7f;">0</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Dropped (503 Full)</div>
              <div id="bb2-dropped" class="stat-v" style="color:#d6286e;">0</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('bb2-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const MAX_SEATS = 4;
      const SERVICE_FRAMES = 175;

      type WalkingGuest = { id: number; p: number; target: number; color: string };
      type Seat = { id: number; timer: number; color: string };
      type Bouncer = { x: number; y: number; vx: number; vy: number; life: number };

      let balanced = false;
      let nextGuestId = 1;
      let walking: WalkingGuest[] = [];
      let servers: Seat[][] = [[], [], []];
      let bouncers: Bouncer[] = [];
      let served = 0;
      let dropped = 0;
      let spawnCooldown = 0;
      let pendingRush = 0;
      let rafId = 0;
      const colors = ['#F7C948', '#8FA8FF', '#1BA89B', '#FF9F68'];

      const syncStats = () => {
        const sEl = document.getElementById('bb2-seats');
        const okEl = document.getElementById('bb2-served');
        const drEl = document.getElementById('bb2-dropped');
        if (sEl) sEl.textContent = `A: ${servers[0].length}/4 · B: ${servers[1].length}/4 · C: ${servers[2].length}/4`;
        if (okEl) okEl.textContent = String(served);
        if (drEl) {
          drEl.textContent = String(dropped);
          drEl.style.color = dropped > 0 ? '#d6286e' : '#138a7f';
        }
      };

      const spawnGuest = () => {
        let target = 0;
        if (balanced) {
          // Pick server with fewest (seated + walking to it)
          const loads = [0, 1, 2].map(
            (i) => servers[i].length + walking.filter((g) => g.target === i).length
          );
          target = loads.indexOf(Math.min(...loads));
        }
        const id = nextGuestId++;
        walking.push({ id, p: 0, target, color: colors[id % colors.length] });
      };

      const setMode = (b: boolean) => {
        balanced = b;
        walking = [];
        servers = [[], [], []];
        bouncers = [];
        served = 0;
        dropped = 0;
        pendingRush = 5;
        spawnCooldown = 4;
        const bNo = document.getElementById('bb2-no');
        const bYes = document.getElementById('bb2-yes');
        if (bNo) bNo.className = !b ? 'btn btn-rose' : 'btn';
        if (bYes) bYes.className = b ? 'btn btn-teal' : 'btn';
        syncStats();
      };

      document.getElementById('bb2-no')?.addEventListener('click', () => setMode(false));
      document.getElementById('bb2-yes')?.addEventListener('click', () => setMode(true));
      document.getElementById('bb2-rush')?.addEventListener('click', () => {
        pendingRush += 6;
      });
      (this as unknown as { _set?: (b: boolean) => void })._set = setMode;
      setMode(false);

      const draw = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const doorX = 96;
        const hostX = w * 0.41;
        const srvX = w - 252;
        const srvW = 224;
        const midY = h / 2;
        const srvYs = [h * 0.21, h * 0.5, h * 0.79];

        // Steady trickle + rush bursts
        spawnCooldown -= 1;
        if (pendingRush > 0 && spawnCooldown <= 0) {
          spawnGuest();
          pendingRush -= 1;
          spawnCooldown = 14;
        } else if (spawnCooldown <= 0) {
          spawnGuest();
          spawnCooldown = 34;
        }

        // Advance seated guests
        servers.forEach((seats) => {
          for (let i = seats.length - 1; i >= 0; i -= 1) {
            seats[i].timer += 1;
            if (seats[i].timer >= SERVICE_FRAMES) {
              seats.splice(i, 1);
              served += 1;
            }
          }
        });

        // Advance walking guests
        for (let i = walking.length - 1; i >= 0; i -= 1) {
          const g = walking[i];
          g.p += 0.017;
          if (g.p >= 1) {
            if (servers[g.target].length < MAX_SEATS) {
              servers[g.target].push({ id: g.id, timer: 0, color: g.color });
            } else {
              dropped += 1;
              bouncers.push({ x: srvX - 8, y: srvYs[g.target], vx: -1.6, vy: -1.1, life: 48 });
            }
            walking.splice(i, 1);
          }
        }

        // Advance bounced 503 drops
        for (let i = bouncers.length - 1; i >= 0; i -= 1) {
          bouncers[i].x += bouncers[i].vx;
          bouncers[i].y += bouncers[i].vy;
          bouncers[i].life -= 1;
          if (bouncers[i].life <= 0) bouncers.splice(i, 1);
        }

        syncStats();

        // Paths
        ctx.strokeStyle = 'rgba(20,20,19,0.2)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(doorX + 64, midY);
        ctx.lineTo(hostX, midY);
        srvYs.forEach((sy, idx) => {
          if (balanced || idx === 0) {
            ctx.moveTo(hostX, midY);
            ctx.lineTo(srvX, sy);
          }
        });
        ctx.stroke();

        // Entrance
        ctx.fillStyle = '#FEF6D8';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(28, midY - 40, 134, 80, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 12.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚪 Incoming', 95, midY - 4);
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText('Live requests', 95, midY + 14);

        // Host / LB box
        if (balanced) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(hostX - 66, midY - 37, 138, 74, 14);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(hostX - 69, midY - 40, 138, 74, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 12.5px "Zimula", sans-serif';
          ctx.fillText('🧭 Host (LB)', hostX, midY - 5);
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.fillText('Least-Busy Route', hostX, midY + 13);
        } else {
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.roundRect(hostX - 58, midY - 26, 116, 52, 12);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('NO HOST', hostX, midY + 4);
        }

        // Walking Guests
        walking.forEach((g) => {
          let gx: number;
          let gy: number;
          if (g.p < 0.42) {
            const sub = g.p / 0.42;
            gx = doorX + 64 + sub * (hostX - (doorX + 64));
            gy = midY;
          } else {
            const sub = (g.p - 0.42) / 0.58;
            gx = hostX + sub * (srvX - hostX);
            gy = midY + sub * (srvYs[g.target] - midY);
          }
          ctx.fillStyle = g.color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(gx, gy, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Bounced 503 tags
        bouncers.forEach((b) => {
          ctx.globalAlpha = Math.max(0, b.life / 48);
          ctx.fillStyle = '#F05D9B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(b.x - 42, b.y - 12, 84, 22, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('✕ 503 FULL', b.x, b.y + 3);
          ctx.globalAlpha = 1;
        });

        // 3 Servers with 4 real visible seat slots each
        ['Server A', 'Server B', 'Server C'].forEach((name, idx) => {
          const sy = srvYs[idx];
          const seats = servers[idx];
          const full = seats.length >= MAX_SEATS;
          const idle = seats.length === 0;
          const bg = full ? '#FDEBF3' : idle ? '#FAF8F4' : '#E3F7F4';

          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(srvX + 3, sy - 33, srvW, 66, 12);
          ctx.fill();
          ctx.fillStyle = bg;
          ctx.strokeStyle = full ? '#F05D9B' : '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(srvX, sy - 36, srvW, 66, 12);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 11.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(full ? `${name} 🔥` : name, srvX + 12, sy - 14);
          ctx.fillStyle = full ? '#d6286e' : '#4E4A44';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${seats.length}/${MAX_SEATS} seats`, srvX + srvW - 12, sy - 14);

          // 4 physical seats
          for (let s = 0; s < MAX_SEATS; s += 1) {
            const slotX = srvX + 12 + s * 51;
            const seat = seats[s];
            ctx.fillStyle = seat ? seat.color : '#FFFFFF';
            ctx.strokeStyle = seat ? '#141413' : 'rgba(20,20,19,0.22)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(slotX, sy - 4, 44, 24, 7);
            ctx.fill();
            ctx.stroke();
            if (seat) {
              const pct = Math.min(1, seat.timer / SERVICE_FRAMES);
              ctx.fillStyle = 'rgba(20,20,19,0.18)';
              ctx.beginPath();
              ctx.roundRect(slotX + 2, sy + 14, 40 * pct, 4, 2);
              ctx.fill();
              ctx.fillStyle = '#141413';
              ctx.font = '700 8.5px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`#${seat.id}`, slotX + 22, sy + 10);
            }
          }
          ctx.textAlign = 'left';
        });

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _set?: (b: boolean) => void })._set?.(step >= 2);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // BUILDING BLOCK 03: CACHING (Desk Notebook vs. Walking to the Library — Sticky Note + Hit/Miss Counters)
  {
    id: 'bb-caching',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 3: Caching (RAM vs. Disk)',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 03 · CACHING (RAM VS. DISK)</div>
              <h2 class="title"><span class="hl-rose">Desk Notebook</span> vs. City Library.</h2>
              <p class="subtitle">1st request walks to the Disk DB (<strong>15 ms</strong>) and sticks a note on your Desk (RAM). Repeat requests read the note in <strong>0.1 ms</strong>.</p>
            </div>
            <div class="row">
              <button id="bb3-ask" class="btn btn-yellow">🔍 Ask "Top 10 Places"</button>
              <button id="bb3-clear" class="btn">↺ Clear Notebook</button>
            </div>
          </div>

          <canvas id="bb3-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Last Lookup</div>
              <div id="bb3-type" class="stat-v">Press Ask →</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Cache Misses (15 ms)</div>
              <div id="bb3-misses" class="stat-v" style="color:#d6286e;">0</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Cache Hits (0.1 ms)</div>
              <div id="bb3-hits" class="stat-v" style="color:#138a7f;">0</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('bb3-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let cached = false;
      let misses = 0;
      let hits = 0;
      let anim: 'none' | 'miss' | 'hit' = 'none';
      let tick = 0;
      let rafId = 0;

      const sync = (label: string, color: string) => {
        const t = document.getElementById('bb3-type');
        const m = document.getElementById('bb3-misses');
        const hi = document.getElementById('bb3-hits');
        if (t) { t.textContent = label; t.style.color = color; }
        if (m) m.textContent = String(misses);
        if (hi) hi.textContent = String(hits);
      };

      const ask = () => {
        tick = 0;
        if (!cached) {
          anim = 'miss';
          misses += 1;
          sync('MISS · Walking to Library (15 ms)', '#d6286e');
        } else {
          anim = 'hit';
          hits += 1;
          sync('⚡ HIT · Read Sticky Note (0.1 ms)', '#138a7f');
        }
      };

      const clearCache = () => {
        cached = false;
        anim = 'none';
        sync('Notebook wiped — next ask will MISS', '#141413');
      };

      document.getElementById('bb3-ask')?.addEventListener('click', ask);
      document.getElementById('bb3-clear')?.addEventListener('click', clearCache);
      (this as unknown as { _ask?: () => void })._ask = ask;

      const drawBox = (x: number, y: number, bw: number, bh: number, title: string, sub: string, bg: string) => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 4, y + 4, bw, bh, 14);
        ctx.fill();
        ctx.fillStyle = bg;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + bw / 2, y + 32);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + 50);
        ctx.textAlign = 'left';
      };

      const draw = () => {
        if (anim === 'miss') {
          tick += 1;
          if (tick === 344) cached = true;
          if (tick > 368) anim = 'none';
        } else if (anim === 'hit') {
          tick += 1;
          if (tick > 50) anim = 'none';
        }

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h * 0.54;
        const deskX = 32;
        const noteX = 244;
        const libX = w - 224;

        // Short wire: Server -> Desk Notebook
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(deskX + 168, cy);
        ctx.lineTo(noteX, cy);
        ctx.stroke();

        // Long dashed road: Desk Notebook -> City Library
        ctx.strokeStyle = 'rgba(20,20,19,0.22)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(noteX + 188, cy);
        ctx.lineTo(libX, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#847E75';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('← SLOW DISK TRIP (15 ms · 150× slower) →', (noteX + 188 + libX) / 2, cy - 18);

        drawBox(deskX, cy - 64, 168, 128, '🖥️ Your Server', 'Handles user', '#EEF2FF');
        drawBox(noteX, cy - 64, 188, 128, '📓 Desk Notebook', 'REDIS (IN RAM)', cached ? '#FEF6D8' : '#FFFFFF');
        drawBox(libX, cy - 64, 192, 128, '🏛️ City Library', 'DISK DATABASE', '#FDEBF3');

        // Visible sticky note inside Desk Notebook once cached
        if (cached) {
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(noteX + 18, cy + 6, 152, 38, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('📌 Top 10 Places', noteX + 94, cy + 23);
          ctx.font = '600 8.5px "JetBrains Mono", monospace';
          ctx.fillText('Saved in RAM ✓', noteX + 94, cy + 37);
        } else {
          ctx.fillStyle = '#847E75';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('(Empty page)', noteX + 94, cy + 28);
        }

        // Animation packet
        if (anim === 'miss') {
          let px = deskX + 168;
          let color = '#F05D9B';
          let label = '';
          let elapsedMs = 0.1;

          if (tick < 14) {
            px = deskX + 168 + (tick / 14) * (noteX - (deskX + 168));
            label = '1. Check Desk Notebook... MISS!';
            elapsedMs = 0.1;
          } else if (tick < 164) {
            const sub = (tick - 14) / 150;
            px = noteX + 188 + sub * (libX - (noteX + 188));
            label = '2. Slow walk all the way to City Library (Disk DB)...';
            elapsedMs = 0.1 + sub * 6.9;
          } else if (tick < 194) {
            px = libX;
            color = '#F05D9B';
            label = '3. Searching Disk shelves...';
            elapsedMs = 7.0 + ((tick - 164) / 30) * 1.5;
          } else if (tick < 344) {
            const sub = (tick - 194) / 150;
            px = libX - sub * (libX - (noteX + 188));
            color = '#F7C948';
            label = '4. Walking back from Library to jot Sticky Note...';
            elapsedMs = 8.5 + sub * 6.4;
          } else {
            const sub = Math.min(1, (tick - 344) / 18);
            px = noteX - sub * (noteX - (deskX + 168));
            color = '#1BA89B';
            label = '5. Saved in Notebook ✓ — next lookup will be instant!';
            elapsedMs = 15.0;
          }

          ctx.fillStyle = color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Live ticking stopwatch pill right above the slow-crawling packet
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(px - 34, cy - 36, 68, 20, 7);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`⏱ ${elapsedMs.toFixed(1)}ms`, px, cy - 22.5);

          ctx.fillStyle = '#141413';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, w / 2, 26);
        } else if (anim === 'hit') {
          const p = Math.min(1, tick / 16);
          const start = deskX + 168;
          const end = noteX;
          const px = p < 0.5 ? start + (p / 0.5) * (end - start) : end - ((p - 0.5) / 0.5) * (end - start);
          ctx.fillStyle = '#1BA89B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#138a7f';
          ctx.font = '700 11.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⚡ CACHE HIT · Instant read from Desk Notebook in 0.1 ms!', w / 2, 26);
        }
        ctx.textAlign = 'left';

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step === 1 || step === 2) (this as unknown as { _ask?: () => void })._ask?.();
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // BUILDING BLOCK 04: QUEUES / ASYNC WORK (The Café Token Counter — Smooth Continuous Physical Motion)
  {
    id: 'bb-queues',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 4: Queues (Async Work)',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 04 · QUEUES (ASYNC WORK)</div>
              <h2 class="title">The <span class="hl-teal">Café Token Counter</span>.</h2>
              <p class="subtitle">Without a queue, everyone stalls behind one slow coffee. With a token rail, you pay in 0.3s, step aside, and baristas brew in parallel.</p>
            </div>
            <div class="row" style="flex-wrap:wrap;">
              <button id="bb4-sync" class="btn btn-rose">❌ Without Queue</button>
              <button id="bb4-async" class="btn">✅ With Token Queue</button>
              <button id="bb4-add" class="btn btn-yellow">☕ +1</button>
              <button id="bb4-rush" class="btn btn-yellow">🔥 Rush (+4)</button>
            </div>
          </div>

          <canvas id="bb4-canvas" class="sim-canvas" style="height:324px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">In Line at Counter</div>
              <div id="bb4-line-cnt" class="stat-v" style="color:#d6286e;">0 waiting</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Tickets on Rail</div>
              <div id="bb4-q-cnt" class="stat-v">— (No queue)</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Served ☕</div>
              <div id="bb4-served" class="stat-v" style="color:#138a7f;">0</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('bb4-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const PAY_FRAMES = 20;      // ~0.33s fast billing
      const BREW_FRAMES = 120;    // ~2.0s coffee brew

      type CustomerState = 'lining' | 'at_counter' | 'waiting' | 'walking_pickup' | 'exiting';
      type Customer = {
        id: number;
        state: CustomerState;
        x: number;
        y: number;
        tx: number;
        ty: number;
        hasCoffee: boolean;
        alpha: number;
        waitSlot: number | null;
        counted: boolean;
      };

      type TicketState = 'on_rail' | 'to_barista' | 'brewing' | 'done';
      type Ticket = {
        id: number;
        state: TicketState;
        x: number;
        y: number;
        tx: number;
        ty: number;
        baristaIdx: number | null;
      };

      type PickupCup = {
        id: number;
        x: number;
        y: number;
        tx: number;
        ty: number;
      };

      type Barista = {
        orderId: number | null;
        timer: number;
      };

      let asyncMode = false;
      let nextId = 1;
      let customers: Customer[] = [];
      let counterLine: number[] = [];      // customer IDs waiting to reach counter
      let activeCounterId: number | null = null;
      let counterTimer = 0;

      let railQueue: number[] = [];        // REAL FIFO queue: push() on enqueue, shift() on dequeue
      let tickets: Ticket[] = [];
      let baristas: Barista[] = [{ orderId: null, timer: 0 }];
      let pickupCups: PickupCup[] = [];

      let servedCount = 0;
      let autoSpawnTimer = 0;
      let readyBanner = '';
      let readyBannerTimer = 0;
      let rafId = 0;

      const getLayout = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        // Mode 1 (Without Queue): clean single left-to-right flow
        const syncTrackY = h * 0.66;
        const syncCounterW = 248;
        const syncCounterH = 96;
        const syncCounterX = w * 0.52 - syncCounterW / 2;
        const syncCounterY = syncTrackY - syncCounterH - 36;
        const syncStopX = w * 0.52;

        // Mode 2 (With Token Queue): clean 2-row room
        const billX = 166;
        const billW = 132;
        const billY = 44;
        const billH = 88;
        const billTrackY = billY + billH / 2 + 12;

        const barW = 172;
        const barX = w - barW - 24;
        const barYs = [28, 110];
        const barH = 70;

        const railX = billX + billW + 22;
        const railW = Math.max(140, barX - railX - 24);
        const railY = 88;

        const waitX = billX;
        const waitW = Math.max(220, barX - waitX - 26);
        const waitY = 192;
        const waitH = h - waitY - 20;

        const pickupX = barX + 54;
        const pickupY = waitY + waitH / 2 + 4;

        return {
          w, h,
          syncTrackY, syncCounterW, syncCounterH, syncCounterX, syncCounterY, syncStopX,
          billX, billW, billY, billH, billTrackY,
          barW, barX, barYs, barH,
          railX, railW, railY,
          waitX, waitW, waitY, waitH,
          pickupX, pickupY,
        };
      };

      const findFreeWaitSlot = (): number => {
        const used = new Set(customers.filter((c) => c.waitSlot !== null).map((c) => c.waitSlot!));
        for (let s = 0; s < 10; s += 1) {
          if (!used.has(s)) return s;
        }
        return 0;
      };

      const getWaitSlotPos = (slot: number, L: ReturnType<typeof getLayout>) => {
        const cols = 5;
        const col = slot % cols;
        const row = Math.floor(slot / cols);
        const padX = 34;
        const stepX = (L.waitW - padX * 2) / Math.max(1, cols - 1);
        return {
          x: L.waitX + padX + col * stepX,
          y: L.waitY + 42 + row * 40,
        };
      };

      const spawnCustomer = (staggerOffset = 0) => {
        const activeCount = customers.filter((c) => c.state !== 'exiting').length;
        if (activeCount >= 9) return;
        const L = getLayout();
        const id = nextId++;
        const startY = asyncMode ? L.billTrackY : L.syncTrackY;
        customers.push({
          id,
          state: 'lining',
          x: -24 - staggerOffset,
          y: startY,
          tx: -24 - staggerOffset,
          ty: startY,
          hasCoffee: false,
          alpha: 1,
          waitSlot: null,
          counted: false,
        });
        counterLine.push(id);
      };

      const resetSim = (isAsync: boolean) => {
        asyncMode = isAsync;
        nextId = 1;
        customers = [];
        counterLine = [];
        activeCounterId = null;
        counterTimer = 0;
        railQueue = [];
        tickets = [];
        baristas = isAsync
          ? [{ orderId: null, timer: 0 }, { orderId: null, timer: 0 }]
          : [{ orderId: null, timer: 0 }];
        pickupCups = [];
        servedCount = 0;
        readyBanner = '';
        readyBannerTimer = 0;
        autoSpawnTimer = 115;

        // Seed 4 customers smoothly walking in
        for (let i = 0; i < 4; i += 1) {
          spawnCustomer(i * 44);
        }

        const bS = document.getElementById('bb4-sync');
        const bA = document.getElementById('bb4-async');
        if (bS) bS.className = !isAsync ? 'btn btn-rose' : 'btn';
        if (bA) bA.className = isAsync ? 'btn btn-teal' : 'btn';
      };

      document.getElementById('bb4-sync')?.addEventListener('click', () => resetSim(false));
      document.getElementById('bb4-async')?.addEventListener('click', () => resetSim(true));
      document.getElementById('bb4-add')?.addEventListener('click', () => spawnCustomer(0));
      document.getElementById('bb4-rush')?.addEventListener('click', () => {
        for (let i = 0; i < 4; i += 1) spawnCustomer(i * 36);
      });
      (this as unknown as { _set?: (a: boolean) => void })._set = resetSim;
      resetSim(false);

      const stepSimulation = (L: ReturnType<typeof getLayout>) => {
        // Keep café gently alive during talk
        autoSpawnTimer -= 1;
        const activeNonExiting = customers.filter((c) => c.state !== 'exiting').length;
        if (autoSpawnTimer <= 0 && activeNonExiting < 4) {
          spawnCustomer(0);
          autoSpawnTimer = 115;
        }
        if (readyBannerTimer > 0) readyBannerTimer -= 1;

        // 1. Promote next customer from counterLine if counter is free
        if (activeCounterId === null && counterLine.length > 0) {
          const nextCid = counterLine.shift()!;
          const cust = customers.find((c) => c.id === nextCid);
          if (cust) {
            cust.state = 'at_counter';
            activeCounterId = nextCid;
            counterTimer = 0;
          }
        }

        // 2. Update target positions for lining & at_counter customers
        counterLine.forEach((cid, idx) => {
          const cust = customers.find((c) => c.id === cid);
          if (!cust) return;
          if (!asyncMode) {
            cust.tx = L.syncStopX - 54 - idx * 48;
            cust.ty = L.syncTrackY;
          } else {
            cust.tx = L.billX - 30 - idx * 38;
            cust.ty = L.billTrackY;
          }
        });

        const counterCust = activeCounterId !== null
          ? customers.find((c) => c.id === activeCounterId) ?? null
          : null;

        if (counterCust) {
          if (!asyncMode) {
            counterCust.tx = L.syncStopX;
            counterCust.ty = L.syncTrackY;
          } else {
            counterCust.tx = L.billX + 26;
            counterCust.ty = L.billTrackY;
          }

          // Only advance counter timer once customer has physically arrived at the counter
          if (Math.abs(counterCust.x - counterCust.tx) < 5) {
            counterTimer += 1;

            if (!asyncMode) {
              // MODE 1: Brew right at the counter while everyone behind waits
              if (counterTimer >= BREW_FRAMES) {
                counterCust.hasCoffee = true;
                counterCust.state = 'exiting';
                counterCust.tx = L.w + 48;
                counterCust.ty = L.syncTrackY;
                if (!counterCust.counted) {
                  counterCust.counted = true;
                  servedCount += 1;
                }
                activeCounterId = null;
                counterTimer = 0;
              }
            } else {
              // MODE 2: Fast 0.33s payment -> push ticket onto rail & customer walks to Waiting Area!
              if (counterTimer >= PAY_FRAMES) {
                const oid = counterCust.id;
                const slot = findFreeWaitSlot();
                const pos = getWaitSlotPos(slot, L);
                counterCust.waitSlot = slot;
                counterCust.state = 'waiting';
                counterCust.tx = pos.x;
                counterCust.ty = pos.y;

                // Push ticket onto REAL FIFO railQueue
                railQueue.push(oid);
                tickets.push({
                  id: oid,
                  state: 'on_rail',
                  x: L.billX + L.billW,
                  y: L.railY,
                  tx: L.railX + 28,
                  ty: L.railY,
                  baristaIdx: null,
                });

                activeCounterId = null;
                counterTimer = 0;
              }
            }
          }
        }

        // 3. Mode 2: Baristas pull oldest ticket from railQueue (FIFO shift)
        if (asyncMode) {
          baristas.forEach((b, bIdx) => {
            if (b.orderId === null && railQueue.length > 0) {
              const pulledId = railQueue.shift()!;
              b.orderId = pulledId;
              b.timer = 0;
              const tkt = tickets.find((t) => t.id === pulledId);
              if (tkt) {
                tkt.state = 'to_barista';
                tkt.baristaIdx = bIdx;
                tkt.tx = L.barX + 26;
                tkt.ty = L.barYs[bIdx] + L.barH / 2;
              }
            }

            if (b.orderId !== null) {
              const tkt = tickets.find((t) => t.id === b.orderId);
              const arrived = !tkt || (Math.abs(tkt.x - tkt.tx) < 12 && Math.abs(tkt.y - tkt.ty) < 12);
              if (arrived) {
                if (tkt) tkt.state = 'brewing';
                b.timer += 1;
                if (b.timer >= BREW_FRAMES) {
                  const finishedId = b.orderId;
                  b.orderId = null;
                  b.timer = 0;

                  // Remove finished ticket
                  const tIdx = tickets.findIndex((t) => t.id === finishedId);
                  if (tIdx >= 0) tickets.splice(tIdx, 1);

                  // Drop coffee cup from this Barista down to the Pickup Spot!
                  pickupCups.push({
                    id: finishedId,
                    x: L.barX + 54,
                    y: L.barYs[bIdx] + L.barH,
                    tx: L.pickupX,
                    ty: L.pickupY - 12,
                  });

                  readyBanner = `🔔 #${finishedId} ready!`;
                  readyBannerTimer = 80;

                  // Send matching customer from Waiting Area to Pickup Spot
                  const cust = customers.find((c) => c.id === finishedId);
                  if (cust) {
                    cust.waitSlot = null;
                    cust.state = 'walking_pickup';
                    cust.tx = L.pickupX;
                    cust.ty = L.pickupY;
                  }
                }
              }
            }
          });

          // Update target positions for tickets still sitting on the horizontal rail
          // Oldest ticket (index 0) sits at the RIGHT end closest to Baristas!
          const ticketSpacing = 44;
          railQueue.forEach((tid, idx) => {
            const tkt = tickets.find((t) => t.id === tid);
            if (!tkt) return;
            tkt.tx = Math.max(L.railX + 24, L.railX + L.railW - 26 - idx * ticketSpacing);
            tkt.ty = L.railY;
          });
        }

        // 4. Smoothly lerp all Tickets
        tickets.forEach((t) => {
          t.x += (t.tx - t.x) * 0.16;
          t.y += (t.ty - t.y) * 0.16;
        });

        // 5. Smoothly lerp all Pickup Cups
        pickupCups.forEach((cup) => {
          cup.x += (cup.tx - cup.x) * 0.16;
          cup.y += (cup.ty - cup.y) * 0.16;
        });

        // 6. Smoothly lerp all Customers & handle pickup / exit transitions
        for (let i = customers.length - 1; i >= 0; i -= 1) {
          const c = customers[i];
          const ease = c.state === 'exiting' ? 0.085 : 0.14;
          c.x += (c.tx - c.x) * ease;
          c.y += (c.ty - c.y) * ease;

          if (c.state === 'walking_pickup') {
            const dist = Math.hypot(c.x - c.tx, c.y - c.ty);
            if (dist < 10) {
              // Grab coffee cup & slide out the right exit!
              const cupIdx = pickupCups.findIndex((cup) => cup.id === c.id);
              if (cupIdx >= 0) pickupCups.splice(cupIdx, 1);
              c.hasCoffee = true;
              c.state = 'exiting';
              c.tx = L.w + 48;
              c.ty = L.pickupY;
              if (!c.counted) {
                c.counted = true;
                servedCount += 1;
              }
            }
          }

          if (c.state === 'exiting') {
            if (c.x > L.w - 64) {
              c.alpha = Math.max(0, (L.w + 10 - c.x) / 74);
            }
            if (c.x > L.w + 18 || c.alpha <= 0.02) {
              customers.splice(i, 1);
            }
          }
        }

        // 7. Update stat cards
        const lineWaiting = counterLine.length + (activeCounterId !== null ? 1 : 0);
        const lEl = document.getElementById('bb4-line-cnt');
        const qEl = document.getElementById('bb4-q-cnt');
        const sEl = document.getElementById('bb4-served');
        if (lEl) {
          lEl.textContent = `${lineWaiting} waiting`;
          lEl.style.color = lineWaiting >= 3 ? '#d6286e' : '#138a7f';
        }
        if (qEl) {
          qEl.textContent = asyncMode ? `${railQueue.length} queued` : '— (No queue)';
        }
        if (sEl) sEl.textContent = String(servedCount);
      };

      const drawCustomer = (c: Customer) => {
        ctx.save();
        ctx.globalAlpha = c.alpha;

        // Fill color based on state
        let fill = '#8FA8FF';
        if (c.hasCoffee) fill = '#1BA89B';
        else if (!asyncMode && c.state === 'lining') fill = '#F05D9B';
        else if (c.state === 'at_counter') fill = '#F7C948';
        else if (c.state === 'walking_pickup') fill = '#F7C948';

        // Shadow
        ctx.fillStyle = 'rgba(20,20,19,0.16)';
        ctx.beginPath();
        ctx.ellipse(c.x, c.y + 18, 13, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body circle
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(c.x, c.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Customer ID label
        ctx.fillStyle = fill === '#F7C948' ? '#141413' : '#FFFFFF';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`#${c.id}`, c.x, c.y + 3.8);

        // Coffee cup badge once served
        if (c.hasCoffee) {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(c.x + 15, c.y - 13, 10.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = '12px sans-serif';
          ctx.fillText('☕', c.x + 15, c.y - 9);
        } else if (asyncMode && c.state === 'waiting') {
          // Small yellow token badge while waiting
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(c.x + 9, c.y - 18, 13, 11, 3);
          ctx.fill();
          ctx.stroke();
        }

        ctx.restore();
      };

      const draw = () => {
        const L = getLayout();
        stepSimulation(L);

        ctx.clearRect(0, 0, L.w, L.h);

        if (!asyncMode) {
          // ======================================================
          // MODE 1: WITHOUT QUEUE (Clean single left-to-right flow)
          // ======================================================

          // Floor path from left entrance -> counter -> right exit
          ctx.strokeStyle = 'rgba(20,20,19,0.14)';
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(20, L.syncTrackY);
          ctx.lineTo(L.w - 28, L.syncTrackY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Entrance & Exit labels
          ctx.fillStyle = '#847E75';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('IN →', 18, L.syncTrackY - 28);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#138a7f';
          ctx.fillText('🚪 EXIT →', L.w - 18, L.syncTrackY - 28);
          ctx.textAlign = 'left';

          // Unified Counter + Coffee Machine in center
          const brewing = activeCounterId !== null && counterTimer > 0;
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(L.syncCounterX + 4, L.syncCounterY + 4, L.syncCounterW, L.syncCounterH, 16);
          ctx.fill();
          ctx.fillStyle = brewing ? '#FDEBF3' : '#FEF6D8';
          ctx.strokeStyle = brewing ? '#F05D9B' : '#141413';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(L.syncCounterX, L.syncCounterY, L.syncCounterW, L.syncCounterH, 16);
          ctx.fill();
          ctx.stroke();

          // Service spot notch pointing down at #1
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.moveTo(L.syncStopX - 8, L.syncCounterY + L.syncCounterH);
          ctx.lineTo(L.syncStopX + 8, L.syncCounterY + L.syncCounterH);
          ctx.lineTo(L.syncStopX, L.syncCounterY + L.syncCounterH + 9);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#141413';
          ctx.font = '700 14.5px "Zimula", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('☕ Counter & Coffee Machine', L.syncStopX, L.syncCounterY + 30);

          if (brewing) {
            const pct = Math.min(1, counterTimer / BREW_FRAMES);
            ctx.fillStyle = '#d6286e';
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            ctx.fillText(`☕ Brewing #${activeCounterId}...`, L.syncStopX, L.syncCounterY + 52);

            // Crisp progress bar right above #1
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(L.syncCounterX + 28, L.syncCounterY + 62, L.syncCounterW - 56, 16, 8);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#F05D9B';
            ctx.beginPath();
            ctx.roundRect(
              L.syncCounterX + 30,
              L.syncCounterY + 64,
              Math.max(8, (L.syncCounterW - 60) * pct),
              12,
              6
            );
            ctx.fill();
          } else {
            ctx.fillStyle = '#4E4A44';
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            ctx.fillText('Next customer stepping up...', L.syncStopX, L.syncCounterY + 58);
          }

          // Clear plain-English caption beneath the line
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          if (counterLine.length > 0 && activeCounterId !== null) {
            ctx.fillStyle = '#d6286e';
            ctx.fillText(
              `⛔ ${counterLine.length} ${counterLine.length === 1 ? 'person' : 'people'} stuck behind #${activeCounterId} until coffee finishes`,
              L.w / 2,
              L.h - 24
            );
          }
          ctx.textAlign = 'left';

          // Draw all customers smoothly
          customers.forEach(drawCustomer);
        } else {
          // ======================================================
          // MODE 2: WITH TOKEN QUEUE (Clean 2-row room)
          // ======================================================

          // --- 1. BILLING LINE TRACK (Top-Left) ---
          ctx.strokeStyle = 'rgba(20,20,19,0.15)';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([6, 5]);
          ctx.beginPath();
          ctx.moveTo(14, L.billTrackY);
          ctx.lineTo(L.billX, L.billTrackY);
          ctx.stroke();
          ctx.setLineDash([]);

          // --- 2. BILLING COUNTER (Top-Left) ---
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(L.billX + 3, L.billY + 3, L.billW, L.billH, 14);
          ctx.fill();
          ctx.fillStyle = '#E3F7F4';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(L.billX, L.billY, L.billW, L.billH, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 13px "Zimula", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('💳 Billing', L.billX + L.billW / 2, L.billY + 26);
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillText(
            activeCounterId !== null ? `Token #${activeCounterId} (0.3s)` : '0.3s · Fast!',
            L.billX + L.billW / 2,
            L.billY + 44
          );

          if (activeCounterId !== null && counterTimer > 0) {
            const p = Math.min(1, counterTimer / PAY_FRAMES);
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(L.billX + 16, L.billY + 56, L.billW - 32, 12, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#F7C948';
            ctx.beginPath();
            ctx.roundRect(L.billX + 18, L.billY + 58, Math.max(6, (L.billW - 36) * p), 8, 4);
            ctx.fill();
          }

          // --- 3. HORIZONTAL TICKET RAIL (Top-Center, Real FIFO Queue) ---
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('🎫 TICKET RAIL (FIFO QUEUE)  →', L.railX + L.railW / 2, L.railY - 34);

          // Metallic rail bar
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(L.railX, L.railY - 22, L.railW, 6, 3);
          ctx.fill();

          // Soft rail backdrop
          ctx.fillStyle = 'rgba(254, 246, 216, 0.55)';
          ctx.strokeStyle = 'rgba(20,20,19,0.2)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(L.railX, L.railY - 16, L.railW, 46, 10);
          ctx.fill();
          ctx.stroke();

          if (railQueue.length === 0) {
            ctx.fillStyle = '#847E75';
            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('Rail clear ✓', L.railX + L.railW / 2, L.railY + 11);
          }

          // --- 4. TWO BARISTAS (Top-Right) ---
          baristas.forEach((b, idx) => {
            const by = L.barYs[idx];
            const busy = b.orderId !== null;
            const pct = busy ? Math.min(1, b.timer / BREW_FRAMES) : 0;

            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(L.barX + 3, by + 3, L.barW, L.barH, 13);
            ctx.fill();
            ctx.fillStyle = busy ? '#E3F7F4' : '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2.1;
            ctx.beginPath();
            ctx.roundRect(L.barX, by, L.barW, L.barH, 13);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#141413';
            ctx.font = '700 12.5px "Zimula", sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(`☕ Barista ${idx + 1}`, L.barX + 14, by + 23);

            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'right';
            ctx.fillStyle = busy ? '#138a7f' : '#847E75';
            ctx.fillText(busy ? `Brewing #${b.orderId}` : 'Free', L.barX + L.barW - 14, by + 23);

            // Progress bar
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(L.barX + 14, by + 36, L.barW - 28, 14, 7);
            ctx.fill();
            ctx.stroke();
            if (busy) {
              ctx.fillStyle = '#1BA89B';
              ctx.beginPath();
              ctx.roundRect(L.barX + 16, by + 38, Math.max(6, (L.barW - 32) * pct), 10, 5);
              ctx.fill();
            }
          });

          // --- 5. WAITING AREA (Bottom-Center) ---
          ctx.fillStyle = '#FAF8F4';
          ctx.strokeStyle = 'rgba(20,20,19,0.26)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.roundRect(L.waitX, L.waitY, L.waitW, L.waitH, 16);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText('🪑 WAITING AREA (step aside with token)', L.waitX + 14, L.waitY + 18);

          // --- 6. PICKUP SPOT & EXIT (Bottom-Right) ---
          ctx.fillStyle = '#FEF6D8';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(L.pickupX - 42, L.pickupY - 34, 84, 68, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('🔔 PICKUP', L.pickupX, L.pickupY + 26);

          // Exit arrow on far right
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText('🚪 EXIT →', L.w - 14, L.pickupY - 26);

          // Ready callout pill above Pickup
          if (readyBannerTimer > 0 && readyBanner) {
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(L.pickupX - 52, L.pickupY - 62, 104, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#F7C948';
            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(readyBanner, L.pickupX, L.pickupY - 47);
          }
          ctx.textAlign = 'left';

          // --- 7. DRAW MOVING TICKETS (Sliding out of Billing -> Rail -> Barista) ---
          tickets.forEach((t) => {
            if (t.state === 'brewing') return;
            const isFront = railQueue[0] === t.id;
            ctx.fillStyle = isFront ? '#F7C948' : '#FFF7D1';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(t.x - 17, t.y - 16, 34, 34, 6);
            ctx.fill();
            ctx.stroke();

            // Little clip pin at top of ticket
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.arc(t.x, t.y - 14, 2.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#141413';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`#${t.id}`, t.x, t.y + 6);
          });

          // --- 8. DRAW DROPPING PICKUP COFFEE CUPS ---
          pickupCups.forEach((cup) => {
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cup.x, cup.y, 13, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('☕', cup.x, cup.y + 5);
          });

          // --- 9. DRAW ALL CUSTOMERS ---
          customers.forEach(drawCustomer);
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _set?: (a: boolean) => void })._set?.(step >= 2);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // BUILDING BLOCK 05: LATENCY VS. THROUGHPUT (The Water Pipe — Tracked Stopwatch Drop + Real Drops/Sec)
  {
    id: 'bb-latency-throughput',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 5: Latency vs. Throughput',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 05 · SPEED VS. VOLUME</div>
              <h2 class="title"><span class="hl-yellow">Latency</span> vs. <span class="hl-blue">Throughput</span>.</h2>
              <p class="subtitle"><strong>Latency</strong> is the stopwatch on 1 yellow drop crossing the pipe. <strong>Throughput</strong> is how many drops pour out per second.</p>
            </div>
            <div class="row">
              <button id="bb5-fast" class="btn btn-yellow">⚡ Fast &amp; Narrow</button>
              <button id="bb5-wide" class="btn btn-blue">🌊 Wide &amp; High-Volume</button>
            </div>
          </div>

          <div class="grid-2" style="gap:14px;">
            <div class="card" style="padding:12px 18px;">
              <div class="between">
                <span class="mono small muted">DROP SPEED (LATENCY)</span>
                <strong id="bb5-lat-val" class="mono">15 ms (Fast)</strong>
              </div>
              <input id="bb5-speed" type="range" min="1" max="5" step="1" value="5" style="margin-top:8px;" />
            </div>
            <div class="card" style="padding:12px 18px;">
              <div class="between">
                <span class="mono small muted">PIPE WIDTH (THROUGHPUT)</span>
                <strong id="bb5-tp-val" class="mono">1 lane (Narrow)</strong>
              </div>
              <input id="bb5-width" type="range" min="1" max="6" step="1" value="1" style="margin-top:8px;" />
            </div>
          </div>

          <canvas id="bb5-canvas" class="sim-canvas" style="height:265px;"></canvas>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('bb5-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const speedEl = document.getElementById('bb5-speed') as HTMLInputElement | null;
      const widthEl = document.getElementById('bb5-width') as HTMLInputElement | null;

      let speed = 5;
      let lanes = 1;
      let rafId = 0;

      type Drop = { x: number; lane: number; tracked: boolean; startMs: number };
      let drops: Drop[] = [];
      let delivered = 0;
      let spawnTick = 0;
      let lastTrackedMs = 15;

      const msMap: Record<number, number> = { 1: 240, 2: 140, 3: 80, 4: 35, 5: 15 };

      const syncLabels = () => {
        const lv = document.getElementById('bb5-lat-val');
        const tv = document.getElementById('bb5-tp-val');
        const ms = msMap[speed] ?? 40;
        if (lv) lv.textContent = `${ms} ms ${speed >= 4 ? '(Fast)' : speed <= 2 ? '(Slow)' : '(Medium)'}`;
        if (tv) tv.textContent = `${lanes * speed * 1500} req/s (${lanes} ${lanes === 1 ? 'lane' : 'lanes'})`;
      };

      const applyPreset = (s: number, l: number) => {
        speed = s;
        lanes = l;
        drops = [];
        delivered = 0;
        if (speedEl) speedEl.value = String(s);
        if (widthEl) widthEl.value = String(l);
        syncLabels();
      };

      speedEl?.addEventListener('input', () => { speed = Number(speedEl.value); syncLabels(); });
      widthEl?.addEventListener('input', () => { lanes = Number(widthEl.value); drops = drops.filter((d) => d.lane < lanes); syncLabels(); });
      document.getElementById('bb5-fast')?.addEventListener('click', () => applyPreset(5, 1));
      document.getElementById('bb5-wide')?.addEventListener('click', () => applyPreset(3, 6));
      (this as unknown as { _preset?: (s: number, l: number) => void })._preset = applyPreset;
      syncLabels();

      const draw = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h * 0.54;
        const pipeX = 68;
        const pipeW = w - 236;
        const pipeH = 30 + lanes * 24;
        const pipeY = cy - pipeH / 2;

        // Spawn drops across all active lanes
        const speedPxMap: Record<number, number> = { 1: 1.05, 2: 1.85, 3: 3.4, 4: 7.8, 5: 17.5 };
        const spawnMap: Record<number, number> = { 1: 46, 2: 34, 3: 24, 4: 15, 5: 10 };

        spawnTick += 1;
        const spawnEvery = spawnMap[speed] ?? 24;
        const hasTracked = drops.some((d) => d.tracked);
        if (spawnTick >= spawnEvery) {
          spawnTick = 0;
          for (let lane = 0; lane < lanes; lane += 1) {
            const makeTracked = !hasTracked && lane === 0;
            drops.push({ x: 0, lane, tracked: makeTracked, startMs: performance.now() });
          }
        }

        // Advance drops (truly proportional to latency: 15ms is ~16.6× faster than 240ms!)
        const pxPerFrame = speedPxMap[speed] ?? 3.4;
        for (let i = drops.length - 1; i >= 0; i -= 1) {
          drops[i].x += pxPerFrame;
          if (drops[i].x >= pipeW - 24) {
            if (drops[i].tracked) lastTrackedMs = msMap[speed] ?? 40;
            delivered += 1;
            drops.splice(i, 1);
          }
        }

        // Pipe body
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(pipeX + 4, pipeY + 4, pipeW, pipeH, 16);
        ctx.fill();
        ctx.fillStyle = '#EEF2FF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.roundRect(pipeX, pipeY, pipeW, pipeH, 16);
        ctx.fill();
        ctx.stroke();

        // Subtle lane dividers
        ctx.strokeStyle = 'rgba(20,20,19,0.1)';
        ctx.lineWidth = 1;
        for (let l = 1; l < lanes; l += 1) {
          const ly = pipeY + 15 + l * ((pipeH - 30) / lanes);
          ctx.beginPath();
          ctx.moveTo(pipeX + 10, ly);
          ctx.lineTo(pipeX + pipeW - 10, ly);
          ctx.stroke();
        }

        // Flanges
        [pipeX - 10, pipeX + pipeW - 8].forEach((fx) => {
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(fx, pipeY - 10, 18, pipeH + 20, 6);
          ctx.fill();
          ctx.stroke();
        });

        // Draw drops + speed trails at low latency + live stopwatch above the tracked yellow drop
        drops.forEach((d) => {
          const ly = pipeY + 15 + (d.lane + 0.5) * ((pipeH - 30) / lanes);
          const dx = pipeX + 12 + d.x;

          if (speed >= 4) {
            const trailLen = speed === 5 ? 28 : 14;
            ctx.strokeStyle = d.tracked ? 'rgba(247, 201, 72, 0.7)' : 'rgba(27, 168, 155, 0.45)';
            ctx.lineWidth = d.tracked ? 5 : 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(Math.max(pipeX + 10, dx - trailLen), ly);
            ctx.lineTo(dx, ly);
            ctx.stroke();
          }

          ctx.fillStyle = d.tracked ? '#F7C948' : '#1BA89B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(dx, ly, d.tracked ? 9.5 : 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (d.tracked) {
            const prog = Math.min(1, d.x / (pipeW - 24));
            const curMs = Math.round(prog * (msMap[speed] ?? 40));
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(dx - 30, pipeY - 34, 60, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#F7C948';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`⏱ ${curMs}ms`, dx, pipeY - 19);
            ctx.textAlign = 'left';
          }
        });

        // Right Output Counter Bucket (proves Throughput!)
        const bx = pipeX + pipeW + 26;
        const bw = w - bx - 22;
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(bx + 3, cy - 55, bw, 110, 14);
        ctx.fill();
        ctx.fillStyle = '#E3F7F4';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(bx, cy - 58, bw, 110, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DELIVERED', bx + bw / 2, cy - 34);
        ctx.font = '700 28px "Zimula", sans-serif';
        ctx.fillText(String(delivered), bx + bw / 2, cy + 2);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(`~${lanes * speed * 1500} req/s`, bx + bw / 2, cy + 26);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(`1 drop = ${lastTrackedMs}ms`, bx + bw / 2, cy + 42);
        ctx.textAlign = 'left';

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      if (step === 2) (this as unknown as { _preset?: (s: number, l: number) => void })._preset?.(3, 6);
      else (this as unknown as { _preset?: (s: number, l: number) => void })._preset?.(5, 1);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 1A: AIRPORT CROWDING — THE PROBLEM (Real Walking Passenger + Circling Cabs + Skipped 2h Waiter)
  {
    id: 'uber-airport-problem',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 1 (Problem): Airport Crowding',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #1 · THE PROBLEM</div>
              <h2 class="title">Airport Crowding: <span class="hl-rose">Nearest GPS Chaos</span>.</h2>
              <p class="subtitle">When a passenger walks out and taps Book, naive GPS grabs whichever cab is circling 10m from the gate — jamming the lane and skipping Driver #1 who waited 2 hours in the lot.</p>
            </div>
            <div class="row">
              <button id="s10p-rider" class="btn btn-rose">🧍 +1 Passenger Walks Out</button>
              <button id="s10p-reset" class="btn">↺ Reset</button>
            </div>
          </div>

          <canvas id="s10p-canvas" class="sim-canvas" style="height:324px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Arrival Lane</div>
              <div class="stat-v" style="color:#d6286e;">GRIDLOCK (Cabs Circling)</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Driver #1 (Waited 2 hrs)</div>
              <div id="s10p-skipped" class="stat-v" style="color:#d6286e;">Skipped 0×</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Matching Rule</div>
              <div class="stat-v" style="font-size:1.1rem;">Closest GPS (10m beats 500m)</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s10p-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      type RiderState = 'walking_out' | 'booking' | 'boarding' | 'gone';
      type Rider = {
        id: number;
        state: RiderState;
        x: number;
        y: number;
        tx: number;
        ty: number;
        radarR: number;
        alpha: number;
      };

      type RoadCabState = 'circling' | 'pulling_up' | 'boarding' | 'driving_out';
      type RoadCab = {
        id: number;
        state: RoadCabState;
        angle: number;
        x: number;
        y: number;
        tx: number;
        ty: number;
        timer: number;
        alpha: number;
        hasRider: boolean;
      };

      let roadCabs: RoadCab[] = [];
      let nextRoadCabId = 1;
      let rider: Rider | null = null;
      let nextRiderId = 1;
      let skippedCount = 0;
      let skipFlashTimer = 0;
      let autoRiderTimer = 28;
      let waitMinutes = 120;
      let frameCount = 0;
      let rafId = 0;

      const syncSkipped = () => {
        const el = document.getElementById('s10p-skipped');
        if (el) el.textContent = `Skipped ${skippedCount}×`;
      };

      const getLayout = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const gateX = 20;
        const gateW = 148;
        const gateY = 44;
        const gateH = h - 88;
        const midY = h * 0.52;
        const curbX = gateX + gateW + 34;

        const lotW = 240;
        const lotX = w - lotW - 20;
        const lotY = 44;
        const lotH = h - 88;

        const loopCx = (curbX + 32 + lotX) / 2;
        const loopCy = midY;
        const loopRx = Math.min(96, Math.max(66, (lotX - (curbX + 32)) * 0.36));
        const loopRy = 86;

        return { w, h, gateX, gateW, gateY, gateH, midY, curbX, lotX, lotW, lotY, lotH, loopCx, loopCy, loopRx, loopRy };
      };

      const spawnRider = () => {
        if (rider) return;
        const L = getLayout();
        rider = {
          id: nextRiderId++,
          state: 'walking_out',
          x: L.gateX + L.gateW * 0.45,
          y: L.midY,
          tx: L.curbX,
          ty: L.midY,
          radarR: 0,
          alpha: 1,
        };
      };

      const ensureCirclingCabs = (L: ReturnType<typeof getLayout>) => {
        const circlingCount = roadCabs.filter((c) => c.state === 'circling').length;
        if (circlingCount < 5) {
          const angle = -Math.PI / 2 + Math.random() * 0.4;
          roadCabs.push({
            id: nextRoadCabId++,
            state: 'circling',
            angle,
            x: L.loopCx + Math.cos(angle) * L.loopRx,
            y: -24,
            tx: L.loopCx + Math.cos(angle) * L.loopRx,
            ty: L.loopCy + Math.sin(angle) * L.loopRy,
            timer: 0,
            alpha: 1,
            hasRider: false,
          });
        }
      };

      const resetSim = () => {
        const L = getLayout();
        nextRoadCabId = 1;
        roadCabs = Array.from({ length: 5 }, (_, i) => {
          const angle = (i / 5) * Math.PI * 2;
          return {
            id: nextRoadCabId++,
            state: 'circling' as RoadCabState,
            angle,
            x: L.loopCx + Math.cos(angle) * L.loopRx,
            y: L.loopCy + Math.sin(angle) * L.loopRy,
            tx: L.loopCx + Math.cos(angle) * L.loopRx,
            ty: L.loopCy + Math.sin(angle) * L.loopRy,
            timer: 0,
            alpha: 1,
            hasRider: false,
          };
        });
        rider = null;
        nextRiderId = 1;
        skippedCount = 0;
        skipFlashTimer = 0;
        waitMinutes = 120;
        autoRiderTimer = 25;
        syncSkipped();
      };

      document.getElementById('s10p-rider')?.addEventListener('click', spawnRider);
      document.getElementById('s10p-reset')?.addEventListener('click', resetSim);
      resetSim();

      const drawCabPill = (x: number, y: number, label: string, fill: string, alpha = 1, badge?: string) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(20,20,19,0.16)';
        ctx.beginPath();
        ctx.roundRect(x - 24, y - 13, 52, 30, 9);
        ctx.fill();

        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - 26, y - 15, 52, 30, 9);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = fill === '#1BA89B' || fill === '#F05D9B' ? '#FFFFFF' : '#141413';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 3.5);

        if (badge) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(x - 42, y - 36, 84, 18, 6);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText(badge, x, y - 24);
        }
        ctx.restore();
      };

      const draw = () => {
        const L = getLayout();
        frameCount += 1;
        if (frameCount % 90 === 0) waitMinutes += 1;
        if (skipFlashTimer > 0) skipFlashTimer -= 1;

        ensureCirclingCabs(L);

        // Spawn next passenger walking out of the Arrival Gate automatically
        if (!rider) {
          autoRiderTimer -= 1;
          if (autoRiderTimer <= 0) {
            spawnRider();
            autoRiderTimer = 65;
          }
        }

        // 1. Update Passenger
        if (rider) {
          if (rider.state === 'walking_out') {
            rider.x += (rider.tx - rider.x) * 0.1;
            rider.y += (rider.ty - rider.y) * 0.1;
            if (Math.hypot(rider.x - rider.tx, rider.y - rider.ty) < 4) {
              rider.state = 'booking';
              rider.radarR = 8;
            }
          } else if (rider.state === 'booking') {
            rider.radarR += 2.8;
            // Find closest circling cab to the pickup curb!
            const anyPulling = roadCabs.some((c) => c.state === 'pulling_up' || c.state === 'boarding');
            if (!anyPulling && rider.radarR >= 56) {
              const circling = roadCabs.filter((c) => c.state === 'circling');
              if (circling.length > 0) {
                circling.sort((a, b) => Math.hypot(a.x - L.curbX, a.y - L.midY) - Math.hypot(b.x - L.curbX, b.y - L.midY));
                const winner = circling[0];
                winner.state = 'pulling_up';
                winner.tx = L.curbX + 34;
                winner.ty = L.midY;
                skippedCount += 1;
                skipFlashTimer = 75;
                syncSkipped();
              }
            }
          } else if (rider.state === 'boarding') {
            rider.x += (rider.tx - rider.x) * 0.18;
            rider.y += (rider.ty - rider.y) * 0.18;
            rider.alpha = Math.max(0, rider.alpha - 0.08);
            if (rider.alpha <= 0.05) {
              rider = null;
            }
          }
        }

        // 2. Update Road Cabs
        for (let i = roadCabs.length - 1; i >= 0; i -= 1) {
          const c = roadCabs[i];
          if (c.state === 'circling') {
            c.angle += 0.017;
            c.tx = L.loopCx + Math.cos(c.angle) * L.loopRx;
            c.ty = L.loopCy + Math.sin(c.angle) * L.loopRy;
            c.x += (c.tx - c.x) * 0.12;
            c.y += (c.ty - c.y) * 0.12;
          } else if (c.state === 'pulling_up') {
            c.x += (c.tx - c.x) * 0.12;
            c.y += (c.ty - c.y) * 0.12;
            if (Math.hypot(c.x - c.tx, c.y - c.ty) < 6) {
              c.state = 'boarding';
              c.timer = 0;
              if (rider) {
                rider.state = 'boarding';
                rider.tx = c.x;
                rider.ty = c.y;
              }
            }
          } else if (c.state === 'boarding') {
            c.timer += 1;
            if (c.timer >= 20) {
              c.hasRider = true;
              c.state = 'driving_out';
              c.tx = c.x;
              c.ty = L.h + 44;
            }
          } else if (c.state === 'driving_out') {
            c.x += (c.tx - c.x) * 0.09;
            c.y += (c.ty - c.y) * 0.09;
            if (c.y > L.h - 28) c.alpha = Math.max(0, (L.h + 24 - c.y) / 52);
            if (c.y > L.h + 18 || c.alpha <= 0.02) {
              roadCabs.splice(i, 1);
            }
          }
        }

        ctx.clearRect(0, 0, L.w, L.h);

        // Subtle paper grid
        ctx.strokeStyle = 'rgba(20, 20, 19, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < L.w; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, L.h); ctx.stroke();
        }
        for (let y = 0; y < L.h; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.w, y); ctx.stroke();
        }

        // 1. ARRIVAL GATE (Left)
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(L.gateX + 4, L.gateY + 4, L.gateW, L.gateH, 16);
        ctx.fill();
        ctx.fillStyle = '#EEF2FF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(L.gateX, L.gateY, L.gateW, L.gateH, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✈️ Arrival Gate', L.gateX + L.gateW / 2, L.gateY + 30);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText('Passengers exit →', L.gateX + L.gateW / 2, L.gateY + 48);

        // Exit door cutout on right side of Gate
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(L.gateX + L.gateW - 10, L.midY - 26, 16, 52, 5);
        ctx.fill();
        ctx.stroke();

        // Pickup Curb pad
        ctx.fillStyle = '#FEF6D8';
        ctx.strokeStyle = 'rgba(20,20,19,0.3)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.roundRect(L.curbX - 18, L.midY - 28, 36, 56, 10);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#847E75';
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillText('CURB', L.curbX, L.midY + 42);

        // 2. CIRCLING ARRIVAL ROAD (Center)
        ctx.strokeStyle = '#FDEBF3';
        ctx.lineWidth = 34;
        ctx.beginPath();
        ctx.ellipse(L.loopCx, L.loopCy, L.loopRx, L.loopRy, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#F05D9B';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.ellipse(L.loopCx, L.loopCy, L.loopRx, L.loopRy, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#d6286e';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⛔ CABS CIRCLING 10m FROM GATE (TRAFFIC JAM)', L.loopCx, 24);

        // GPS Radar ring expanding from Booking Passenger
        if (rider && rider.state === 'booking') {
          const rad = Math.min(130, rider.radarR);
          ctx.strokeStyle = 'rgba(247, 201, 72, 0.9)';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.arc(rider.x, rider.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3. WAITING LOT (Right — 500m away, completely ignored!)
        ctx.fillStyle = '#FAF8F4';
        ctx.strokeStyle = 'rgba(20,20,19,0.35)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.roundRect(L.lotX, L.lotY, L.lotW, L.lotH, 16);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#141413';
        ctx.font = '700 12.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🅿️ Waiting Lot (500m away)', L.lotX + L.lotW / 2, L.lotY + 28);
        ctx.fillStyle = '#847E75';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText('Followed rules · Too far for GPS!', L.lotX + L.lotW / 2, L.lotY + 46);

        // Driver #1 parked politely in the lot
        const d1x = L.lotX + 46;
        const d1y = L.midY - 2;
        drawCabPill(d1x, d1y, '🚕 #1', '#8FA8FF');

        const hrs = Math.floor(waitMinutes / 60);
        const mins = String(waitMinutes % 60).padStart(2, '0');
        ctx.textAlign = 'left';
        ctx.fillStyle = '#141413';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText('Driver #1', d1x + 34, d1y - 4);
        ctx.fillStyle = '#d6286e';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText(`Waited ${hrs}h ${mins}m 😤`, d1x + 34, d1y + 12);

        // Other parked cabs in the lot
        drawCabPill(L.lotX + 54, L.lotY + L.lotH - 36, '🚕 #2', '#FFFFFF');
        drawCabPill(L.lotX + 120, L.lotY + L.lotH - 36, '🚕 #3', '#FFFFFF');
        drawCabPill(L.lotX + 186, L.lotY + L.lotH - 36, '🚕 #4', '#FFFFFF');

        if (skipFlashTimer > 0) {
          ctx.fillStyle = '#FDEBF3';
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(L.lotX + 16, L.lotY + 60, L.lotW - 32, 26, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`✕ SKIPPED! 500m too far (#${skippedCount})`, L.lotX + L.lotW / 2, L.lotY + 77);
        }

        // 4. DRAW ALL ROAD CABS
        roadCabs.forEach((c) => {
          const isMatched = c.state === 'pulling_up' || c.state === 'boarding';
          const fill = c.hasRider ? '#1BA89B' : isMatched ? '#F7C948' : '#F05D9B';
          const label = c.hasRider ? '🚕+🧍' : '🚕';
          const badge = isMatched ? '⚡ 10m! MATCHED' : c.hasRider ? '✓ Riding out' : undefined;

          if (isMatched && rider) {
            ctx.strokeStyle = '#F7C948';
            ctx.lineWidth = 2.4;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(rider.x, rider.y);
            ctx.lineTo(c.x, c.y);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          drawCabPill(c.x, c.y, label, fill, c.alpha, badge);
        });

        // 5. DRAW WALKING / BOOKING PASSENGER
        if (rider) {
          ctx.save();
          ctx.globalAlpha = rider.alpha;
          ctx.fillStyle = '#8FA8FF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(rider.x, rider.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🧍', rider.x, rider.y + 5.5);

          if (rider.state === 'booking') {
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(rider.x - 36, rider.y - 39, 72, 20, 7);
            ctx.fill();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.fillText('📱 Book!', rider.x, rider.y - 25.5);
          }
          ctx.restore();
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 1B: AIRPORT CROWDING — THE SOLUTION (Walking Passenger + Geofenced FIFO Queue!)
  {
    id: 'uber-airport-solution',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 1 (Solution): Geofenced FIFO Queue',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #1 · THE SOLUTION</div>
              <h2 class="title">Airport Crowding: <span class="hl-teal">Geofenced FIFO Queue</span>.</h2>
              <p class="subtitle">Draw a geofence around the Waiting Lot. Circling the gate earns zero rides — when a passenger walks out and books, the oldest waiter (#1) drives straight to the curb.</p>
            </div>
            <div class="row">
              <button id="s10s-dispatch" class="btn btn-teal">🧍 +1 Passenger Walks Out</button>
              <button id="s10s-arrive" class="btn btn-yellow">🚕 +1 Driver Enters Lot</button>
            </div>
          </div>

          <canvas id="s10s-canvas" class="sim-canvas" style="height:324px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Arrival Lane</div>
              <div class="stat-v" style="color:#138a7f;">CLEAR LANE ✓</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Queue Order</div>
              <div id="s10s-next" class="stat-v" style="color:#138a7f;">Next up: #1</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Dispatched Fairly</div>
              <div id="s10s-served" class="stat-v" style="color:#138a7f;">0 rides</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s10s-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      type RiderState = 'walking_out' | 'waiting_cab' | 'boarding';
      type Rider = {
        id: number;
        state: RiderState;
        x: number;
        y: number;
        tx: number;
        ty: number;
        alpha: number;
      };

      type CabState = 'in_lot' | 'to_gate' | 'boarding' | 'exiting';
      type Cab = {
        id: number;
        state: CabState;
        x: number;
        y: number;
        tx: number;
        ty: number;
        timer: number;
        alpha: number;
        hasRider: boolean;
      };

      let nextCabId = 1;
      let cabs: Cab[] = [];
      let lotQueue: number[] = [];   // REAL FIFO queue: push() on entry, shift() on dispatch
      let rider: Rider | null = null;
      let nextRiderId = 1;
      let dispatchedCount = 0;
      let autoRiderTimer = 32;
      let autoArriveTimer = 95;
      let bannerText = '';
      let bannerTimer = 0;
      let rafId = 0;

      const getLayout = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const gateX = 20;
        const gateW = 148;
        const gateY = 46;
        const gateH = h - 92;
        const midY = h * 0.52;
        const curbX = gateX + gateW + 34;

        const lotW = 312;
        const lotX = w - lotW - 20;
        const lotY = 46;
        const lotH = h - 92;

        return { w, h, gateX, gateW, gateY, gateH, midY, curbX, lotX, lotW, lotY, lotH };
      };

      const getSlotPos = (slotIdx: number, L: ReturnType<typeof getLayout>) => {
        const col = slotIdx % 4;
        const row = Math.floor(slotIdx / 4);
        return {
          x: L.lotX + 48 + col * 72,
          y: L.lotY + 88 + row * 72,
        };
      };

      const addDriverToLot = (instant = false) => {
        if (lotQueue.length >= 8) return;
        const L = getLayout();
        const id = nextCabId++;
        const pos = getSlotPos(lotQueue.length, L);
        lotQueue.push(id);
        cabs.push({
          id,
          state: 'in_lot',
          x: instant ? pos.x : L.w + 34,
          y: pos.y,
          tx: pos.x,
          ty: pos.y,
          timer: 0,
          alpha: 1,
          hasRider: false,
        });
      };

      const spawnRiderAndDispatch = () => {
        if (rider || lotQueue.length === 0) return;
        const L = getLayout();
        rider = {
          id: nextRiderId++,
          state: 'walking_out',
          x: L.gateX + L.gateW * 0.45,
          y: L.midY,
          tx: L.curbX,
          ty: L.midY,
          alpha: 1,
        };
      };

      const resetSim = () => {
        nextCabId = 1;
        cabs = [];
        lotQueue = [];
        rider = null;
        nextRiderId = 1;
        dispatchedCount = 0;
        autoRiderTimer = 28;
        autoArriveTimer = 95;
        bannerText = '';
        bannerTimer = 0;
        for (let i = 0; i < 6; i += 1) addDriverToLot(true);
      };

      document.getElementById('s10s-dispatch')?.addEventListener('click', spawnRiderAndDispatch);
      document.getElementById('s10s-arrive')?.addEventListener('click', () => addDriverToLot(false));
      resetSim();

      const draw = () => {
        const L = getLayout();
        if (bannerTimer > 0) bannerTimer -= 1;

        // Auto-walk a passenger out every couple seconds
        if (!rider) {
          autoRiderTimer -= 1;
          if (autoRiderTimer <= 0 && lotQueue.length > 0) {
            spawnRiderAndDispatch();
            autoRiderTimer = 60;
          }
        }
        autoArriveTimer -= 1;
        if (autoArriveTimer <= 0 && lotQueue.length < 6) {
          addDriverToLot(false);
          autoArriveTimer = 110;
        }

        // 1. Update Passenger
        if (rider) {
          if (rider.state === 'walking_out') {
            rider.x += (rider.tx - rider.x) * 0.11;
            rider.y += (rider.ty - rider.y) * 0.11;
            if (Math.hypot(rider.x - rider.tx, rider.y - rider.ty) < 4) {
              rider.state = 'waiting_cab';
              // Real FIFO shift: dispatch oldest driver from Waiting Lot!
              if (lotQueue.length > 0) {
                const frontId = lotQueue.shift()!;
                const cab = cabs.find((c) => c.id === frontId);
                if (cab) {
                  cab.state = 'to_gate';
                  cab.tx = L.curbX + 38;
                  cab.ty = L.midY;
                  bannerText = `🔔 Dispatched 🚕 #${frontId} (Front of Queue)`;
                  bannerTimer = 90;
                }
              }
            }
          } else if (rider.state === 'boarding') {
            rider.x += (rider.tx - rider.x) * 0.18;
            rider.y += (rider.ty - rider.y) * 0.18;
            rider.alpha = Math.max(0, rider.alpha - 0.08);
            if (rider.alpha <= 0.05) {
              rider = null;
            }
          }
        }

        // 2. Recompute target parking slots for every cab remaining in the FIFO lot
        lotQueue.forEach((cid, idx) => {
          const cab = cabs.find((c) => c.id === cid);
          if (!cab) return;
          const pos = getSlotPos(idx, L);
          cab.tx = pos.x;
          cab.ty = pos.y;
        });

        // 3. Advance all cabs smoothly
        for (let i = cabs.length - 1; i >= 0; i -= 1) {
          const c = cabs[i];
          const ease = c.state === 'exiting' ? 0.09 : 0.11;
          c.x += (c.tx - c.x) * ease;
          c.y += (c.ty - c.y) * ease;

          if (c.state === 'to_gate') {
            if (Math.hypot(c.x - c.tx, c.y - c.ty) < 6) {
              c.state = 'boarding';
              c.timer = 0;
              if (rider) {
                rider.state = 'boarding';
                rider.tx = c.x;
                rider.ty = c.y;
              }
            }
          } else if (c.state === 'boarding') {
            c.timer += 1;
            if (c.timer >= 20) {
              c.hasRider = true;
              c.state = 'exiting';
              c.tx = c.x;
              c.ty = L.h + 44;
              dispatchedCount += 1;
            }
          } else if (c.state === 'exiting') {
            if (c.y > L.h - 28) c.alpha = Math.max(0, (L.h + 24 - c.y) / 52);
            if (c.y > L.h + 18 || c.alpha <= 0.02) {
              cabs.splice(i, 1);
            }
          }
        }

        // Update stat cards
        const nextEl = document.getElementById('s10s-next');
        const srvEl = document.getElementById('s10s-served');
        if (nextEl) nextEl.textContent = lotQueue.length > 0 ? `Next up: 🚕 #${lotQueue[0]}` : 'Lot empty';
        if (srvEl) srvEl.textContent = `${dispatchedCount} rides`;

        ctx.clearRect(0, 0, L.w, L.h);

        // Subtle paper grid
        ctx.strokeStyle = 'rgba(20, 20, 19, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x < L.w; x += 32) {
          ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, L.h); ctx.stroke();
        }
        for (let y = 0; y < L.h; y += 32) {
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.w, y); ctx.stroke();
        }

        // 1. CLEAR DISPATCH LANE (Center)
        ctx.strokeStyle = 'rgba(27, 168, 155, 0.22)';
        ctx.lineWidth = 30;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(L.lotX, L.midY);
        ctx.lineTo(L.curbX + 38, L.midY);
        ctx.stroke();

        ctx.strokeStyle = '#1BA89B';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(L.lotX, L.midY);
        ctx.lineTo(L.curbX + 38, L.midY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#138a7f';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('← CLEAR DISPATCH LANE (ZERO CIRCLING)', (L.curbX + 38 + L.lotX) / 2, L.midY - 24);
        ctx.fillText('↓ CITY EXIT', L.curbX + 38, L.h - 12);

        // 2. ARRIVAL GATE (Left)
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(L.gateX + 4, L.gateY + 4, L.gateW, L.gateH, 16);
        ctx.fill();
        ctx.fillStyle = '#EEF2FF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(L.gateX, L.gateY, L.gateW, L.gateH, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✈️ Arrival Gate', L.gateX + L.gateW / 2, L.gateY + 30);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText('Passengers exit →', L.gateX + L.gateW / 2, L.gateY + 48);

        // Exit door cutout
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(L.gateX + L.gateW - 10, L.midY - 26, 16, 52, 5);
        ctx.fill();
        ctx.stroke();

        // Pickup Curb pad
        ctx.fillStyle = '#E3F7F4';
        ctx.strokeStyle = '#1BA89B';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.roundRect(L.curbX - 18, L.midY - 28, 36, 56, 10);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillText('CURB', L.curbX, L.midY + 42);

        // 3. GEOFENCED WAITING LOT (Right — Real FIFO Queue!)
        ctx.fillStyle = '#E3F7F4';
        ctx.strokeStyle = '#1BA89B';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.roundRect(L.lotX, L.lotY, L.lotW, L.lotH, 16);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🅿️ Geofenced Waiting Lot (FIFO)', L.lotX + L.lotW / 2, L.lotY + 28);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText('Oldest waiter dispatched first · New cabs join back', L.lotX + L.lotW / 2, L.lotY + 46);

        // Empty parking outlines
        for (let s = 0; s < 8; s += 1) {
          const p = getSlotPos(s, L);
          ctx.strokeStyle = s === 0 ? '#1BA89B' : 'rgba(20,20,19,0.14)';
          ctx.lineWidth = s === 0 ? 1.8 : 1.2;
          ctx.beginPath();
          ctx.roundRect(p.x - 28, p.y - 19, 56, 38, 10);
          ctx.stroke();
        }

        // 4. DRAW ALL CABS WITH SMOOTH MOTION
        cabs.forEach((c) => {
          ctx.save();
          ctx.globalAlpha = c.alpha;
          const isFront = lotQueue[0] === c.id;
          let fill = '#FFFFFF';
          if (c.hasRider) fill = '#1BA89B';
          else if (c.state === 'to_gate' || c.state === 'boarding' || isFront) fill = '#F7C948';

          ctx.fillStyle = 'rgba(20,20,19,0.14)';
          ctx.beginPath();
          ctx.roundRect(c.x - 25, c.y - 13, 54, 30, 9);
          ctx.fill();

          ctx.fillStyle = fill;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.roundRect(c.x - 27, c.y - 15, 54, 30, 9);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = c.hasRider ? '#FFFFFF' : '#141413';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(c.hasRider ? `🚕+🧍` : `🚕 #${c.id}`, c.x, c.y + 3.5);

          if (isFront && c.state === 'in_lot') {
            ctx.fillStyle = '#141413';
            ctx.font = '700 8px "JetBrains Mono", monospace';
            ctx.fillText('NEXT', c.x, c.y - 20);
          }

          ctx.restore();
        });

        // 5. DRAW WALKING / BOARDING PASSENGER
        if (rider) {
          ctx.save();
          ctx.globalAlpha = rider.alpha;
          ctx.fillStyle = '#8FA8FF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(rider.x, rider.y, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '15px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🧍', rider.x, rider.y + 5.5);

          if (rider.state === 'waiting_cab') {
            ctx.fillStyle = '#141413';
            ctx.beginPath();
            ctx.roundRect(rider.x - 36, rider.y - 39, 72, 20, 7);
            ctx.fill();
            ctx.fillStyle = '#F7C948';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.fillText('📱 Book!', rider.x, rider.y - 25.5);
          }
          ctx.restore();
        }

        // Floating Dispatch Callout
        if (bannerTimer > 0 && bannerText) {
          const bx = (L.curbX + 38 + L.lotX) / 2;
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(bx - 124, 12, 248, 24, 8);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(bannerText, bx, 27.5);
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 2A: TWO RIDERS, ONE DRIVER — THE PROBLEM (Race Condition)
  {
    id: 'uber-race-problem',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 2 (Problem): Two Riders, One Driver',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #2 · THE PROBLEM</div>
              <h2 class="title">Two Riders, <span class="hl-rose">One Driver Ramesh</span>.</h2>
              <p class="subtitle">Ananya and Rohan outside South City Mall tap "Book" at <code class="mono">t = 0.000ms</code>. Without a lock, two servers both read <strong>FREE</strong> and double-book Ramesh.</p>
            </div>
            <div class="row">
              <button id="s11p-replay" class="btn btn-rose">🔁 Replay Collision</button>
            </div>
          </div>

          <canvas id="s11p-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Server 1 (Ananya)</div>
              <div class="stat-v" style="color:#d6286e; font-size:1.1rem;">Reads FREE → Books Ramesh</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Server 2 (Rohan)</div>
              <div class="stat-v" style="color:#d6286e; font-size:1.1rem;">Reads FREE → Books Ramesh</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Outcome</div>
              <div class="stat-v" style="color:#d6286e; font-size:1.1rem;">📞📞 Double Ring 💥</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s11p-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      let tick = 0;
      let rafId = 0;
      const CYCLE = 185;

      document.getElementById('s11p-replay')?.addEventListener('click', () => { tick = 0; });

      const drawBox = (x: number, y: number, bw: number, bh: number, title: string, sub: string, bg: string, border = '#141413') => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 3, y + 3, bw, bh, 14);
        ctx.fill();
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + bw / 2, y + 28);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + 46);
      };

      const draw = () => {
        tick = (tick + 1) % CYCLE;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const rX = 28;
        const rW = 166;
        const y1 = h * 0.28;
        const y2 = h * 0.72;
        const midY = h * 0.5;

        const srvX = w * 0.43 - 78;
        const srvW = 156;
        const drvW = 196;
        const drvX = w - drvW - 28;

        // Wires
        ctx.strokeStyle = 'rgba(20,20,19,0.22)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(rX + rW, y1); ctx.lineTo(srvX, y1);
        ctx.moveTo(rX + rW, y2); ctx.lineTo(srvX, y2);
        ctx.moveTo(srvX + srvW, y1); ctx.lineTo(drvX, midY);
        ctx.moveTo(srvX + srvW, y2); ctx.lineTo(drvX, midY);
        ctx.stroke();

        const collided = tick >= 115;

        drawBox(rX, y1 - 34, rW, 68, '📱 Ananya', 't = 0.000ms · Book!', '#EEF2FF');
        drawBox(rX, y2 - 34, rW, 68, '📱 Rohan', 't = 0.000ms · Book!', '#FEF6D8');

        drawBox(srvX, y1 - 34, srvW, 68, '🖥️ Server 1', tick >= 55 ? 'Ramesh = FREE!' : 'Waiting...', tick >= 55 ? '#FDEBF3' : '#FFFFFF');
        drawBox(srvX, y2 - 34, srvW, 68, '🖥️ Server 2', tick >= 55 ? 'Ramesh = FREE!' : 'Waiting...', tick >= 55 ? '#FDEBF3' : '#FFFFFF');

        // Driver Ramesh card (shakes on collision!)
        const shake = collided && tick < 150 ? Math.sin(tick * 1.4) * 4 : 0;
        drawBox(
          drvX + shake,
          midY - 58,
          drvW,
          116,
          '🚗 Driver Ramesh',
          collided ? '📞📞 DOUBLE RING! 💥' : 'Status: FREE',
          collided ? '#FDEBF3' : '#E3F7F4',
          collided ? '#F05D9B' : '#141413'
        );

        if (collided) {
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(drvX, midY, 16 + ((tick - 115) % 24), 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#d6286e';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('One rider stranded!', drvX + drvW / 2 + shake, midY + 34);
        }

        // Animated twin packets racing simultaneously
        const drawPacket = (pX: number, pY: number, bg: string, txt: string) => {
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pX, pY, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(txt, pX, pY + 3);
        };

        if (tick < 55) {
          const p = tick / 55;
          const px = rX + rW + p * (srvX - (rX + rW));
          drawPacket(px, y1, '#8FA8FF', 'A');
          drawPacket(px, y2, '#F7C948', 'R');
        } else if (tick < 115) {
          const p = (tick - 55) / 60;
          const px = srvX + srvW + p * (drvX - (srvX + srvW));
          const py1 = y1 + p * (midY - y1);
          const py2 = y2 + p * (midY - y2);
          drawPacket(px, py1, '#F05D9B', 'A');
          drawPacket(px, py2, '#F05D9B', 'R');
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 2B: TWO RIDERS, ONE DRIVER — THE SOLUTION (Zero-Jargon "One Key, One Cab" Lock Animation)
  {
    id: 'uber-race-solution',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 2 (Solution): One Key, One Cab',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #2 · THE SOLUTION</div>
              <h2 class="title">The Fix: <span class="hl-teal">One Key, One Cab</span>.</h2>
              <p class="subtitle">Before ringing Ramesh, Uber puts a quick 15-second lock on him. Whoever arrives 1 millisecond first grabs the key — the second rider automatically gets the next free cab.</p>
            </div>
            <div class="row">
              <button id="s11s-replay" class="btn btn-teal">🔁 Replay</button>
            </div>
          </div>

          <canvas id="s11s-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">1st to Arrive (Ananya)</div>
              <div class="stat-v" style="color:#138a7f; font-size:1.08rem;">🔑 Grabbed Key → Ramesh ✓</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">2nd to Arrive (Rohan)</div>
              <div class="stat-v" style="color:#138a7f; font-size:1.08rem;">🔒 Locked → Got Vikram ✓</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Safety Net (15s Timer)</div>
              <div class="stat-v" style="font-size:1.08rem;">Auto-unlocks if app crashes</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s11s-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Smooth continuous timeline (260 frames ≈ 4.3s, easy to follow from the back row)
      const CYCLE = 260;
      let tick = 0;
      let rafId = 0;

      document.getElementById('s11s-replay')?.addEventListener('click', () => {
        tick = 0;
      });

      const easeOut = (t: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

      const drawBox = (
        x: number,
        y: number,
        bw: number,
        bh: number,
        title: string,
        sub: string,
        bg: string,
        border = '#141413'
      ) => {
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(x + 3.5, y + 3.5, bw, bh, 15);
        ctx.fill();
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, bh, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, x + bw / 2, y + 27);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + 45);
      };

      const drawRiderBadge = (x: number, y: number, label: string, fill: string, withKey = false, bubble?: string) => {
        ctx.save();
        ctx.fillStyle = 'rgba(20,20,19,0.16)';
        ctx.beginPath();
        ctx.roundRect(x - 36, y - 14, 76, 30, 15);
        ctx.fill();

        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x - 38, y - 16, 76, 30, 15);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = fill === '#1BA89B' ? '#FFFFFF' : '#141413';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(withKey ? `🔑 ${label}` : label, x, y + 3);

        if (bubble) {
          ctx.font = '700 9px "JetBrains Mono", monospace';
          const tw = Math.max(108, ctx.measureText(bubble).width + 20);
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(x - tw / 2, y - 40, tw, 20, 7);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.fillText(bubble, x, y - 26.5);
        }
        ctx.restore();
      };

      const draw = () => {
        tick = (tick + 1) % CYCLE;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const leftX = 24;
        const leftW = 152;
        const yTop = h * 0.27;
        const yBot = h * 0.74;
        const midY = h * 0.48;

        const lockW = 192;
        const lockH = 104;
        const lockX = w * 0.47 - lockW / 2;
        const lockY = midY - lockH / 2;
        const lockCx = lockX + lockW / 2;

        const drvW = 196;
        const drvX = w - drvW - 24;

        // Subtle background roads
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(leftX + leftW, yTop);
        ctx.lineTo(lockX, midY - 12);
        ctx.moveTo(leftX + leftW, yBot);
        ctx.lineTo(lockX, midY + 12);
        ctx.moveTo(lockX + lockW, midY - 10);
        ctx.lineTo(drvX, yTop);
        ctx.stroke();

        // Reroute dashed road from Lock Desk down to Driver Vikram
        ctx.strokeStyle = '#1BA89B';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(lockCx, lockY + lockH);
        ctx.quadraticCurveTo(lockCx + 42, yBot, drvX, yBot);
        ctx.stroke();
        ctx.setLineDash([]);

        // Key timeline moments:
        // 0..64: Both race toward Lock Desk (Ananya arrives slightly first at t=64, Rohan at t=74)
        // 64: Ananya grabs key -> Desk LOCKS!
        // 74..108: Rohan sees "🔒 Already locked!" -> bounces gently & turns toward Vikram
        // 84..168: Ananya carries 🔑 straight to Driver Ramesh
        // 108..184: Rohan glides along bottom road straight to Driver Vikram
        // 184..260: Both matched cleanly ✓ (breathing pause before replay)
        const keyTaken = tick >= 64;
        const ananyaDone = tick >= 166;
        const rohanDone = tick >= 184;

        // 1. LEFT: TWO RIDERS
        drawBox(leftX, yTop - 32, leftW, 64, '📱 Ananya', 'Tapped Book!', '#EEF2FF');
        drawBox(leftX, yBot - 32, leftW, 64, '📱 Rohan', 'Tapped Book!', '#FEF6D8');

        // 2. CENTER: SINGLE-KEY LOCK DESK
        drawBox(
          lockX,
          lockY,
          lockW,
          lockH,
          keyTaken ? '🔒 Ramesh Locked!' : '🔐 Key for Ramesh',
          keyTaken ? 'Held by Ananya (15s)' : 'Only 1 key exists!',
          keyTaken ? '#E3F7F4' : '#FEF6D8',
          keyTaken ? '#1BA89B' : '#141413'
        );

        // Inside Lock Desk: show golden key before it's taken, or padlock badge after
        ctx.textAlign = 'center';
        if (!keyTaken) {
          ctx.font = '24px sans-serif';
          ctx.fillText('🔑', lockCx, lockY + 84);
        } else {
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('✓ 1st rider gets key', lockCx, lockY + 80);
          if (tick >= 64 && tick < 92) {
            ctx.strokeStyle = '#1BA89B';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            ctx.arc(lockCx, midY, 44 + (tick - 64) * 1.1, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 3. RIGHT: TWO DRIVERS
        drawBox(
          drvX,
          yTop - 34,
          drvW,
          68,
          '🚕 Driver Ramesh',
          ananyaDone ? '✓ Picked up Ananya!' : 'Waiting for key holder',
          ananyaDone ? '#E3F7F4' : '#FFFFFF',
          ananyaDone ? '#1BA89B' : '#141413'
        );
        drawBox(
          drvX,
          yBot - 34,
          drvW,
          68,
          '🚕 Driver Vikram',
          rohanDone ? '✓ Picked up Rohan!' : 'Next nearest free cab',
          rohanDone ? '#E3F7F4' : '#FFFFFF',
          rohanDone ? '#1BA89B' : '#141413'
        );

        // 4. ANIMATE ANANYA (Blue -> grabs 🔑 -> Teal)
        if (tick < 64) {
          const p = easeOut(tick / 64);
          const ax = leftX + leftW + p * (lockX + 18 - (leftX + leftW));
          const ay = yTop + p * (midY - 12 - yTop);
          drawRiderBadge(ax, ay, 'Ananya', '#8FA8FF');
        } else if (tick < 84) {
          drawRiderBadge(lockX + 18, midY - 12, 'Ananya', '#1BA89B', true, '🔑 Got the key!');
        } else if (tick < 166) {
          const p = easeOut((tick - 84) / 82);
          const ax = lockX + lockW + p * (drvX - 18 - (lockX + lockW));
          const ay = midY - 10 + p * (yTop - (midY - 10));
          drawRiderBadge(ax, ay, 'Ananya', '#1BA89B', true);
        }

        // 5. ANIMATE ROHAN (Yellow -> arrives 1ms later -> sees Lock -> smoothly reroutes to Vikram)
        if (tick < 74) {
          const p = easeOut(tick / 74);
          const rx = leftX + leftW + p * (lockX - 18 - (leftX + leftW));
          const ry = yBot + p * (midY + 14 - yBot);
          drawRiderBadge(rx, ry, 'Rohan', '#F7C948');
        } else if (tick < 108) {
          const bump = Math.sin(((tick - 74) / 34) * Math.PI) * 8;
          drawRiderBadge(
            lockX - 22 - bump,
            midY + 16,
            'Rohan',
            '#F7C948',
            false,
            '🔒 Taken! Trying next cab...'
          );
        } else if (tick < 184) {
          const p = easeOut((tick - 108) / 76);
          const startX = lockCx;
          const startY = lockY + lockH + 6;
          const ctrlX = lockCx + 42;
          const ctrlY = yBot;
          const endX = drvX - 18;
          const endY = yBot;
          const inv = 1 - p;
          const rx = inv * inv * startX + 2 * inv * p * ctrlX + p * p * endX;
          const ry = inv * inv * startY + 2 * inv * p * ctrlY + p * p * endY;
          drawRiderBadge(rx, ry, 'Rohan', '#F7C948', false, p < 0.45 ? '→ Auto-routed to Vikram' : undefined);
        }

        // Clean top status caption
        ctx.textAlign = 'center';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        if (ananyaDone && rohanDone) {
          ctx.fillStyle = '#138a7f';
          ctx.fillText('✓ Zero double-booking — both riders got a cab!', w / 2, 24);
        } else if (keyTaken) {
          ctx.fillStyle = '#141413';
          ctx.fillText('Ananya grabbed the 1 key first → Rohan smoothly gets Driver Vikram', w / 2, 24);
        } else {
          ctx.fillStyle = '#4E4A44';
          ctx.fillText('Both tap Book at the exact same millisecond...', w / 2, 24);
        }

        ctx.textAlign = 'left';
        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 3A: EDEN GARDENS IPL SPIKE — THE PROBLEM (Real Fans Pouring Out, 3 Cabs Vanish, Spinners + Refusing Outside Cabs)
  {
    id: 'uber-surge-problem',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 3 (Problem): Eden Gardens Spike',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #3 · THE PROBLEM</div>
              <h2 class="title">Match Just Ended: <span class="hl-rose">Flat 1.0× Collapse</span>.</h2>
              <p class="subtitle">50,000 fans pour out of Eden Gardens at once. At flat ₹150, the few nearby cabs vanish in 3 seconds — outside drivers refuse the traffic jam and everyone gets stuck on endless spinners.</p>
            </div>
            <div class="row">
              <button id="s12p-replay" class="btn btn-rose">🏏 Replay Match End</button>
            </div>
          </div>

          <canvas id="s12p-canvas" class="sim-canvas" style="height:320px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Nearby Cabs Left</div>
              <div id="s12p-cabs" class="stat-v" style="color:#d6286e;">3 → 0 cabs</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Stuck on Spinners</div>
              <div id="s12p-spin" class="stat-v" style="color:#d6286e;">0 fans</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Outside Drivers Coming In</div>
              <div class="stat-v">+0 (No Incentive)</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s12p-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      type Fan = {
        id: number;
        x: number;
        y: number;
        tx: number;
        ty: number;
        state: 'exiting_stadium' | 'spinning' | 'boarded';
        spinPhase: number;
        alpha: number;
      };

      type LocalCab = {
        x: number;
        y: number;
        tx: number;
        ty: number;
        state: 'waiting' | 'picking' | 'leaving';
        targetFanId: number | null;
        alpha: number;
      };

      let fans: Fan[] = [];
      let localCabs: LocalCab[] = [];
      let nextFanId = 1;
      let spawnTimer = 0;
      let tick = 0;
      let rafId = 0;

      const getLayout = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cx = w / 2;
        const cy = h * 0.52;
        return {
          w, h, cx, cy,
          howrah: { x: 24, y: 38, bw: 168, bh: 74 },
          saltLake: { x: w - 192, y: 38, bw: 168, bh: 74 },
          parkSt: { x: w - 192, y: h - 104, bw: 168, bh: 74 },
          metro: { x: 24, y: h - 104, bw: 168, bh: 74 },
        };
      };

      const spawnFan = (L: ReturnType<typeof getLayout>) => {
        if (fans.length >= 16) return;
        const idx = fans.length;
        const angle = (idx / 16) * Math.PI * 2 + (idx % 2) * 0.18;
        const dist = 76 + (idx % 3) * 18;
        fans.push({
          id: nextFanId++,
          x: L.cx,
          y: L.cy,
          tx: L.cx + Math.cos(angle) * dist,
          ty: L.cy + Math.sin(angle) * dist,
          state: 'exiting_stadium',
          spinPhase: Math.random() * Math.PI * 2,
          alpha: 1,
        });
      };

      const resetSim = () => {
        const L = getLayout();
        fans = [];
        nextFanId = 1;
        spawnTimer = 8;
        tick = 0;
        // Only 3 nearby cabs at Eden Gardens!
        localCabs = [
          { x: L.cx - 98, y: L.cy - 22, tx: L.cx - 98, ty: L.cy - 22, state: 'waiting', targetFanId: null, alpha: 1 },
          { x: L.cx + 98, y: L.cy - 14, tx: L.cx + 98, ty: L.cy - 14, state: 'waiting', targetFanId: null, alpha: 1 },
          { x: L.cx + 4, y: L.cy + 100, tx: L.cx + 4, ty: L.cy + 100, state: 'waiting', targetFanId: null, alpha: 1 },
        ];
        for (let i = 0; i < 4; i += 1) spawnFan(L);
      };

      document.getElementById('s12p-replay')?.addEventListener('click', resetSim);
      resetSim();

      const drawHub = (box: { x: number; y: number; bw: number; bh: number }, title: string, sub: string, bg: string) => {
        ctx.fillStyle = bg;
        ctx.strokeStyle = 'rgba(20,20,19,0.28)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.roundRect(box.x, box.y, box.bw, box.bh, 13);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#141413';
        ctx.font = '700 11.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, box.x + box.bw / 2, box.y + 22);
        ctx.fillStyle = '#847E75';
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, box.x + box.bw / 2, box.y + 38);
      };

      const drawCab = (x: number, y: number, label: string, fill: string, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(x - 20, y - 12, 40, 24, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fill === '#1BA89B' ? '#FFFFFF' : '#141413';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 3.5);
        ctx.restore();
      };

      const draw = () => {
        const L = getLayout();
        tick += 1;

        // Fans keep pouring out of Eden Gardens
        spawnTimer -= 1;
        if (spawnTimer <= 0 && fans.length < 16) {
          spawnFan(L);
          spawnTimer = 16;
        }

        // Update fans
        fans.forEach((f) => {
          if (f.state === 'boarded') return;
          f.x += (f.tx - f.x) * 0.1;
          f.y += (f.ty - f.y) * 0.1;
          if (f.state === 'exiting_stadium' && Math.hypot(f.x - f.tx, f.y - f.ty) < 6) {
            f.state = 'spinning';
          }
          f.spinPhase += 0.14;
        });

        // Update the 3 local cabs: each grabs 1 fan & immediately leaves -> 0 cabs left!
        for (let i = localCabs.length - 1; i >= 0; i -= 1) {
          const c = localCabs[i];
          if (c.state === 'waiting') {
            const avail = fans.find(
              (f) => f.state === 'spinning' && !localCabs.some((o) => o.targetFanId === f.id)
            );
            if (avail) {
              c.state = 'picking';
              c.targetFanId = avail.id;
              c.tx = avail.x;
              c.ty = avail.y;
            }
          } else if (c.state === 'picking') {
            c.x += (c.tx - c.x) * 0.12;
            c.y += (c.ty - c.y) * 0.12;
            if (Math.hypot(c.x - c.tx, c.y - c.ty) < 10) {
              const fan = fans.find((f) => f.id === c.targetFanId);
              if (fan) fan.state = 'boarded';
              c.state = 'leaving';
              const outAngle = Math.atan2(c.y - L.cy, c.x - L.cx);
              c.tx = L.cx + Math.cos(outAngle) * 280;
              c.ty = L.cy + Math.sin(outAngle) * 240;
            }
          } else if (c.state === 'leaving') {
            c.x += (c.tx - c.x) * 0.06;
            c.y += (c.ty - c.y) * 0.06;
            c.alpha = Math.max(0, c.alpha - 0.025);
            if (c.alpha <= 0.02) localCabs.splice(i, 1);
          }
        }

        const spinningFans = fans.filter((f) => f.state === 'spinning').length;
        const activeLocal = localCabs.filter((c) => c.state !== 'leaving').length;
        const cEl = document.getElementById('s12p-cabs');
        const sEl = document.getElementById('s12p-spin');
        if (cEl) cEl.textContent = activeLocal === 0 ? '0 cabs left!' : `${activeLocal} left...`;
        if (sEl) sEl.textContent = spinningFans > 0 ? `${spinningFans * 3100}+ spinning ∞` : 'Pouring out...';

        ctx.clearRect(0, 0, L.w, L.h);

        // Faint demand zone ring
        const pulse = 118 + Math.sin(tick * 0.08) * 4;
        ctx.fillStyle = 'rgba(240, 93, 155, 0.12)';
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(240, 93, 155, 0.45)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, 118, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Surrounding Hubs with parked cabs refusing to come in!
        drawHub(L.howrah, '🌉 Howrah', 'Idle cabs: "₹150 jam? Nope 😴"', '#FAF8F4');
        drawHub(L.saltLake, '🏙️ Salt Lake', 'Idle cabs: "Not worth it 😴"', '#FAF8F4');
        drawHub(L.parkSt, '🍸 Park Street', 'Idle cabs: "Staying here 😴"', '#FAF8F4');
        drawHub(L.metro, '🚇 Esplanade', 'Flat ₹150 · Everyone tries Uber', '#FAF8F4');

        // Parked gray cabs inside the 3 outside hubs (motionless!)
        [L.howrah, L.saltLake, L.parkSt].forEach((hub) => {
          drawCab(hub.x + 54, hub.y + 56, '🚕', '#E8E4DC');
          drawCab(hub.x + 114, hub.y + 56, '🚕', '#E8E4DC');
        });

        // Eden Gardens Stadium in Center
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.arc(L.cx + 3, L.cy + 3, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('🏏 EDEN', L.cx, L.cy - 4);
        ctx.fillText('GARDENS', L.cx, L.cy + 10);
        ctx.fillStyle = '#d6286e';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText('FLAT ₹150', L.cx, L.cy + 25);

        // Draw Fans with animated red loading spinners!
        fans.forEach((f) => {
          if (f.state === 'boarded') return;
          ctx.fillStyle = '#FDEBF3';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(f.x, f.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🧍', f.x, f.y + 4.5);

          if (f.state === 'spinning') {
            // Animated red spinner arc around the stranded fan!
            ctx.strokeStyle = '#d6286e';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(f.x, f.y, 15.5, f.spinPhase, f.spinPhase + Math.PI * 1.15);
            ctx.stroke();
          }
        });

        // Draw the 3 local cabs vanishing quickly
        localCabs.forEach((c) => {
          drawCab(c.x, c.y, c.state === 'leaving' ? '🚕+🧍' : '🚕', c.state === 'leaving' ? '#1BA89B' : '#F7C948', c.alpha);
        });

        // Top status callout
        ctx.fillStyle = '#d6286e';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          activeLocal === 0
            ? '⛔ 0 cabs left — fans stuck on endless red spinners while outside cabs sit idle!'
            : '🏏 Match just ended! Fans pouring out of Eden Gardens...',
          L.cx,
          22
        );
        ctx.textAlign = 'left';

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // CASE STUDY 3B: EDEN GARDENS IPL SPIKE — THE SOLUTION (Casual Fans Walk to Metro/Chai + Outside Cabs Physically Drive In!)
  {
    id: 'uber-surge-solution',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Case Study 3 (Solution): Dynamic Surge 2.4×',
    steps: 1,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:14px;">
          <div class="slide-head">
            <div>
              <div class="kicker">UBER CASE STUDY #3 · THE SOLUTION</div>
              <h2 class="title">Dynamic <span class="hl-yellow">Surge 2.4×</span> Load Balancing.</h2>
              <p class="subtitle">2.4× pricing fixes both sides at once: casual fans grab chai or take the Metro instead, while idle cabs from Howrah, Park Street &amp; Salt Lake drive in to pick up urgent riders.</p>
            </div>
            <div class="row">
              <button id="s12s-replay" class="btn btn-yellow">⚡ Replay 2.4× Surge</button>
            </div>
          </div>

          <canvas id="s12s-canvas" class="sim-canvas" style="height:320px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Casual Fans</div>
              <div id="s12s-casual" class="stat-v" style="font-size:1.08rem;">Walk to Metro / Chai ☕</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Urgent Riders Matched</div>
              <div id="s12s-matched" class="stat-v" style="color:#138a7f;">0 rides ✓</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Outside Cabs Pulled In</div>
              <div class="stat-v" style="color:#138a7f;">+750 from across city</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s12s-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      type SurgeFan = {
        id: number;
        urgent: boolean;
        x: number;
        y: number;
        tx: number;
        ty: number;
        state: 'exiting' | 'waiting_cab' | 'to_metro' | 'boarded';
        alpha: number;
      };

      type IncomingCab = {
        id: number;
        originIdx: number;
        x: number;
        y: number;
        tx: number;
        ty: number;
        state: 'driving_in' | 'leaving';
        targetFanId: number | null;
        alpha: number;
      };

      let fans: SurgeFan[] = [];
      let cabs: IncomingCab[] = [];
      let nextFanId = 1;
      let nextCabId = 1;
      let matchedCount = 0;
      let fanTimer = 0;
      let cabTimer = 0;
      let originCursor = 0;
      let rafId = 0;

      const getLayout = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cx = w / 2;
        const cy = h * 0.52;
        return {
          w, h, cx, cy,
          howrah: { x: 24, y: 38, bw: 168, bh: 74 },
          saltLake: { x: w - 192, y: 38, bw: 168, bh: 74 },
          parkSt: { x: w - 192, y: h - 104, bw: 168, bh: 74 },
          metro: { x: 24, y: h - 104, bw: 168, bh: 74 },
        };
      };

      const spawnFan = (L: ReturnType<typeof getLayout>) => {
        const activeUrgent = fans.filter((f) => f.urgent && f.state !== 'boarded').length;
        const urgent = activeUrgent < 4 && nextFanId % 2 === 1;
        const id = nextFanId++;
        if (urgent) {
          const slotAngles = [-0.55, 0.45, 2.45, -2.55];
          const a = slotAngles[(id >> 1) % slotAngles.length];
          fans.push({
            id,
            urgent: true,
            x: L.cx,
            y: L.cy,
            tx: L.cx + Math.cos(a) * 86,
            ty: L.cy + Math.sin(a) * 82,
            state: 'exiting',
            alpha: 1,
          });
        } else {
          // Casual fan sees 2.4x surge and walks to Metro / Chai!
          fans.push({
            id,
            urgent: false,
            x: L.cx - 26,
            y: L.cy + 20,
            tx: L.metro.x + L.metro.bw - 18,
            ty: L.metro.y + L.metro.bh / 2,
            state: 'to_metro',
            alpha: 1,
          });
        }
      };

      const spawnIncomingCab = (L: ReturnType<typeof getLayout>) => {
        const waitingFan = fans.find(
          (f) => f.urgent && (f.state === 'waiting_cab' || f.state === 'exiting') && !cabs.some((c) => c.targetFanId === f.id)
        );
        if (!waitingFan) return;

        const hubs = [L.howrah, L.saltLake, L.parkSt];
        const hubIdx = originCursor % hubs.length;
        originCursor += 1;
        const hub = hubs[hubIdx];

        cabs.push({
          id: nextCabId++,
          originIdx: hubIdx,
          x: hub.x + hub.bw / 2,
          y: hub.y + hub.bh / 2,
          tx: waitingFan.tx,
          ty: waitingFan.ty,
          state: 'driving_in',
          targetFanId: waitingFan.id,
          alpha: 1,
        });
      };

      const resetSim = () => {
        const L = getLayout();
        fans = [];
        cabs = [];
        nextFanId = 1;
        nextCabId = 1;
        matchedCount = 0;
        fanTimer = 15;
        cabTimer = 30;
        for (let i = 0; i < 4; i += 1) spawnFan(L);
      };

      document.getElementById('s12s-replay')?.addEventListener('click', resetSim);
      resetSim();

      const drawHub = (box: { x: number; y: number; bw: number; bh: number }, title: string, sub: string, bg: string, border: string) => {
        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.roundRect(box.x, box.y, box.bw, box.bh, 13);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#141413';
        ctx.font = '700 11.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, box.x + box.bw / 2, box.y + 24);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 8.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, box.x + box.bw / 2, box.y + 42);
      };

      const drawCab = (x: number, y: number, label: string, fill: string, alpha = 1) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(20,20,19,0.14)';
        ctx.beginPath();
        ctx.roundRect(x - 22, y - 11, 48, 26, 8);
        ctx.fill();

        ctx.fillStyle = fill;
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.roundRect(x - 24, y - 13, 48, 26, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = fill === '#1BA89B' ? '#FFFFFF' : '#141413';
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, y + 3.5);
        ctx.restore();
      };

      const draw = () => {
        const L = getLayout();

        fanTimer -= 1;
        if (fanTimer <= 0) {
          spawnFan(L);
          fanTimer = 42;
        }
        cabTimer -= 1;
        if (cabTimer <= 0) {
          spawnIncomingCab(L);
          cabTimer = 48;
        }

        // Update fans
        for (let i = fans.length - 1; i >= 0; i -= 1) {
          const f = fans[i];
          if (f.state === 'boarded') {
            fans.splice(i, 1);
            continue;
          }
          const ease = f.state === 'to_metro' ? 0.045 : 0.1;
          f.x += (f.tx - f.x) * ease;
          f.y += (f.ty - f.y) * ease;

          if (f.state === 'exiting' && Math.hypot(f.x - f.tx, f.y - f.ty) < 5) {
            f.state = 'waiting_cab';
          }
          if (f.state === 'to_metro' && Math.hypot(f.x - f.tx, f.y - f.ty) < 16) {
            f.alpha -= 0.06;
            if (f.alpha <= 0.04) fans.splice(i, 1);
          }
        }

        // Update incoming cabs driving in from Howrah / Salt Lake / Park Street!
        for (let i = cabs.length - 1; i >= 0; i -= 1) {
          const c = cabs[i];
          if (c.state === 'driving_in') {
            const fan = fans.find((f) => f.id === c.targetFanId);
            if (fan) {
              c.tx = fan.x;
              c.ty = fan.y;
            }
            c.x += (c.tx - c.x) * 0.07;
            c.y += (c.ty - c.y) * 0.07;
            if (Math.hypot(c.x - c.tx, c.y - c.ty) < 12) {
              if (fan) fan.state = 'boarded';
              matchedCount += 1;
              c.state = 'leaving';
              c.tx = L.cx;
              c.ty = L.h + 44;
            }
          } else {
            c.x += (c.tx - c.x) * 0.065;
            c.y += (c.ty - c.y) * 0.065;
            if (c.y > L.h - 24) c.alpha = Math.max(0, (L.h + 24 - c.y) / 48);
            if (c.y > L.h + 18 || c.alpha <= 0.02) cabs.splice(i, 1);
          }
        }

        const mEl = document.getElementById('s12s-matched');
        if (mEl) mEl.textContent = `${matchedCount} rides ✓`;

        ctx.clearRect(0, 0, L.w, L.h);

        // Roads connecting Howrah, Salt Lake, Park St -> Eden Gardens
        ctx.strokeStyle = 'rgba(27, 168, 155, 0.28)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 5]);
        [L.howrah, L.saltLake, L.parkSt].forEach((hub) => {
          ctx.beginPath();
          ctx.moveTo(hub.x + hub.bw / 2, hub.y + hub.bh / 2);
          ctx.lineTo(L.cx, L.cy);
          ctx.stroke();
        });
        // Dashed walking path to Metro / Chai
        ctx.strokeStyle = 'rgba(20, 20, 19, 0.2)';
        ctx.beginPath();
        ctx.moveTo(L.cx, L.cy);
        ctx.lineTo(L.metro.x + L.metro.bw, L.metro.y + L.metro.bh / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Warm Yellow 2.4x Surge Zone around Stadium
        ctx.fillStyle = 'rgba(247, 201, 72, 0.2)';
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, 114, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F7C948';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, 114, 0, Math.PI * 2);
        ctx.stroke();

        // Surrounding Hubs (Active & Teal!)
        drawHub(L.howrah, '🌉 Howrah', 'Cabs heading in for 2.4× →', '#E3F7F4', '#1BA89B');
        drawHub(L.saltLake, '🏙️ Salt Lake', '← Cabs heading in for 2.4×', '#E3F7F4', '#1BA89B');
        drawHub(L.parkSt, '🍸 Park Street', '← Cabs heading in for 2.4×', '#E3F7F4', '#1BA89B');
        drawHub(L.metro, '🚇 Metro / Chai', 'Casual fans wait 20m ☕', '#FEF6D8', '#141413');

        // Eden Gardens Stadium in Center
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.arc(L.cx + 3, L.cy + 3, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(L.cx, L.cy, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⚡ 2.4×', L.cx, L.cy - 4);
        ctx.fillText('EDEN', L.cx, L.cy + 10);
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 9px "JetBrains Mono", monospace';
        ctx.fillText('6 MIN ETA', L.cx, L.cy + 25);

        // Draw Fans (Urgent = bright blue waiting at pickup; Casual = walking off to Metro/Chai!)
        fans.forEach((f) => {
          ctx.save();
          ctx.globalAlpha = f.alpha;
          ctx.fillStyle = f.urgent ? '#8FA8FF' : '#E8E4DC';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = f.urgent ? 2 : 1.4;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.urgent ? 13.5 : 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.font = f.urgent ? '13px sans-serif' : '11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🧍', f.x, f.y + 4.5);

          if (!f.urgent && f.alpha > 0.6) {
            ctx.fillStyle = '#4E4A44';
            ctx.font = '700 8px "JetBrains Mono", monospace';
            ctx.fillText('☕ Chai', f.x, f.y - 15);
          }
          ctx.restore();
        });

        // Draw Incoming & Matched Cabs!
        cabs.forEach((c) => {
          drawCab(
            c.x,
            c.y,
            c.state === 'leaving' ? '🚕+🧍' : '🚕 ⚡',
            c.state === 'leaving' ? '#1BA89B' : '#F7C948',
            c.alpha
          );
        });

        // Top caption
        ctx.fillStyle = '#138a7f';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✓ Casual fans walk to Metro/Chai · Outside cabs race in for 2.4× · Urgent riders matched!', L.cx, 22);
        ctx.textAlign = 'left';

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },
];
