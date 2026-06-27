/* ── Navigation ── */
  const slides = document.querySelectorAll('.slide');
  const total = slides.length;
  let cur = 0;

  function go(dir) {
    slides[cur].classList.remove('active');
    slides[cur].classList.add('prev');
    setTimeout(() => slides[cur].classList.remove('prev'), 400);
    cur = Math.max(0, Math.min(total - 1, cur + dir));
    slides[cur].classList.add('active');
    document.getElementById('counter').textContent = (cur + 1) + ' / ' + total;
    document.getElementById('prev').disabled = cur === 0;
    document.getElementById('next').disabled = cur === total - 1;
    document.getElementById('progress').style.width = ((cur + 1) / total * 100) + '%';
    if (slides[cur].id === 's11') initCharts(true);
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') go(1);
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') go(-1);
  });
  document.getElementById('progress').style.width = (1 / total * 100) + '%';

  /* Chart.js: resultados animados */
  const resultData = {
    labels: ['FCFS', 'SJF', 'Round Robin', 'Prioridades'],
    wait: [12, 7, 10, 8],
    turnaround: [20, 15, 18, 16],
    cpu: [83, 91, 88, 90]
  };

  let mainChart = null;
  let donutChart = null;
  let chartMode = 'grouped';

  function chartOptions(titleText) {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1300,
        easing: 'easeOutQuart'
      },
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { family: 'Space Grotesk' } }
        },
        title: {
          display: true,
          text: titleText,
          color: '#e2e8f0',
          font: { family: 'Space Grotesk', size: 14, weight: '600' }
        },
        tooltip: {
          backgroundColor: '#111827',
          borderColor: '#1f2e4a',
          borderWidth: 1,
          titleColor: '#e2e8f0',
          bodyColor: '#94a3b8'
        }
      },
      scales: {
        x: {
          ticks: { color: '#94a3b8' },
          grid: { color: 'rgba(148,163,184,.08)' }
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#94a3b8' },
          grid: { color: 'rgba(148,163,184,.08)' }
        }
      }
    };
  }

  function initCharts(force = false) {
    if (!window.Chart) {
      const fallback = document.getElementById('mainChartFallback');
      if (fallback) fallback.style.display = 'block';
      return;
    }
    if (mainChart && donutChart && !force) return;
    buildMainChart(chartMode);
    buildDonutChart();
  }

  function buildMainChart(mode) {
    const ctx = document.getElementById('mainChart');
    if (!ctx) return;
    if (mainChart) mainChart.destroy();

    if (mode === 'radar') {
      mainChart = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: resultData.labels,
          datasets: [
            {
              label: 'Tiempo de espera',
              data: resultData.wait,
              borderColor: '#3b82f6',
              backgroundColor: 'rgba(59,130,246,.16)',
              pointBackgroundColor: '#60a5fa'
            },
            {
              label: 'Tiempo de retorno',
              data: resultData.turnaround,
              borderColor: '#10b981',
              backgroundColor: 'rgba(16,185,129,.14)',
              pointBackgroundColor: '#34d399'
            }
          ]
        },
        options: {
          ...chartOptions('Comparación radial de tiempos'),
          scales: {
            r: {
              beginAtZero: true,
              ticks: { color: '#64748b', backdropColor: 'transparent' },
              grid: { color: 'rgba(148,163,184,.16)' },
              angleLines: { color: 'rgba(148,163,184,.12)' },
              pointLabels: { color: '#e2e8f0', font: { family: 'Space Grotesk' } }
            }
          }
        }
      });
      return;
    }

    mainChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: resultData.labels,
        datasets: [
          {
            label: 'Tiempo de espera',
            data: resultData.wait,
            backgroundColor: 'rgba(59,130,246,.78)',
            borderColor: '#60a5fa',
            borderWidth: 1,
            borderRadius: 8
          },
          {
            label: 'Tiempo de retorno',
            data: resultData.turnaround,
            backgroundColor: 'rgba(16,185,129,.72)',
            borderColor: '#34d399',
            borderWidth: 1,
            borderRadius: 8
          }
        ]
      },
      options: chartOptions('Gráficas de barras animadas')
    });
  }

  function buildDonutChart() {
    const ctx = document.getElementById('donutChart');
    if (!ctx) return;
    if (donutChart) donutChart.destroy();
    donutChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: resultData.labels,
        datasets: [{
          data: resultData.cpu,
          backgroundColor: ['#3b82f6', '#10b981', '#6366f1', '#f59e0b'],
          borderColor: '#111827',
          borderWidth: 3,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 1200,
          easing: 'easeOutQuart'
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', boxWidth: 10, font: { family: 'Space Grotesk', size: 10 } }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.raw}%`
            }
          }
        }
      }
    });
  }

  function setChartMode(mode) {
    chartMode = mode;
    const grouped = document.getElementById('chart-toggle-grouped');
    const radar = document.getElementById('chart-toggle-radar');
    if (grouped && radar) {
      grouped.style.background = mode === 'grouped' ? 'var(--accent)' : 'var(--surface2)';
      grouped.style.color = mode === 'grouped' ? '#fff' : 'var(--text-muted)';
      grouped.style.border = mode === 'grouped' ? 'none' : '1px solid var(--border)';
      radar.style.background = mode === 'radar' ? 'var(--accent)' : 'var(--surface2)';
      radar.style.color = mode === 'radar' ? '#fff' : 'var(--text-muted)';
      radar.style.border = mode === 'radar' ? 'none' : '1px solid var(--border)';
    }
    buildMainChart(mode);
  }

  /* ── Simulator ── */
  const COLORS = ['#3b82f6','#6366f1','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6','#8b5cf6'];

  let processes = [
    {id:'P1', llegada:0, rafaga:5, prioridad:2},
    {id:'P2', llegada:1, rafaga:3, prioridad:1},
    {id:'P3', llegada:2, rafaga:8, prioridad:4},
    {id:'P4', llegada:3, rafaga:2, prioridad:3},
  ];

  let currentAlgo = 'FCFS';
  let simTimeline = [];   // [{pid, start, end}]
  let animIdx = 0;
  let animTimer = null;
  let totalTime = 0;

  /* ── Build proc table ── */
  function renderProcTable() {
    const tbody = document.getElementById('proc-body');
    tbody.innerHTML = '';
    processes.forEach((p, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="padding:.4rem .8rem; border-bottom:1px solid var(--border);">
          <input class="proc-input" value="${p.id}" oninput="processes[${i}].id=this.value; handleProcessChange()" style="width:40px;">
        </td>
        <td style="padding:.4rem .8rem; border-bottom:1px solid var(--border);">
          <input class="proc-input" type="number" min="0" value="${p.llegada}" oninput="processes[${i}].llegada=+this.value; handleProcessChange()" style="width:40px;">
        </td>
        <td style="padding:.4rem .8rem; border-bottom:1px solid var(--border);">
          <input class="proc-input" type="number" min="1" value="${p.rafaga}" oninput="processes[${i}].rafaga=+this.value; handleProcessChange()" style="width:40px;">
        </td>
        <td style="padding:.4rem .8rem; border-bottom:1px solid var(--border);">
          <input class="proc-input" type="number" min="1" value="${p.prioridad}" oninput="processes[${i}].prioridad=+this.value; handleProcessChange()" style="width:40px;">
        </td>
        <td style="padding:.4rem .8rem; border-bottom:1px solid var(--border);">
          ${processes.length > 1 ? `<button onclick="removeProcess(${i})" style="background:none;border:none;color:var(--text-dim);cursor:pointer;font-size:.9rem;">✕</button>` : ''}
        </td>`;
      tbody.appendChild(tr);
    });
  }

  function addProcess() {
    const n = processes.length + 1;
    processes.push({id:'P'+n, llegada:n-1, rafaga:Math.ceil(Math.random()*6)+1, prioridad:n});
    renderProcTable(); renderLiveSimulation();
  }
  function removeProcess(i) {
    processes.splice(i,1); renderProcTable(); renderLiveSimulation();
  }

  /* ── Algo selector ── */
  document.querySelectorAll('.algo-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.algo-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentAlgo = btn.dataset.algo;
      renderLiveSimulation();
    });
  });

  /* ── Scheduling algorithms ── */
  function runFCFS(procs) {
    const sorted = [...procs].sort((a,b) => a.llegada - b.llegada);
    let t = 0, tl = [];
    sorted.forEach(p => {
      if (t < p.llegada) t = p.llegada;
      tl.push({pid:p.id, start:t, end:t+p.rafaga});
      t += p.rafaga;
    });
    return tl;
  }

  function runSJF(procs) {
    let t = 0, done = new Set(), tl = [];
    const ps = procs.map(p => ({...p}));
    while (done.size < ps.length) {
      const avail = ps.filter(p => p.llegada <= t && !done.has(p.id));
      if (!avail.length) { t++; continue; }
      const p = avail.sort((a,b) => a.rafaga - b.rafaga)[0];
      tl.push({pid:p.id, start:t, end:t+p.rafaga});
      t += p.rafaga; done.add(p.id);
    }
    return tl;
  }

  function runRR(procs, q) {
    let t = 0, tl = [];
    const rem = procs.map(p => ({...p, rem:p.rafaga})).sort((a,b)=>a.llegada-b.llegada);
    const queue = [];
    let i = 0;
    // seed first
    while (i < rem.length && rem[i].llegada <= t) queue.push(rem[i++]);
    if (!queue.length && rem.length) { t = rem[0].llegada; queue.push(rem[i++]); }

    let iters = 0;
    while (queue.length && iters++ < 2000) {
      const p = queue.shift();
      const run = Math.min(q, p.rem);
      tl.push({pid:p.id, start:t, end:t+run});
      t += run; p.rem -= run;
      // enqueue newly arrived
      while (i < rem.length && rem[i].llegada <= t) queue.push(rem[i++]);
      if (p.rem > 0) queue.push(p);
    }
    return tl;
  }

  function runPRI(procs) {
    let t = 0, done = new Set(), tl = [];
    const ps = procs.map(p => ({...p}));
    while (done.size < ps.length) {
      const avail = ps.filter(p => p.llegada <= t && !done.has(p.id));
      if (!avail.length) { t++; continue; }
      const p = avail.sort((a,b) => a.prioridad - b.prioridad)[0];
      tl.push({pid:p.id, start:t, end:t+p.rafaga});
      t += p.rafaga; done.add(p.id);
    }
    return tl;
  }

  function computeTimeline() {
    const q = parseInt(document.getElementById('quantum-input').value) || 2;
    if (currentAlgo === 'FCFS') return runFCFS(processes);
    if (currentAlgo === 'SJF')  return runSJF(processes);
    if (currentAlgo === 'RR')   return runRR(processes, q);
    return runPRI(processes);
  }

  function getTimelineForAlgo(algo) {
    const q = parseInt(document.getElementById('quantum-input').value) || 2;
    if (algo === 'FCFS') return runFCFS(processes);
    if (algo === 'SJF') return runSJF(processes);
    if (algo === 'RR') return runRR(processes, q);
    return runPRI(processes);
  }

  function handleQuantumChange() {
    renderLiveSimulation();
  }

  function handleProcessChange() {
    processes = processes.map((p, i) => ({
      id: String(p.id || `P${i + 1}`),
      llegada: Math.max(0, Number.isFinite(+p.llegada) ? +p.llegada : 0),
      rafaga: Math.max(1, Number.isFinite(+p.rafaga) ? +p.rafaga : 1),
      prioridad: Math.max(1, Number.isFinite(+p.prioridad) ? +p.prioridad : 1)
    }));
    renderLiveSimulation();
  }

  /* ── Metrics ── */
  function computeMetrics(tl) {
    const stats = {};
    processes.forEach(p => { stats[p.id] = {llegada: p.llegada, rafaga: p.rafaga, fin:0, start:Infinity}; });
    tl.forEach(seg => {
      if (stats[seg.pid]) {
        stats[seg.pid].fin = Math.max(stats[seg.pid].fin, seg.end);
        stats[seg.pid].start = Math.min(stats[seg.pid].start, seg.start);
      }
    });
    let sumWT = 0, sumTT = 0, n = 0;
    Object.values(stats).forEach(s => {
      if (s.fin === 0 && s.start === Infinity) return;
      const tt = s.fin - s.llegada;
      const wt = tt - s.rafaga;
      sumWT += wt; sumTT += tt; n++;
    });
    return { avgWT: n ? (sumWT/n).toFixed(2) : '—', avgTT: n ? (sumTT/n).toFixed(2) : '—',
             cpuUtil: totalTime > 0 ? (processes.reduce((a,p)=>a+p.rafaga,0)/totalTime*100).toFixed(1)+'%' : '—' };
  }

  function computeMetricsForTimeline(tl) {
    const finish = tl.reduce((mx, seg) => Math.max(mx, seg.end), 0);
    const stats = {};
    processes.forEach(p => {
      stats[p.id] = { llegada: p.llegada, rafaga: p.rafaga, fin: 0 };
    });
    tl.forEach(seg => {
      if (stats[seg.pid]) stats[seg.pid].fin = Math.max(stats[seg.pid].fin, seg.end);
    });

    let sumWT = 0, sumTT = 0, n = 0;
    Object.values(stats).forEach(s => {
      if (!s.fin) return;
      const tt = s.fin - s.llegada;
      const wt = tt - s.rafaga;
      sumWT += wt;
      sumTT += tt;
      n++;
    });

    return {
      avgWT: n ? (sumWT / n).toFixed(2) : '-',
      avgTT: n ? (sumTT / n).toFixed(2) : '-',
      cpuUtil: finish > 0 ? (processes.reduce((a, p) => a + p.rafaga, 0) / finish * 100).toFixed(1) + '%' : '-',
      finish
    };
  }

  function renderMetrics(tl) {
    const m = computeMetrics(tl);
    const algoColor = {FCFS:'#3b82f6',SJF:'#10b981',RR:'#6366f1',PRI:'#f59e0b'}[currentAlgo] || '#3b82f6';
    document.getElementById('metrics-box').innerHTML = `
      <div class="metric-row"><span class="lbl">Espera prom.</span><span class="val" style="color:${algoColor};">${m.avgWT} u.</span></div>
      <div style="height:1px;background:var(--border);"></div>
      <div class="metric-row"><span class="lbl">Retorno prom.</span><span class="val" style="color:${algoColor};">${m.avgTT} u.</span></div>
      <div style="height:1px;background:var(--border);"></div>
      <div class="metric-row"><span class="lbl">Utilización CPU</span><span class="val" style="color:var(--accent3);">${m.cpuUtil}</span></div>
      <div style="height:1px;background:var(--border);"></div>
      <div class="metric-row"><span class="lbl">Segmentos</span><span class="val" style="color:var(--text-muted);">${tl.length}</span></div>
    `;
  }

  /* ── Gantt render ── */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function miniGanttHTML(tl) {
    const maxEnd = Math.max(1, ...tl.map(seg => seg.end));
    const colorMap = {};
    processes.forEach((p, i) => { colorMap[p.id] = COLORS[i % COLORS.length]; });
    return tl.map(seg => {
      const left = seg.start / maxEnd * 100;
      const width = Math.max((seg.end - seg.start) / maxEnd * 100, 4);
      return `<span class="mini-seg" style="left:${left}%;width:${width}%;background:${colorMap[seg.pid] || '#3b82f6'};">${escapeHtml(seg.pid)}</span>`;
    }).join('');
  }

  function renderComparison() {
    const grid = document.getElementById('comparison-grid');
    if (!grid) return;
    const algos = [
      { key: 'FCFS', label: 'FCFS', color: '#3b82f6' },
      { key: 'SJF', label: 'SJF', color: '#10b981' },
      { key: 'RR', label: 'Round Robin', color: '#6366f1' },
      { key: 'PRI', label: 'Prioridades', color: '#f59e0b' }
    ];

    grid.innerHTML = algos.map(algo => {
      const tl = getTimelineForAlgo(algo.key);
      const m = computeMetricsForTimeline(tl);
      return `
        <article class="comparison-card" style="border-left:3px solid ${algo.color};">
          <div class="comparison-head">
            <span class="comparison-title">${algo.label}</span>
            <span class="tag" style="color:${algo.color};border-color:${algo.color};background:rgba(255,255,255,.04);">${tl.length} segmentos</span>
          </div>
          <div class="comparison-metrics">
            <div class="comparison-metric"><strong>${m.avgWT}</strong><span>Espera</span></div>
            <div class="comparison-metric"><strong>${m.avgTT}</strong><span>Retorno</span></div>
            <div class="comparison-metric"><strong>${m.cpuUtil}</strong><span>CPU</span></div>
          </div>
          <div class="mini-gantt">${miniGanttHTML(tl)}</div>
        </article>
      `;
    }).join('');
  }

  function renderLiveSimulation() {
    clearInterval(animTimer);
    animTimer = null;
    animIdx = 0;
    simTimeline = computeTimeline();
    buildGanttDOM(simTimeline);
    renderMetrics(simTimeline);
    renderComparison();
    const playBtn = document.getElementById('play-btn');
    if (playBtn) playBtn.textContent = '▶ Play';
  }

  function buildGanttDOM(tl, visibleCount) {
    const area = document.getElementById('gantt-inner');
    area.innerHTML = '';

    const pids = [...new Set(processes.map(p => p.id))];
    const rowH = 36;
    const labelW = 36;
    const padR = 12;

    totalTime = tl.reduce((mx, s) => Math.max(mx, s.end), 0);
    if (!totalTime) return;

    const areaW = document.getElementById('gantt-area').clientWidth - labelW - padR - 16;
    const scale = areaW / totalTime;

    area.style.position = 'relative';
    area.style.height = (pids.length * rowH + 20) + 'px';

    // Draw axis ticks
    const tickStep = Math.ceil(totalTime / 12);
    for (let tick = 0; tick <= totalTime; tick += tickStep) {
      const x = labelW + tick * scale;
      const line = document.createElement('div');
      line.style.cssText = `position:absolute;left:${x}px;top:0;bottom:20px;width:1px;background:rgba(255,255,255,.05);`;
      area.appendChild(line);
      const lbl = document.createElement('div');
      lbl.style.cssText = `position:absolute;left:${x-6}px;bottom:2px;font-size:.65rem;color:var(--text-dim);font-family:'JetBrains Mono',monospace;`;
      lbl.textContent = tick;
      area.appendChild(lbl);
    }

    // Draw rows
    pids.forEach((pid, ri) => {
      const y = ri * rowH;
      const lbl = document.createElement('div');
      lbl.className = 'gantt-row-label';
      lbl.style.cssText = `top:${y}px; left:0; width:${labelW}px; font-size:.72rem;`;
      lbl.textContent = pid;
      area.appendChild(lbl);

      // track bg
      const track = document.createElement('div');
      track.style.cssText = `position:absolute;left:${labelW}px;top:${y+2}px;width:${areaW}px;height:28px;background:rgba(255,255,255,.03);border-radius:4px;`;
      area.appendChild(track);
    });

    // Draw bars up to visibleCount
    const colorMap = {};
    processes.forEach((p,i) => { colorMap[p.id] = COLORS[i % COLORS.length]; });

    const segs = tl.slice(0, visibleCount === undefined ? tl.length : visibleCount);
    segs.forEach(seg => {
      const ri = pids.indexOf(seg.pid);
      if (ri < 0) return;
      const x = labelW + seg.start * scale;
      const w = Math.max((seg.end - seg.start) * scale - 2, 4);
      const y = ri * rowH + 2;

      const bar = document.createElement('div');
      bar.className = 'g-bar';
      bar.style.cssText = `left:${x}px; top:${y}px; width:${w}px; background:${colorMap[seg.pid]};`;
      bar.textContent = w > 20 ? `${seg.start}→${seg.end}` : '';

      const tt = document.getElementById('tooltip');
      bar.addEventListener('mouseenter', e => {
        tt.style.display = 'block';
        tt.innerHTML = `<strong>${seg.pid}</strong><br>Inicio: ${seg.start} u.<br>Fin: ${seg.end} u.<br>Duración: ${seg.end - seg.start} u.`;
      });
      bar.addEventListener('mousemove', e => {
        tt.style.left = (e.clientX + 12) + 'px';
        tt.style.top  = (e.clientY - 10) + 'px';
      });
      bar.addEventListener('mouseleave', () => { tt.style.display = 'none'; });

      area.appendChild(bar);
    });
  }

  /* ── Play / Step / Reset ── */
  function resetSim() {
    renderLiveSimulation();
  }

  function stepGantt() {
    clearInterval(animTimer); animTimer = null;
    document.getElementById('play-btn').textContent = '▶ Play';
    if (!simTimeline.length) simTimeline = computeTimeline();
    if (animIdx > simTimeline.length) return;
    animIdx++;
    buildGanttDOM(simTimeline, animIdx);
    if (animIdx >= simTimeline.length) renderMetrics(simTimeline);
  }

  function playGantt() {
    if (animTimer) {
      clearInterval(animTimer); animTimer = null;
      document.getElementById('play-btn').textContent = '▶ Play';
      return;
    }
    simTimeline = computeTimeline();
    if (!simTimeline.length) return;
    animIdx = 0;
    document.getElementById('play-btn').textContent = '⏸ Pausa';
    const speed = parseInt(document.getElementById('speed-sel').value);
    animTimer = setInterval(() => {
      animIdx++;
      buildGanttDOM(simTimeline, animIdx);
      if (animIdx >= simTimeline.length) {
        clearInterval(animTimer); animTimer = null;
        document.getElementById('play-btn').textContent = '▶ Play';
        renderMetrics(simTimeline);
      }
    }, speed);
  }

  /* ── Init ── */
  renderProcTable();
  renderLiveSimulation();
  initCharts();