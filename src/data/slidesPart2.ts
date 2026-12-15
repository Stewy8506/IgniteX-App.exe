import type { SlideDef } from './types';

export const slidesPart2: SlideDef[] = [
  // SLIDE 7: WHAT IS SYSTEM DESIGN?
  {
    id: 'what-is-system-design',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'What is System Design?',
    steps: 2,
    notes:
      'Drag the traffic slider from 1 user on localhost to 10 lakh users. Show how a single server melts, then switch to Scaled Cluster to absorb 10L users cleanly.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">01 · SCALE MATTERS</div>
              <h2 class="title"><code style="font-family:var(--font-mono); font-size:0.86em;">localhost</code> vs. <span class="hl-yellow">10 Lakh Users</span></h2>
              <p class="subtitle">Code makes it work for one person. System Design keeps it alive when an entire city opens your app at once.</p>
            </div>
            <div class="row">
              <button id="s7-single" class="btn btn-rose">Single Server</button>
              <button id="s7-scaled" class="btn">Scaled Cluster</button>
            </div>
          </div>

          <div class="card" style="padding:16px 22px;">
            <div class="between">
              <span class="mono small muted">CONCURRENT TRAFFIC SLIDER</span>
              <strong id="s7-readout" class="mono" style="font-size:1.1rem;">1 User (localhost:3000)</strong>
            </div>
            <input id="s7-slider" type="range" min="0" max="3" step="1" value="0" style="margin:10px 0 6px;" />
            <div class="between mono small muted">
              <span>1 user</span>
              <span>1,000 users</span>
              <span>1,00,000 users</span>
              <span>10,00,000 (10L)</span>
            </div>
          </div>

          <div class="grid-2-wide">
            <div class="card col" style="justify-content:space-between; min-height:220px;">
              <div class="between">
                <span id="s7-arch" class="badge blue">1× Server + 1× DB</span>
                <span id="s7-pill" class="badge teal">HEALTHY</span>
              </div>
              <div id="s7-nodes" class="row" style="justify-content:center; gap:14px; padding:18px 0;"></div>
              <div id="s7-note" class="small muted">Everything fits in RAM on your laptop. Latency is 4ms. Life is peaceful.</div>
            </div>

            <div class="col">
              <div class="stat-card">
                <div class="stat-k">CPU Load</div>
                <div id="s7-cpu" class="stat-v">2%</div>
              </div>
              <div class="stat-card">
                <div class="stat-k">P99 Latency</div>
                <div id="s7-lat" class="stat-v">4 ms</div>
              </div>
              <div class="stat-card">
                <div class="stat-k">503 Error Rate</div>
                <div id="s7-err" class="stat-v">0.0%</div>
              </div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      let scaled = false;
      const tiers = [
        { label: '1 User (localhost:3000)', cpu: '2%', lat: '4 ms', err: '0.0%', ok: true, note: 'Everything fits in RAM on your laptop. Latency is 4ms. Life is peaceful.' },
        { label: '1,000 Concurrent Users', cpu: '48%', lat: '65 ms', err: '0.1%', ok: true, note: 'One decent VPS handles this — until a slow DB query blocks the event loop.' },
        { label: '1,00,000 Users (1 Lakh)', cpu: '100% 🔥', lat: '4,800 ms', err: '62.4%', ok: false, note: 'Single server saturated! DB connection pool exhausted, sockets timing out.' },
        { label: '10,00,000 Users (10 Lakh)', cpu: 'CRASHED 💀', lat: 'TIMEOUT', err: '99.2%', ok: false, note: 'OOM-killed. Without Load Balancers, Caches, and Queues, your app is down.' },
      ];

      const update = () => {
        const slider = document.getElementById('s7-slider') as HTMLInputElement | null;
        if (!slider) return;
        const idx = Number(slider.value);
        const t = tiers[idx];
        const setTxt = (id: string, val: string) => {
          const el = document.getElementById(id);
          if (el) el.textContent = val;
        };
        setTxt('s7-readout', t.label);
        const pill = document.getElementById('s7-pill');
        const nodes = document.getElementById('s7-nodes');

        if (!scaled) {
          setTxt('s7-arch', '1× Server + 1× DB');
          setTxt('s7-cpu', t.cpu);
          setTxt('s7-lat', t.lat);
          setTxt('s7-err', t.err);
          setTxt('s7-note', t.note);
          if (pill) {
            pill.textContent = t.ok ? 'HEALTHY' : 'OVERLOADED';
            pill.className = `badge ${t.ok ? 'teal' : 'rose'}`;
          }
          if (nodes) {
            nodes.innerHTML = `
              <div class="card ${t.ok ? '' : 'card-rose'}" style="padding:12px 18px;"><strong class="mono">${t.ok ? 'API Server' : '🔥 API Server (100%)'}</strong></div>
              <strong class="mono">→</strong>
              <div class="card ${t.ok ? '' : 'card-rose'}" style="padding:12px 18px;"><strong class="mono">Primary DB</strong></div>
            `;
          }
        } else {
          const st = [
            { c: '4%', l: '6 ms', e: '0.0%' },
            { c: '12%', l: '11 ms', e: '0.0%' },
            { c: '38%', l: '24 ms', e: '0.01%' },
            { c: '64%', l: '42 ms', e: '0.02%' },
          ][idx];
          setTxt('s7-arch', 'LB + 32 Pods + Redis + Shards');
          setTxt('s7-cpu', st.c);
          setTxt('s7-lat', st.l);
          setTxt('s7-err', st.e);
          setTxt('s7-note', 'Stateless replicas fan out traffic; 90% of reads hit Redis RAM; async writes flow via queues.');
          if (pill) {
            pill.textContent = 'AUTO-SCALED ✓';
            pill.className = 'badge teal';
          }
          if (nodes) {
            nodes.innerHTML = `
              <div class="card card-yellow" style="padding:10px 14px;"><strong class="mono small">LB</strong></div>
              <strong class="mono">→</strong>
              <div class="card card-blue" style="padding:10px 14px;"><strong class="mono small">32× Pods</strong></div>
              <strong class="mono">→</strong>
              <div class="card card-teal" style="padding:10px 14px;"><strong class="mono small">Redis</strong></div>
              <strong class="mono">→</strong>
              <div class="card" style="padding:10px 14px;"><strong class="mono small">Shards</strong></div>
            `;
          }
        }
      };

      const bSingle = document.getElementById('s7-single');
      const bScaled = document.getElementById('s7-scaled');
      const slider = document.getElementById('s7-slider') as HTMLInputElement | null;
      slider?.addEventListener('input', update);
      bSingle?.addEventListener('click', () => {
        scaled = false;
        bSingle.className = 'btn btn-rose';
        if (bScaled) bScaled.className = 'btn';
        update();
      });
      bScaled?.addEventListener('click', () => {
        scaled = true;
        bScaled.className = 'btn btn-teal';
        if (bSingle) bSingle.className = 'btn';
        update();
      });
      (this as unknown as { _step?: (s: number) => void })._step = (s: number) => {
        if (!slider) return;
        if (s === 1) {
          slider.value = '3';
          scaled = false;
          if (bSingle) bSingle.className = 'btn btn-rose';
          if (bScaled) bScaled.className = 'btn';
        }
        if (s === 2) {
          slider.value = '3';
          scaled = true;
          if (bScaled) bScaled.className = 'btn btn-teal';
          if (bSingle) bSingle.className = 'btn';
        }
        update();
      };
      update();
    },
    onStep(step) {
      (this as unknown as { _step?: (s: number) => void })._step?.(step);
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

  // SLIDE 9: THE 5 BUILDING BLOCKS
  {
    id: 'five-building-blocks',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'The 5 Building Blocks (Starter Pack)',
    steps: 5,
    notes:
      'Step through the 5 restaurant analogies: (1) Client/Waiter/Kitchen, (2) Restaurant Host = Load Balancer, (3) Desk Notebook vs. Library = RAM Cache vs. Disk, (4) Café Token = Async Queue, (5) Latency vs. Throughput.',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">03 · STARTER PACK</div>
              <h2 class="title">The <span class="hl-yellow">5 Building Blocks</span></h2>
              <p class="subtitle">Every giant backend — Uber, Zomato, Swiggy — is just these 5 ideas composed cleanly.</p>
            </div>
          </div>

          <div class="grid-2">
            <div class="card" data-step="1">
              <div class="between"><span class="badge blue">01 · CLIENT, SERVER &amp; API</span><span>🍽️</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Customer, Kitchen &amp; Waiter</h3>
              <p class="small muted" style="margin:0;">Customer (<strong>Client</strong>) orders via the Waiter (<strong>API</strong>) — never walking straight into the Kitchen (<strong>Server</strong>).</p>
            </div>

            <div class="card" data-step="2">
              <div class="between"><span class="badge yellow">02 · LOAD BALANCER</span><span>🧭</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">The Restaurant Host</h3>
              <p class="small muted" style="margin:0;">Routes incoming guests to empty tables so no single server collapses under 50 orders.</p>
            </div>

            <div class="card" data-step="3">
              <div class="between"><span class="badge rose">03 · CACHING (RAM vs. DISK)</span><span>📓</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Desk Notebook vs. Walking to the Library</h3>
              <p class="small muted" style="margin:0;">Read hot data from <strong>RAM / Redis (~0.1ms)</strong> instead of walking to the Disk DB (~15ms) every time.</p>
            </div>

            <div class="card" data-step="4">
              <div class="between"><span class="badge teal">04 · QUEUES (ASYNC WORK)</span><span>🎫</span></div>
              <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Café Token Counter</h3>
              <p class="small muted" style="margin:0;">Get a token so the billing counter stays unblocked while workers brew your coffee asynchronously.</p>
            </div>
          </div>

          <div class="card card-yellow" data-step="5" style="padding:14px 20px;">
            <div class="between">
              <div class="row">
                <span class="badge ink">05 · QUICK TERMS</span>
                <strong style="font-family:var(--font-display); font-size:1.1rem;">Latency (Speed) vs. Throughput (Volume)</strong>
              </div>
              <span class="mono small">Think of a water pipe</span>
            </div>
            <div class="grid-2 mt-sm">
              <div class="card-flat" style="padding:10px 14px;">
                <strong>Latency = Speed of 1 drop</strong> <span class="mono" style="float:right;">18 ms</span>
                <div class="small muted">How fast a single request finishes.</div>
              </div>
              <div class="card-flat" style="padding:10px 14px;">
                <strong>Throughput = Width of pipe</strong> <span class="mono" style="float:right;">45k req/s</span>
                <div class="small muted">How many requests finish every second.</div>
              </div>
            </div>
          </div>
        </div>
      `;
    },
  },

  // SLIDE 10: UBER CASE STUDY 1 — AIRPORT CROWDING (Light Editorial Canvas!)
  {
    id: 'uber-airport',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Uber Case Study 1: Airport Crowding',
    steps: 2,
    notes:
      'Kolkata / Bengaluru airport: 500 drivers parked ~500m from the arrival gate. Let Naive Nearest Driver show cabs circling in a traffic jam while the 2-hour waiter is skipped, then flip to Geofenced FIFO Queue!',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">04 · UBER CASE STUDY #1</div>
              <h2 class="title">Airport Crowding <span class="muted">(Kolkata / Bengaluru)</span></h2>
              <p class="subtitle">500 drivers parked ~500m from the arrival gate. Naive "nearest driver" creates chaos &amp; skips 2-hour waiters.</p>
            </div>
            <div class="row">
              <button id="s10-naive" class="btn btn-rose">❌ Naive: Nearest GPS</button>
              <button id="s10-fifo" class="btn">✅ Fix: Geofenced FIFO</button>
            </div>
          </div>

          <canvas id="s10-canvas" class="sim-canvas"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Arrival Lane</div>
              <div id="s10-jam" class="stat-v" style="color:#d6286e;">GRIDLOCK</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">2-Hour Waiter</div>
              <div id="s10-fair" class="stat-v" style="color:#d6286e;">SKIPPED!</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">System Primitive</div>
              <div id="s10-tech" class="stat-v" style="font-size:1.1rem;">Raw GPS Distance</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s10-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let mode: 'naive' | 'fifo' = 'naive';
      let rafId = 0;
      let t = 0;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cabs = Array.from({ length: 16 }, (_, i) => ({
        angle: (i / 16) * Math.PI * 2,
        speed: 0.02 + (i % 3) * 0.005,
        newbie: i === 15,
      }));

      const setMode = (m: 'naive' | 'fifo') => {
        mode = m;
        const bN = document.getElementById('s10-naive');
        const bF = document.getElementById('s10-fifo');
        const jam = document.getElementById('s10-jam');
        const fair = document.getElementById('s10-fair');
        const tech = document.getElementById('s10-tech');
        if (bN) bN.className = m === 'naive' ? 'btn btn-rose' : 'btn';
        if (bF) bF.className = m === 'fifo' ? 'btn btn-teal' : 'btn';
        if (jam) {
          jam.textContent = m === 'naive' ? 'GRIDLOCK' : 'CLEAR LANE ✓';
          jam.style.color = m === 'naive' ? '#d6286e' : '#138a7f';
        }
        if (fair) {
          fair.textContent = m === 'naive' ? 'SKIPPED!' : 'DISPATCHED #1';
          fair.style.color = m === 'naive' ? '#d6286e' : '#138a7f';
        }
        if (tech) tech.textContent = m === 'naive' ? 'Raw GPS Distance' : 'Geofence + Redis FIFO';
      };

      document.getElementById('s10-naive')?.addEventListener('click', () => setMode('naive'));
      document.getElementById('s10-fifo')?.addEventListener('click', () => setMode('fifo'));
      (this as unknown as { _setMode?: (m: 'naive' | 'fifo') => void })._setMode = setMode;

      const draw = () => {
        t += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        // Subtle paper grid
        ctx.strokeStyle = 'rgba(20, 20, 19, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x < w; x += 32) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += 32) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Arrival Gate (Left)
        ctx.fillStyle = '#EEF2FF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.5;
        ctx.fillRect(28, 44, 172, h - 88);
        ctx.strokeRect(28, 44, 172, h - 88);
        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.fillText('✈️ ARRIVAL GATE', 48, 76);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText('CCU / BLR', 74, 98);

        // Waiting Lot Geofence (Right)
        const lotX = w - 306;
        ctx.fillStyle = mode === 'fifo' ? '#E3F7F4' : '#FAF8F4';
        ctx.strokeStyle = '#141413';
        ctx.setLineDash([7, 5]);
        ctx.fillRect(lotX, 44, 274, h - 88);
        ctx.strokeRect(lotX, 44, 274, h - 88);
        ctx.setLineDash([]);
        ctx.fillStyle = '#141413';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillText('🅿️ WAITING LOT (~500m)', lotX + 46, 72);

        if (mode === 'naive') {
          const cx = 315;
          const cy = h / 2;
          ctx.strokeStyle = '#FDEBF3';
          ctx.lineWidth = 28;
          ctx.beginPath();
          ctx.ellipse(cx, cy, 82, 102, 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.ellipse(cx, cy, 82, 102, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#141413';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText('CIRCLING FOR 10m EDGE!', cx - 78, 28);

          cabs.forEach((c, idx) => {
            const a = c.angle + t * c.speed;
            const x = cx + Math.cos(a) * (76 + (idx % 3) * 7);
            const y = cy + Math.sin(a) * (96 + (idx % 2) * 8);
            ctx.fillStyle = c.newbie ? '#F7C948' : '#F05D9B';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(x, y, c.newbie ? 9 : 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            if (c.newbie) {
              ctx.fillStyle = '#141413';
              ctx.font = '700 11px "JetBrains Mono", monospace';
              ctx.fillText('NEW ARRIVAL (Steals Ride!)', x + 13, y + 4);
            }
          });

          // 2-hour waiter stuck in lot
          ctx.fillStyle = '#8FA8FF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(lotX + 54, h / 2, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText('Driver #1 (Waited 2 hrs 😤)', lotX + 72, h / 2 + 4);
        } else {
          // Clean FIFO Queue dispatch
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(lotX, h / 2);
          ctx.lineTo(206, h / 2);
          ctx.stroke();

          const prog = (t % 115) / 115;
          const dx = lotX - prog * (lotX - 216);
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(dx, h / 2, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.fillText('DISPATCH #1 →', dx - 44, h / 2 - 18);

          // Ordered FIFO grid inside waiting lot
          for (let i = 0; i < 12; i++) {
            const col = i % 4;
            const row = Math.floor(i / 4);
            const x = lotX + 46 + col * 60;
            const y = 118 + row * 60;
            ctx.fillStyle = i === 0 ? '#1BA89B' : '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.fillRect(x - 19, y - 13, 38, 26);
            ctx.strokeRect(x - 19, y - 13, 38, 26);
            ctx.fillStyle = i === 0 ? '#FFFFFF' : '#141413';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText(`#${i + 1}`, x - 9, y + 4);
          }
        }

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _setMode?: (m: 'naive' | 'fifo') => void })._setMode?.(step >= 2 ? 'fifo' : 'naive');
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },

  // SLIDE 11: UBER CASE STUDY 2 — TWO RIDERS, ONE DRIVER (DRIVER RAMESH)
  {
    id: 'uber-race-condition',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Uber Case Study 2: Two Riders, One Driver',
    steps: 3,
    notes:
      'Two riders outside a mall click Book at the exact same millisecond. Both requests hit different servers, both see Driver Ramesh is free, both ring his phone. Step 2 enables a Redis SETNX distributed lock!',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">05 · UBER CASE STUDY #2</div>
              <h2 class="title">Two Riders, <span class="hl-rose">One Driver Ramesh</span></h2>
              <p class="subtitle">Two riders outside South City Mall tap "Book" at <code class="mono">t = 0.000ms</code>.</p>
            </div>
            <div class="row">
              <button id="s11-race" class="btn btn-rose">❌ Without Lock</button>
              <button id="s11-lock" class="btn">✅ Redis SETNX Lock</button>
            </div>
          </div>

          <div class="grid-3" style="align-items:center;">
            <div class="col">
              <div class="card card-blue">
                <span class="badge">RIDER A · t=0.000ms</span>
                <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Ananya clicks "Book"</h3>
                <div id="s11-r1" class="mono small muted">→ Hits Server 1</div>
              </div>
              <div class="card card-yellow">
                <span class="badge">RIDER B · t=0.000ms</span>
                <h3 style="margin:8px 0 4px; font-family:var(--font-display);">Rohan clicks "Book"</h3>
                <div id="s11-r2" class="mono small muted">→ Hits Server 2</div>
              </div>
            </div>

            <div id="s11-mid" class="card card-rose" style="text-align:center;">
              <span id="s11-badge" class="badge rose">RACE CONDITION</span>
              <div id="s11-log" class="mono small mt-sm" style="text-align:left; line-height:1.65;">
                Server 1: status → <strong>FREE</strong><br/>
                Server 2: status → <strong>FREE</strong><br/>
                <strong>Both book Driver Ramesh! 💥</strong>
              </div>
            </div>

            <div id="s11-drv" class="card card-rose" style="text-align:center;">
              <div style="font-size:2.4rem;">🚗</div>
              <h3 style="margin:6px 0 6px; font-family:var(--font-display);">Driver Ramesh</h3>
              <span id="s11-drv-badge" class="badge rose">📞📞 DOUBLE RING!</span>
              <p id="s11-drv-note" class="small muted mt-sm" style="margin-bottom:0;">
                Two riders think Ramesh is coming. One gets stranded.
              </p>
            </div>
          </div>

          <div class="card" data-step="3" style="padding:14px 18px;">
            <div class="between">
              <span class="badge teal">ATOMIC DISTRIBUTED LOCK</span>
              <span class="mono small muted">O(1) in Redis RAM · 15s TTL</span>
            </div>
            <pre class="code-box mt-sm"><span class="kw">const</span> ok = <span class="kw">await</span> redis.<span class="fn">set</span>(<span class="str">'lock:driver:ramesh'</span>, riderId, <span class="str">'NX'</span>, <span class="str">'EX'</span>, <span class="num">15</span>);
<span class="kw">if</span> (!ok) <span class="kw">return</span> <span class="fn">matchNextDriver</span>(riderId); <span class="cm">// Rohan smoothly gets Driver Vikram ✓</span></pre>
          </div>
        </div>
      `;
    },
    onEnter() {
      const setMode = (locked: boolean) => {
        const bR = document.getElementById('s11-race');
        const bL = document.getElementById('s11-lock');
        const mid = document.getElementById('s11-mid');
        const badge = document.getElementById('s11-badge');
        const log = document.getElementById('s11-log');
        const drv = document.getElementById('s11-drv');
        const db = document.getElementById('s11-drv-badge');
        const dn = document.getElementById('s11-drv-note');
        const r1 = document.getElementById('s11-r1');
        const r2 = document.getElementById('s11-r2');

        if (bR) bR.className = !locked ? 'btn btn-rose' : 'btn';
        if (bL) bL.className = locked ? 'btn btn-teal' : 'btn';

        if (!locked) {
          if (mid) mid.className = 'card card-rose';
          if (drv) drv.className = 'card card-rose';
          if (badge) { badge.className = 'badge rose'; badge.textContent = 'RACE CONDITION'; }
          if (log) log.innerHTML = 'Server 1: status → <strong>FREE</strong><br/>Server 2: status → <strong>FREE</strong><br/><strong>Both book Driver Ramesh! 💥</strong>';
          if (db) { db.className = 'badge rose'; db.textContent = '📞📞 DOUBLE RING!'; }
          if (dn) dn.textContent = 'Two riders think Ramesh is coming. One gets stranded.';
          if (r1) r1.textContent = '→ Assigned Ramesh (Collision!)';
          if (r2) r2.textContent = '→ Assigned Ramesh (Collision!)';
        } else {
          if (mid) mid.className = 'card card-teal';
          if (drv) drv.className = 'card card-teal';
          if (badge) { badge.className = 'badge teal'; badge.textContent = 'REDIS SETNX LOCK'; }
          if (log) log.innerHTML = 'Server 1: SETNX → <strong>OK (LOCKED)</strong><br/>Server 2: SETNX → <strong>NIL (BUSY)</strong><br/><strong>Server 2 routes to Driver Vikram ✓</strong>';
          if (db) { db.className = 'badge teal'; db.textContent = '✅ LOCKED FOR ANANYA'; }
          if (dn) dn.textContent = '15s TTL auto-releases the lock if Server 1 crashes.';
          if (r1) r1.textContent = '→ Locked Driver Ramesh ✓';
          if (r2) r2.textContent = '→ Matched Driver Vikram ✓';
        }
      };

      document.getElementById('s11-race')?.addEventListener('click', () => setMode(false));
      document.getElementById('s11-lock')?.addEventListener('click', () => setMode(true));
      (this as unknown as { _setMode?: (l: boolean) => void })._setMode = setMode;
      setMode(false);
    },
    onStep(step) {
      (this as unknown as { _setMode?: (l: boolean) => void })._setMode?.(step >= 2);
    },
  },

  // SLIDE 12: UBER CASE STUDY 3 — EDEN GARDENS IPL SPIKE (Light Editorial Canvas!)
  {
    id: 'uber-surge',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Uber Case Study 3: The Eden Gardens IPL Spike',
    steps: 2,
    notes:
      'IPL match at Eden Gardens ends: 50,000 fans open Uber in 1 sq km while only 200 cabs are nearby. Show Flat 1.0x (200 cabs gone in 3s, 49,800 spinners) vs. Dynamic Surge 2.4x (filters urgent riders + pulls idle cabs from Park Street & Howrah).',
    render() {
      return `
        <div class="slide">
          <div class="slide-head">
            <div>
              <div class="kicker">06 · UBER CASE STUDY #3</div>
              <h2 class="title">The "Match Just Ended" Spike <span class="hl-yellow">(Eden Gardens)</span></h2>
              <p class="subtitle">50,000 fans open Uber in 1 sq km. Only 200 cabs exist nearby. Surge is real-world load balancing.</p>
            </div>
            <div class="row">
              <button id="s12-flat" class="btn btn-rose">❌ Flat 1.0x Price</button>
              <button id="s12-surge" class="btn">⚡ Surge 2.4x</button>
            </div>
          </div>

          <canvas id="s12-canvas" class="sim-canvas"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Supply vs. Demand</div>
              <div id="s12-ratio" class="stat-v" style="color:#d6286e;">0 cabs left (3s)</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Rider UX</div>
              <div id="s12-ux" class="stat-v" style="color:#d6286e;">49,800 Spinners ∞</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Drivers Pulled In</div>
              <div id="s12-drv" class="stat-v">+0 (No Incentive)</div>
            </div>
          </div>
        </div>
      `;
    },
    onEnter() {
      const canvas = document.getElementById('s12-canvas') as HTMLCanvasElement | null;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let mode: 'flat' | 'surge' = 'flat';
      let rafId = 0;
      let t = 0;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const riders = Array.from({ length: 105 }, (_, i) => ({
        a: Math.random() * Math.PI * 2,
        r: 28 + Math.random() * 88,
        urgent: i < 28,
      }));
      const cabs = Array.from({ length: 20 }, (_, i) => ({ a: (i / 20) * Math.PI * 2 }));

      const setMode = (m: 'flat' | 'surge') => {
        mode = m;
        const bF = document.getElementById('s12-flat');
        const bS = document.getElementById('s12-surge');
        const ratio = document.getElementById('s12-ratio');
        const ux = document.getElementById('s12-ux');
        const drv = document.getElementById('s12-drv');
        if (bF) bF.className = m === 'flat' ? 'btn btn-rose' : 'btn';
        if (bS) bS.className = m === 'surge' ? 'btn btn-yellow' : 'btn';
        if (ratio) {
          ratio.textContent = m === 'flat' ? '0 cabs left (3s)' : '950 cabs / 4,200';
          ratio.style.color = m === 'flat' ? '#d6286e' : '#138a7f';
        }
        if (ux) {
          ux.textContent = m === 'flat' ? '49,800 Spinners ∞' : '6 min ETA (Stable)';
          ux.style.color = m === 'flat' ? '#d6286e' : '#141413';
        }
        if (drv) drv.textContent = m === 'flat' ? '+0 (No Incentive)' : '+750 from Park St / Howrah';
      };

      document.getElementById('s12-flat')?.addEventListener('click', () => setMode('flat'));
      document.getElementById('s12-surge')?.addEventListener('click', () => setMode('surge'));
      (this as unknown as { _setMode?: (m: 'flat' | 'surge') => void })._setMode = setMode;

      const draw = () => {
        t += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cx = w / 2;
        const cy = h / 2;
        ctx.clearRect(0, 0, w, h);

        // Editorial rings
        [65, 115, 165].forEach((rad) => {
          ctx.strokeStyle = 'rgba(20, 20, 19, 0.1)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        });

        // Surge Zone Fill
        ctx.fillStyle = mode === 'flat' ? 'rgba(240, 93, 155, 0.16)' : 'rgba(247, 201, 72, 0.22)';
        ctx.beginPath();
        ctx.arc(cx, cy, 122, 0, Math.PI * 2);
        ctx.fill();

        // Stadium Center
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('🏏 EDEN', cx - 25, cy - 2);
        ctx.fillText('GARDENS', cx - 26, cy + 12);

        // Riders
        riders.forEach((r) => {
          const x = cx + Math.cos(r.a) * r.r;
          const y = cy + Math.sin(r.a) * r.r;
          if (mode === 'flat') {
            ctx.fillStyle = '#F05D9B';
            ctx.beginPath();
            ctx.arc(x, y, 3.3, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = r.urgent ? '#8FA8FF' : 'rgba(20,20,19,0.14)';
            ctx.beginPath();
            ctx.arc(x, y, r.urgent ? 4.2 : 2.5, 0, Math.PI * 2);
            ctx.fill();
            if (r.urgent) {
              ctx.strokeStyle = '#141413';
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        });

        if (mode === 'surge') {
          cabs.forEach((c, idx) => {
            const d = 185 - ((t * 1.15 + idx * 13) % 125);
            const x = cx + Math.cos(c.a) * d;
            const y = cy + Math.sin(c.a) * d;
            ctx.fillStyle = '#1BA89B';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(x, y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
          ctx.fillStyle = '#141413';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText('● Teal: Idle cabs streaming in for 2.4x surge', 20, 28);
          ctx.fillText('● Blue: Urgent riders matched reliably', 20, 46);
        } else {
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.fillText('⚠ All 200 cabs vanish in 3 seconds → 49,800 endless spinners', 20, 28);
        }

        ctx.fillStyle = '#847E75';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillText('HOWRAH', 22, h - 18);
        ctx.fillText('PARK STREET', w - 102, h - 18);
        ctx.fillText('SALT LAKE', w - 92, 28);

        rafId = requestAnimationFrame(draw);
      };
      draw();
      (this as unknown as { _cleanup?: () => void })._cleanup = () => cancelAnimationFrame(rafId);
    },
    onStep(step) {
      (this as unknown as { _setMode?: (m: 'flat' | 'surge') => void })._setMode?.(step >= 2 ? 'surge' : 'flat');
    },
    onLeave() {
      (this as unknown as { _cleanup?: () => void })._cleanup?.();
    },
  },
];
