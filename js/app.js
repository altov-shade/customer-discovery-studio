/* Customer Discovery Studio: Review evidence -> Choose what to investigate -> Discovery brief. All data is simulated. */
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
  };
  window.__state = state;

  const STEP_DEFS = [
    { key: 'evidence', n: 1, t: 'Review the evidence', s: 'What are customers telling us?' },
    { key: 'investigate', n: 2, t: 'Choose what to investigate', s: 'Segment, hypothesis, people' },
    { key: 'brief', n: 3, t: 'Create a discovery brief', s: 'Copy it and decide' },
  ];
  const order = STEP_DEFS.map((s) => s.key);
  const ready = () => !!(state.seg && state.hid && state.picks.length);

  const segChip = (k) => `<span class="chip ${k === 'small' ? 'small-c' : k === 'larger' ? 'larger-c' : 'neutral'}">${esc(D.SEGMENTS[k].label)}</span>`;
  const themeChip = (t) => `<span class="chip ${t === 'try' ? 'warn' : t === 'approval' ? 'larger-c' : 'neutral'}">${esc(D.THEMES[t])}</span>`;
  const toneChip = (tone, label) => `<span class="chip ${tone}">${esc(label)}</span>`;

  /* ---------- stepper ---------- */
  function renderStepper() {
    $('#stepper').innerHTML = STEP_DEFS.map((s) => {
      const idx = order.indexOf(s.key), cur = order.indexOf(state.step);
      const disabled = s.key === 'brief' && !ready();
      const cls = ['step', s.key === state.step ? 'current' : '', idx < cur ? 'done' : ''].join(' ');
      return `<button class="${cls}" data-go="${s.key}" data-fk="step-${s.key}" ${disabled ? 'disabled title="Choose a segment, a hypothesis and at least one person to interview first"' : ''} ${s.key === state.step ? 'aria-current="step"' : ''}>
        <span class="dot">${idx < cur ? '✓' : s.n}</span>
        <span><span class="t">${s.t}</span><br><span class="s">${s.s}</span></span></button>`;
    }).join('');
  }

  /* ---------- step 1: evidence ---------- */
  function funnelHtml() {
    const rows = D.STEPS.map((st, i) => {
      const bars = ['small', 'larger'].map((k) => {
        const f = D.FUNNEL[k];
        return `<div class="f-bar-wrap compare"><div class="f-track"><div class="f-bar ${k}" style="width:${(f[i] / f[0]) * 100}%">${pct(f[i] / f[0], 0)}</div></div>
          <div class="f-count"><b class="num">${num(f[i])}</b></div></div>`;
      }).join('');
      let html = `<div class="f-row ${i === 2 ? 'hl' : ''}"><div class="f-label">${st.label}<small>${st.hint}</small></div><div class="f-bars">${bars}</div></div>`;
      if (i < D.STEPS.length - 1) {
        const chips = ['small', 'larger'].map((k) => {
          const f = D.FUNNEL[k], r = f[i + 1] / f[i];
          const key = i === 1;
          return `<span class="chip ${key ? 'big' : k === 'small' ? 'small-c' : 'larger-c'}" ${key ? 'data-invite-chip="' + k + '"' : ''}>${k === 'small' ? 'Small' : 'Larger'}: ${pct(r, 0)} continue</span>`;
        }).join('');
        html += `<div class="f-conn"><span></span><div>${chips}</div></div>`;
      }
      return html;
    }).join('');
    return `<div class="funnel">${rows}</div>`;
  }

  function evidenceHtml() {
    const f = state.filter;
    const show = (e) => f === 'all' || e.theme === f;
    const iv = D.EVIDENCE.filter((e) => e.type === 'interview' && show(e));
    const tk = D.EVIDENCE.filter((e) => e.type === 'ticket' && show(e));
    const filters = [['all', 'All evidence'], ['try', D.THEMES.try], ['approval', D.THEMES.approval], ['other', D.THEMES.other]]
      .map(([k, l]) => `<button class="filter" data-filter="${k}" data-fk="filter-${k}" aria-pressed="${f === k}">${esc(l)}</button>`).join('');
    const quotes = iv.map((e) => `<article class="quote" data-ev="${e.id}">
      <div class="quote-top"><span class="id">${e.id} · Interview</span><span class="sim-tag">Simulated</span></div>
      <p>“${esc(e.text)}”</p>
      <div class="tags">${segChip(e.seg)}${themeChip(e.theme)}</div>
      <footer><b>${esc(e.who)}</b>, ${esc(e.role)}</footer></article>`).join('');
    const tickets = tk.map((e) => `<div class="ticket" data-ev="${e.id}"><span class="id">${e.id}</span>${segChip(e.seg)}<span>“${esc(e.text)}”</span></div>`).join('');
    const tbars = ['small', 'larger'].map((k) => {
      const total = D.TICKET_THEMES[k].reduce((s, t) => s + t.count, 0);
      return `<div><h4 class="sub">${esc(D.SEGMENTS[k].label)}: ${total} invite tickets, last 8 weeks</h4><div class="bars">${D.TICKET_THEMES[k].map((t) =>
        `<div class="bar-row"><div>${esc(t.label)}<div class="track"><div class="fill ${k}" style="width:${(t.count / total) * 100}%"></div></div></div><div class="v">${t.count} · ${pct(t.count / total, 0)}</div></div>`).join('')}</div></div>`;
    }).join('');
    return `<section class="card section-gap">
      <div class="card-head"><div><h2>What customers say</h2><p class="muted small">Interview excerpts and support tickets about the invite step. Every quote is simulated.</p></div>
      <div class="chips" role="group" aria-label="Filter evidence">${filters}</div></div>
      <h4 class="sub">Interview excerpts <span class="muted">(${iv.length})</span></h4>
      <div class="quotes">${quotes || '<p class="muted">No interviews in this group.</p>'}</div>
      <h4 class="sub" style="margin-top:24px">Support tickets <span class="muted">(${tk.length})</span></h4>
      <div class="tickets">${tickets || '<p class="muted">No tickets in this group.</p>'}</div>
      <div class="two-col section-gap">${tbars}</div>
      <p class="note">Ticket counts only include people who chose to write in, so they show what is loud, not necessarily what is common.</p>
    </section>`;
  }

  function viewEvidence() {
    const s = A.inviteStep('small'), l = A.inviteStep('larger');
    return `<div class="intro"><div class="eyebrow">Step 1 of 3 · Review the evidence</div>
      <h1>${esc(D.QUESTION)}</h1>
      <p class="lede">Loomwork asks new trials to invite a teammate right after workspace setup. Start with where people leave, then read what they say.</p></div>
      <div class="grid-2">
        <section class="card"><div class="card-head"><div><h2>Funnel by team size</h2><p class="muted small">Share of sign-ups reaching each step, last 8 weeks (simulated, reused from Growth Experiment Studio).</p></div>
          <div class="legend"><span><i style="background:var(--small)"></i>Small (1–10)</span><span><i style="background:var(--larger)"></i>Larger (11–200)</span></div></div>
          ${funnelHtml()}
          <p class="note">Small teams lose more at workspace setup; larger teams lose most at the invite step. This case study focuses on the invite step.</p></section>
        <section class="card insight"><h2>The invite step</h2>
          <div class="row"><div class="big-num num" data-lost="larger">${pct(l.lostRate, 0)}</div><p class="muted small">of larger-team trials that finished setup never invited anyone (${num(l.lost)} of ${num(l.from)}).</p></div>
          <div class="row"><div class="big-num num" style="color:var(--small)" data-lost="small">${pct(s.lostRate, 0)}</div><p class="muted small">of small-team trials that finished setup never invited anyone (${num(s.lost)} of ${num(s.from)}).</p></div>
          <div class="callout"><b>Two different stories.</b> Some people want to try Loomwork before inviting anyone. Others need IT approval first. The evidence below does not yet say which matters more, or for whom.</div></section>
      </div>
      ${evidenceHtml()}
      <div class="actions"><button class="btn primary" data-go="investigate" data-fk="next">Choose what to investigate →</button></div>`;
  }

  /* ---------- step 2: investigate ---------- */
  function evItem(e, label) {
    return `<div class="ev-item" data-ev="${e.id}"><div class="meta"><b>${e.id}</b> ${esc(D.TYPES[e.type])} ${e.followUp ? toneChip('good', 'Follow-up evidence') : ''}${segChip(e.seg)}${label ? toneChip(label.tone, label.text) : ''}</div>“${esc(e.text)}”</div>`;
  }

  function evidencePanel() {
    const { seg, hid } = state, h = D.HYPOTHESES.find((x) => x.id === hid);
    const st = A.strength(hid, seg), e = st.evidence, tk = A.ticketShare(hid, seg), gaps = A.gapsFor(hid, seg);
    const sup = e.support.map((x) => evItem(x)).join('') || '<div class="ev-item"><span class="none">Nothing supports this yet.</span></div>';
    const mix = e.against.map((x) => evItem(x, { tone: 'bad', text: 'Argues against' })).concat(e.mixed.map((x) => evItem(x, { tone: 'warn', text: 'Mixed' }))).join('') || '<div class="ev-item"><span class="none">Nothing contradicts it yet. That is a gap, not a good sign.</span></div>';
    const fu = A.followUpFor(hid, seg);
    const fuHtml = fu.length ? `<div class="followup" data-followup><h4>Follow-up evidence <span class="muted">· arrived after discovery, not counted in the rating</span></h4>${fu.map((x) => evItem(x)).join('')}</div>` : '';
    const mis = gaps.map((g) => `<div class="ev-item"><div>${esc(g)}</div></div>`).join('');
    return `<section class="card section-gap" id="evpanel" data-tier="${st.tier}">
      <div class="card-head"><div><h2>Evidence for “${esc(h.short)}” in ${esc(D.SEGMENTS[seg].lower)}</h2>
        <p class="muted small">${esc(h.statement)}</p></div>${toneChip(st.tone, st.label)}</div>
      <div class="stat-line"><span>Supporting items</span><b data-n="support">${st.s}</b></div>
      <div class="stat-line"><span>Mixed items</span><b data-n="mixed">${st.m}</b></div>
      <div class="stat-line"><span>Items arguing against</span><b data-n="against">${st.a}</b></div>
      ${tk.count ? `<div class="stat-line"><span>Invite tickets that fit (simulated)</span><b>${tk.count} of ${tk.total} (${pct(tk.share, 0)})</b></div>` : ''}
      <div class="ev-cols">
        <div class="ev-col sup"><h4>Supports <span>${e.support.length}</span></h4>${sup}</div>
        <div class="ev-col mix"><h4>Mixed or against <span>${e.mixed.length + e.against.length}</span></h4>${mix}</div>
        <div class="ev-col mis"><h4>Missing <span>${gaps.length}</span></h4>${mis}</div>
      </div>${fuHtml}</section>`;
  }

  function candidatesPanel() {
    const { seg, hid, picks } = state;
    const full = picks.length >= A.MAX_PICKS;
    const cards = D.CANDIDATES.map((c) => {
      const on = picks.includes(c.id), rel = A.candidateRel(c, hid);
      return `<button class="cand" data-pick="${c.id}" data-fk="pick-${c.id}" aria-pressed="${on}" ${full && !on ? 'disabled' : ''}>
        <div class="row"><b class="id">${c.id}</b>${segChip(c.seg)}${rel ? toneChip(rel === 'counter' ? 'warn' : rel === 'gap' ? 'good' : 'neutral', A.REL_LABEL[rel]) : toneChip('neutral', 'Off topic for this hypothesis')}</div>
        <div class="t">${esc(c.title)}</div><div class="n">${esc(c.note)}</div></button>`;
    }).join('');
    const cov = A.coverage(picks, hid, seg);
    const checks = cov.checks.map((c) => `<li class="${c.ok ? 'ok' : 'no'}" data-check="${c.key}"><span class="mark">${c.ok ? '✓' : '!'}</span><span>${esc(c.label)}${!c.ok && c.detail ? `<small>${esc(c.detail)}</small>` : ''}</span></li>`).join('');
    return `<div class="grid-2 section-gap">
      <section class="card"><h2>Who should we interview next?</h2><p class="muted small" style="margin:4px 0 14px">Choose up to three. A good plan includes someone who could prove the hypothesis wrong. <b data-picked>${picks.length}</b> of ${A.MAX_PICKS} chosen.</p>
        <div class="cand-grid">${cards}</div></section>
      <section class="card sticky"><h2>Does this plan test the hypothesis fairly?</h2><p class="muted small" style="margin:4px 0 14px">Checks update as you choose.</p><ul class="checks">${checks}</ul></section></div>`;
  }

  function viewInvestigate() {
    const segBtns = ['small', 'larger', 'both'].map((k) => `<button data-seg="${k}" data-fk="seg-${k}" aria-pressed="${state.seg === k}">${esc(D.SEGMENTS[k].label)} <span class="muted small">${esc(D.SEGMENTS[k].desc)}</span></button>`).join('');
    const hyps = D.HYPOTHESES.map((h) => {
      const st = state.seg ? A.strength(h.id, state.seg) : null;
      return `<button class="choice compact" data-hyp="${h.id}" data-fk="hyp-${h.id}" aria-pressed="${state.hid === h.id}">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="letter">${h.id.slice(1)}</span>${st ? toneChip(st.tone, st.label) : ''}</div>
        <h3>${esc(h.short)}</h3><p class="hyp">${esc(h.statement)}</p></button>`;
    }).join('');
    const pre = !state.seg || !state.hid
      ? `<div class="empty">Choose a segment and a hypothesis to see which evidence supports it, where it is mixed, and what is missing.</div>` : evidencePanel() + candidatesPanel();
    return `<div class="intro"><div class="eyebrow">Step 2 of 3 · Choose what to investigate</div>
      <h1>Pick a segment and a hypothesis</h1>
      <p class="lede">The same hypothesis can be strong in one segment and unsupported in another. Switch the segment and watch the evidence change.</p></div>
      <div class="example-bar"><span><b>Short on time?</b> Load an example: larger teams, “approval blocks invites”, and a fair set of interviewees.</span><button class="btn sm" data-example data-fk="example">Load example path</button></div>
      <section class="card"><div class="card-head"><h2>1. Customer segment</h2><div class="seg" role="group" aria-label="Customer segment">${segBtns}</div></div>
        <h2 class="step-title" style="margin-top:6px">2. Hypothesis</h2>
        <p class="muted small" style="margin-bottom:12px">Tags show how strong the evidence known during discovery is for the selected segment.</p>
        <div class="hyp-grid">${hyps}</div></section>
      ${pre}
      <div class="actions"><button class="btn" data-go="evidence" data-fk="back">← Back to evidence</button>
        <button class="btn primary" data-go="brief" data-fk="next" ${ready() ? '' : 'disabled'}>Create the discovery brief →</button>
        ${ready() ? '' : '<span class="hint">Choose a segment, a hypothesis and at least one person to interview.</span>'}</div>`;
  }

  /* ---------- step 3: brief ---------- */
  function viewBrief() {
    if (!ready()) { state.step = 'investigate'; return viewInvestigate(); }
    const sel = { hid: state.hid, seg: state.seg, picks: state.picks };
    const b = A.buildBrief(sel), d = b.decision;
    const fitCls = { well: 'fit-well', partly: 'fit-partly', weak: 'fit-weak' }[d.fit];
    const secs = b.sections.map((s) => {
      const body = s.body ? `<p>${esc(s.body)}</p>` : '';
      const tag = s.ordered ? 'ol' : 'ul';
      const list = s.list ? `<${tag}>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</${tag}>` : '';
      const warn = s.warnings && s.warnings.length ? `<div class="brief-warn"><b>Gaps in this interview plan</b><ul>${s.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul></div>` : '';
      return `<div class="brief-sec" data-sec="${s.key}"><h4>${esc(s.title)}${s.chip ? toneChip(A.strength(sel.hid, sel.seg).tone, s.chip) : ''}</h4>${body}${list}${warn}</div>`;
    }).join('');
    return `<div class="intro"><div class="eyebrow">Step 3 of 3 · Create a discovery brief</div>
      <h1>Your discovery brief</h1>
      <p class="lede">Built from your choices. Copy it into a doc or a message to your team.</p></div>
      <section class="card decision ${fitCls}" data-decision="${d.id}"><div class="eyebrow">Next research decision</div><h2>${esc(d.title)}</h2><p>${esc(d.body)}</p></section>
      <section class="card brief section-gap" id="brief">
        <div class="card-head"><div><div class="meta"><span class="sim-tag">Simulated customer data</span></div><h2>${esc(b.title)}</h2><p class="muted small">${esc(b.sim)}</p></div>
          <div style="display:flex;gap:12px;align-items:center"><span class="copy-status" id="copystatus" role="status">${state.copied ? 'Copied to clipboard' : ''}</span><button class="btn primary" data-copy data-fk="copy">Copy brief</button></div></div>
        ${secs}</section>
      <div class="actions"><button class="btn" data-go="investigate" data-fk="back">← Adjust choices</button>
        <button class="btn" data-restart data-fk="restart">Start over</button></div>`;
  }

  /* ---------- render + events ---------- */
  function render() {
    const active = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.fk : null;
    renderStepper();
    $('#view').innerHTML = state.step === 'evidence' ? viewEvidence() : state.step === 'investigate' ? viewInvestigate() : viewBrief();
    if (active) { const el = document.querySelector(`[data-fk="${active}"]:not(:disabled)`); if (el) el.focus({ preventScroll: true }); }
  }

  function go(step) {
    if (step === 'brief' && !ready()) return;
    state.step = step; state.copied = false; render();
    window.scrollTo({ top: 0 }); $('#view').focus({ preventScroll: true });
  }

  function copyBrief() {
    const text = A.briefText({ hid: state.hid, seg: state.seg, picks: state.picks });
    const done = () => { state.copied = true; const el = $('#copystatus'); if (el) el.textContent = 'Copied to clipboard'; };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { const el = $('#copystatus'); if (el) el.textContent = 'Copy failed. Select the brief text manually.'; }
      ta.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  document.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t || t.disabled) return;
    const d = t.dataset;
    if (d.go) return go(d.go);
    if (d.filter) { state.filter = d.filter; return render(); }
    if (d.seg) { state.seg = d.seg; state.picks = []; return render(); }
    if (d.hyp) { state.hid = d.hyp; state.picks = []; return render(); }
    if (d.pick) {
      const i = state.picks.indexOf(d.pick);
      if (i >= 0) state.picks.splice(i, 1); else if (state.picks.length < A.MAX_PICKS) state.picks.push(d.pick);
      return render();
    }
    if (d.example !== undefined) { state.seg = 'larger'; state.hid = 'H2'; state.picks = ['P3', 'P4', 'P5']; return render(); }
    if (d.copy !== undefined) return copyBrief();
    if (d.restart !== undefined) { Object.assign(state, { step: 'evidence', filter: 'all', seg: null, hid: null, picks: [], copied: false }); render(); window.scrollTo({ top: 0 }); }
  });

  render();
})();
