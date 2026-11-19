/* Evidence tallies, interview coverage and the discovery brief. Works in Node and the browser. */
(function (root) {
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.Data;

  const num = (n) => Math.round(n).toLocaleString('en-US');
  const pct = (r, d = 1) => (r * 100).toFixed(d) + '%';
  const hyp = (id) => D.HYPOTHESES.find((h) => h.id === id);
  const segLower = (k) => D.SEGMENTS[k].lower;

  /* ----- funnel ----- */
  function inviteStep(seg) {
    const keys = seg === 'both' ? ['small', 'larger'] : [seg];
    const from = keys.reduce((s, k) => s + D.FUNNEL[k][1], 0);
    const to = keys.reduce((s, k) => s + D.FUNNEL[k][2], 0);
    return { from, to, lost: from - to, rate: to / from, lostRate: 1 - to / from };
  }

  /* ----- evidence ----- */
  function inSeg(item, seg) { return seg === 'both' || item.seg === seg; }

  function evidenceFor(hid, seg) {
    const out = { support: [], mixed: [], against: [] };
    D.EVIDENCE.forEach((e) => {
      if (e.followUp || !inSeg(e, seg) || !e.bears[hid]) return;
      out[{ s: 'support', m: 'mixed', a: 'against' }[e.bears[hid]]].push(e);
    });
    return out;
  }

  // Evidence that arrived after discovery (the Explore-first A/B test). Never counted in the tiers.
  function followUpFor(hid, seg) {
    return D.EVIDENCE.filter((e) => e.followUp && inSeg(e, seg) && e.bears[hid]);
  }

  function ticketShare(hid, seg) {
    const keys = seg === 'both' ? ['small', 'larger'] : [seg];
    let count = 0, total = 0;
    keys.forEach((k) => D.TICKET_THEMES[k].forEach((t) => { total += t.count; if (t.hyp === hid) count += t.count; }));
    return { count, total, share: total ? count / total : 0 };
  }

  const TIERS = {
    none: 'No evidence yet',
    against: 'Evidence points the other way',
    thin: 'Thin evidence',
    emerging: 'Emerging',
    conflicted: 'Mixed evidence',
    leading: 'Leading explanation',
  };
  const TIER_TONE = { none: 'neutral', against: 'bad', thin: 'warn', emerging: 'warn', conflicted: 'warn', leading: 'good' };

  function strength(hid, seg) {
    const e = evidenceFor(hid, seg);
    const s = e.support.length, a = e.against.length, m = e.mixed.length;
    let tier;
    if (s === 0 && a === 0 && m === 0) tier = 'none';
    else if (s === 0 && a > 0) tier = 'against';
    else if (s === 0) tier = 'thin';
    else if (s >= 3 && a * 3 <= s) tier = 'leading';
    else if (a > 0) tier = 'conflicted';
    else if (s >= 2) tier = 'emerging';
    else tier = 'thin';
    return { tier, label: TIERS[tier], tone: TIER_TONE[tier], s, a, m, evidence: e };
  }

  function gapsFor(hid, seg) {
    const h = hyp(hid), e = evidenceFor(hid, seg), gaps = [];
    const all = e.support.concat(e.mixed, e.against);
    if (!all.length) gaps.push(`No evidence yet from ${segLower(seg)}.`);
    if (seg === 'both') {
      ['small', 'larger'].forEach((k) => {
        if (all.length && !all.some((x) => x.seg === k)) gaps.push(`Nothing yet from ${segLower(k)}; all evidence comes from the other segment.`);
      });
    }
    if (e.support.length && !e.support.concat(e.mixed).some((x) => x.type === 'interview'))
      gaps.push('No interview explains the why. The evidence is tickets or data only.');
    if (e.support.length && !e.against.length)
      gaps.push('No counter-case yet. Nobody has told us this is not a problem.');
    if (e.support.length && !e.support.some((x) => x.type === 'ticket') && ticketShare(hid, seg).count === 0)
      gaps.push('No support tickets raise this, so we cannot tell how common it is.');
    return gaps.concat(h.gaps);
  }

  /* ----- interview selection ----- */
  const MAX_PICKS = 3;
  const REL_LABEL = { confirm: 'Likely to support', counter: 'Could disprove it', gap: 'Fills a missing perspective' };

  function candidateRel(c, hid) { return c.rel[hid] || null; }

  function coverage(picks, hid, seg) {
    const cs = picks.map((id) => D.CANDIDATES.find((c) => c.id === id)).filter(Boolean);
    const checks = [];
    const off = cs.filter((c) => !candidateRel(c, hid));
    const wrongSeg = cs.filter((c) => seg !== 'both' && c.seg !== seg);
    const hasGapCandidate = D.CANDIDATES.some((c) => candidateRel(c, hid) === 'gap' && (seg === 'both' || c.seg === seg));
    checks.push({ key: 'topic', ok: cs.length > 0 && !off.length,
      label: 'Everyone can speak to this hypothesis',
      detail: off.length ? `Off topic: ${off.map((c) => c.title.toLowerCase()).join('; ')}.` : (cs.length ? '' : 'Choose up to three people.') });
    checks.push({ key: 'segment', ok: cs.length > 0 && !wrongSeg.length,
      label: `Everyone is from the chosen segment (${segLower(seg)})`,
      detail: wrongSeg.length ? `Other segment: ${wrongSeg.map((c) => c.id).join(', ')}.` : '' });
    checks.push({ key: 'counter', ok: cs.some((c) => candidateRel(c, hid) === 'counter'),
      label: 'At least one person who could disprove it',
      detail: 'Without a counter-case, the interviews can only confirm what we already believe.' });
    if (hasGapCandidate) {
      checks.push({ key: 'gap', ok: cs.some((c) => candidateRel(c, hid) === 'gap'),
        label: 'Fills a perspective we have not heard',
        detail: 'See the “missing” list: this hypothesis has a voice that is absent from the evidence.' });
    }
    return { picks: cs, checks, solid: cs.length > 0 && checks.every((c) => c.ok) };
  }

  /* ----- next research decision ----- */
  function nextDecision(hid, seg, picks) {
    const h = hyp(hid), st = strength(hid, seg), n = picks.length;
    const who = `${n} ${n === 1 ? 'person' : 'people'}`;
    const cov = coverage(picks, hid, seg);
    const noCounter = !cov.checks.find((c) => c.key === 'counter').ok;
    const by = {
      none: { id: 'check', fit: 'weak', title: 'Hold. Check that the problem exists before researching it',
        body: `We have no evidence for this in ${segLower(seg)}, so do not spend interview slots yet. Run the quick check first: ${h.quickCheck} Revisit if it shows a signal.` },
      against: { id: 'deprioritise', fit: 'weak', title: `Deprioritise this in ${segLower(seg)}`,
        body: `The evidence mostly points the other way. Use ${who} only to understand the counter-cases, and move interview time to a stronger hypothesis.` },
      thin: { id: 'quick-check', fit: 'partly', title: 'Run a quick data check, then interview',
        body: `The evidence is thin. First: ${h.quickCheck} If it shows a signal, interview ${who} to learn why. Do not design an experiment yet.` },
      emerging: { id: 'interview', fit: 'partly', title: 'Interview to explain the pattern',
        body: `A pattern is emerging but nobody has challenged it. Interview ${who}, then decide whether it deserves a test.` },
      conflicted: { id: 'resolve', fit: 'partly', title: 'Interview to resolve the conflict before any test',
        body: `The evidence disagrees with itself. Interview ${who} to learn why some people behave differently, and decide on a test only after that.` },
      leading: { id: 'validate', fit: 'well', title: 'Interview to size and shape, then design a test',
        body: `This is the leading explanation. Interview ${who} to confirm the mechanism and the size of the problem. If it holds, design a test next.` },
    };
    const d = Object.assign({ tier: st.tier }, by[st.tier]);
    if (noCounter && n > 0 && st.tier !== 'none' && st.tier !== 'against')
      d.body += ' Add at least one person who could prove this wrong, or the research will only confirm what we already believe.';
    return d;
  }

  /* ----- brief ----- */
  function evLine(e) {
    return `${e.id} (${D.TYPES[e.type].toLowerCase()}, ${D.SEGMENTS[e.seg].lower}): “${e.text}”`;
  }

  function buildBrief(sel) {
    const { hid, seg, picks } = sel;
    const h = hyp(hid), st = strength(hid, seg), inv = inviteStep(seg);
    const cov = coverage(picks, hid, seg), dec = nextDecision(hid, seg, picks);
    const tk = ticketShare(hid, seg);
    const e = st.evidence;
    const supporting = e.support.map(evLine);
    if (tk.count) supporting.push(`Ticket volume (simulated, last 8 weeks): ${tk.count} of ${tk.total} invite-related tickets from ${segLower(seg)} (${pct(tk.share, 0)}) fit this hypothesis.`);
    const follow = followUpFor(hid, seg).map((x) => `${x.id} (${D.SEGMENTS[x.seg].lower}): ${x.text}`);
    const mixed = e.mixed.concat(e.against).map((x) => `${evLine(x)} [${e.against.includes(x) ? 'argues against' : 'mixed'}]`);
    const people = cov.picks.map((c) => `${c.id}: ${c.title}${candidateRel(c, hid) ? ` (${REL_LABEL[candidateRel(c, hid)].toLowerCase()})` : ' (off topic for this hypothesis)'}`);
    const warnings = cov.checks.filter((c) => !c.ok && picks.length).map((c) => c.label + '.');
    return {
      title: `Discovery brief: ${h.short} (${segLower(seg)})`,
      sim: 'All customer quotes, tickets and numbers are simulated. Loomwork is a fictional company.',
      sections: [
        { key: 'question', title: 'Research question', body: D.QUESTION },
        { key: 'context', title: 'Where it shows up',
          body: `${D.SEGMENTS[seg].label}: ${num(inv.from)} trials finished workspace setup and ${num(inv.to)} sent an invite. ${num(inv.lost)} (${pct(inv.lostRate, 0)}) did not.` },
        { key: 'hypothesis', title: 'Hypothesis', body: h.statement, chip: st.label },
        { key: 'support', title: 'Supporting evidence', list: supporting.length ? supporting : ['None yet.'] },
        { key: 'mixed', title: 'Mixed or opposing evidence', list: mixed.length ? mixed : ['None yet.'] },
        { key: 'followup', title: 'Follow-up evidence (arrived after discovery; not used in the evidence rating)', list: follow.length ? follow : ['None for this hypothesis.'] },
        { key: 'open', title: 'Open questions', list: gapsFor(hid, seg) },
        { key: 'who', title: 'Who we will interview', list: people.length ? people : ['No one chosen yet.'], warnings },
        { key: 'questions', title: 'Interview questions (neutral)', list: h.questions, ordered: true },
        { key: 'changes', title: 'What would change the recommendation', list: h.changes.map((c) => `If ${c.if.charAt(0).toLowerCase() + c.if.slice(1)}: ${c.then}`) },
      ],
      decision: dec,
    };
  }

  function briefText(sel) {
    const b = buildBrief(sel);
    const lines = [b.title.toUpperCase(), `(${b.sim})`, ''];
    b.sections.forEach((s) => {
      lines.push(s.title.toUpperCase());
      if (s.body) lines.push(s.body);
      if (s.list) s.list.forEach((x, i) => lines.push(s.ordered ? `${i + 1}. ${x}` : `- ${x}`));
      if (s.warnings && s.warnings.length) { lines.push('Gaps in this interview plan:'); s.warnings.forEach((w) => lines.push(`- ${w}`)); }
      lines.push('');
    });
    lines.push('NEXT RESEARCH DECISION', b.decision.title, b.decision.body);
    return lines.join('\n');
  }

  const api = { num, pct, inviteStep, evidenceFor, followUpFor, ticketShare, strength, gapsFor, coverage, nextDecision, buildBrief, briefText, candidateRel, TIERS, REL_LABEL, MAX_PICKS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Analysis = api;
})(typeof window !== 'undefined' ? window : globalThis);
