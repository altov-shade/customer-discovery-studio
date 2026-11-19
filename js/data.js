/* All data below is FICTIONAL and SIMULATED. Loomwork is not a real company. */
(function (root) {
  const SEGMENTS = {
    small: { key: 'small', label: 'Small teams', lower: 'small teams', desc: '1–10 seats' },
    larger: { key: 'larger', label: 'Larger teams', lower: 'larger teams', desc: '11–200 seats' },
    both: { key: 'both', label: 'Both segments', lower: 'both segments', desc: 'All self-serve trials' },
  };

  const QUESTION = 'Why are trial users dropping off when asked to invite a teammate?';

  const STEPS = [
    { key: 'signup', label: 'Trial sign-up', hint: 'Created a trial account' },
    { key: 'setup', label: 'Workspace set up', hint: 'Named the workspace and added a first project' },
    { key: 'invite', label: 'Teammate invited', hint: 'Sent at least one teammate invitation' },
    { key: 'use', label: 'First workflow run', hint: 'Built and ran a first workflow (activation)' },
  ];

  // Follow-up evidence (the F items) is kept apart from discovery-time evidence.
  // Same simulated funnel as Growth Experiment Studio (last 8 weeks).
  const FUNNEL = {
    small: [9200, 4600, 3220, 1932],
    larger: [3800, 3040, 1520, 1064],
  };

  const THEMES = {
    try: 'Wants to try it first',
    approval: 'Needs IT approval',
    other: 'Something else',
  };

  const TYPES = { interview: 'Interview', ticket: 'Support ticket', data: 'Follow-up A/B test' };

  // bears: hypothesis id -> 's' supports, 'm' mixed, 'a' argues against
  const EVIDENCE = [
    { id: 'I1', type: 'interview', seg: 'small', theme: 'try', who: 'Dev P.', role: 'Ops lead, 4-person studio',
      text: 'It asked me to invite my team straight away. I wanted to see if it was worth it before dragging anyone else in.',
      bears: { H1: 's' } },
    { id: 'I2', type: 'interview', seg: 'small', theme: 'try', who: 'Nadia F.', role: 'Founder, 9-person consultancy',
      text: 'I’d have invited two people if I’d known what they would actually see. I didn’t want to send them into an empty workspace.',
      bears: { H1: 's', H3: 's' } },
    { id: 'I3', type: 'interview', seg: 'small', theme: 'other', who: 'Rosa M.', role: 'Owner, 5-person import business',
      text: 'I invited my business partner straight away. It took ten seconds and I didn’t think twice about it.',
      bears: { H1: 'a', H3: 'a', H4: 'a' } },
    { id: 'I4', type: 'interview', seg: 'larger', theme: 'approval', who: 'Priya S.', role: 'Director, 60-person company',
      text: 'Interesting product, but I need IT sign-off before adding colleagues, and that takes about a week.',
      bears: { H2: 's' } },
    { id: 'I5', type: 'interview', seg: 'larger', theme: 'approval', who: 'Marcus T.', role: 'Operations manager, 140-person company',
      text: 'Our security team has to review any tool that touches customer data. I’d happily keep trying it on my own until they’ve looked at it.',
      bears: { H2: 's', H1: 'm' } },
    { id: 'I6', type: 'interview', seg: 'larger', theme: 'other', who: 'Elise V.', role: 'Team lead, 22-person company',
      text: 'I added three colleagues on day one, no problem. What stopped me was not having a real project to build.',
      bears: { H1: 'a', H2: 'a', H4: 'a' } },

    { id: 'T1', type: 'ticket', seg: 'small', theme: 'other', who: 'Ticket', role: 'Small team',
      text: 'I invited a colleague twice and neither email arrived. Is there a spam issue?',
      bears: { H4: 's' } },
    { id: 'T2', type: 'ticket', seg: 'small', theme: 'try', who: 'Ticket', role: 'Small team',
      text: 'Is there a way to skip the invite step for now? I want to look around first.',
      bears: { H1: 's' } },
    { id: 'T3', type: 'ticket', seg: 'larger', theme: 'approval', who: 'Ticket', role: 'Larger team',
      text: 'Do you have a security overview or SOC 2 report? Our IT team needs it before I can add anyone.',
      bears: { H2: 's' } },
    { id: 'T4', type: 'ticket', seg: 'larger', theme: 'approval', who: 'Ticket', role: 'Larger team',
      text: 'Can an admin approve invitations before accounts are created? Our policy needs a named approver.',
      bears: { H2: 's' } },
    { id: 'T5', type: 'ticket', seg: 'small', theme: 'other', who: 'Ticket', role: 'Small team',
      text: 'What will my teammate see when I invite them? Can they see my unfinished drafts?',
      bears: { H3: 's', H1: 'm' } },
    { id: 'T6', type: 'ticket', seg: 'larger', theme: 'other', who: 'Ticket', role: 'Larger team',
      text: 'My coworker clicked the invite link a day later and it said the link had expired.',
      bears: { H4: 's' } },

    // Follow-up evidence: from the later Explore-first A/B test. Not available during discovery.
    { id: 'F1', type: 'data', followUp: true, seg: 'small', theme: 'try', who: 'Follow-up A/B test', role: 'Explore-first test, small teams',
      text: 'Deferring the invite prompt raised 7-day activation for small teams from 21.0% to 25.0% (+4.0 points, 95% CI +1.6 to +6.4). Invites within 14 days fell from 44.0% to 39.0%.',
      bears: { H1: 's' } },
    { id: 'F2', type: 'data', followUp: true, seg: 'larger', theme: 'other', who: 'Follow-up A/B test', role: 'Explore-first test, larger teams',
      text: 'The larger-team result was inconclusive: activation moved from 28.0% to 26.9% (−1.1 points, 95% CI −5.3 to +3.2, which includes zero). Invites within 14 days fell from 45.1% to 38.9%.',
      bears: { H1: 'm', H2: 'm' } },
  ];

  // Invite-related support tickets, last 8 weeks (simulated), grouped by theme.
  const TICKET_THEMES = {
    small: [
      { label: 'Not ready to invite, wants to skip', count: 44, hyp: 'H1' },
      { label: 'What will my teammate see?', count: 31, hyp: 'H3' },
      { label: 'Invite email not received', count: 38, hyp: 'H4' },
      { label: 'Other', count: 29, hyp: null },
    ],
    larger: [
      { label: 'Security or IT documentation', count: 52, hyp: 'H2' },
      { label: 'Admin approval and controls', count: 21, hyp: 'H2' },
      { label: 'Invite link expired or failed', count: 23, hyp: 'H4' },
      { label: 'Other', count: 22, hyp: null },
    ],
  };

  const HYPOTHESES = [
    {
      id: 'H1', short: 'Try before inviting',
      statement: 'Trial users hesitate to bring a colleague into a tool they have not tried yet. They would invite after they have seen it work.',
      quickCheck: 'Compare 14-day invite rates for trials that opened the sample project with those that did not.',
      gaps: [
        'We do not know what “try it” means to people: seeing sample data, or building their own workflow.',
        'No data on whether people who explore first invite later at a higher rate.',
      ],
      questions: [
        'Walk me through what happened from the moment you finished setting up your workspace.',
        'Tell me about the last time you brought a new tool to your team. What did you do first, and who did you involve?',
        'At the point you saw the invite prompt, what would you have needed to know or see before involving someone else, if anything?',
      ],
      changes: [
        { if: 'Most small-team interviewees say they invited readily and stalled for another reason', then: 'Drop “try first” as the lead explanation and re-rank the other hypotheses.' },
        { if: 'People say they would invite once they have seen their own data in the product', then: 'This agrees with the follow-up A/B test, where activation rose for small teams. Use the interviews to learn what to show people before the invite prompt.' },
        { if: 'Larger-team interviewees describe the same hesitation', then: 'That would help explain why the follow-up A/B test was inconclusive for larger teams. Plan a larger-team test only if the interviews give a new reason to expect a different result.' },
      ],
    },
    {
      id: 'H2', short: 'Approval blocks invites',
      statement: 'Larger-team users cannot invite colleagues until IT or security approves the tool, and approval takes longer than the trial lasts.',
      quickCheck: 'Tag 20 trials by company size, check how many invited within 14 days without contacting support, and note whether any mention approval.',
      gaps: [
        'Nobody from IT or security has been interviewed. We only hear about approval second-hand.',
        'We do not know how often approval is a real block rather than a polite reason to stop.',
        'We have not compared approval time with the length of the trial.',
      ],
      questions: [
        'Tell me about the last time you added a new tool for your team. What steps happened before colleagues got access?',
        'Who else, if anyone, had a say in whether colleagues could be added, and how did that come up?',
        'How did that timing compare with how long you had planned to evaluate the tool?',
      ],
      changes: [
        { if: 'Approvers say a short security pack would normally clear review', then: 'Scope a “send to IT” kit and test it with larger teams.' },
        { if: 'Interviewees say approval is routine and did not delay their invites', then: 'Deprioritise this hypothesis and look at value clarity instead.' },
        { if: 'Approval regularly takes longer than the trial', then: 'Consider a sales-assisted path for larger teams rather than an onboarding change.' },
      ],
    },
    {
      id: 'H3', short: 'Unclear what invitees get',
      statement: 'People are unsure what a teammate would see or be asked to do, so inviting someone feels risky or pointless.',
      quickCheck: 'Ask three people unfamiliar with Loomwork to describe what the invite screen promises.',
      gaps: [
        'We have never observed anyone using the invite screen.',
        'We do not know what people expect the invited teammate to see.',
      ],
      questions: [
        'When you reached the invite step, what did you expect would happen next?',
        'What did you imagine your teammate would see or be asked to do?',
        'Tell me about a time you invited someone to a tool and it did not go as you expected.',
      ],
      changes: [
        { if: 'People hold different expectations of what the teammate sees', then: 'Test clearer invite copy and a preview of the invitee’s view.' },
        { if: 'Most people expected exactly what happens', then: 'Drop this hypothesis; the invite step is understood.' },
        { if: 'The confusion appears only in small teams', then: 'Limit any change to small-team onboarding.' },
      ],
    },
    {
      id: 'H4', short: 'Invites fail in practice',
      statement: 'Some invitations never arrive or stop working (spam filtering, expired links), so teammates never join even when the user tried.',
      quickCheck: 'Pull invite-email delivery and click logs for the last 8 weeks.',
      gaps: [
        'Evidence is tickets only. No interviewee has mentioned a failed invite.',
        'Delivery and click logs have not been reviewed, so we cannot size the problem.',
      ],
      questions: [
        'Tell me about the last time you invited a colleague to Loomwork. What happened from your side?',
        'What did your colleague do after you invited them?',
        'How did you find out whether the invitation had arrived or worked?',
      ],
      changes: [
        { if: 'Delivery logs show a high failure rate', then: 'Treat it as a bug fix, not a research question.' },
        { if: 'Logs show invites arrive and are opened', then: 'Drop this hypothesis; tickets reflect a small, loud group.' },
        { if: 'Failures cluster in larger companies', then: 'Check whether corporate email filtering is also part of the approval story.' },
      ],
    },
  ];

  // rel: hypothesis id -> 'confirm' (likely to support), 'counter' (could disprove), 'gap' (perspective we lack)
  const CANDIDATES = [
    { id: 'P1', seg: 'small', title: 'Small-team evaluator who skipped the invite and stalled',
      note: '6-person agency, set up a workspace, never invited anyone',
      rel: { H1: 'confirm', H3: 'confirm' } },
    { id: 'P2', seg: 'small', title: 'Small-team user who invited a colleague on day one and activated',
      note: '4-person studio, invited within an hour',
      rel: { H1: 'counter', H3: 'counter', H4: 'counter' } },
    { id: 'P3', seg: 'larger', title: 'Larger-team champion waiting on approval',
      note: '60-person company, trial day 9, no invites sent',
      rel: { H2: 'confirm' } },
    { id: 'P4', seg: 'larger', title: 'IT or security reviewer who assessed a similar tool',
      note: '120-person company, has run vendor reviews',
      rel: { H2: 'gap' } },
    { id: 'P5', seg: 'larger', title: 'Larger-team user who invited colleagues without any approval',
      note: '35-person company, piloted with three teammates',
      rel: { H2: 'counter', H1: 'counter', H4: 'counter' } },
    { id: 'P6', seg: 'larger', title: 'Larger-team admin whose invite link expired',
      note: '80-person company, teammate could not join',
      rel: { H4: 'gap', H2: 'confirm' } },
    { id: 'P7', seg: 'small', title: 'Small-team user who contacted support about a missing invite email',
      note: '8-person firm, resent the invite twice',
      rel: { H4: 'confirm', H3: 'confirm' } },
    { id: 'P8', seg: 'small', title: 'Trial user who stopped before the invite step',
      note: 'Left during workspace setup and never saw the invite prompt',
      rel: {} },
  ];

  const api = { SEGMENTS, QUESTION, STEPS, FUNNEL, THEMES, TYPES, EVIDENCE, TICKET_THEMES, HYPOTHESES, CANDIDATES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Data = api;
})(typeof window !== 'undefined' ? window : globalThis);
