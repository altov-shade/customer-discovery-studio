/* Customer Discovery Studio: Review evidence -> Rank and investigate -> Discovery brief. All data is simulated.
   Views only. Business logic lives in js/analysis.js and js/data.js. */
(function () {
  const D = window.Data, A = window.Analysis;
  const { num, pct } = A;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const state = {
    step: 'evidence',   // evidence | investigate | brief
    filter: 'all',      // all | try | approval | other
    seg: null,          // small | larger | both
    hid: null,          // H1..H4
    picks: [],          // candidate ids
    copied: false,
    changed: {},        // hypothesis id -> {from, to, dir} after a segment switch
  };
  window.__state = state;

  const STEP_DEFS = [
    { key: 'evidence', n: 1, t: 'Review the evidence', sh: 'Evidence' },
    { key: 'investigate', n: 2, t: 'Choose what to investigate', sh: 'Investigate' },
    { key: 'brief', n: 3, t: 'Discovery brief', sh: 'Brief' },
  ];
  const order = STEP_DEFS.map((s) => s.key);
  const ready = () => !!(state.seg && state.hid && state.picks.length);

  /* ---------- icons (one stroke family) ---------- */
  const I = {
    check: '<path d="M3.5 8.5l3 3 6-7"/>',
    up: '<path d="M8 13V3M4 7l4-4 4 4"/>',
    down: '<path d="M8 3v10M4 9l4 4 4-4"/>',
    alert: '<circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h0"/>',
    gap: '<circle cx="8" cy="8" r="6"/><path d="M5.5 8h5"/>',
    copy: '<rect x="5" y="5" width="8.5" height="8.5" rx="1.5"/><path d="M11 5V3.5A1.5 1.5 0 009.5 2h-6A1.5 1.5 0 002 3.5v6A1.5 1.5 0 003.5 11H5"/>',
    left: '<path d="M10 3L5 8l5 5"/>',
    right: '<path d="M6 3l5 5-5 5"/>',
    reset: '<path d="M2.5 8a5.5 5.5 0 109.6-3.7M12.5 2v3h-3"/>',
    wand: '<path d="M3 13l7-7M9.5 2.5v2M12.5 5.5h2M11.6 3.4l1.4-1.4"/>',
  };
  const icon = (k, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 16 16" aria-hidden="true">${I[k]}</svg>`;

  /* ---------- small helpers ---------- */
  const TIER_ORDER = ['leading', 'emerging', 'conflicted', 'thin', 'against', 'none'];
  const TIER_SHORT = { leading: 'Leading', emerging: 'Emerging', conflicted: 'Mixed', thin: 'Thin', against: 'Against', none: 'No evidence' };
  const tierPill = (st) => `<span class="pill t-${st.tier}">${esc(st.label)}</span>`;
  const segTag = (k) => `<span class="seg-tag ${k}">${esc(D.SEGMENTS[k].label)}</span>`;
  const idTag = (id) => `<span class="id">${esc(id)}</span>`;
  const hypOf = (id) => D.HYPOTHESES.find((h) => h.id === id);

  function ranked(seg) {
    const rows = D.HYPOTHESES.map((h) => ({ h, st: seg ? A.strength(h.id, seg) : null, tk: seg ? A.ticketShare(h.id, seg) : null }));
    if (!seg) return rows;
    return rows.sort((x, y) => (TIER_ORDER.indexOf(x.st.tier) - TIER_ORDER.indexOf(y.st.tier))
      || (y.st.s - x.st.s) || (x.st.a - y.st.a) || (y.tk.share - x.tk.share) || x.h.id.localeCompare(y.h.id));
  }

  /* ---------- top bar ---------- */
  function renderStepper() {
    const cur = order.indexOf(state.step);
    const steps = STEP_DEFS.map((s) => {
      const idx = order.indexOf(s.key);
      const disabled = s.key === 'brief' && !ready();
      return `<button class="step ${idx < cur ? 'done' : ''}" data-go="${s.key}" data-fk="step-${s.key}" ${disabled ? 'disabled title="Choose a segment, a hypothesis and at least one interviewee first"' : ''} ${idx === cur ? 'aria-current="step"' : ''}>
        <span class="n">${idx < cur ? icon('check') : s.n}</span><span class="full">${s.t}</span><span class="short">${s.sh}</span></button>`;
    }).join('');
    const bits = [];
    if (state.seg) bits.push(`<b>${esc(D.SEGMENTS[state.seg].label)}</b>`);
    if (state.hid) bits.push(`<b>${esc(state.hid)} ${esc(hypOf(state.hid).short)}</b>`);
    if (state.picks.length) bits.push(`<b>${state.picks.length} ${state.picks.length === 1 ? 'interviewee' : 'interviewees'}</b>`);
    const path = bits.length ? `<span class="pathline" aria-label="Your choices">${bits.join('<span class="sep">/</span>')}</span>` : '';
    $('#stepper').innerHTML = steps + '<span class="spacer"></span>' + path;
  }

  function actionbar(left, right, hint) {
    return `<div class="actionbar"><div class="shell">${left || ''}${hint ? `<span class="hint">${esc(hint)}</span>` : '<span class="grow"></span>'}${right || ''}</div></div>`;
  }

  /* ---------- step 1: evidence ---------- */
  function funnelChart() {
    const W = 760, H = 290, L = 48, R = 28, T = 34, B = 52;
    const xs = D.STEPS.map((_, i) => L + i * ((W - L - R) / (D.STEPS.length - 1)));
    const y = (p) => T + (1 - p) * (H - T - B);
    const series = [
      { k: 'larger', c: 'var(--seg-larger)', above: true },
      { k: 'small', c: 'var(--seg-small)', above: false },
    ];
    const grid = [0, .25, .5, .75, 1].map((p) => `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" stroke="var(--rule)" ${p === 0 ? '' : 'stroke-dasharray="2 4"'}/>
      <text x="${L - 10}" y="${y(p) + 4}" text-anchor="end" font-size="11" fill="var(--ink-3)">${p * 100}%</text>`).join('');
    const band = `<rect x="${xs[1]}" y="${T - 22}" width="${xs[2] - xs[1]}" height="${H - B - T + 22}" fill="#efeee9"/>
      <text x="${(xs[1] + xs[2]) / 2}" y="${T - 8}" text-anchor="middle" font-size="11.5" font-weight="650" fill="var(--ink-2)">Invite step</text>`;
    const lines = series.map((s) => {
      const f = D.FUNNEL[s.k], pts = f.map((v, i) => [xs[i], y(v / f[0])]);
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const dots = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="${s.c}" stroke-width="2.5"/>
        ${i ? `<text x="${p[0] + (i === pts.length - 1 ? -8 : 0)}" y="${p[1] + (s.above ? -12 : 21)}" text-anchor="${i === pts.length - 1 ? 'end' : 'middle'}" font-size="12.5" font-weight="650" fill="${s.c}">${pct(f[i] / f[0], 0)}</text>` : ''}`).join('');
      return `<path d="${path}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round"/>${dots}`;
    }).join('');
    const labels = D.STEPS.map((st, i) => `<text x="${xs[i]}" y="${H - B + 24}" text-anchor="${i === 0 ? 'start' : i === D.STEPS.length - 1 ? 'end' : 'middle'}" font-size="12.5" font-weight="600" fill="var(--ink)">${esc(st.label)}</text>`).join('');
    return `<svg class="funnel-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Share of sign-ups reaching each step. Small teams: 100%, 50%, 35%, 21%. Larger teams: 100%, 80%, 40%, 28%.">${band}${grid}${lines}${labels}</svg>`;
  }

  function funnelTable() {
    const rows = ['small', 'larger'].map((k) => {
      const f = D.FUNNEL[k], inv = A.inviteStep(k);
      return `<tr><td>${segTag(k)}</td>${f.map((v) => `<td>${num(v)}</td>`).join('')}<td class="hl"><b>${pct(inv.rate, 0)}</b></td></tr>`;
    }).join('');
    return `<div class="table-scroll"><table class="data"><thead><tr><th>Segment</th><th>Sign-ups</th><th>Set up</th><th>Invited</th><th>First run</th><th>Invited after setup</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function lossPanel() {
    const rows = ['larger', 'small'].map((k) => {
      const inv = A.inviteStep(k);
      return `<div class="loss" data-lost="${k}"><div class="loss-top">${segTag(k)}<span class="loss-val" style="color:var(--seg-${k})">${pct(inv.lostRate, 0)}</span></div>
        <div class="loss-meter" aria-hidden="true"><span style="width:${inv.rate * 100}%;background:var(--seg-${k})"></span><span style="flex:1;background:repeating-linear-gradient(135deg,#e4e2db 0 4px,#efeee9 4px 8px)"></span></div>
        <p><b class="num">${num(inv.lost)}</b> of ${num(inv.from)} trials that finished setup never invited anyone.</p></div>`;
    }).join('');
    return `<section class="panel"><div class="panel-head"><div><h2>Lost at the invite step</h2><p>Finished setup but never sent an invitation</p></div></div>
      <div class="loss-list">${rows}</div>
      <div class="note-box"><b>Two different stories.</b> Some people want to try Loomwork before inviting anyone; others need IT approval first. The evidence below does not yet say which matters more, or for whom.</div></section>`;
  }

  function evidencePanel() {
    const f = state.filter;
    const show = (e) => f === 'all' || e.theme === f;
    const base = D.EVIDENCE.filter((e) => e.type !== 'data');
    const count = (k) => base.filter((e) => k === 'all' || e.theme === k).length;
    const iv = base.filter((e) => e.type === 'interview' && show(e));
    const tk = base.filter((e) => e.type === 'ticket' && show(e));
    const tabs = [['all', 'All evidence'], ['try', D.THEMES.try], ['approval', D.THEMES.approval], ['other', D.THEMES.other]]
      .map(([k, l]) => `<button class="tab" data-filter="${k}" data-fk="filter-${k}" aria-pressed="${f === k}">${esc(l)} <span class="c">${count(k)}</span></button>`).join('');
    const quotes = iv.map((e) => `<article class="quote" data-ev="${e.id}">
        <div class="quote-meta">${idTag(e.id)}${segTag(e.seg)}<span class="theme">${esc(D.THEMES[e.theme])}</span></div>
        <blockquote>“${esc(e.text)}”</blockquote>
        <div class="who"><b>${esc(e.who)}</b>, ${esc(e.role)} · Simulated interview</div></article>`).join('');
    const tickets = tk.map((e) => `<tr data-ev="${e.id}"><td>${idTag(e.id)}</td><td>${segTag(e.seg)}</td><td>“${esc(e.text)}”</td><td><span class="theme">${esc(D.THEMES[e.theme])}</span></td></tr>`).join('');
    return `<section class="panel">
      <div class="panel-head ev-toolbar"><div><h2>What customers say</h2><p>Interview excerpts and support tickets about the invite step. Every quote is simulated.</p></div>
        <div class="tabs" role="group" aria-label="Filter evidence by theme">${tabs}</div></div>
      <div class="sub-head">Interview excerpts <span>${iv.length} shown</span></div>
      ${iv.length ? `<div class="quotes">${quotes}</div>` : '<div class="empty-row">No interviews in this theme.</div>'}
      <div class="sub-head">Support tickets <span>${tk.length} shown</span></div>
      ${tk.length ? `<div class="table-scroll"><table class="data tickets"><thead><tr><th>ID</th><th>Segment</th><th>Ticket</th><th>Theme</th></tr></thead><tbody>${tickets}</tbody></table></div>` : '<div class="empty-row">No tickets in this theme.</div>'}
    </section>`;
  }

  function ticketMixPanel() {
    const shades = ['#2d3440', '#5a6371', '#8b93a0', '#c4c9d1'];
    const rows = ['small', 'larger'].map((k) => {
      const t = D.TICKET_THEMES[k], total = t.reduce((s, x) => s + x.count, 0);
      const bar = t.map((x, i) => `<div style="flex:${x.count};background:${shades[i]};${i === 3 ? 'color:var(--ink)' : ''}" title="${esc(x.label)}: ${x.count}">${pct(x.count / total, 0)}</div>`).join('');
      const key = t.map((x, i) => `<div><i style="background:${shades[i]}"></i><span>${esc(x.label)}${x.hyp ? ` <span class="muted">· ${x.hyp}</span>` : ''}</span><b>${x.count}</b></div>`).join('');
      return `<div class="mix-row"><h3>${segTag(k)}<span class="num">${total} tickets</span></h3><div class="mix-bar" role="img" aria-label="${esc(D.SEGMENTS[k].label)} invite tickets by theme">${bar}</div><div class="mix-key">${key}</div></div>`;
    }).join('');
    return `<section class="panel"><div class="panel-head"><div><h2>Invite tickets by theme</h2><p>Last 8 weeks, simulated</p></div></div>
      <div class="panel-body mix-chart">${rows}</div>
      <div class="panel-foot">Only people who chose to write in are counted, so this shows what is loud, not necessarily what is common.</div></section>`;
  }

  function viewEvidence() {
    return `<div class="page-head"><div><h1>${esc(D.QUESTION)}</h1>
      <p>Loomwork asks new trials to invite a teammate right after workspace setup. Start with where people leave, then read what they say.</p></div></div>
      <div class="stack">
        <div class="cols-main">
          <section class="panel"><div class="panel-head"><div><h2>Funnel by team size</h2><p>Share of sign-ups reaching each step, last 8 weeks (simulated, reused from Growth Experiment Studio)</p></div>
            <div class="legend"><span><i style="background:var(--seg-small)"></i>Small (1–10 seats)</span><span><i style="background:var(--seg-larger)"></i>Larger (11–200)</span></div></div>
            <div class="chart-wrap">${funnelChart()}</div>${funnelTable()}
            <div class="panel-foot">Small teams lose more at workspace setup; larger teams lose most at the invite step. This case study focuses on the invite step.</div></section>
          ${lossPanel()}
        </div>
        <div class="cols-main">${evidencePanel()}${ticketMixPanel()}</div>
      </div>
      ${actionbar('', `<button class="btn primary" data-go="investigate" data-fk="next">Rank the hypotheses ${icon('right')}</button>`)}`;
  }

  /* ---------- step 2: investigate ---------- */
  function balance(st) {
    const unit = 100 / 7;
    const seg = (n, c) => n ? `<span class="${c}" style="width:${n * unit}%"></span>` : '';
    return `<div class="balance"><div class="balance-bar" aria-hidden="true">${seg(st.s, 's')}${seg(st.m, 'm')}${seg(st.a, 'a')}<span class="z"></span></div>
      <div class="balance-legend"><span><b>${st.s}</b> for</span><span><b>${st.m}</b> mixed</span><span><b>${st.a}</b> against</span></div></div>`;
  }

  function boardPanel() {
    const rows = ranked(state.seg).map((r, i) => {
      const on = state.hid === r.h.id, ch = state.changed[r.h.id];
      const status = r.st ? tierPill(r.st) : '<span class="muted">—</span>';
      const bal = r.st ? balance(r.st) : '<span class="muted small">Choose a segment</span>';
      const fit = r.tk ? (r.tk.count ? `<div class="fit"><b>${pct(r.tk.share, 0)}</b> <span class="muted">${r.tk.count}/${r.tk.total}</span><div class="bar"><span style="width:${r.tk.share * 100}%"></span></div></div>` : '<div class="fit none">None</div>') : '';
      const chg = ch ? `<span class="chg" title="Changed from ${esc(A.TIERS[ch.from])}">${icon(ch.dir > 0 ? 'up' : 'down')}Was ${esc(TIER_SHORT[ch.from])}</span>` : '';
      const chTitle = ch ? ` (changed from ${A.TIERS[ch.from]})` : '';
      return `<button class="b-row ${ch ? 'changed' : ''}" role="radio" aria-checked="${on}" data-hyp="${r.h.id}" data-row="${r.h.id}" data-fk="hyp-${r.h.id}" aria-label="${esc(`${r.h.id} ${r.h.short}${r.st ? ', ' + r.st.label + chTitle : ''}`)}">
        <span class="b-rank ${r.st ? '' : 'na'}">${r.st ? i + 1 : '–'}</span>
        <span class="b-hyp"><span class="t"><span class="radio"></span>${idTag(r.h.id)}${esc(r.h.short)}</span><span class="s">${esc(r.h.statement)}</span></span>
        <span class="b-status">${status}</span>
        <span class="b-balance">${bal}</span>
        <span class="b-fit">${fit}</span>
        <span class="b-chg">${chg}</span></button>`;
    }).join('');
    const segBtns = ['small', 'larger', 'both'].map((k) => `<button data-seg="${k}" data-fk="seg-${k}" aria-pressed="${state.seg === k}"><span class="full">${esc(D.SEGMENTS[k].label)}</span><span class="short">${esc(D.SEGMENTS[k].label.split(' ')[0])}</span> <small>${esc(D.SEGMENTS[k].desc)}</small></button>`).join('');
    return `<section class="panel board-panel" id="board">
      <div class="board-controls"><div class="segmented" role="group" aria-label="Customer segment">${segBtns}</div>
        <div class="board-title"><h2>Hypothesis board</h2><p>Ranked by the evidence known during discovery, for the selected segment</p></div></div>
      ${state.seg ? '' : `<div class="board-empty">${icon('alert')} Choose a segment to rank the hypotheses. The same hypothesis can lead in one segment and have no support in another.</div>`}
      <div class="board" role="radiogroup" aria-label="Hypotheses">
        <div class="b-row h" aria-hidden="true"><span>Rank</span><span>Hypothesis</span><span>Evidence status</span><span>Evidence balance</span><span>Tickets that fit</span><span>Change</span></div>
        ${rows}</div></section>`;
  }

  function evRow(e, tone) {
    const tag = tone === 'a' ? '<span class="pill t-against plain">Argues against</span>' : tone === 'm' ? '<span class="pill t-conflicted plain">Mixed</span>' : '';
    return `<div class="ev" data-ev="${e.id}"><div class="ev-meta">${idTag(e.id)}<span class="type-tag">${esc(D.TYPES[e.type])}</span>${segTag(e.seg)}${e.followUp ? '<span class="fu-tag">Follow-up evidence</span>' : ''}${tag}</div>“${esc(e.text)}”</div>`;
  }

  function detailPanel() {
    const { seg, hid } = state, h = hypOf(hid);
    const st = A.strength(hid, seg), e = st.evidence, tk = A.ticketShare(hid, seg), gaps = A.gapsFor(hid, seg), fu = A.followUpFor(hid, seg);
    const sup = e.support.map((x) => evRow(x)).join('') || '<div class="ev"><span class="none">Nothing supports this yet.</span></div>';
    const mix = e.against.map((x) => evRow(x, 'a')).concat(e.mixed.map((x) => evRow(x, 'm'))).join('') || '<div class="ev"><span class="none">Nothing contradicts it yet. That is a gap, not a good sign.</span></div>';
    const mis = gaps.map((g) => `<div class="gap-item">${icon('gap')}<span>${esc(g)}</span></div>`).join('');
    return `<section class="panel" id="evpanel" data-tier="${st.tier}">
      <div class="panel-head"><div><h2>${idTag(h.id)} ${esc(h.short)} in ${esc(D.SEGMENTS[seg].lower)}</h2><p>${esc(h.statement)}</p></div>${tierPill(st)}</div>
      <div class="panel-body" style="padding-bottom:14px"><div class="stats-line"><span>Supporting <b data-n="support">${st.s}</b></span><span>Mixed <b data-n="mixed">${st.m}</b></span><span>Against <b data-n="against">${st.a}</b></span>${tk.count ? `<span>Invite tickets that fit <b>${tk.count} of ${tk.total} (${pct(tk.share, 0)})</b></span>` : ''}</div></div>
      <div class="detail" style="border-top:1px solid var(--rule)">
        <div class="d-col sup"><h3>Supports <span>${e.support.length}</span></h3>${sup}</div>
        <div class="d-col mix"><h3>Mixed or against <span>${e.mixed.length + e.against.length}</span></h3>${mix}</div>
        <div class="d-col mis"><h3>Missing <span>${gaps.length}</span></h3>${mis}</div>
      </div>
      ${fu.length ? `<div class="followup" data-followup><h3><span class="fu-tag">Follow-up evidence</span><span>Arrived after discovery, from the Explore-first A/B test. Not counted in the rating.</span></h3>${fu.map((x) => `<div class="ev" data-ev="${x.id}">${idTag(x.id)} ${esc(x.text)}</div>`).join('')}</div>` : ''}
    </section>`;
  }

  function plannerPanels() {
    const { seg, hid, picks } = state;
    const full = picks.length >= A.MAX_PICKS;
    const relCls = { confirm: 'confirm', counter: 'counter', gap: 'gap' };
    const rows = D.CANDIDATES.map((c) => {
      const on = picks.includes(c.id), rel = A.candidateRel(c, hid), dis = full && !on;
      return `<tr class="row ${on ? 'on' : ''} ${rel ? '' : 'off'} ${dis ? 'full' : ''}" data-pick="${c.id}">
        <td><span class="cb-wrap"><input class="cb" type="checkbox" data-pickbox="${c.id}" data-fk="pick-${c.id}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''} aria-label="${esc(`${c.id} ${c.title}`)}"><span class="check">${icon('check')}</span></span></td>
        <td>${idTag(c.id)}</td>
        <td><div class="t">${esc(c.title)}</div><div class="n">${esc(c.note)}</div></td>
        <td>${segTag(c.seg)}</td>
        <td><span class="rel ${rel ? relCls[rel] : 'off'}">${rel ? esc(A.REL_LABEL[rel]) : 'Off topic for ' + esc(hid)}</span></td></tr>`;
    }).join('');
    const cov = A.coverage(picks, hid, seg);
    const okN = cov.checks.filter((c) => c.ok).length;
    const checks = cov.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}" data-check="${c.key}"><span class="mark">${icon(c.ok ? 'check' : 'alert')}</span><span>${esc(c.label)}${!c.ok && c.detail ? `<small>${esc(c.detail)}</small>` : ''}</span></li>`).join('');
    return `<div class="cols-main">
      <section class="panel"><div class="panel-head"><div><h2>Who should we interview next?</h2><p>Choose up to three. A good plan includes someone who could prove the hypothesis wrong.</p></div><span class="pill plain t-none num"><b data-picked>${picks.length}</b>&nbsp;of ${A.MAX_PICKS} chosen</span></div>
        <div class="table-scroll"><table class="data cands"><thead><tr><th></th><th>ID</th><th>Person</th><th>Segment</th><th>Role in this test</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <section class="panel sticky"><div class="panel-head"><div><h2>Is this a fair test?</h2><p>${okN} of ${cov.checks.length} checks pass. Updates as you choose.</p></div></div>
        <div class="panel-body"><div class="meter" aria-hidden="true">${cov.checks.map((c) => `<span class="${c.ok ? 'on' : ''}"></span>`).join('')}</div><ul class="checks">${checks}</ul></div></section></div>`;
  }

  function viewInvestigate() {
    const body = state.seg && state.hid ? detailPanel() + plannerPanels()
      : state.seg ? `<section class="panel"><div class="empty"><b>Select a hypothesis on the board</b>You will see the case for it, the case against it, and what is still missing.</div></section>` : '';
    return `<div class="page-head"><div><h1>Rank the hypotheses, then plan who to interview</h1>
      <p>Switch the segment and watch the board rerank. A hypothesis can lead in one segment and have no support in another.</p></div>
      <div class="example"><button class="btn sm" data-example data-fk="example">${icon('wand')} Load example path</button></div></div>
      <div class="stack">${boardPanel()}${body}</div>
      ${actionbar(`<button class="btn ghost" data-go="evidence" data-fk="back">${icon('left')} Evidence</button>`,
        `<button class="btn primary" data-go="brief" data-fk="next" ${ready() ? '' : 'disabled'}><span class="full">Create discovery brief</span><span class="short">Create brief</span> ${icon('right')}</button>`,
        ready() ? '' : 'Choose a segment, a hypothesis and at least one interviewee.')}`;
  }

  /* ---------- step 3: brief ---------- */
  function viewBrief() {
    if (!ready()) { state.step = 'investigate'; return viewInvestigate(); }
    const sel = { hid: state.hid, seg: state.seg, picks: state.picks };
    const b = A.buildBrief(sel), d = b.decision, st = A.strength(sel.hid, sel.seg);
    const fitCls = { well: 'fit-well', partly: 'fit-partly', weak: 'fit-weak' }[d.fit];
    const secs = b.sections.map((s) => {
      const body = s.body ? `<p>${esc(s.body)}</p>` : '';
      const tag = s.ordered ? 'ol' : 'ul';
      const list = s.list ? `<${tag}>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>` : '';
      const warn = s.warnings && s.warnings.length ? `<div class="doc-warn"><b>Gaps in this interview plan</b><ul>${s.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : '';
      const [head, aside] = s.title.split(' (');
      const title = esc(head) + (aside ? `<span class="h3-aside">(${esc(aside)}</span>` : '');
      return `<div class="doc-sec" data-sec="${s.key}"><h3>${title}${s.chip ? `<br>${tierPill(st)}` : ''}</h3><div>${body}${list}${warn}</div></div>`;
    }).join('');
    const cs = state.picks.map((id) => `${id}`).join(', ');
    return `<div class="page-head"><div><h1>Discovery brief</h1><p>Built from your choices. Copy it into a doc or a message to your team.</p></div></div>
      <div class="brief-layout">
        <article class="panel doc" id="brief"><div class="doc-head"><h2>${esc(b.title)}</h2><p>${esc(b.sim)}</p></div>${secs}</article>
        <aside class="panel sticky">
          <div class="rail-card decision ${fitCls}" data-decision="${d.id}"><h2 class="decision-title">${esc(d.title)}</h2><p class="decision-body">${esc(d.body)}</p><p class="decision-meta">Next research decision · evidence ${tierPill(st)}</p></div>
          <dl class="stub" aria-label="Your path"><div><dt>Segment</dt><dd>${esc(D.SEGMENTS[state.seg].label.split(' ')[0])}</dd></div><div><dt>Hypothesis</dt><dd>${esc(state.hid)}</dd></div><div><dt>Interviews</dt><dd>${esc(cs)}</dd></div></dl>
          <div class="stub-name">${esc(state.hid)} · ${esc(hypOf(state.hid).short)}, ${esc(D.SEGMENTS[state.seg].lower)}</div>
          <div class="perf" aria-hidden="true"></div>
          <div class="rail-card"><button class="btn primary block" data-copy data-fk="copy">${icon('copy')} Copy brief as text</button>
            <div class="copy-status" id="copystatus" role="status">${state.copied ? icon('check') + ' Copied to clipboard' : ''}</div>
            <div style="display:flex;gap:8px;margin-top:10px"><button class="btn sm block" data-go="investigate" data-fk="back">${icon('left')} Adjust</button><button class="btn sm ghost block" data-restart data-fk="restart">${icon('reset')} Start over</button></div></div>
        </aside>
      </div>`;
  }

  /* ---------- render + events ---------- */
  function rowRects() {
    const m = {};
    document.querySelectorAll('[data-row]').forEach((el) => { m[el.dataset.row] = el.getBoundingClientRect().top; });
    return m;
  }

  function render(opts = {}) {
    const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
    const before = opts.flip ? rowRects() : null;
    renderStepper();
    $('#view').innerHTML = state.step === 'evidence' ? viewEvidence() : state.step === 'investigate' ? viewInvestigate() : viewBrief();
    if (active) { const el = document.querySelector(`[data-fk="${active}"]:not(:disabled)`); if (el) el.focus({ preventScroll: true }); }
    if (before && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.querySelectorAll('[data-row]').forEach((el) => {
        const dy = (before[el.dataset.row] ?? el.getBoundingClientRect().top) - el.getBoundingClientRect().top;
        if (!dy) return;
        el.style.transform = `translateY(${dy}px)`;
        requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.add('flip'); el.style.transform = ''; }));
        el.addEventListener('transitionend', () => el.classList.remove('flip'), { once: true });
      });
    }
  }

  function go(step) {
    if (step === 'brief' && !ready()) return;
    state.step = step; state.copied = false; render();
    window.scrollTo({ top: 0 }); $('#view').focus({ preventScroll: true });
  }

  function setSegment(seg) {
    if (seg === state.seg) return;
    const changed = {};
    if (state.seg) {
      D.HYPOTHESES.forEach((h) => {
        const a = A.strength(h.id, state.seg).tier, b = A.strength(h.id, seg).tier;
        if (a !== b) changed[h.id] = { from: a, to: b, dir: TIER_ORDER.indexOf(a) - TIER_ORDER.indexOf(b) };
      });
    }
    state.seg = seg; state.picks = []; state.changed = changed;
    render({ flip: true });
  }

  function copyBrief() {
    const text = A.briefText({ hid: state.hid, seg: state.seg, picks: state.picks });
    const status = (ok) => { const el = $('#copystatus'); if (!el) return; el.className = 'copy-status' + (ok ? '' : ' err'); el.innerHTML = ok ? icon('check') + ' Copied to clipboard' : 'Copy failed. Select the brief text and copy it manually.'; };
    const done = () => { state.copied = true; status(true); };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { status(false); }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  function togglePick(id) {
    const i = state.picks.indexOf(id);
    if (i >= 0) state.picks.splice(i, 1); else if (state.picks.length < A.MAX_PICKS) state.picks.push(id);
    render();
  }

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (t.dataset && t.dataset.pickbox) togglePick(t.dataset.pickbox);
  });

  document.addEventListener('click', (ev) => {
    const tr = ev.target.closest('tr[data-pick]');
    if (tr && !ev.target.closest('input')) {
      const box = tr.querySelector('input'); if (box && box.disabled) return;
      return togglePick(tr.dataset.pick);
    }
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.go) return go(d.go);
    if (d.filter) { state.filter = d.filter; return render(); }
    if (d.seg) return setSegment(d.seg);
    if (d.hyp) { if (state.hid !== d.hyp) state.picks = []; state.hid = d.hyp; delete state.changed[d.hyp]; return render(); }
    if (d.example !== undefined) { state.seg = 'larger'; state.hid = 'H2'; state.picks = ['P3', 'P4', 'P5']; state.changed = {}; return render(); }
    if (d.copy !== undefined) return copyBrief();
    if (d.restart !== undefined) { Object.assign(state, { step: 'evidence', filter: 'all', seg: null, hid: null, picks: [], copied: false, changed: {} }); render(); window.scrollTo({ top: 0 }); }
  });

  render();
})();
