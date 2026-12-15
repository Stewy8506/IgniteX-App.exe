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

  // BUILDING BLOCK 01: CLIENT, SERVER & API (Customer, Waiter & Kitchen)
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
              <div class="stat-v" style="font-size:1.12rem;">Phone / Browser UI</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Waiter = API</div>
              <div id="bb1-status" class="stat-v" style="font-size:1.12rem;">Takes order &amp; brings JSON</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Kitchen = Server + DB</div>
              <div class="stat-v" style="font-size:1.12rem;">Protected behind wall</div>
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

      let mode: 'idle' | 'waiter' | 'breach' = 'waiter';
      let tick = 0;
      let rafId = 0;

      const trigger = (m: 'waiter' | 'breach') => {
        mode = m;
        tick = 0;
        const st = document.getElementById('bb1-status');
        if (st) {
          st.textContent = m === 'waiter' ? 'POST /order → 200 OK ✓' : '403 FORBIDDEN · Blocked!';
          st.style.color = m === 'waiter' ? '#138a7f' : '#d6286e';
        }
      };

      document.getElementById('bb1-order')?.addEventListener('click', () => trigger('waiter'));
      document.getElementById('bb1-rush')?.addEventListener('click', () => trigger('breach'));
      (this as unknown as { _trig?: (m: 'waiter' | 'breach') => void })._trig = trigger;

      const box = (x: number, y: number, bw: number, bh: number, title: string, sub: string, bg: string) => {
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
        ctx.fillText(title, x + bw / 2, y + bh / 2 - 4);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + bh / 2 + 16);
        ctx.textAlign = 'left';
      };

      const draw = () => {
        tick = (tick + 1) % 190;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h / 2;
        const custX = 34;
        const kitX = w - 226;
        const wallX = kitX - 36;

        // Kitchen security wall
        ctx.strokeStyle = mode === 'breach' ? '#F05D9B' : 'rgba(20,20,19,0.28)';
        ctx.lineWidth = mode === 'breach' ? 3 : 2;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(wallX, 26);
        ctx.lineTo(wallX, h - 26);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = mode === 'breach' ? '#d6286e' : '#847E75';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STAFF / API ONLY', wallX, 20);
        ctx.textAlign = 'left';

        // Floor path
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(custX + 190, cy);
        ctx.lineTo(kitX, cy);
        ctx.stroke();

        box(custX, cy - 58, 190, 116, '📱 Customer Table', 'CLIENT (Phone App)', '#FEF6D8');
        box(kitX, cy - 58, 192, 116, '🍳 Kitchen', 'SERVER + DATABASE', '#EEF2FF');

        if (mode === 'waiter') {
          const p = tick / 190;
          const startX = custX + 215;
          const endX = kitX - 25;
          let wx = startX;
          let label = '📝 POST /order { biryani }';
          let pillBg = '#F7C948';

          if (p < 0.36) {
            wx = startX + (p / 0.36) * (endX - startX);
          } else if (p < 0.62) {
            wx = endX;
            label = '🔥 Chef cooking...';
            pillBg = '#8FA8FF';
          } else {
            const ret = (p - 0.62) / 0.38;
            wx = endX - ret * (endX - startX);
            label = '🍛 200 OK · Hot Biryani!';
            pillBg = '#1BA89B';
          }

          ctx.fillStyle = pillBg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(wx, cy, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = pillBg === '#1BA89B' ? '#FFFFFF' : '#141413';
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('API', wx, cy + 4);

          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(wx - 92, cy - 64, 184, 28, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText(label, wx, cy - 46);
          ctx.textAlign = 'left';
        } else if (mode === 'breach') {
          const p = (tick % 110) / 110;
          const startX = custX + 215;
          const hitX = wallX - 24;
          const cxPos = p < 0.48 ? startX + (p / 0.48) * (hitX - startX) : hitX - ((p - 0.48) / 0.52) * 90;

          ctx.fillStyle = '#F05D9B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(cxPos, cy, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('USER', cxPos, cy + 4);

          if (p >= 0.44) {
            ctx.fillStyle = '#FDEBF3';
            ctx.strokeStyle = '#F05D9B';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(wallX - 110, cy - 68, 220, 30, 10);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#d6286e';
            ctx.font = '700 11px "JetBrains Mono", monospace';
            ctx.fillText('✕ 403 FORBIDDEN · NO DB ACCESS', wallX, cy - 49);
          }
          ctx.textAlign = 'left';
        }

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

  // BUILDING BLOCK 02: LOAD BALANCER (The Restaurant Host)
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
              <p class="subtitle">Without a host, everyone crowds Server 1 until it melts. A <strong>Load Balancer</strong> fans traffic evenly across servers.</p>
            </div>
            <div class="row">
              <button id="bb2-no" class="btn btn-rose">❌ No Host</button>
              <button id="bb2-yes" class="btn">✅ With Load Balancer</button>
            </div>
          </div>

          <canvas id="bb2-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Server A Load</div>
              <div id="bb2-sa" class="stat-v" style="color:#d6286e;">100% 🔥</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Server B &amp; C Load</div>
              <div id="bb2-sbc" class="stat-v">0% (Idle!)</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Result</div>
              <div id="bb2-res" class="stat-v" style="color:#d6286e;">503 Crashes</div>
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

      let balanced = false;
      let rafId = 0;
      let tick = 0;
      let rr = 0;

      type Guest = { p: number; target: number; color: string };
      let guests: Guest[] = [];
      const colors = ['#F7C948', '#8FA8FF', '#1BA89B', '#F05D9B'];

      const setMode = (b: boolean) => {
        balanced = b;
        guests = [];
        const bNo = document.getElementById('bb2-no');
        const bYes = document.getElementById('bb2-yes');
        const sa = document.getElementById('bb2-sa');
        const sbc = document.getElementById('bb2-sbc');
        const res = document.getElementById('bb2-res');
        if (bNo) bNo.className = !b ? 'btn btn-rose' : 'btn';
        if (bYes) bYes.className = b ? 'btn btn-teal' : 'btn';
        if (sa) { sa.textContent = b ? '34% ✓' : '100% 🔥'; sa.style.color = b ? '#138a7f' : '#d6286e'; }
        if (sbc) { sbc.textContent = b ? '33% / 33% ✓' : '0% (Idle!)'; sbc.style.color = b ? '#138a7f' : '#141413'; }
        if (res) { res.textContent = b ? 'Smooth & Fast ✓' : '503 Crashes'; res.style.color = b ? '#138a7f' : '#d6286e'; }
      };

      document.getElementById('bb2-no')?.addEventListener('click', () => setMode(false));
      document.getElementById('bb2-yes')?.addEventListener('click', () => setMode(true));
      (this as unknown as { _set?: (b: boolean) => void })._set = setMode;
      setMode(false);

      const draw = () => {
        tick += 1;
        if (tick % 16 === 0) {
          const target = balanced ? rr % 3 : 0;
          rr += 1;
          guests.push({ p: 0, target, color: colors[rr % colors.length] });
        }
        guests.forEach((g) => { g.p += 0.014; });
        guests = guests.filter((g) => g.p <= 1);

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const doorX = 92;
        const hostX = w * 0.44;
        const srvX = w - 210;
        const midY = h / 2;
        const srvYs = [h * 0.22, h * 0.5, h * 0.78];

        // Wires
        ctx.strokeStyle = 'rgba(20,20,19,0.2)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(doorX + 66, midY);
        ctx.lineTo(hostX, midY);
        srvYs.forEach((sy, idx) => {
          if (balanced || idx === 0) {
            ctx.moveTo(hostX, midY);
            ctx.lineTo(srvX, sy);
          }
        });
        ctx.stroke();

        // Entrance box
        ctx.fillStyle = '#FEF6D8';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(26, midY - 40, 132, 80, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#141413';
        ctx.font = '700 12px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🚪 Incoming', 92, midY - 4);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText('10k req / sec', 92, midY + 14);

        // Host / Load Balancer Node
        if (balanced) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(hostX - 67, midY - 37, 140, 74, 14);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(hostX - 70, midY - 40, 140, 74, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 12.5px "Zimula", sans-serif';
          ctx.fillText('🧭 Host (LB)', hostX, midY - 5);
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillText('Round-Robin', hostX, midY + 13);
        } else {
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.roundRect(hostX - 62, midY - 28, 124, 56, 12);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('NO HOST', hostX, midY + 4);
        }

        // Moving Guests
        guests.forEach((g) => {
          let gx: number;
          let gy: number;
          if (g.p < 0.45) {
            const sub = g.p / 0.45;
            gx = (doorX + 66) + sub * (hostX - (doorX + 66));
            gy = midY;
          } else {
            const sub = (g.p - 0.45) / 0.55;
            gx = hostX + sub * (srvX - hostX);
            gy = midY + sub * (srvYs[g.target] - midY);
          }
          ctx.fillStyle = !balanced ? '#F05D9B' : g.color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(gx, gy, 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // 3 Server Tables with Live Load Bars
        ['Server A', 'Server B', 'Server C'].forEach((name, idx) => {
          const sy = srvYs[idx];
          const hot = !balanced && idx === 0;
          const idle = !balanced && idx > 0;
          const loadPct = hot ? 1 : idle ? 0.04 : 0.34;
          const bg = hot ? '#FDEBF3' : idle ? '#FAF8F4' : '#E3F7F4';

          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(srvX + 3, sy - 31, 180, 62, 12);
          ctx.fill();
          ctx.fillStyle = bg;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(srvX, sy - 34, 180, 62, 12);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(hot ? `${name} 🔥` : name, srvX + 12, sy - 11);
          ctx.fillStyle = hot ? '#d6286e' : '#4E4A44';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(hot ? '100%' : idle ? '0%' : '34%', srvX + 168, sy - 11);

          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(srvX + 12, sy + 2, 156, 14, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = hot ? '#F05D9B' : '#1BA89B';
          ctx.beginPath();
          ctx.roundRect(srvX + 13.5, sy + 3.5, Math.max(4, 153 * loadPct), 11, 5);
          ctx.fill();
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

  // BUILDING BLOCK 03: CACHING (Desk Notebook vs. Walking to the Library)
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
              <p class="subtitle">1st request walks to the Disk DB (<strong>15 ms</strong>) and jots the answer in RAM. Every repeat request reads the desk notebook in <strong>0.1 ms</strong>.</p>
            </div>
            <div class="row">
              <button id="bb3-ask" class="btn btn-yellow">🔍 Ask "Top 10 Places"</button>
              <button id="bb3-clear" class="btn">↺ Clear Cache</button>
            </div>
          </div>

          <canvas id="bb3-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Last Lookup</div>
              <div id="bb3-type" class="stat-v">Press Ask →</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Response Time</div>
              <div id="bb3-ms" class="stat-v">—</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Speedup</div>
              <div id="bb3-spd" class="stat-v">150× faster in RAM</div>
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
      let anim: 'none' | 'miss' | 'hit' = 'none';
      let tick = 0;
      let rafId = 0;

      const ask = () => {
        tick = 0;
        const typeEl = document.getElementById('bb3-type');
        const msEl = document.getElementById('bb3-ms');
        if (!cached) {
          anim = 'miss';
          if (typeEl) { typeEl.textContent = 'CACHE MISS (Walking...)'; typeEl.style.color = '#d6286e'; }
          if (msEl) { msEl.textContent = '15.0 ms'; msEl.style.color = '#d6286e'; }
        } else {
          anim = 'hit';
          if (typeEl) { typeEl.textContent = 'CACHE HIT ⚡'; typeEl.style.color = '#138a7f'; }
          if (msEl) { msEl.textContent = '0.1 ms'; msEl.style.color = '#138a7f'; }
        }
      };

      const clearCache = () => {
        cached = false;
        anim = 'none';
        const typeEl = document.getElementById('bb3-type');
        const msEl = document.getElementById('bb3-ms');
        if (typeEl) { typeEl.textContent = 'Cache cleared'; typeEl.style.color = '#141413'; }
        if (msEl) { msEl.textContent = '—'; msEl.style.color = '#141413'; }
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
        ctx.fillText(title, x + bw / 2, y + bh / 2 - 4);
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(sub, x + bw / 2, y + bh / 2 + 15);
        ctx.textAlign = 'left';
      };

      const draw = () => {
        if (anim === 'miss') {
          tick += 1;
          if (tick === 115) cached = true;
          if (tick > 130) anim = 'none';
        } else if (anim === 'hit') {
          tick += 1;
          if (tick > 40) anim = 'none';
        }

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h / 2;
        const deskX = 36;
        const noteX = 248;
        const libX = w - 224;

        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(deskX + 168, cy);
        ctx.lineTo(noteX, cy);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(20,20,19,0.22)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(noteX + 178, cy);
        ctx.lineTo(libX, cy);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#847E75';
        ctx.font = '700 10.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('← LONG DISK TRIP (15 ms) →', (noteX + 178 + libX) / 2, cy - 16);
        ctx.textAlign = 'left';

        drawBox(deskX, cy - 54, 168, 108, '🖥️ Your Server', 'Handles request', '#EEF2FF');
        drawBox(
          noteX,
          cy - 54,
          178,
          108,
          '📓 Desk Notebook',
          cached ? 'REDIS · CACHED ✓' : 'REDIS · EMPTY',
          cached ? '#FEF6D8' : '#FFFFFF'
        );
        drawBox(libX, cy - 54, 188, 108, '🏛️ City Library', 'DISK DATABASE', '#FDEBF3');

        if (anim === 'miss') {
          const p = Math.min(1, tick / 115);
          const start = noteX + 188;
          const end = libX - 10;
          const px = p < 0.5 ? start + (p / 0.5) * (end - start) : end - ((p - 0.5) / 0.5) * (end - start);
          ctx.fillStyle = p < 0.5 ? '#F05D9B' : '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(p < 0.5 ? 'Walking to Library...' : 'Saving to Desk Notebook!', px, cy + 28);
          ctx.textAlign = 'left';
        } else if (anim === 'hit') {
          const p = Math.min(1, tick / 28);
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
          ctx.font = '700 11px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⚡ INSTANT HIT · 0.1 ms!', noteX + 89, cy - 70);
          ctx.textAlign = 'left';
        }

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

  // BUILDING BLOCK 04: QUEUES / ASYNC WORK (The Café Token Counter)
  {
    id: 'bb-queues',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 4: Queues (Async Work)',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 04 · QUEUES (ASYNC WORK)</div>
              <h2 class="title">The <span class="hl-teal">Café Token Counter</span>.</h2>
              <p class="subtitle">Don't freeze the billing counter while brewing coffee. Hand out a <strong>Token</strong> so background workers brew asynchronously.</p>
            </div>
            <div class="row">
              <button id="bb4-sync" class="btn btn-rose">❌ Wait at Counter (Sync)</button>
              <button id="bb4-async" class="btn">✅ Token Queue (Async)</button>
            </div>
          </div>

          <canvas id="bb4-canvas" class="sim-canvas" style="height:310px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Billing Counter (API)</div>
              <div id="bb4-api" class="stat-v" style="color:#d6286e;">BLOCKED (3s / user)</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Line Behind You</div>
              <div id="bb4-line" class="stat-v" style="color:#d6286e;">Frozen &amp; Timing Out</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Tech Equivalent</div>
              <div id="bb4-tech" class="stat-v" style="font-size:1.12rem;">Blocking Request</div>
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

      let asyncMode = false;
      let tick = 0;
      let rafId = 0;

      const setMode = (a: boolean) => {
        asyncMode = a;
        tick = 0;
        const bS = document.getElementById('bb4-sync');
        const bA = document.getElementById('bb4-async');
        const api = document.getElementById('bb4-api');
        const line = document.getElementById('bb4-line');
        const tech = document.getElementById('bb4-tech');
        if (bS) bS.className = !a ? 'btn btn-rose' : 'btn';
        if (bA) bA.className = a ? 'btn btn-teal' : 'btn';
        if (api) { api.textContent = a ? 'OPEN (20 ms token)' : 'BLOCKED (3s / user)'; api.style.color = a ? '#138a7f' : '#d6286e'; }
        if (line) { line.textContent = a ? 'Moving Smoothly ✓' : 'Frozen & Timing Out'; line.style.color = a ? '#138a7f' : '#d6286e'; }
        if (tech) tech.textContent = a ? 'Kafka / BullMQ + Workers' : 'Blocking Request';
      };

      document.getElementById('bb4-sync')?.addEventListener('click', () => setMode(false));
      document.getElementById('bb4-async')?.addEventListener('click', () => setMode(true));
      (this as unknown as { _set?: (a: boolean) => void })._set = setMode;
      setMode(false);

      const draw = () => {
        tick += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h / 2;
        const regX = 240;
        const qX = 430;
        const barX = w - 210;

        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(regX + 3, cy - 51, 146, 102, 14);
        ctx.fill();
        ctx.fillStyle = asyncMode ? '#E3F7F4' : '#FDEBF3';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(regX, cy - 54, 146, 102, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 13px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💳 Billing Counter', regX + 73, cy - 10);
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillStyle = asyncMode ? '#138a7f' : '#d6286e';
        ctx.fillText(asyncMode ? 'FAST · 20ms ✓' : 'STUCK BREWING...', regX + 73, cy + 12);

        if (!asyncMode) {
          for (let i = 0; i < 5; i += 1) {
            const cx = regX - 30 - i * 40;
            ctx.fillStyle = i === 0 ? '#F7C948' : '#F05D9B';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(cx, cy, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = i === 0 ? '#141413' : '#FFFFFF';
            ctx.font = '700 9px "JetBrains Mono", monospace';
            ctx.fillText(`#${i + 1}`, cx, cy + 3);
          }
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText('😤 4 customers blocked waiting on #1', 124, cy + 44);

          const brewPct = (tick % 140) / 140;
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(barX, cy - 48, 176, 96, 14);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#141413';
          ctx.font = '700 13px "Zimula", sans-serif';
          ctx.fillText('☕ Barista (Slow)', barX + 88, cy - 12);
          ctx.fillStyle = '#F4EFE6';
          ctx.beginPath();
          ctx.roundRect(barX + 16, cy + 6, 144, 16, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#F05D9B';
          ctx.beginPath();
          ctx.roundRect(barX + 17.5, cy + 7.5, Math.max(6, 141 * brewPct), 13, 6);
          ctx.fill();
        } else {
          const cProg = (tick % 44) / 44;
          const cx = 36 + cProg * (regX - 50);
          ctx.fillStyle = '#1BA89B';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#138a7f';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.fillText('Pay → Get Token → Step aside!', 122, cy + 44);

          const beltW = barX - qX - 24;
          ctx.fillStyle = '#FEF6D8';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(qX, cy - 34, beltW, 68, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('🎫 TOKEN QUEUE (KAFKA)', qX + beltW / 2, cy - 44);

          for (let i = 0; i < 4; i += 1) {
            const offset = ((tick * 1.4 + i * (beltW / 4)) % (beltW - 56));
            const tx = qX + 10 + offset;
            ctx.fillStyle = '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(tx, cy - 16, 46, 32, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#141413';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillText(`#${41 + i}`, tx + 23, cy + 4);
          }

          [cy - 56, cy + 56].forEach((by, idx) => {
            const pct = ((tick + idx * 35) % 70) / 70;
            ctx.fillStyle = '#E3F7F4';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.roundRect(barX, by - 36, 176, 72, 14);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#141413';
            ctx.font = '700 12px "Zimula", sans-serif';
            ctx.fillText(`☕ Worker #${idx + 1}`, barX + 88, by - 8);
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(barX + 16, by + 6, 144, 14, 7);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#1BA89B';
            ctx.beginPath();
            ctx.roundRect(barX + 17.5, by + 7.5, Math.max(6, 141 * pct), 11, 5);
            ctx.fill();
          });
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

  // BUILDING BLOCK 05: LATENCY VS. THROUGHPUT (The Interactive Water Pipe)
  {
    id: 'bb-latency-throughput',
    actIndex: 2,
    actLabel: '02 / UBER SYSTEM DESIGN',
    title: 'Building Block 5: Latency vs. Throughput',
    steps: 2,
    notes: '',
    render() {
      return `
        <div class="slide" style="gap:16px;">
          <div class="slide-head">
            <div>
              <div class="kicker">BUILDING BLOCK 05 · SPEED VS. VOLUME</div>
              <h2 class="title"><span class="hl-yellow">Latency</span> vs. <span class="hl-blue">Throughput</span>.</h2>
              <p class="subtitle"><strong>Latency</strong> is how fast 1 drop travels through the pipe. <strong>Throughput</strong> is how wide the pipe is (drops per second).</p>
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
                <strong id="bb5-lat-val" class="mono">18 ms (Fast)</strong>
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
      let t = 0;

      const syncLabels = () => {
        const msMap: Record<number, string> = { 1: '240 ms (Slow)', 2: '140 ms', 3: '80 ms', 4: '35 ms', 5: '12 ms (Fast)' };
        const lv = document.getElementById('bb5-lat-val');
        const tv = document.getElementById('bb5-tp-val');
        if (lv) lv.textContent = msMap[speed] ?? '40 ms';
        if (tv) tv.textContent = `${lanes * speed * 1500} req/s (${lanes} ${lanes === 1 ? 'lane' : 'lanes'})`;
      };

      const applyPreset = (s: number, l: number) => {
        speed = s;
        lanes = l;
        if (speedEl) speedEl.value = String(s);
        if (widthEl) widthEl.value = String(l);
        syncLabels();
      };

      speedEl?.addEventListener('input', () => { speed = Number(speedEl.value); syncLabels(); });
      widthEl?.addEventListener('input', () => { lanes = Number(widthEl.value); syncLabels(); });
      document.getElementById('bb5-fast')?.addEventListener('click', () => applyPreset(5, 1));
      document.getElementById('bb5-wide')?.addEventListener('click', () => applyPreset(3, 6));
      (this as unknown as { _preset?: (s: number, l: number) => void })._preset = applyPreset;
      syncLabels();

      const draw = () => {
        t += 1;
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const cy = h / 2;
        const pipeX = 76;
        const pipeW = w - 152;
        const pipeH = 34 + lanes * 26;
        const pipeY = cy - pipeH / 2;

        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(pipeX + 4, pipeY + 4, pipeW, pipeH, 18);
        ctx.fill();
        ctx.fillStyle = '#EEF2FF';
        ctx.strokeStyle = '#141413';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(pipeX, pipeY, pipeW, pipeH, 18);
        ctx.fill();
        ctx.stroke();

        [pipeX - 10, pipeX + pipeW - 8].forEach((fx) => {
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(fx, pipeY - 10, 18, pipeH + 20, 6);
          ctx.fill();
          ctx.stroke();
        });

        const pxPerFrame = 1.6 + speed * 1.45;
        const dropsPerLane = 5;
        const spacing = (pipeW - 36) / dropsPerLane;

        for (let lane = 0; lane < lanes; lane += 1) {
          const ly = pipeY + 17 + (lane + 0.5) * ((pipeH - 34) / lanes);
          for (let d = 0; d < dropsPerLane; d += 1) {
            const offset = ((t * pxPerFrame + d * spacing + lane * 37) % (pipeW - 36));
            const dx = pipeX + 18 + offset;
            ctx.fillStyle = d === 0 && lane === 0 ? '#F7C948' : '#1BA89B';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(dx, ly, 8.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        }

        ctx.fillStyle = '#141413';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`● Yellow drop = 1 request (Latency = speed left → right)`, w / 2, 22);
        ctx.fillText(`Pipe height = ${lanes} parallel ${lanes === 1 ? 'lane' : 'lanes'} (Throughput = total drops / sec)`, w / 2, h - 12);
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
