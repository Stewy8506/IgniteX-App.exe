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
          if (tick === 112) cached = true;
          if (tick > 142) anim = 'none';
        } else if (anim === 'hit') {
          tick += 1;
          if (tick > 46) anim = 'none';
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
        ctx.fillText('← SLOW DISK TRIP (15 ms) →', (noteX + 188 + libX) / 2, cy - 18);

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
          if (tick < 22) {
            px = deskX + 168 + (tick / 22) * (noteX - (deskX + 168));
            label = '1. Check Notebook... MISS!';
          } else if (tick < 68) {
            const sub = (tick - 22) / 46;
            px = noteX + 188 + sub * (libX - (noteX + 188));
            label = '2. Walking to Disk DB (15ms)...';
          } else if (tick < 112) {
            const sub = (tick - 68) / 44;
            px = libX - sub * (libX - (noteX + 188));
            color = '#F7C948';
            label = '3. Bringing answer & jotting note!';
          } else {
            const sub = Math.min(1, (tick - 112) / 24);
            px = noteX - sub * (noteX - (deskX + 168));
            color = '#1BA89B';
            label = '4. Saved to Notebook ✓';
          }

          ctx.fillStyle = color;
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(px, cy, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(label, w / 2, 26);
        } else if (anim === 'hit') {
          const p = Math.min(1, tick / 34);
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
          ctx.fillText('⚡ CACHE HIT · Read directly from Desk Notebook in 0.1 ms (never walked to Library!)', w / 2, 26);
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

  // BUILDING BLOCK 04: QUEUES / ASYNC WORK (The Café Token Counter — REAL Stateful FIFO Queue!)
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
              <p class="subtitle">Don't hold up the billing counter while coffee brews. Pay in 0.3s, push <strong>Token #N</strong> into a real FIFO Queue, and step aside while baristas pop orders.</p>
            </div>
            <div class="row" style="flex-wrap:wrap;">
              <button id="bb4-sync" class="btn btn-rose">❌ Wait at Counter</button>
              <button id="bb4-async" class="btn">✅ Token Queue</button>
              <button id="bb4-add" class="btn btn-yellow">☕ +1</button>
              <button id="bb4-rush" class="btn btn-yellow">🔥 Rush (+5)</button>
              <button id="bb4-reset" class="btn">↺</button>
            </div>
          </div>

          <canvas id="bb4-canvas" class="sim-canvas" style="height:316px;"></canvas>

          <div class="stat-row">
            <div class="stat-card">
              <div class="stat-k">Waiting at Billing Counter</div>
              <div id="bb4-line-cnt" class="stat-v" style="color:#d6286e;">0 in line</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Tickets in FIFO Queue</div>
              <div id="bb4-q-cnt" class="stat-v">0 queued</div>
            </div>
            <div class="stat-card">
              <div class="stat-k">Coffees Served</div>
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

      const PAY_FRAMES = 22;      // ~0.35s to pay and get a token
      const BREW_FRAMES = 140;    // ~2.3s to brew a coffee
      const READY_SHOW = 75;      // ~1.25s showing "🔔 #N READY!" before leaving

      type CounterOrder = { id: number; phase: 'paying' | 'waiting_brew'; timer: number };
      type LoungePerson = { id: number; status: 'waiting' | 'ready'; exitTimer: number };
      type Barista = { orderId: number | null; timer: number };

      let asyncMode = false;
      let nextId = 1;
      let counterLine: number[] = [];      // customer IDs physically waiting to reach billing register
      let atCounter: CounterOrder | null = null;
      let tokenQueue: number[] = [];       // REAL FIFO queue: push() on enqueue, shift() on dequeue
      let lounge: LoungePerson[] = [];     // customers who paid & stepped aside with their token
      let baristas: Barista[] = [{ orderId: null, timer: 0 }];
      let servedCount = 0;
      let autoSpawnTimer = 0;
      let lastCallout = '';
      let calloutTimer = 0;
      let rafId = 0;

      const spawnCustomer = () => {
        if (counterLine.length >= 7) return;
        counterLine.push(nextId++);
      };

      const resetSim = (isAsync: boolean) => {
        asyncMode = isAsync;
        nextId = 1;
        counterLine = [];
        atCounter = null;
        tokenQueue = [];
        lounge = [];
        baristas = isAsync
          ? [{ orderId: null, timer: 0 }, { orderId: null, timer: 0 }]
          : [{ orderId: null, timer: 0 }];
        servedCount = 0;
        lastCallout = '';
        calloutTimer = 0;
        autoSpawnTimer = 100;

        // Seed 4 customers immediately so the contrast is unmistakable from second 1
        for (let i = 0; i < 4; i += 1) spawnCustomer();

        const bS = document.getElementById('bb4-sync');
        const bA = document.getElementById('bb4-async');
        if (bS) bS.className = !isAsync ? 'btn btn-rose' : 'btn';
        if (bA) bA.className = isAsync ? 'btn btn-teal' : 'btn';
      };

      document.getElementById('bb4-sync')?.addEventListener('click', () => resetSim(false));
      document.getElementById('bb4-async')?.addEventListener('click', () => resetSim(true));
      document.getElementById('bb4-add')?.addEventListener('click', () => spawnCustomer());
      document.getElementById('bb4-rush')?.addEventListener('click', () => {
        for (let i = 0; i < 5; i += 1) spawnCustomer();
      });
      document.getElementById('bb4-reset')?.addEventListener('click', () => resetSim(asyncMode));
      (this as unknown as { _set?: (a: boolean) => void })._set = resetSim;
      resetSim(false);

      const stepSimulation = () => {
        // Gentle trickle so the café stays alive
        autoSpawnTimer -= 1;
        const activeTotal = counterLine.length + (atCounter ? 1 : 0) + tokenQueue.length;
        if (autoSpawnTimer <= 0 && activeTotal < 5) {
          spawnCustomer();
          autoSpawnTimer = 135;
        }

        if (calloutTimer > 0) calloutTimer -= 1;

        // 1. Move next customer from billing line to counter if counter is free
        if (!atCounter && counterLine.length > 0) {
          const id = counterLine.shift()!;
          atCounter = { id, phase: 'paying', timer: 0 };
        }

        // 2. Process customer at the billing counter
        if (atCounter) {
          if (atCounter.phase === 'paying') {
            atCounter.timer += 1;
            if (atCounter.timer >= PAY_FRAMES) {
              if (!asyncMode) {
                // SYNC: Customer STAYS stuck at the counter while Barista #0 brews!
                atCounter.phase = 'waiting_brew';
                atCounter.timer = 0;
                baristas[0].orderId = atCounter.id;
                baristas[0].timer = 0;
              } else {
                // ASYNC: Push ticket onto real FIFO Queue, customer steps aside to Pickup Lounge!
                const orderId = atCounter.id;
                tokenQueue.push(orderId);
                lounge.push({ id: orderId, status: 'waiting', exitTimer: 0 });
                atCounter = null; // Counter immediately frees up for the next person!
              }
            }
          }
        }

        // 3. Process Baristas
        baristas.forEach((b) => {
          if (asyncMode && b.orderId === null && tokenQueue.length > 0) {
            // REAL FIFO DEQUEUE: Pop the oldest ticket from front of queue
            b.orderId = tokenQueue.shift()!;
            b.timer = 0;
          }

          if (b.orderId !== null) {
            b.timer += 1;
            if (b.timer >= BREW_FRAMES) {
              const finishedId = b.orderId;
              b.orderId = null;
              b.timer = 0;

              if (!asyncMode) {
                // Sync customer at counter finally gets coffee and leaves
                if (atCounter && atCounter.id === finishedId) {
                  atCounter = null;
                }
                servedCount += 1;
                lastCallout = `✓ #${finishedId} served at counter`;
                calloutTimer = 70;
              } else {
                // Async: Call out token #N in Pickup Lounge!
                const person = lounge.find((p) => p.id === finishedId);
                if (person) {
                  person.status = 'ready';
                  person.exitTimer = READY_SHOW;
                }
                lastCallout = `🔔 ORDER #${finishedId} READY!`;
                calloutTimer = 85;
              }
            }
          }
        });

        // 4. Advance Pickup Lounge customers who received their coffee
        for (let i = lounge.length - 1; i >= 0; i -= 1) {
          if (lounge[i].status === 'ready') {
            lounge[i].exitTimer -= 1;
            if (lounge[i].exitTimer <= 0) {
              lounge.splice(i, 1);
              servedCount += 1;
            }
          }
        }

        // Update stat cards
        const lineCount = counterLine.length + (atCounter ? 1 : 0);
        const lEl = document.getElementById('bb4-line-cnt');
        const qEl = document.getElementById('bb4-q-cnt');
        const sEl = document.getElementById('bb4-served');
        if (lEl) {
          lEl.textContent = `${lineCount} in line`;
          lEl.style.color = lineCount >= 3 ? '#d6286e' : '#138a7f';
        }
        if (qEl) {
          qEl.textContent = asyncMode ? `${tokenQueue.length} in queue` : 'No queue (Sync)';
        }
        if (sEl) sEl.textContent = String(servedCount);
      };

      const draw = () => {
        stepSimulation();

        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        // Layout columns
        const regX = 216;
        const regW = 138;
        const regY = 66;
        const regH = 112;

        const midX = regX + regW + 24;
        const barW = 186;
        const barX = w - barW - 22;
        const midW = barX - midX - 24;

        // ===== ZONE 1: BILLING LINE & COUNTER =====
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText('1. BILLING LINE', 20, 26);

        // Line track
        ctx.strokeStyle = 'rgba(20,20,19,0.16)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(22, regY + regH / 2);
        ctx.lineTo(regX, regY + regH / 2);
        ctx.stroke();

        // Draw waiting customers in billing line (right-to-left from counter)
        counterLine.forEach((cid, idx) => {
          const cx = regX - 24 - idx * 32;
          if (cx < 20) return;
          const cy = regY + regH / 2;
          ctx.fillStyle = !asyncMode ? '#F05D9B' : '#8FA8FF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 13.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`#${cid}`, cx, cy + 3);
        });
        ctx.textAlign = 'left';

        // Billing Counter Card
        const blocked = !asyncMode && atCounter?.phase === 'waiting_brew';
        ctx.fillStyle = '#141413';
        ctx.beginPath();
        ctx.roundRect(regX + 3, regY + 3, regW, regH, 14);
        ctx.fill();
        ctx.fillStyle = blocked ? '#FDEBF3' : '#E3F7F4';
        ctx.strokeStyle = blocked ? '#F05D9B' : '#141413';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(regX, regY, regW, regH, 14);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#141413';
        ctx.font = '700 12.5px "Zimula", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('💳 Billing Counter', regX + regW / 2, regY + 26);
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = blocked ? '#d6286e' : '#138a7f';
        if (!atCounter) {
          ctx.fillText('OPEN · Ready', regX + regW / 2, regY + 46);
        } else if (atCounter.phase === 'paying') {
          ctx.fillText(`Taking #${atCounter.id} (0.3s)`, regX + regW / 2, regY + 46);
          const p = atCounter.timer / PAY_FRAMES;
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(regX + 16, regY + 62, regW - 32, 12, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#F7C948';
          ctx.beginPath();
          ctx.roundRect(regX + 17.5, regY + 63.5, Math.max(6, (regW - 35) * p), 9, 4);
          ctx.fill();
        } else {
          ctx.fillText(`⛔ STUCK ON #${atCounter.id}`, regX + regW / 2, regY + 46);
          ctx.fillStyle = '#4E4A44';
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillText('Waiting for barista...', regX + regW / 2, regY + 66);
          ctx.fillStyle = '#d6286e';
          ctx.fillText('Line behind frozen!', regX + regW / 2, regY + 84);
        }

        // Helper caption under billing line
        ctx.fillStyle = blocked ? '#d6286e' : '#138a7f';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(
          blocked
            ? `😤 ${counterLine.length} people stuck behind #${atCounter?.id}`
            : asyncMode
              ? '✓ Pay 0.3s → Get Token → Step aside'
              : 'Waiting for orders...',
          20,
          regY + regH + 26
        );

        // ===== ZONE 2 (CENTER): REAL FIFO TOKEN QUEUE + PICKUP LOUNGE =====
        if (asyncMode) {
          // TOP: Real FIFO Queue Tray
          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillText('2. REAL FIFO TOKEN QUEUE  (push → ... → pop)', midX, 26);

          const qY = 38;
          const qH = 82;
          ctx.fillStyle = '#FEF6D8';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(midX, qY, midW, qH, 14);
          ctx.fill();
          ctx.stroke();

          // Arrows showing push -> queue -> pop
          ctx.fillStyle = '#847E75';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.fillText('BACK (IN)', midX + 10, qY + 15);
          ctx.textAlign = 'right';
          ctx.fillText('FRONT (NEXT OUT) →', midX + midW - 10, qY + 15);
          ctx.textAlign = 'left';

          if (tokenQueue.length === 0) {
            ctx.fillStyle = '#847E75';
            ctx.font = '700 10.5px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('Queue empty — workers caught up ✓', midX + midW / 2, qY + 52);
            ctx.textAlign = 'left';
          } else {
            // Draw FIFO items right-to-left: index 0 (oldest / next to pop) sits at the RIGHT edge!
            const ticketW = 46;
            const gap = 8;
            const maxVisible = Math.max(1, Math.floor((midW - 20) / (ticketW + gap)));
            const shown = tokenQueue.slice(0, maxVisible);
            shown.forEach((tid, idx) => {
              const tx = midX + midW - 12 - ticketW - idx * (ticketW + gap);
              const ty = qY + 26;
              const isFront = idx === 0;
              ctx.fillStyle = isFront ? '#F7C948' : '#FFFFFF';
              ctx.strokeStyle = '#141413';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.roundRect(tx, ty, ticketW, 42, 8);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#141413';
              ctx.font = '700 11px "JetBrains Mono", monospace';
              ctx.textAlign = 'center';
              ctx.fillText(`#${tid}`, tx + ticketW / 2, ty + 20);
              ctx.font = '700 7.5px "JetBrains Mono", monospace';
              ctx.fillStyle = '#4E4A44';
              ctx.fillText(isFront ? 'NEXT' : `POS ${idx + 1}`, tx + ticketW / 2, ty + 34);
            });
            ctx.textAlign = 'left';
          }

          // BOTTOM: Pickup Lounge (Customers holding tokens!)
          const lY = 144;
          const lH = h - lY - 18;
          ctx.fillStyle = '#FAF8F4';
          ctx.strokeStyle = 'rgba(20,20,19,0.28)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.roundRect(midX, lY, midW, lH, 14);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#4E4A44';
          ctx.font = '700 9.5px "JetBrains Mono", monospace';
          ctx.fillText('🪑 PICKUP LOUNGE (Paid & waiting for token callout)', midX + 12, lY + 18);

          lounge.slice(0, 8).forEach((p, idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const px = midX + 14 + col * ((midW - 28) / 4);
            const py = lY + 30 + row * 52;
            const chipW = (midW - 28) / 4 - 8;
            const ready = p.status === 'ready';

            ctx.fillStyle = ready ? '#1BA89B' : '#FFFFFF';
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(px, py, chipW, 42, 9);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = ready ? '#FFFFFF' : '#141413';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(ready ? `🔔 #${p.id}` : `🎫 #${p.id}`, px + chipW / 2, py + 18);
            ctx.font = '700 8px "JetBrains Mono", monospace';
            ctx.fillStyle = ready ? '#E3F7F4' : '#847E75';
            ctx.fillText(ready ? 'READY! ✓' : 'waiting', px + chipW / 2, py + 33);
          });
          ctx.textAlign = 'left';
        } else {
          // Sync Mode: Direct Blocking Cable from Counter to Barista
          const lineY = regY + regH / 2;
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(regX + regW, lineY);
          ctx.lineTo(barX, lineY);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#FDEBF3';
          ctx.strokeStyle = '#F05D9B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(midX + 10, lineY - 22, midW - 20, 44, 10);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d6286e';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('⛔ NO QUEUE — COUNTER BLOCKED', midX + midW / 2, lineY + 4);
          ctx.textAlign = 'left';
        }

        // ===== ZONE 3 (RIGHT): BARISTA WORKERS =====
        ctx.fillStyle = '#4E4A44';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(asyncMode ? '3. WORKERS (DEQUEUE)' : '2. SINGLE BARISTA', barX, 26);

        baristas.forEach((b, idx) => {
          const by = asyncMode ? 44 + idx * 124 : regY;
          const bh = 108;
          const busy = b.orderId !== null;
          const pct = busy ? Math.min(1, b.timer / BREW_FRAMES) : 0;

          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(barX + 3, by + 3, barW, bh, 14);
          ctx.fill();
          ctx.fillStyle = busy ? (asyncMode ? '#E3F7F4' : '#FEF6D8') : '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.roundRect(barX, by, barW, bh, 14);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#141413';
          ctx.font = '700 12.5px "Zimula", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`☕ Barista #${idx + 1}`, barX + barW / 2, by + 28);

          ctx.font = '700 10px "JetBrains Mono", monospace';
          ctx.fillStyle = busy ? '#141413' : '#847E75';
          ctx.fillText(busy ? `Brewing Order #${b.orderId}` : 'IDLE · polling queue', barX + barW / 2, by + 48);

          // Progress Bar
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#141413';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(barX + 16, by + 64, barW - 32, 16, 8);
          ctx.fill();
          ctx.stroke();

          if (busy) {
            ctx.fillStyle = asyncMode ? '#1BA89B' : '#F05D9B';
            ctx.beginPath();
            ctx.roundRect(barX + 18, by + 66, Math.max(8, (barW - 36) * pct), 12, 6);
            ctx.fill();
            ctx.fillStyle = '#4E4A44';
            ctx.font = '700 8.5px "JetBrains Mono", monospace';
            ctx.fillText(`${Math.round(pct * 100)}%`, barX + barW / 2, by + 95);
          }
          ctx.textAlign = 'left';
        });

        // Floating Callout Banner at bottom-left
        if (calloutTimer > 0 && lastCallout) {
          ctx.fillStyle = '#141413';
          ctx.beginPath();
          ctx.roundRect(20, h - 46, 264, 30, 10);
          ctx.fill();
          ctx.fillStyle = '#F7C948';
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(lastCallout, 152, h - 27);
          ctx.textAlign = 'left';
        }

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
        spawnTick += 1;
        const spawnEvery = Math.max(12, 34 - speed * 4);
        const hasTracked = drops.some((d) => d.tracked);
        if (spawnTick >= spawnEvery) {
          spawnTick = 0;
          for (let lane = 0; lane < lanes; lane += 1) {
            const makeTracked = !hasTracked && lane === 0;
            drops.push({ x: 0, lane, tracked: makeTracked, startMs: performance.now() });
          }
        }

        // Advance drops
        const pxPerFrame = 1.5 + speed * 1.45;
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

        // Draw drops + live stopwatch above the tracked yellow drop
        drops.forEach((d) => {
          const ly = pipeY + 15 + (d.lane + 0.5) * ((pipeH - 30) / lanes);
          const dx = pipeX + 12 + d.x;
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
