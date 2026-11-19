const assert = require('node:assert/strict');
const test = require('node:test');
const D = require('../js/data.js');
const A = require('../js/analysis.js');

test('funnel is monotone and invite step matches Growth Experiment Studio numbers', () => {
  ['small', 'larger'].forEach((k) => D.FUNNEL[k].forEach((v, i, f) => { if (i) assert.ok(v < f[i - 1]); }));
  const s = A.inviteStep('small'), l = A.inviteStep('larger'), b = A.inviteStep('both');
  assert.deepEqual([s.from, s.to, s.lost], [4600, 3220, 1380]);
  assert.deepEqual([l.from, l.to, l.lost], [3040, 1520, 1520]);
  assert.equal(b.lost, 2900);
  assert.equal(l.lostRate, 0.5);
});

test('ticket themes add up and every evidence item references a real hypothesis', () => {
  assert.equal(D.TICKET_THEMES.small.reduce((s, t) => s + t.count, 0), 142);
  assert.equal(D.TICKET_THEMES.larger.reduce((s, t) => s + t.count, 0), 118);
  const ids = D.HYPOTHESES.map((h) => h.id);
  D.EVIDENCE.forEach((e) => Object.keys(e.bears).forEach((k) => assert.ok(ids.includes(k), e.id)));
  D.CANDIDATES.forEach((c) => Object.keys(c.rel).forEach((k) => assert.ok(ids.includes(k), c.id)));
  D.HYPOTHESES.forEach((h) => { assert.equal(h.questions.length, 3); assert.ok(h.changes.length >= 3); });
});

test('evidence strength varies by segment (the point of the exercise)', () => {
  assert.equal(A.strength('H2', 'larger').tier, 'leading');
  assert.equal(A.strength('H2', 'small').tier, 'none');
  assert.equal(A.strength('H1', 'small').tier, 'leading');
  assert.equal(A.strength('H1', 'larger').tier, 'against');
  assert.equal(A.strength('H1', 'both').tier, 'conflicted');
  assert.equal(A.strength('H4', 'small').tier, 'conflicted'); // one ticket vs one easy invite
  assert.equal(A.strength('H3', 'larger').tier, 'none');
});

test('gaps: missing segment, no counter-case and tickets-only are flagged', () => {
  assert.ok(A.gapsFor('H2', 'small')[0].startsWith('No evidence yet'));
  assert.ok(A.gapsFor('H2', 'both').some((g) => g.includes('small teams')));
  assert.ok(A.gapsFor('H4', 'both').some((g) => g.includes('tickets or data only')));
  assert.ok(A.gapsFor('H3', 'small').length >= 2);
});

test('coverage checks react to the picks', () => {
  const only = A.coverage(['P3'], 'H2', 'larger');
  assert.equal(only.checks.find((c) => c.key === 'counter').ok, false);
  assert.equal(only.solid, false);
  const good = A.coverage(['P3', 'P4', 'P5'], 'H2', 'larger');
  assert.equal(good.solid, true);
  const wrong = A.coverage(['P1', 'P8'], 'H2', 'larger');
  assert.equal(wrong.checks.find((c) => c.key === 'topic').ok, false);
  assert.equal(wrong.checks.find((c) => c.key === 'segment').ok, false);
});

test('decision depends on evidence tier and warns when no counter-case', () => {
  assert.equal(A.nextDecision('H2', 'small', ['P1']).id, 'check');
  assert.equal(A.nextDecision('H1', 'larger', ['P5']).id, 'deprioritise');
  assert.equal(A.nextDecision('H4', 'small', ['P7']).id, 'resolve');
  assert.equal(A.nextDecision('H1', 'both', ['P1', 'P2']).id, 'resolve');
  const d = A.nextDecision('H2', 'larger', ['P3']);
  assert.equal(d.id, 'validate');
  assert.ok(d.body.includes('prove this wrong'));
  assert.ok(!A.nextDecision('H2', 'larger', ['P3', 'P5']).body.includes('prove this wrong'));
});

test('every hypothesis x segment produces a complete brief and plain text', () => {
  D.HYPOTHESES.forEach((h) => ['small', 'larger', 'both'].forEach((seg) => {
    const sel = { hid: h.id, seg, picks: ['P1', 'P3'] };
    const b = A.buildBrief(sel), t = A.briefText(sel);
    ['Hypothesis', 'Supporting evidence', 'Open questions', 'Interview questions', 'What would change the recommendation', 'NEXT RESEARCH DECISION'].forEach((k) =>
      assert.ok(t.toLowerCase().includes(k.toLowerCase()), `${h.id}/${seg} missing ${k}`));
    assert.equal(b.sections.find((s) => s.key === 'questions').list.length, 3);
    assert.ok(t.includes('simulated'));
    assert.ok(!t.includes('undefined'));
  }));
});

test('follow-up A/B evidence is labelled, kept out of the tiers, and worded accurately', () => {
  const fu = D.EVIDENCE.filter((e) => e.followUp);
  assert.deepEqual(fu.map((e) => e.id), ['F1', 'F2']);
  assert.ok(fu[0].text.includes('raised 7-day activation for small teams'));
  assert.ok(fu[1].text.includes('inconclusive'));
  ['small', 'larger', 'both'].forEach((seg) => D.HYPOTHESES.forEach((h) => {
    const e = A.evidenceFor(h.id, seg);
    e.support.concat(e.mixed, e.against).forEach((x) => assert.ok(!x.followUp));
  }));
  assert.equal(A.followUpFor('H1', 'small').length, 1);
  assert.equal(A.followUpFor('H2', 'small').length, 0);
  const t = A.briefText({ hid: 'H1', seg: 'larger', picks: ['P5'] });
  assert.ok(t.includes('FOLLOW-UP EVIDENCE'));
  assert.ok(t.includes('inconclusive'));
  assert.ok(!/earlier (larger-team )?(test|result)/.test(JSON.stringify(D.HYPOTHESES)));
});
