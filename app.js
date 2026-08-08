// RepuGraph — Main Application
// Router, State Management, UI Components

import MOCK_DATA from './mock-data.js';
import { ScoringEngine } from './scoring-engine.js';

// ─── STATE ───────────────────────────────────────────────────────────────────
const state = {
  currentView: 'hero',
  currentBusiness: 0, // index into MOCK_DATA.businesses
  activeComponent: null,
  scoringWeights: { ...MOCK_DATA.scoringWeights },
  defaultWeights: { ...MOCK_DATA.scoringWeights }, // baseline for diff
  scoringEngine: new ScoringEngine(),
  scores: [],
  baselineScores: [],  // scores at default weights — for showing diff
  weightsModified: false,
  compareSet: [],
};

// Pre-calculate scores for all businesses
function initScores() {
  state.scoringEngine = new ScoringEngine(state.scoringWeights);
  state.scores = MOCK_DATA.businesses.map(biz =>
    state.scoringEngine.calculate(biz)
  );
}

// Calculate baseline scores (default weights) for diff display
function initBaselineScores() {
  const baseEngine = new ScoringEngine(state.defaultWeights);
  state.baselineScores = MOCK_DATA.businesses.map(biz =>
    baseEngine.calculate(biz)
  );
}

// ─── ROUTER ──────────────────────────────────────────────────────────────────
function navigate(view) {
  // Hide all views
  document.querySelectorAll('.view').forEach(v => {
    v.classList.remove('active');
  });

  // Show target
  const target = document.getElementById(`view-${view}`);
  if (target) {
    target.classList.add('active');
    target.scrollTop = 0;
  }

  // Update nav links
  document.querySelectorAll('.navbar__nav a').forEach(link => {
    link.classList.toggle('active', link.dataset.view === view);
  });

  state.currentView = view;

  // Render view content
  renderView(view);
}

function renderView(view) {
  switch (view) {
    case 'hero':      renderHero(); break;
    case 'dashboard': renderDashboard(); break;
    case 'buyer':     renderBuyerDashboard(); break;
    case 'passport':  renderPassport(); break;
    case 'admin':     renderAdmin(); break;
  }
}

// ─── FORMAT HELPERS ──────────────────────────────────────────────────────────
const fmt = {
  crore: v => v >= 10000000 ? `₹${(v/10000000).toFixed(1)}Cr` : v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : `₹${(v/1000).toFixed(0)}K`,
  pct: v => `${v}%`,
  num: v => v?.toLocaleString('en-IN') ?? '—',
  score: v => Math.round(v),
};

function getScoreColor(score) {
  if (score >= 90) return 'var(--score-exceptional)';
  if (score >= 80) return 'var(--score-strong)';
  if (score >= 70) return 'var(--score-good)';
  if (score >= 60) return 'var(--score-moderate)';
  if (score >= 50) return 'var(--score-watch)';
  return 'var(--score-risk)';
}

function getBandClass(label) {
  const map = {
    'Exceptional': 'exceptional', 'Strong': 'strong', 'Good': 'good',
    'Moderate': 'moderate', 'Watch': 'watch', 'High Risk': 'risk',
  };
  return map[label] || 'moderate';
}

// Component icons
const COMP_ICONS = {
  financial:    { icon: '💰', color: 'rgba(16,185,129,0.15)',  text: '#10b981', label: 'Financial & Payment',    weight: '20%' },
  delivery:     { icon: '🚚', color: 'rgba(59,130,246,0.15)',  text: '#3b82f6', label: 'Delivery & Operations',  weight: '20%' },
  trade:        { icon: '🤝', color: 'rgba(139,92,246,0.15)',  text: '#8b5cf6', label: 'Trade Track Record',     weight: '15%' },
  quality:      { icon: '⭐', color: 'rgba(245,158,11,0.15)',  text: '#f59e0b', label: 'Quality Performance',   weight: '15%' },
  compliance:   { icon: '📋', color: 'rgba(99,102,241,0.15)',  text: '#6366f1', label: 'Compliance',            weight: '15%' },
  certification:{ icon: '🏆', color: 'rgba(239,68,68,0.15)',   text: '#ef4444', label: 'Certifications',        weight: '5%'  },
  counterparty: { icon: '👥', color: 'rgba(6,182,212,0.15)',   text: '#06b6d4', label: 'Counterparty',          weight: '10%' },
};

// ─── SVG SCORE RING ──────────────────────────────────────────────────────────
function createScoreRing(score, confidence, size = 'lg', color = null) {
  const sz = size === 'lg' ? 200 : size === 'md' ? 140 : 100;
  const cx = sz / 2, cy = sz / 2;
  const r = sz === 200 ? 85 : sz === 140 ? 58 : 40;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  const scoreColor = color || getScoreColor(score);
  const svgClass = size === 'lg' ? '' : ` score-ring--${size}`;
  const valSize = size === 'lg' ? '2.8rem' : size === 'md' ? '2rem' : '1.4rem';

  return `
    <div class="score-ring${svgClass}">
      <svg viewBox="0 0 ${sz} ${sz}">
        <defs>
          <linearGradient id="rg-${score}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="${scoreColor}" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="${scoreColor}"/>
          </linearGradient>
          <filter id="glow-${score}">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle class="score-ring__track" cx="${cx}" cy="${cy}" r="${r}"/>
        <circle class="score-ring__fill"
          cx="${cx}" cy="${cy}" r="${r}"
          stroke="url(#rg-${score})"
          stroke-dasharray="${circumference}"
          stroke-dashoffset="${circumference}"
          data-target="${offset}"
          filter="url(#glow-${score})"
          style="stroke-dashoffset: ${offset};"
        />
      </svg>
      <div class="score-ring__center">
        <div class="score-ring__value" style="color:${scoreColor}">${score}</div>
        <div class="score-ring__max" style="color: var(--text-muted)">/ 100</div>
      </div>
    </div>
  `;
}

// ─── MINI SPARKLINE ──────────────────────────────────────────────────────────
function createSparkline(data, color = '#3b82f6') {
  if (!data || data.length < 2) return '<svg></svg>';
  const values = data.map(d => d.score);
  const min = Math.min(...values) - 5;
  const max = Math.max(...values) + 5;
  const w = 200, h = 60;
  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - ((v - min) / (max - min)) * h;
    return `${x},${y}`;
  });
  const areaPoints = `0,${h} ${points.join(' ')} ${w},${h}`;

  return `
    <svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:60px;overflow:visible">
      <defs>
        <linearGradient id="spark-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="${areaPoints}" fill="url(#spark-grad)"/>
      <polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${values.map((v, i) => {
        const x = (i / (values.length - 1)) * w;
        const y = h - ((v - min) / (max - min)) * h;
        const isLast = i === values.length - 1;
        return isLast ? `<circle cx="${x}" cy="${y}" r="4" fill="${color}" stroke="var(--bg-elevated)" stroke-width="2"/>` : '';
      }).join('')}
    </svg>
  `;
}

// ─── HERO VIEW ───────────────────────────────────────────────────────────────
function renderHero() {
  const biz = MOCK_DATA.businesses[0];
  const score = state.scores[0];
  if (!score) return;

  const el = document.getElementById('view-hero');
  el.innerHTML = `
    <section class="hero">
      <div class="hero__grid-bg"></div>
      <div class="container" style="display:flex;gap:60px;align-items:center;flex-wrap:wrap;">

        <div class="hero__content animate-fadeInUp">
          <div class="hero__eyebrow">
            <span class="hero__eyebrow-dot"></span>
            Pilot — Textile MSMEs · Maharashtra
          </div>

          <h1 class="hero__title">
            The Reputation Score<br>
            MSMEs <span class="hero__title--gradient">Actually Deserve</span>
          </h1>

          <p class="hero__subtitle">
            RepuGraph aggregates verified financial performance, delivery reliability,
            quality history, compliance status and buyer feedback into a single,
            continuously updated <strong style="color:var(--text-primary)">Reputation Score (0–100)</strong>.
            Evidence-backed. Not guesswork.
          </p>

          <div class="hero__actions">
            <button class="btn btn--primary btn--lg" onclick="navigate('dashboard')" aria-label="View MSME Dashboard">
              <span>🏭</span> MSME Dashboard
            </button>
            <button class="btn btn--secondary btn--lg" onclick="navigate('buyer')" aria-label="View Buyer Dashboard">
              <span>🔍</span> Buyer View
            </button>
            <button class="btn btn--ghost btn--lg" onclick="navigate('passport')" aria-label="View Reputation Passport">
              <span>🎖</span> Sample Passport
            </button>
          </div>

          <div class="hero__stats stagger-children">
            <div>
              <div class="hero__stat-value">3</div>
              <div class="hero__stat-label">Data Categories</div>
            </div>
            <div>
              <div class="hero__stat-value">7</div>
              <div class="hero__stat-label">Score Components</div>
            </div>
            <div>
              <div class="hero__stat-value">0–100</div>
              <div class="hero__stat-label">Reputation Score</div>
            </div>
            <div>
              <div class="hero__stat-value">Live</div>
              <div class="hero__stat-label">Auto-Updated</div>
            </div>
          </div>
        </div>

        <!-- Hero Preview Card -->
        <div class="hero__preview animate-fadeInUp animate-delay-2" style="flex-shrink:0;max-width:420px;width:100%;">
          <div class="hero__preview-card">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
              <div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1.1rem">${biz.tradeName}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">${biz.subIndustry} · ${biz.district}</div>
              </div>
              <div style="text-align:right">
                <div style="font-size:0.7rem;color:var(--text-muted)">VERIFIED ✓</div>
              </div>
            </div>

            <div style="display:flex;gap:24px;align-items:center;margin-bottom:20px;">
              ${createScoreRing(score.overall, score.confidence, 'md', getScoreColor(score.overall))}
              <div>
                <div style="font-family:var(--font-display);font-size:1.4rem;font-weight:800;color:${getScoreColor(score.overall)}">${score.band.label}</div>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px">Confidence: <span style="color:var(--success);font-weight:600">${score.confidence}%</span></div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:4px">
                  ${score.trend === 'improving' ? '📈 Improving trend' : score.trend === 'declining' ? '📉 Declining trend' : '➡ Stable'}
                </div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              ${Object.entries(COMP_ICONS).map(([key, meta]) => {
                const comp = score.components[key];
                if (!comp?.applicable) return '';
                const pct = comp.score;
                return `
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="font-size:0.75rem;color:var(--text-muted);width:90px;flex-shrink:0">${meta.label.split(' ')[0]}</div>
                    <div style="flex:1;height:5px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden;">
                      <div style="width:${pct}%;height:100%;background:${meta.text};border-radius:99px;transition:width 1s ease;"></div>
                    </div>
                    <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--text-primary);font-weight:600;width:28px;text-align:right">${pct}</div>
                  </div>
                `;
              }).join('')}
            </div>

            <div style="margin-top:16px;padding-top:16px;border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
              <div style="font-size:0.72rem;color:var(--text-muted)">Last updated: ${score.lastUpdated}</div>
              <div style="display:flex;gap:6px;">
                <span class="meta-tag">ISO 9001</span>
                <span class="meta-tag">Exporter</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- How it Works -->
    <section style="padding:var(--space-2xl) 0;border-top:1px solid var(--border-subtle);">
      <div class="container">
        <div style="text-align:center;margin-bottom:var(--space-xl);">
          <div class="hero__eyebrow" style="width:fit-content;margin:0 auto var(--space-md);">How RepuGraph Works</div>
          <h2>Verify the Business. Track the Behaviour.<br>Measure the Reputation.</h2>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-md);" class="stagger-children">
          ${[
            { icon: '🔗', step: '01', title: 'Connect Data', desc: 'GST, logistics, certifications, financial statements, buyer feedback — all authorized sources.' },
            { icon: '✅', step: '02', title: 'Verify & Validate', desc: 'Every data point is assigned a verification status. Only trusted data influences the score.' },
            { icon: '📊', step: '03', title: 'Calculate Score', desc: '7-component scoring model produces a transparent 0–100 Reputation Score with confidence level.' },
            { icon: '💡', step: '04', title: 'Explain & Improve', desc: 'Every score movement is explained. Businesses receive specific recommendations to improve.' },
            { icon: '🔄', step: '05', title: 'Auto-Update', desc: 'New data automatically triggers score recalculation. No manual updates required.' },
          ].map(s => `
            <div class="card" style="position:relative;overflow:hidden;">
              <div style="font-size:2.5rem;margin-bottom:var(--space-sm)">${s.icon}</div>
              <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px">${s.step}</div>
              <h4 style="margin-bottom:6px;">${s.title}</h4>
              <p style="font-size:0.85rem;line-height:1.6;">${s.desc}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

// ─── DASHBOARD VIEW ──────────────────────────────────────────────────────────
function renderDashboard() {
  const biz = MOCK_DATA.businesses[state.currentBusiness];
  const score = state.scores[state.currentBusiness];
  if (!biz || !score) return;

  const el = document.getElementById('view-dashboard');
  el.innerHTML = `
    <div class="dashboard">
      <div class="container">

        <!-- Business Switcher -->
        <div style="display:flex;gap:var(--space-sm);margin-bottom:var(--space-md);flex-wrap:wrap;padding-top:var(--space-lg);">
          ${MOCK_DATA.businesses.map((b, i) => `
            <button class="tab ${i === state.currentBusiness ? 'active' : ''}"
              onclick="switchBusiness(${i})" aria-pressed="${i === state.currentBusiness}">
              ${b.isStartup ? '🌱' : '🏭'} ${b.tradeName}
              <span style="font-family:var(--font-mono);font-size:0.75rem;opacity:0.7">${state.scores[i].overall}</span>
            </button>
          `).join('')}
        </div>

        <!-- Header -->
        <div class="dashboard__header">
          <div class="dashboard__biz-info">
            <h1 class="dashboard__biz-name">
              ${biz.tradeName}
              ${biz.isStartup ? '<span class="startup-badge" aria-label="Startup Business">🌱 Startup</span>' : ''}
            </h1>
            <p style="color:var(--text-muted);font-size:0.85rem;margin-top:4px">${biz.legalName}</p>
            <div class="dashboard__biz-meta">
              <span class="meta-tag">📍 ${biz.district}, ${biz.state}</span>
              <span class="meta-tag">🏭 ${biz.subIndustry}</span>
              <span class="meta-tag">📅 Est. ${biz.establishedYear}</span>
              <span class="meta-tag">👥 ${biz.employeeRange} employees</span>
              ${biz.exportStatus ? '<span class="meta-tag" style="color:var(--brand-teal)">🌍 Exporter</span>' : ''}
              <span class="meta-tag">💼 ${biz.turnoverRange}</span>
            </div>
          </div>
          <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;align-items:flex-start;margin-top:var(--space-sm);">
            <button class="btn btn--secondary" onclick="navigate('passport')">🎖 View Passport</button>
            <button class="btn btn--secondary">📤 Share Profile</button>
          </div>
        </div>

        <!-- MAIN GRID -->
        <div style="display:grid;grid-template-columns:280px 1fr;gap:var(--space-lg);align-items:start;">

          <!-- LEFT: Score Overview -->
          <div style="display:flex;flex-direction:column;gap:var(--space-md);">

            <!-- Score Ring -->
            <div class="score-overview">
              ${createScoreRing(score.overall, score.confidence, 'lg', getScoreColor(score.overall))}

              <div>
                <div style="font-family:var(--font-display);font-size:1.3rem;font-weight:700;color:${getScoreColor(score.overall)};text-align:center">${score.band.label}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);text-align:center;margin-top:2px">RepuGraph Score</div>
              </div>

              <div class="score-overview__confidence">
                <div class="confidence-dot"></div>
                <span>Confidence: <strong style="color:var(--text-primary)">${score.confidence}%</strong></span>
              </div>

              <div class="score-overview__meta">
                <div class="score-meta-item">
                  <div class="score-meta-item__label">Trend</div>
                  <div class="score-meta-item__value">
                    ${score.trend === 'improving' ? '<span style="color:var(--success)">📈 Rising</span>'
                      : score.trend === 'declining' ? '<span style="color:var(--danger)">📉 Falling</span>'
                      : '<span style="color:var(--text-muted)">➡ Stable</span>'}
                  </div>
                </div>
                <div class="score-meta-item">
                  <div class="score-meta-item__label">Percentile</div>
                  <div class="score-meta-item__value" style="color:var(--brand-primary)">${biz.benchmarks.percentile}th</div>
                </div>
                <div class="score-meta-item">
                  <div class="score-meta-item__label">Industry Avg</div>
                  <div class="score-meta-item__value">${biz.benchmarks.industryAverage}</div>
                </div>
                <div class="score-meta-item">
                  <div class="score-meta-item__label">Data Sources</div>
                  <div class="score-meta-item__value">8</div>
                </div>
              </div>

              ${biz.isStartup ? `
                <div style="padding:10px;background:rgba(251,191,36,0.06);border:1px solid rgba(251,191,36,0.2);border-radius:var(--radius-sm);font-size:0.78rem;color:#fbbf24;line-height:1.5;text-align:center;">
                  ⚡ Startup mode — Score will improve as more data is verified.
                </div>
              ` : ''}
            </div>

            <!-- Benchmark -->
            <div class="card">
              <div class="card__header"><span class="card__title">Benchmark</span></div>
              <div class="benchmark-bar-container">
                <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-muted);margin-bottom:6px;">
                  <span>0</span><span>50</span><span>100</span>
                </div>
                <div class="benchmark-track" style="position:relative;">
                  <div class="benchmark-fill" style="width:${score.overall}%"></div>
                  <div class="benchmark-marker benchmark-marker--industry" style="left:${biz.benchmarks.industryAverage}%;position:absolute;top:-3px;width:2px;height:16px;background:var(--warning);border-radius:1px;" data-tooltip="Industry avg: ${biz.benchmarks.industryAverage}"></div>
                  <div class="benchmark-marker benchmark-marker--state" style="left:${biz.benchmarks.maharashtraAverage}%;position:absolute;top:-3px;width:2px;height:16px;background:var(--success);border-radius:1px;" data-tooltip="Maharashtra avg: ${biz.benchmarks.maharashtraAverage}"></div>
                </div>
                <div style="display:flex;gap:var(--space-sm);margin-top:8px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:var(--text-muted);">
                    <div style="width:8px;height:8px;background:var(--warning);border-radius:1px;"></div>
                    Industry: ${biz.benchmarks.industryAverage}
                  </div>
                  <div style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:var(--text-muted);">
                    <div style="width:8px;height:8px;background:var(--success);border-radius:1px;"></div>
                    Maharashtra: ${biz.benchmarks.maharashtraAverage}
                  </div>
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT: Tabs + Content -->
          <div style="display:flex;flex-direction:column;gap:var(--space-md);">

            <!-- Component Scores with Drill-Down -->
            <div class="card">
              <div class="card__header">
                <span class="card__title">Score Components</span>
                <span style="font-size:0.78rem;color:var(--text-muted)">Click any component to drill down</span>
              </div>
              <div class="component-scores stagger-children" id="component-list">
                ${renderComponentList(score, biz.isStartup)}
              </div>
            </div>

            <!-- Drill-Down Panel -->
            <div id="drilldown-area"></div>

          </div>
        </div>

        <!-- BOTTOM SECTION: 3 columns -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:var(--space-md);margin-top:var(--space-lg);">

          <!-- Score History -->
          <div class="card">
            <div class="card__header">
              <span class="card__title">Score History</span>
              <span class="trend-indicator trend-indicator--${score.trend === 'improving' ? 'up' : score.trend === 'declining' ? 'down' : 'stable'}">
                ${score.trend === 'improving' ? '↑ Rising' : score.trend === 'declining' ? '↓ Falling' : '→ Stable'}
              </span>
            </div>
            ${createSparkline(biz.scoreHistory, getScoreColor(score.overall))}
            <div style="display:flex;justify-content:space-between;margin-top:8px;">
              <div>
                <div style="font-size:0.7rem;color:var(--text-muted)">Start</div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1rem">${biz.scoreHistory[0].score}</div>
              </div>
              <div style="text-align:right">
                <div style="font-size:0.7rem;color:var(--text-muted)">Current</div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1rem;color:${getScoreColor(score.overall)}">${score.overall}</div>
              </div>
            </div>
          </div>

          <!-- Recent Events -->
          <div class="card">
            <div class="card__header"><span class="card__title">Recent Events</span></div>
            <div class="events-feed">
              ${biz.reputationEvents.slice(0, 4).map(ev => `
                <div class="event-item event-item--${ev.type}">
                  <div class="event-item__icon" role="img" aria-label="${ev.type}">${ev.icon}</div>
                  <div class="event-item__content">
                    <div class="event-item__title">${ev.title}</div>
                    <div class="event-item__meta">
                      <span class="event-item__date">${ev.date}</span>
                      ${ev.impact ? `<span class="event-item__impact" style="color:${ev.impact.startsWith('+') ? 'var(--success)' : ev.impact.startsWith('−') ? 'var(--danger)' : 'var(--text-muted)'}">${ev.impact}</span>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Insights -->
          <div class="card">
            <div class="card__header"><span class="card__title">Insights & Recommendations</span></div>
            <div style="display:flex;flex-direction:column;gap:var(--space-sm);">
              ${score.insights.slice(0, 3).map(ins => `
                <div class="insight-card insight-card--${ins.type}">
                  <div class="insight-card__icon">
                    ${ins.type === 'warning' ? '⚠️' : ins.type === 'positive' ? '✅' : ins.type === 'action' ? '🔴' : 'ℹ️'}
                  </div>
                  <div>
                    <div class="insight-card__title">${ins.title}</div>
                    <div class="insight-card__desc">${ins.desc}</div>
                    ${ins.action ? `<div class="insight-card__action">→ ${ins.action}</div>` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- FINANCIAL DEEP DIVE -->
        <div style="margin-top:var(--space-lg);">
          ${renderFinancialSection(biz)}
        </div>

        <!-- SHIPMENT TRACKING -->
        <div style="margin-top:var(--space-lg);">
          ${renderShipmentSection(biz)}
        </div>

        <!-- CERTIFICATIONS -->
        <div style="margin-top:var(--space-lg);">
          ${renderCertificationSection(biz)}
        </div>

      </div>
    </div>
  `;
}

function renderComponentList(score, isStartup) {
  return Object.entries(COMP_ICONS).map(([key, meta]) => {
    const comp = score.components[key];
    const applicable = comp?.applicable;
    const val = comp?.score ?? 0;
    return `
      <div class="component-score-item ${!applicable ? 'opacity-50' : ''}"
        onclick="showDrilldown('${key}')"
        role="button"
        tabindex="0"
        aria-label="${meta.label}: ${val}/100"
        onkeydown="if(event.key==='Enter') showDrilldown('${key}')">
        <div class="component-score-item__header">
          <div class="component-score-item__name">
            <div class="component-score-item__icon" style="background:${meta.color};color:${meta.text};" aria-hidden="true">${meta.icon}</div>
            <span>${meta.label}</span>
          </div>
          <div style="text-align:right">
            <div class="component-score-item__value" style="color:${applicable ? getScoreColor(val) : 'var(--text-muted)'}">
              ${applicable ? val : '—'}
            </div>
            <div class="component-score-item__weight">${meta.weight}</div>
          </div>
        </div>
        ${applicable ? `
          <div class="progress-bar" role="progressbar" aria-valuenow="${val}" aria-valuemin="0" aria-valuemax="100">
            <div class="progress-bar__fill" style="width:${val}%;background:${meta.text};"></div>
          </div>
        ` : `<div style="font-size:0.75rem;color:var(--text-muted)">Insufficient data${isStartup ? ' — startup' : ''}</div>`}
      </div>
    `;
  }).join('');
}

window.showDrilldown = function(key) {
  const score = state.scores[state.currentBusiness];
  const biz = MOCK_DATA.businesses[state.currentBusiness];
  const comp = score.components[key];
  const meta = COMP_ICONS[key];
  if (!comp?.applicable) return;

  state.activeComponent = key;

  // Highlight selected
  document.querySelectorAll('.component-score-item').forEach((el, i) => {
    const k = Object.keys(COMP_ICONS)[i];
    el.classList.toggle('active', k === key);
  });

  const area = document.getElementById('drilldown-area');
  area.innerHTML = `
    <div class="drilldown-panel">
      <div class="drilldown-panel__header">
        <div class="component-score-item__icon" style="background:${meta.color};color:${meta.text};width:40px;height:40px;font-size:1.2rem;border-radius:10px;display:flex;align-items:center;justify-content:center;" aria-hidden="true">${meta.icon}</div>
        <div style="flex:1">
          <div class="drilldown-panel__title">${comp.label}</div>
          <div style="font-size:0.78rem;color:var(--text-muted)">Weight: ${meta.weight} of overall score</div>
        </div>
        <div class="drilldown-panel__score" style="color:${getScoreColor(comp.score)}">${comp.score}</div>
      </div>

      <!-- Sub-Scores -->
      <div class="section-title">Score Breakdown</div>
      <div class="sub-score-list">
        ${(comp.subScores || []).map(sub => `
          <div class="sub-score-item">
            <div class="sub-score-item__label">${sub.label}</div>
            <div class="sub-score-item__bar">
              <div class="progress-bar" role="progressbar" aria-valuenow="${sub.value}" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar__fill" style="width:${sub.value}%;background:${meta.text};"></div>
              </div>
            </div>
            <div class="sub-score-item__value">${sub.value}</div>
            <div class="sub-score-item__weight">${sub.weight}</div>
          </div>
        `).join('')}
      </div>

      <!-- Key Metrics -->
      ${Object.keys(comp.details || {}).length > 0 ? `
        <div class="section-title" style="margin-top:var(--space-md);">Key Metrics</div>
        <div class="financial-grid">
          ${Object.entries(comp.details).filter(([k,v]) => typeof v !== 'object' && !Array.isArray(v)).slice(0,8).map(([k, v]) => `
            <div class="fin-stat-card">
              <div class="fin-stat-card__label">${k.replace(/([A-Z])/g, ' $1').trim()}</div>
              <div class="fin-stat-card__value">${v}</div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <!-- Certifications detail -->
      ${key === 'certification' && comp.details.certs ? `
        <div class="section-title" style="margin-top:var(--space-md);">Certifications</div>
        <div class="cert-list">
          ${comp.details.certs.map(c => `
            <div class="cert-item">
              <div>
                <div class="cert-item__name">${c.name}</div>
                <div class="cert-item__issuer">Expiry: ${c.expiry}</div>
              </div>
              <span class="${c.status === 'Active' || c.status === 'Renewed' ? 'cert-status-active' : 'cert-status-expired'}">${c.status}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
};

// ─── FINANCIAL SECTION ───────────────────────────────────────────────────────
function renderFinancialSection(biz) {
  const fin = biz.financials;
  if (!fin) return '';

  const latestPnl = fin.pnl?.[fin.pnl.length - 1];
  const bs = fin.balanceSheet;
  const col = fin.collateral;
  const pb = fin.paymentBehaviour;

  // Revenue chart bars
  const maxRev = Math.max(...(fin.pnl?.map(p => p.revenue) || [1]));
  const revBars = fin.pnl?.map(p => ({
    label: p.year.replace('FY',''),
    value: p.revenue,
    profit: p.netProfit,
    height: Math.round((p.revenue / maxRev) * 100),
    profitHeight: Math.round((Math.max(0, p.netProfit) / maxRev) * 100),
  })) || [];

  return `
    <div class="card">
      <div class="card__header">
        <span class="card__title">💰 Financial Deep Dive</span>
        ${biz.isStartup ? '<span class="startup-badge">Startup — Limited History</span>' : ''}
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-md);margin-bottom:var(--space-lg);">

        <!-- P&L Summary -->
        ${latestPnl ? `
          <div style="grid-column:span 2;">
            <div class="section-title">P&L Statement (${latestPnl.year})</div>
            <div class="financial-grid">
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Revenue</div>
                <div class="fin-stat-card__value" style="color:var(--success)">${fmt.crore(latestPnl.revenue)}</div>
                ${fin.pnl.length >= 2 ? `<div class="fin-stat-card__sub">+${Math.round(((latestPnl.revenue - fin.pnl[fin.pnl.length-2].revenue) / fin.pnl[fin.pnl.length-2].revenue) * 100)}% YoY</div>` : ''}
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Gross Profit</div>
                <div class="fin-stat-card__value">${fmt.crore(latestPnl.grossProfit)}</div>
                <div class="fin-stat-card__sub">Margin: ${Math.round((latestPnl.grossProfit/latestPnl.revenue)*100)}%</div>
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">EBITDA</div>
                <div class="fin-stat-card__value">${fmt.crore(latestPnl.ebitda)}</div>
                <div class="fin-stat-card__sub">Margin: ${Math.round((latestPnl.ebitda/latestPnl.revenue)*100)}%</div>
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Net Profit</div>
                <div class="fin-stat-card__value" style="color:${latestPnl.netProfit >= 0 ? 'var(--success)' : 'var(--danger)'}">${fmt.crore(latestPnl.netProfit)}</div>
                <div class="fin-stat-card__sub">Margin: ${Math.round((latestPnl.netProfit/latestPnl.revenue)*100)}%</div>
              </div>
            </div>

            <!-- Revenue Trend Bars -->
            ${revBars.length > 1 ? `
              <div style="margin-top:var(--space-md);">
                <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:8px;text-transform:uppercase;letter-spacing:.08em;">Revenue Trend</div>
                <div style="display:flex;align-items:flex-end;gap:var(--space-sm);height:80px;">
                  ${revBars.map(b => `
                    <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
                      <div style="font-size:0.65rem;color:var(--brand-primary);font-weight:600">${fmt.crore(b.value)}</div>
                      <div style="width:100%;height:${b.height * 0.5}px;min-height:4px;background:linear-gradient(180deg,var(--brand-primary),var(--brand-accent));border-radius:3px 3px 0 0;transition:height .8s ease;"></div>
                      <div style="font-size:0.65rem;color:var(--text-muted)">${b.label}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}

        <!-- Balance Sheet -->
        ${bs ? `
          <div>
            <div class="section-title">Balance Sheet (${bs.asOf})</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${[
                { label: 'Total Assets', value: fmt.crore(bs.totalAssets) },
                { label: 'Current Assets', value: fmt.crore(bs.currentAssets) },
                { label: 'Fixed Assets', value: fmt.crore(bs.fixedAssets) },
                { label: 'Total Liabilities', value: fmt.crore(bs.totalLiabilities) },
                { label: 'Equity', value: fmt.crore(bs.equity) },
                { label: 'Working Capital', value: fmt.crore(bs.workingCapital) },
              ].map(item => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border-subtle);font-size:0.85rem;">
                  <span style="color:var(--text-secondary)">${item.label}</span>
                  <span style="font-weight:600;color:var(--text-primary)">${item.value}</span>
                </div>
              `).join('')}

              <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px;">
                <div class="fin-stat-card" data-tooltip="Current Assets / Current Liabilities">
                  <div class="fin-stat-card__label">Current Ratio</div>
                  <div class="fin-stat-card__value" style="color:${bs.currentRatio >= 2 ? 'var(--success)' : bs.currentRatio >= 1.2 ? 'var(--warning)' : 'var(--danger)'}">${bs.currentRatio?.toFixed(2)}</div>
                </div>
                <div class="fin-stat-card" data-tooltip="Total Debt / Equity">
                  <div class="fin-stat-card__label">Debt / Equity</div>
                  <div class="fin-stat-card__value" style="color:${bs.debtToEquity <= 1 ? 'var(--success)' : bs.debtToEquity <= 2 ? 'var(--warning)' : 'var(--danger)'}">${bs.debtToEquity?.toFixed(2)}</div>
                </div>
                <div class="fin-stat-card" data-tooltip="Net Profit / Equity">
                  <div class="fin-stat-card__label">ROE</div>
                  <div class="fin-stat-card__value" style="color:${bs.returnOnEquity > 0.15 ? 'var(--success)' : bs.returnOnEquity > 0 ? 'var(--warning)' : 'var(--danger)'}">${((bs.returnOnEquity || 0) * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
          </div>
        ` : ''}

        <!-- Collateral -->
        ${col ? `
          <div>
            <div class="section-title">Collateral</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Type</div>
                <div style="font-size:0.85rem;font-weight:500;color:var(--text-primary);margin-top:4px">${col.type}</div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="fin-stat-card">
                  <div class="fin-stat-card__label">Est. Value</div>
                  <div class="fin-stat-card__value">${fmt.crore(col.estimatedValue)}</div>
                </div>
                <div class="fin-stat-card">
                  <div class="fin-stat-card__label">Mortgaged</div>
                  <div class="fin-stat-card__value" style="color:var(--warning)">${fmt.crore(col.mortgaged)}</div>
                </div>
                <div class="fin-stat-card">
                  <div class="fin-stat-card__label">Free Collateral</div>
                  <div class="fin-stat-card__value" style="color:var(--success)">${fmt.crore(col.freeCollateral)}</div>
                </div>
                <div class="fin-stat-card" data-tooltip="Collateral / Outstanding Debt">
                  <div class="fin-stat-card__label">Coverage Ratio</div>
                  <div class="fin-stat-card__value" style="color:${col.collateralCoverage >= 2 ? 'var(--success)' : col.collateralCoverage >= 1.2 ? 'var(--warning)' : 'var(--danger)'}">
                    ${col.collateralCoverage?.toFixed(2)}x
                  </div>
                </div>
              </div>
              <div class="progress-bar" style="height:8px;" role="progressbar" aria-label="Collateral usage: ${Math.round((col.mortgaged/col.estimatedValue)*100)}% mortgaged">
                <div class="progress-bar__fill" style="width:${Math.round((col.mortgaged/col.estimatedValue)*100)}%;background:linear-gradient(90deg,var(--warning),var(--danger));"></div>
              </div>
              <div style="font-size:0.72rem;color:var(--text-muted)">${Math.round((col.mortgaged/col.estimatedValue)*100)}% of collateral is mortgaged</div>
            </div>
          </div>
        ` : ''}

        <!-- Payment Behaviour -->
        ${pb ? `
          <div>
            <div class="section-title">Payment Behaviour</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Total Transactions</div>
                <div class="fin-stat-card__value">${pb.totalTransactions}</div>
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">On-Time Rate</div>
                <div class="fin-stat-card__value" style="color:var(--success)">${Math.round((pb.onTimePayments/pb.totalTransactions)*100)}%</div>
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Avg Delay</div>
                <div class="fin-stat-card__value" style="color:${pb.averageDelayDays <= 3 ? 'var(--success)' : pb.averageDelayDays <= 7 ? 'var(--warning)' : 'var(--danger)'}">${pb.averageDelayDays} days</div>
              </div>
              <div class="fin-stat-card">
                <div class="fin-stat-card__label">Returned Cheques</div>
                <div class="fin-stat-card__value" style="color:${pb.returnedCheques === 0 ? 'var(--success)' : 'var(--danger)'}">${pb.returnedCheques}</div>
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// ─── SHIPMENT SECTION ────────────────────────────────────────────────────────
function renderShipmentSection(biz) {
  const sh = biz.shipments;
  if (!sh) return '';

  const onTimeRate = Math.round((sh.onTime / sh.total) * 100);

  return `
    <div class="card">
      <div class="card__header">
        <span class="card__title">🚚 Shipment Tracking</span>
        <div style="display:flex;gap:var(--space-sm);">
          <span style="font-size:0.8rem;color:var(--text-muted)">${sh.total} total shipments</span>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:var(--space-sm);margin-bottom:var(--space-md);">
        <div class="fin-stat-card">
          <div class="fin-stat-card__label">On-Time Rate</div>
          <div class="fin-stat-card__value" style="color:var(--success)">${onTimeRate}%</div>
          <div class="fin-stat-card__sub">${sh.onTime} of ${sh.total}</div>
        </div>
        <div class="fin-stat-card">
          <div class="fin-stat-card__label">Late Deliveries</div>
          <div class="fin-stat-card__value" style="color:var(--warning)">${sh.late}</div>
          <div class="fin-stat-card__sub">Avg ${sh.averageDelayDays} days late</div>
        </div>
        <div class="fin-stat-card">
          <div class="fin-stat-card__label">Severe Delays</div>
          <div class="fin-stat-card__value" style="color:${sh.severelyLate === 0 ? 'var(--success)' : 'var(--danger)'}">${sh.severelyLate}</div>
          <div class="fin-stat-card__sub">>7 days late</div>
        </div>
        <div class="fin-stat-card">
          <div class="fin-stat-card__label">Cancelled</div>
          <div class="fin-stat-card__value" style="color:${sh.cancelled === 0 ? 'var(--success)' : 'var(--danger)'}">${sh.cancelled}</div>
        </div>
      </div>

      <!-- Monthly shipment bar chart -->
      ${sh.byMonth && sh.byMonth.length > 0 ? `
        <div style="margin-bottom:var(--space-md);">
          <div class="section-title">Monthly Delivery Performance</div>
          <div style="display:flex;align-items:flex-end;gap:6px;height:80px;overflow-x:auto;padding-bottom:4px;">
            ${sh.byMonth.map(m => {
              const rate = m.total > 0 ? m.onTime / m.total : 1;
              const barH = Math.max(8, Math.round(rate * 70));
              const delayH = Math.max(0, Math.round((m.delays / (m.total || 1)) * 70));
              return `
                <div style="flex:1;min-width:28px;display:flex;flex-direction:column;align-items:center;gap:2px;">
                  <div style="font-size:0.6rem;color:var(--text-muted)">${m.onTime}</div>
                  <div style="width:100%;display:flex;flex-direction:column;justify-content:flex-end;height:70px;">
                    ${m.delays > 0 ? `<div style="width:100%;height:${delayH}px;background:rgba(245,158,11,0.6);border-radius:2px 2px 0 0;" title="${m.delays} delays"></div>` : ''}
                    <div style="width:100%;height:${barH}px;background:linear-gradient(180deg,var(--success),rgba(16,185,129,0.7));border-radius:2px 2px 0 0;"></div>
                  </div>
                  <div style="font-size:0.6rem;color:var(--text-muted)">${m.month.slice(0,3)}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div style="display:flex;gap:16px;margin-top:4px;">
            <div style="display:flex;align-items:center;gap:4px;font-size:0.7rem;color:var(--text-muted)"><div style="width:10px;height:10px;background:var(--success);border-radius:2px;"></div>On Time</div>
            <div style="display:flex;align-items:center;gap:4px;font-size:0.7rem;color:var(--text-muted)"><div style="width:10px;height:10px;background:rgba(245,158,11,0.6);border-radius:2px;"></div>Delayed</div>
          </div>
        </div>
      ` : ''}

      <!-- Recent Shipments Table -->
      <div class="section-title">Recent Shipments</div>
      <div style="overflow-x:auto;">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Shipment ID</th>
              <th scope="col">Order</th>
              <th scope="col">Buyer</th>
              <th scope="col">Expected</th>
              <th scope="col">Actual</th>
              <th scope="col">Status</th>
              <th scope="col">Delay</th>
            </tr>
          </thead>
          <tbody>
            ${sh.recentShipments.map(s => `
              <tr>
                <td>${s.id}</td>
                <td>${s.orderId}</td>
                <td>${s.buyer}</td>
                <td>${s.expected}</td>
                <td>${s.actual || '—'}</td>
                <td><span class="status-pill ${s.status === 'On Time' ? 'status-pill--on-time' : s.status === 'Delayed' ? 'status-pill--delayed' : 'status-pill--in-transit'}">${s.status}</span></td>
                <td style="color:${s.delay > 0 ? 'var(--warning)' : 'var(--success)'}">${s.delay > 0 ? `+${s.delay}d` : '✓'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ─── CERTIFICATION SECTION ───────────────────────────────────────────────────
function renderCertificationSection(biz) {
  return `
    <div class="card">
      <div class="card__header">
        <span class="card__title">🏆 Certifications</span>
        <span style="font-size:0.78rem;color:var(--text-muted)">${biz.certifications?.length} certifications</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:var(--space-sm);">
        ${(biz.certifications || []).map(cert => {
          const isActive = cert.status === 'Active' || cert.status === 'Renewed';
          return `
            <div class="cert-item" style="flex-direction:column;align-items:flex-start;gap:6px;padding:var(--space-md);">
              <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
                <div>
                  <div class="cert-item__name">${cert.name}</div>
                  <div class="cert-item__issuer">${cert.issuer}</div>
                </div>
                <span class="${isActive ? 'cert-status-active' : 'cert-status-expired'}">${cert.status}</span>
              </div>
              <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;">
                ${cert.expiry ? `<span class="meta-tag">Expires: ${cert.expiry}</span>` : '<span class="meta-tag">Permanent</span>'}
                ${cert.verified ? '<span class="meta-tag" style="color:var(--success);">✓ Verified</span>' : '<span class="meta-tag" style="color:var(--warning);">Unverified</span>'}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

// ─── BUYER DASHBOARD ─────────────────────────────────────────────────────────
function renderBuyerDashboard() {
  const el = document.getElementById('view-buyer');
  const businesses = MOCK_DATA.businesses;

  el.innerHTML = `
    <div class="dashboard">
      <div class="container">
        <div style="padding-top:var(--space-xl);">
          <h1 style="font-size:1.8rem;margin-bottom:6px">Supplier Discovery</h1>
          <p style="color:var(--text-muted);margin-bottom:var(--space-xl)">Find, evaluate and compare verified textile suppliers in Maharashtra</p>
        </div>

        <!-- Search & Filters -->
        <div class="supplier-search">
          <div class="search-input-group">
            <input type="search" class="search-input" placeholder="Search by business name, product type, city..." aria-label="Search suppliers" id="supplier-search-input">
            <button class="btn btn--primary" aria-label="Search">🔍 Search</button>
          </div>
          <div class="filter-row">
            <label for="filter-score" style="font-size:0.8rem;color:var(--text-muted);">Min Score:</label>
            <select class="filter-select" id="filter-score" aria-label="Minimum score filter">
              <option value="0">Any Score</option>
              <option value="50">50+</option>
              <option value="60">60+</option>
              <option value="70">70+</option>
              <option value="80" selected>80+</option>
              <option value="90">90+ (Exceptional)</option>
            </select>
            <select class="filter-select" aria-label="Industry filter">
              <option>All Textile</option>
              <option>Garment Mfg</option>
              <option>Fabric Mfg</option>
              <option>Technical Textile</option>
            </select>
            <select class="filter-select" aria-label="Location filter">
              <option>All Maharashtra</option>
              <option>Pune</option>
              <option>Nashik</option>
              <option>Ichalkaranji</option>
            </select>
            <select class="filter-select" aria-label="Certification filter">
              <option>Any Certifications</option>
              <option>ISO 9001</option>
              <option>GOTS</option>
              <option>OEKO-TEX</option>
            </select>
            <label style="display:flex;align-items:center;gap:6px;font-size:0.82rem;color:var(--text-secondary);cursor:pointer;">
              <input type="checkbox" aria-label="Exporters only" style="accent-color:var(--brand-primary)"> Exporters only
            </label>
          </div>
        </div>

        <!-- Supplier Cards -->
        <div class="supplier-grid" id="supplier-grid">
          ${businesses.map((biz, i) => {
            const score = state.scores[i];
            const bandClass = getBandClass(score.band.label);
            return `
              <article class="supplier-card supplier-card--${bandClass}"
                onclick="navigate('dashboard'); switchBusiness(${i})"
                style="cursor:pointer;"
                role="button"
                tabindex="0"
                aria-label="View ${biz.tradeName} reputation profile"
                onkeydown="if(event.key==='Enter'){navigate('dashboard');switchBusiness(${i})}">

                <div class="supplier-card__header">
                  <div>
                    <div class="supplier-card__name">${biz.tradeName}</div>
                    <div class="supplier-card__sub">${biz.subIndustry} · ${biz.district}</div>
                    <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px;">
                      ${biz.isStartup ? '<span class="startup-badge" style="font-size:0.7rem;padding:2px 8px;">🌱 Startup</span>' : ''}
                      ${biz.exportStatus ? '<span class="meta-tag" style="color:var(--brand-teal);">🌍 Exporter</span>' : ''}
                      ${biz.certifications?.filter(c=>c.status==='Active').length > 0 ? `<span class="meta-tag">🏆 ${biz.certifications.filter(c=>c.status==='Active').length} certs</span>` : ''}
                    </div>
                  </div>
                  <div style="text-align:center;">
                    ${createScoreRing(score.overall, score.confidence, 'sm', getScoreColor(score.overall))}
                    <div style="font-size:0.7rem;font-weight:700;color:${getScoreColor(score.overall)};margin-top:4px">${score.band.label}</div>
                    <div style="font-size:0.65rem;color:var(--text-muted)">Conf: ${score.confidence}%</div>
                  </div>
                </div>

                <div class="supplier-card__scores">
                  ${['financial','delivery','quality','compliance'].map(k => {
                    const comp = score.components[k];
                    const meta = COMP_ICONS[k];
                    return `
                      <div class="supplier-score-mini">
                        <div class="supplier-score-mini__value" style="color:${comp?.applicable ? getScoreColor(comp.score) : 'var(--text-muted)'}">${comp?.applicable ? comp.score : '—'}</div>
                        <div class="supplier-score-mini__label">${meta.icon} ${meta.label.split(' ')[0]}</div>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div style="margin-top:var(--space-md);padding-top:var(--space-sm);border-top:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
                  <div style="font-size:0.75rem;color:var(--text-muted)">${biz.employeeRange} employees · ${biz.turnoverRange}</div>
                  <div style="font-size:0.75rem;color:var(--brand-primary);font-weight:600">View Profile →</div>
                </div>
              </article>
            `;
          }).join('')}
        </div>

        <!-- Comparison Table -->
        <div class="card" style="margin-top:var(--space-xl);">
          <div class="card__header">
            <span class="card__title">📊 Side-by-Side Comparison</span>
            <span style="font-size:0.78rem;color:var(--text-muted)">All verified suppliers</span>
          </div>
          <div style="overflow-x:auto;">
            <table class="comparison-table" role="table" aria-label="Supplier comparison">
              <thead>
                <tr>
                  <th scope="col">Metric</th>
                  ${businesses.map(b => `<th scope="col">${b.tradeName}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${[
                  { label: 'Overall Score', key: 'overall' },
                  { label: 'Financial & Payment', key: 'financial' },
                  { label: 'Delivery', key: 'delivery' },
                  { label: 'Trade Track Record', key: 'trade' },
                  { label: 'Quality', key: 'quality' },
                  { label: 'Compliance', key: 'compliance' },
                  { label: 'Certifications', key: 'certification' },
                  { label: 'Counterparty', key: 'counterparty' },
                  { label: 'Confidence', key: 'confidence' },
                  { label: 'Percentile', key: 'percentile' },
                ].map(row => `
                  <tr>
                    <td>${row.label}</td>
                    ${businesses.map((b, i) => {
                      const sc = state.scores[i];
                      let val, color;
                      if (row.key === 'overall') { val = sc.overall; color = getScoreColor(val); }
                      else if (row.key === 'confidence') { val = `${sc.confidence}%`; color = 'var(--text-primary)'; }
                      else if (row.key === 'percentile') { val = `${b.benchmarks.percentile}th`; color = 'var(--brand-primary)'; }
                      else {
                        const comp = sc.components[row.key];
                        val = comp?.applicable ? comp.score : '—';
                        color = comp?.applicable ? getScoreColor(comp.score) : 'var(--text-muted)';
                      }
                      return `<td><span class="comparison-score" style="color:${color}">${val}</span></td>`;
                    }).join('')}
                  </tr>
                `).join('')}
                <tr style="border-top:2px solid var(--border-subtle);">
                  <td style="font-weight:600;color:var(--text-primary)">Band</td>
                  ${businesses.map((b, i) => {
                    const sc = state.scores[i];
                    return `<td><span class="score-badge" style="background:${sc.band.hex}20;color:${sc.band.hex};border:1px solid ${sc.band.hex}40;">${sc.band.label}</span></td>`;
                  }).join('')}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  `;
}

// ─── REPUTATION PASSPORT ─────────────────────────────────────────────────────
function renderPassport() {
  const biz = MOCK_DATA.businesses[state.currentBusiness];
  const score = state.scores[state.currentBusiness];
  const el = document.getElementById('view-passport');

  el.innerHTML = `
    <div class="dashboard">
      <div class="container container--narrow">
        <div style="padding-top:var(--space-xl);margin-bottom:var(--space-xl);text-align:center;">
          <h2>Reputation Passport</h2>
          <p style="color:var(--text-muted)">Verified shareable profile for buyers, financiers and partners</p>
          <div style="display:flex;gap:var(--space-sm);justify-content:center;margin-top:var(--space-md);">
            ${MOCK_DATA.businesses.map((b, i) => `
              <button class="tab ${i === state.currentBusiness ? 'active' : ''}" onclick="switchBusiness(${i}); renderView('passport')">
                ${b.tradeName}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="passport">
          <div class="passport__seal">
            <div class="passport__seal-logo">
              <div class="passport__seal-line"></div>
              <span>🔷 REPU GRAPH VERIFIED</span>
              <div class="passport__seal-line"></div>
            </div>
          </div>

          <div style="text-align:center;">
            <div class="passport__biz-name">${biz.tradeName}</div>
            <div style="font-size:0.85rem;color:var(--text-muted)">${biz.legalName}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:var(--space-sm);">
              <span class="meta-tag">${biz.subIndustry}</span>
              <span class="meta-tag">📍 ${biz.district}, ${biz.state}</span>
              ${biz.isStartup ? '<span class="startup-badge">🌱 Startup</span>' : ''}
            </div>
          </div>

          <div class="passport__score-block">
            <div class="passport__score-value" style="color:${getScoreColor(score.overall)}">${score.overall}</div>
            <div style="font-size:1rem;color:var(--text-muted)">/ 100</div>
            <div class="passport__score-band" style="color:${getScoreColor(score.overall)}">${score.band.label}</div>
            <div style="font-size:0.85rem;color:var(--text-secondary);margin-top:8px">Confidence: <strong style="color:var(--success)">${score.confidence}%</strong></div>
          </div>

          <div class="passport__components">
            ${Object.entries(COMP_ICONS).map(([key, meta]) => {
              const comp = score.components[key];
              return `
                <div class="passport__component">
                  <span class="passport__component-label">${meta.icon} ${meta.label}</span>
                  <span class="passport__component-value" style="color:${comp?.applicable ? getScoreColor(comp.score) : 'var(--text-muted)'}">
                    ${comp?.applicable ? comp.score : 'N/A'}
                  </span>
                </div>
              `;
            }).join('')}
          </div>

          <div class="passport__footer">
            <div>
              <div class="passport__footer-stat-label">Verified Sources</div>
              <div class="passport__footer-stat-value">8</div>
            </div>
            <div>
              <div class="passport__footer-stat-label">Verified Events</div>
              <div class="passport__footer-stat-value">${(biz.shipments?.total || 0) + (biz.financials?.paymentBehaviour?.totalTransactions || 0)}</div>
            </div>
            <div>
              <div class="passport__footer-stat-label">Last Updated</div>
              <div class="passport__footer-stat-value">${score.lastUpdated}</div>
            </div>
          </div>

          <div class="passport__verified-stamp">
            ✅ Verified Business — RepuGraph Score ${score.overall}/100
          </div>
        </div>

        <!-- Score History below passport -->
        <div class="card" style="margin-top:var(--space-lg);">
          <div class="card__header"><span class="card__title">Score Timeline</span></div>
          ${createSparkline(biz.scoreHistory, getScoreColor(score.overall))}
          <div style="display:flex;overflow-x:auto;gap:var(--space-sm);margin-top:var(--space-sm);padding-bottom:4px;">
            ${biz.scoreHistory.map(h => `
              <div style="flex-shrink:0;text-align:center;padding:6px 10px;background:var(--bg-glass-light);border-radius:var(--radius-sm);border:1px solid var(--border-subtle);">
                <div style="font-size:0.65rem;color:var(--text-muted)">${h.month}</div>
                <div style="font-family:var(--font-display);font-weight:700;font-size:1rem;color:${getScoreColor(h.score)}">${h.score}</div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>
    </div>
  `;
}

// ─── ADMIN PANEL ─────────────────────────────────────────────────────────────
function renderAdmin() {
  const el = document.getElementById('view-admin');
  const weights = state.scoringWeights;
  const defaultWeights = state.defaultWeights;

  el.innerHTML = `
    <div class="dashboard">
      <div class="container">
        <div style="padding-top:var(--space-xl);">
          <h1 style="font-size:1.8rem;margin-bottom:6px;">⚙️ Admin & Model Governance</h1>
          <p style="color:var(--text-muted);margin-bottom:var(--space-xl)">Configure scoring weights, review model parameters and manage data sources</p>
        </div>

        <!-- Live Status Banner -->
        <div id="admin-status-banner" style="display:none;padding:12px var(--space-md);border-radius:var(--radius-md);margin-bottom:var(--space-md);font-size:0.85rem;font-weight:600;text-align:center;transition:all 0.3s ease;"></div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg);align-items:start;">

          <!-- Weight Editor -->
          <div class="card">
            <div class="card__header">
              <span class="card__title">📐 Scoring Model Weights</span>
              <div style="display:flex;gap:6px;">
                <button class="btn btn--sm btn--ghost" onclick="autoNormalize()" data-tooltip="Scale all weights to sum to 100%">⚖️ Normalize</button>
                <button class="btn btn--sm btn--secondary" onclick="resetWeights()">↺ Reset</button>
              </div>
            </div>

            <!-- Info note -->
            <div style="padding:10px 12px;background:rgba(59,130,246,0.06);border:1px solid rgba(59,130,246,0.15);border-radius:var(--radius-sm);font-size:0.78rem;color:var(--text-secondary);margin-bottom:var(--space-md);line-height:1.5;">
              ⚡ <strong style="color:var(--brand-primary)">Live Mode</strong> — Move any slider to instantly see all scores update in real-time. Weights must total 100%.
            </div>

            <div class="weight-editor" id="weight-editor">
              ${Object.entries(COMP_ICONS).map(([key, meta]) => {
                const currentVal = Math.round((weights[key] || 0) * 100);
                const defaultVal = Math.round((defaultWeights[key] || 0) * 100);
                const isDifferent = currentVal !== defaultVal;
                return `
                <div class="weight-row" style="padding:8px;border-radius:var(--radius-sm);border:1px solid ${isDifferent ? 'rgba(59,130,246,0.25)' : 'transparent'};background:${isDifferent ? 'rgba(59,130,246,0.04)' : 'transparent'};transition:all 0.3s;" id="weight-row-${key}">
                  <div class="weight-label" style="display:flex;align-items:center;gap:6px;">
                    <span style="font-size:1rem;">${meta.icon}</span>
                    <div>
                      <div style="font-size:0.82rem;font-weight:500;color:var(--text-primary);">${meta.label}</div>
                      <div style="font-size:0.68rem;color:var(--text-muted);">Default: ${defaultVal}%</div>
                    </div>
                  </div>
                  <input
                    type="range" class="weight-slider"
                    id="weight-${key}"
                    min="0" max="40" step="1"
                    value="${currentVal}"
                    oninput="updateWeight('${key}', this.value)"
                    aria-label="${meta.label} weight: ${currentVal}%"
                    style="accent-color:${meta.text};"
                  >
                  <div style="display:flex;flex-direction:column;align-items:flex-end;min-width:52px;">
                    <div class="weight-value" id="weight-val-${key}" style="color:${meta.text};">${currentVal}%</div>
                    <div id="weight-diff-${key}" style="font-size:0.68rem;font-weight:600;min-height:14px;">
                      ${isDifferent ? `<span style="color:${currentVal > defaultVal ? 'var(--success)' : 'var(--danger)'}">${currentVal > defaultVal ? '▲' : '▼'}${Math.abs(currentVal - defaultVal)}%</span>` : ''}
                    </div>
                  </div>
                </div>
              `}).join('')}
            </div>

            <div id="weight-total-bar" class="weight-total" style="margin-top:var(--space-md);">
              <div style="display:flex;align-items:center;gap:8px;">
                <span>Total Weight</span>
                <div id="weight-total-indicator" style="width:8px;height:8px;border-radius:50%;background:var(--success);"></div>
              </div>
              <span id="total-weight-value" style="font-family:var(--font-mono);font-size:1rem;">${Math.round(Object.values(weights).reduce((a,b) => a+b, 0) * 100)}%</span>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:var(--space-md);">
              <button class="btn btn--secondary" onclick="resetWeights()" style="width:100%;">
                ↺ Reset to Default
              </button>
              <button class="btn btn--primary" onclick="applyAndGoDashboard()" style="width:100%;" id="apply-btn">
                📊 Apply & View Dashboard
              </button>
            </div>
          </div>

          <!-- Live Score Preview -->
          <div style="display:flex;flex-direction:column;gap:var(--space-md);">

            <!-- Live Score Cards -->
            <div class="card">
              <div class="card__header">
                <span class="card__title">📊 Live Score Preview</span>
                <span id="live-badge" style="font-size:0.68rem;font-weight:700;padding:2px 8px;border-radius:99px;background:rgba(16,185,129,0.1);color:var(--success);border:1px solid rgba(16,185,129,0.2);">LIVE</span>
              </div>
              <div id="admin-score-preview" style="display:flex;flex-direction:column;gap:var(--space-sm);">
                ${MOCK_DATA.businesses.map((biz, i) => {
                  const sc = state.scores[i];
                  const base = state.baselineScores[i];
                  const diff = sc.overall - (base ? base.overall : sc.overall);
                  return `
                    <div style="padding:var(--space-md);background:var(--bg-glass-light);border:1px solid var(--border-subtle);border-radius:var(--radius-md);transition:all 0.3s;" id="preview-card-${i}">
                      <div style="display:flex;align-items:center;gap:var(--space-md);">
                        <div style="flex:1;">
                          <div style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">${biz.isStartup ? '🌱' : '🏭'} ${biz.tradeName}</div>
                          <div style="font-size:0.72rem;color:var(--text-muted);margin-top:1px;">${biz.subIndustry}</div>
                        </div>
                        <div style="text-align:right;">
                          <div style="font-family:var(--font-display);font-size:1.8rem;font-weight:800;color:${getScoreColor(sc.overall)};line-height:1;transition:all 0.4s;" id="preview-score-${i}">${sc.overall}</div>
                          <div style="font-size:0.7rem;color:var(--text-muted);">/ 100</div>
                        </div>
                        <div id="preview-diff-${i}" style="min-width:40px;text-align:center;">
                          ${diff !== 0 ? `<span style="font-size:0.85rem;font-weight:700;color:${diff > 0 ? 'var(--success)' : 'var(--danger)'}">${diff > 0 ? '▲' : '▼'}${Math.abs(diff)}</span>` : '<span style="color:var(--text-muted);font-size:0.75rem;">—</span>'}
                        </div>
                      </div>

                      <!-- Mini component bars -->
                      <div style="margin-top:10px;display:flex;flex-direction:column;gap:4px;" id="preview-bars-${i}">
                        ${Object.entries(COMP_ICONS).map(([k, meta]) => {
                          const comp = sc.components[k];
                          if (!comp?.applicable) return '';
                          return `
                            <div style="display:flex;align-items:center;gap:6px;">
                              <div style="width:70px;font-size:0.65rem;color:var(--text-muted);flex-shrink:0;">${meta.label.split(' ')[0]}</div>
                              <div style="flex:1;height:4px;background:rgba(255,255,255,0.06);border-radius:99px;overflow:hidden;">
                                <div id="bar-${i}-${k}" style="height:100%;width:${comp.score}%;background:${meta.text};border-radius:99px;transition:width 0.5s cubic-bezier(.4,0,.2,1);"></div>
                              </div>
                              <div id="bar-val-${i}-${k}" style="font-family:var(--font-mono);font-size:0.65rem;color:var(--text-primary);min-width:24px;text-align:right;transition:all 0.4s;">${comp.score}</div>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Score Band Reference -->
            <div class="card">
              <div class="card__header"><span class="card__title">🎯 Score Bands</span></div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${[
                  { range: '90–100', band: 'Exceptional', color: 'var(--score-exceptional)' },
                  { range: '80–89', band: 'Strong', color: 'var(--score-strong)' },
                  { range: '70–79', band: 'Good', color: 'var(--score-good)' },
                  { range: '60–69', band: 'Moderate', color: 'var(--score-moderate)' },
                  { range: '50–59', band: 'Watch', color: 'var(--score-watch)' },
                  { range: '0–49', band: 'High Risk', color: 'var(--score-risk)' },
                ].map(b => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:8px var(--space-md);border-radius:var(--radius-sm);background:var(--bg-glass-light);border:1px solid var(--border-subtle);">
                    <span style="font-family:var(--font-mono);font-size:0.85rem;color:var(--text-muted)">${b.range}</span>
                    <span style="font-family:var(--font-display);font-weight:700;color:${b.color};">${b.band}</span>
                  </div>
                `).join('')}
              </div>
            </div>

            <!-- Data Source Status -->
            <div class="card">
              <div class="card__header"><span class="card__title">🔌 Data Source Status</span></div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${[
                  { name: 'GST Portal', status: 'Connected', fresh: '2h ago' },
                  { name: 'Logistics API', status: 'Connected', fresh: '15m ago' },
                  { name: 'Udyam Registry', status: 'Connected', fresh: '1d ago' },
                  { name: 'Account Aggregator', status: 'Pending', fresh: '—' },
                  { name: 'Certification DB', status: 'Connected', fresh: '6h ago' },
                  { name: 'Trade Intelligence', status: 'Error', fresh: '—' },
                ].map(ds => `
                  <div style="display:flex;align-items:center;justify-content:space-between;padding:8px var(--space-md);border-radius:var(--radius-sm);background:var(--bg-glass-light);">
                    <span style="font-size:0.85rem;font-weight:500">${ds.name}</span>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span style="font-size:0.7rem;color:var(--text-muted)">${ds.fresh}</span>
                      <span class="${ds.status === 'Connected' ? 'cert-status-active' : ds.status === 'Error' ? 'cert-status-expired' : 'meta-tag'}">${ds.status}</span>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  `;
}

// ─── ADMIN ACTIONS ────────────────────────────────────────────────────────────

// Debounce helper
let _weightDebounce = null;

window.updateWeight = function(key, rawValue) {
  const value = parseInt(rawValue);
  state.scoringWeights[key] = value / 100;
  state.weightsModified = true;

  // Update the label and diff indicator immediately
  const valEl = document.getElementById(`weight-val-${key}`);
  const diffEl = document.getElementById(`weight-diff-${key}`);
  const rowEl  = document.getElementById(`weight-row-${key}`);
  const defaultVal = Math.round((state.defaultWeights[key] || 0) * 100);
  const diff = value - defaultVal;

  if (valEl) valEl.textContent = `${value}%`;

  if (diffEl) {
    if (diff !== 0) {
      diffEl.innerHTML = `<span style="color:${diff > 0 ? 'var(--success)' : 'var(--danger)'}">${diff > 0 ? '▲' : '▼'}${Math.abs(diff)}%</span>`;
    } else {
      diffEl.innerHTML = '';
    }
  }

  if (rowEl) {
    const isChanged = diff !== 0;
    rowEl.style.borderColor = isChanged ? 'rgba(59,130,246,0.25)' : 'transparent';
    rowEl.style.background   = isChanged ? 'rgba(59,130,246,0.04)' : 'transparent';
  }

  // Update total weight display
  const total = Math.round(Object.values(state.scoringWeights).reduce((a,b) => a+b, 0) * 100);
  const totalEl    = document.getElementById('total-weight-value');
  const barEl      = document.getElementById('weight-total-bar');
  const indicator  = document.getElementById('weight-total-indicator');

  if (totalEl) totalEl.textContent = `${total}%`;

  const isValid = total >= 98 && total <= 102;
  if (barEl)     barEl.classList.toggle('weight-total--error', !isValid);
  if (indicator) indicator.style.background = isValid ? 'var(--success)' : 'var(--danger)';

  // Debounced live score recalculation (80ms)
  clearTimeout(_weightDebounce);
  _weightDebounce = setTimeout(() => {
    if (isValid) liveRecalculateScores();
  }, 80);
};

// Recalculate scores with current weights and update the admin preview live
function liveRecalculateScores() {
  state.scoringEngine = new ScoringEngine(state.scoringWeights);
  state.scores = MOCK_DATA.businesses.map(biz => state.scoringEngine.calculate(biz));

  // Update each business preview card without re-rendering the whole admin view
  MOCK_DATA.businesses.forEach((biz, i) => {
    const sc   = state.scores[i];
    const base = state.baselineScores[i];
    const diff = sc.overall - (base ? base.overall : sc.overall);

    // Big score number
    const scoreEl = document.getElementById(`preview-score-${i}`);
    if (scoreEl) {
      scoreEl.textContent = sc.overall;
      scoreEl.style.color = getScoreColor(sc.overall);
      // Flash animation
      scoreEl.style.transform = 'scale(1.12)';
      setTimeout(() => { scoreEl.style.transform = 'scale(1)'; }, 200);
    }

    // Diff badge
    const diffEl = document.getElementById(`preview-diff-${i}`);
    if (diffEl) {
      if (diff !== 0) {
        diffEl.innerHTML = `<span style="font-size:0.85rem;font-weight:700;color:${diff > 0 ? 'var(--success)' : 'var(--danger)'}">${diff > 0 ? '▲' : '▼'}${Math.abs(diff)}</span>`;
      } else {
        diffEl.innerHTML = '<span style="color:var(--text-muted);font-size:0.75rem;">—</span>';
      }
    }

    // Update every component mini-bar
    Object.keys(COMP_ICONS).forEach(k => {
      const comp = sc.components[k];
      const barEl = document.getElementById(`bar-${i}-${k}`);
      const valEl = document.getElementById(`bar-val-${i}-${k}`);
      if (barEl && comp?.applicable) {
        barEl.style.width = `${comp.score}%`;
      }
      if (valEl && comp?.applicable) {
        valEl.textContent = comp.score;
        valEl.style.color = getScoreColor(comp.score);
      }
    });

    // Flash the card
    const cardEl = document.getElementById(`preview-card-${i}`);
    if (cardEl) {
      cardEl.style.borderColor = 'rgba(59,130,246,0.35)';
      setTimeout(() => { cardEl.style.borderColor = 'var(--border-subtle)'; }, 500);
    }
  });

  // Show status banner
  showAdminBanner('⚡ Scores updated live with new weights', 'var(--brand-primary)', 'rgba(59,130,246,0.08)');
}

function showAdminBanner(msg, color, bg) {
  const banner = document.getElementById('admin-status-banner');
  if (!banner) return;
  banner.textContent = msg;
  banner.style.display = 'block';
  banner.style.background = bg || 'rgba(59,130,246,0.08)';
  banner.style.color = color || 'var(--brand-primary)';
  banner.style.border = `1px solid ${color || 'var(--brand-primary)'}30`;
  clearTimeout(banner._timeout);
  banner._timeout = setTimeout(() => { banner.style.display = 'none'; }, 3000);
}

window.autoNormalize = function() {
  const keys = Object.keys(state.scoringWeights);
  const total = keys.reduce((s, k) => s + (state.scoringWeights[k] || 0), 0);
  if (total === 0) return;
  keys.forEach(k => { state.scoringWeights[k] = state.scoringWeights[k] / total; });
  state.weightsModified = true;
  // Re-render admin to sync slider positions
  renderView('admin');
  showAdminBanner('✅ Weights normalized to 100%', 'var(--success)', 'rgba(16,185,129,0.06)');
};

window.resetWeights = function() {
  state.scoringWeights = { ...state.defaultWeights };
  state.weightsModified = false;
  state.scoringEngine = new ScoringEngine(state.scoringWeights);
  initScores();
  renderView('admin');
  setTimeout(() => showAdminBanner('↺ Weights reset to defaults — scores restored', 'var(--text-secondary)', 'rgba(255,255,255,0.04)'), 50);
};

window.applyAndGoDashboard = function() {
  const total = Math.round(Object.values(state.scoringWeights).reduce((a,b) => a+b, 0) * 100);
  if (total < 98 || total > 102) {
    showAdminBanner(`⚠️ Weights must total 100% — currently ${total}%. Use ⚖️ Normalize.`, 'var(--warning)', 'rgba(245,158,11,0.06)');
    return;
  }
  state.scoringEngine = new ScoringEngine(state.scoringWeights);
  initScores();
  navigate('dashboard');
};

// ─── GLOBAL NAVIGATION ────────────────────────────────────────────────────────
window.navigate = navigate;
window.switchBusiness = function(index) {
  state.currentBusiness = index;
  state.activeComponent = null;
  if (state.currentView === 'dashboard') renderDashboard();
};

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScores();
  initBaselineScores(); // store default-weight baseline for diff display
  navigate('hero');
});

// Expose renderView globally (used by passport switcher)
window.renderView = renderView;
