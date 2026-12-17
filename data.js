/* TableForge demo — data layer.
   REAL = computed from the public CDISC Pilot CDISCPILOT01 ADaM (PHUSE Test Data Factory).
   ILLUSTRATIVE = SAP section numbers and quotations, materiality-probe values, analysis counts,
   run hashes and timestamps. They are labelled as such in the UI. */
window.TF = (function () {
  'use strict';

  const study = {
    id: 'CDISCPILOT01',
    desc: 'Xanomeline transdermal · Alzheimer’s disease',
    lock: 'ADaM lock 2026-11-30',
    subjects: 254,
    datasets: 12,
    shells: 30,
    specVersion: '1.3',
    llm: 'Claude Opus 5.5 · T = 0',
    engine: 'R 4.4 · cards 0.5',
    user: 'Y. Li · statistician of record'
  };

  /* REAL population counts */
  const arms = [
    { key: 'pbo', label: 'Placebo', short: 'Placebo', n: 86, trt: 'Placebo' },
    { key: 'low', label: 'Xanomeline Low Dose', short: 'Low Dose', n: 84, trt: 'Xanomeline Low Dose' },
    { key: 'high', label: 'Xanomeline High Dose', short: 'High Dose', n: 84, trt: 'Xanomeline High Dose' },
    { key: 'tot', label: 'Total', short: 'Total', n: 254, trt: null }
  ];

  /* Screen 1 — study model (counts REAL; SAP quotations ILLUSTRATIVE) */
  const definitions = [
    { name: 'Treatment arms', value: 'Placebo (86) · Xanomeline Low Dose (84) · Xanomeline High Dose (84) — <code>ADSL.TRT01P</code>', sap: '§4.1 “Subjects were randomized 1:1:1 to placebo, xanomeline low dose (54 cm²) or xanomeline high dose (81 cm²).”', check: '3 levels · 254 rows', ok: true, status: 'S' },
    { name: 'Safety population', value: '<code>SAFFL = \'Y\'</code> → 86 / 84 / 84 (254)', sap: '§7.2 “All subjects who received at least one application of study drug.”', check: 'flag present', ok: true, status: 'S' },
    { name: 'ITT population', value: '<code>ITTFL = \'Y\'</code> → 86 / 84 / 84 (254)', sap: '§7.1 “All randomized subjects.”', check: 'equals safety here', ok: true, status: 'S' },
    { name: 'Efficacy population', value: '<code>EFFFL = \'Y\'</code> → 79 / 81 / 74 (234)', sap: '§7.3 “ITT subjects with a baseline and at least one post-baseline efficacy assessment.”', check: 'flag present', ok: true, status: 'S' },
    { name: 'Week 24 completers', value: '<code>COMP24FL = \'Y\'</code> → 60 / 28 / 30 (118)', sap: '§7.4 “Subjects completing the Week 24 visit.”', check: 'flag present', ok: true, status: 'S' },
    { name: 'Baseline', value: 'Last non-missing assessment on or before first dose — <code>ABLFL = \'Y\'</code>', sap: '§8.2 “Baseline is the last non-missing assessment prior to the first application.”', check: 'ADADAS · ADVS · ADLB', ok: true, status: 'S' },
    { name: 'Visits and windows', value: '<code>AVISIT</code>: Baseline, Week 8, Week 16, Week 24 (windowed in ADaM)', sap: '§8.3 “Assessments are assigned to analysis visits using the windows in Table 3.”', check: '4 values', ok: true, status: 'S' },
    { name: 'Primary endpoint', value: 'ADAS-Cog(11) change from baseline at Week 24 — <code>ADADAS PARAMCD = \'ACTOT\'</code>, <code>CHG</code>', sap: '§9.1 “The primary efficacy endpoint is the change from baseline in ADAS-Cog (11) total score at Week 24.”', check: 'PARAM found', ok: true, status: 'S' },
    { name: 'Missing efficacy data', value: 'LOCF for the primary analysis — <code>DTYPE = \'LOCF\'</code> rows present', sap: '§9.3 “Missing Week 24 values will be imputed by last observation carried forward.”', check: 'LOCF rows', ok: true, status: 'S' },
    { name: 'Site pooling', value: '<code>ADSL.SITEGR1</code> as delivered (small sites pooled)', sap: 'Pooling rule not stated in the SAP; ADRG §3.2 documents SITEGR1.', check: 'variable present', ok: true, status: 'C' },
    { name: 'AE denominators', value: 'N of the safety population per arm', sap: 'Not stated in SAP or shell footnotes; industry default applied and shown in a footnote.', check: 'equals ITT N here', ok: true, status: 'C' },
    { name: 'End-of-treatment record (vital signs)', value: 'Two readings: last on-treatment record (<code>ADY ≤ TRTEDT</code>) vs ADaM <code>AVISIT = \'End of Treatment\'</code>', sap: '§11.2 “the last on-treatment assessment” — the ADaM flag does not match this text for 9 subjects.', check: 'readings differ', ok: false, status: 'O' }
  ];

  /* Screen 2 — shells mapped to ARS analyses (titles REAL from the Atorus replication; analysis counts ILLUSTRATIVE) */
  const tables = [
    { id: '14-1.01', title: 'Summary of Populations', n: 4, tags: ['S'], status: 'ready' },
    { id: '14-1.02', title: 'Summary of End of Study Data', n: 3, tags: ['S'], status: 'ready' },
    { id: '14-1.03', title: 'Number of Subjects by Site', n: 1, tags: ['S', 'C'], status: 'ready' },
    { id: '14-2.01', title: 'Demographic and Baseline Characteristics', n: 9, tags: ['S', 'C'], status: 'ready' },
    { id: '14-3.01', title: 'Primary: ADAS-Cog(11) Change from Baseline to Week 24, LOCF', n: 6, tags: ['S'], status: 'ready' },
    { id: '14-3.02', title: 'Primary: CIBIC+ Summary at Week 24, LOCF', n: 4, tags: ['S'], status: 'ready' },
    { id: '14-3.07', title: 'ADAS-Cog(11) Change to Week 24, Completers, Observed Cases, Windowed', n: 6, tags: ['S'], status: 'ready' },
    { id: '14-3.11', title: 'ADAS-Cog(11) Repeated Measures Analysis of Change to Week 24', n: 5, tags: ['S', 'C'], status: 'ready', extra: 'method coded' },
    { id: '14-3.12', title: 'Mean NPI-X Total Score, Weeks 4–24, Windowed', n: 4, tags: ['S'], status: 'ready' },
    { id: '14-3.13', title: 'MMSE Change from Baseline at Week 24 (shell as delivered)', n: null, tags: ['G'], status: 'gap' },
    { id: '14-4.01', title: 'Summary of Planned Exposure to Study Drug', n: 3, tags: ['S'], status: 'ready' },
    { id: '14-5.01', title: 'Treatment-Emergent Adverse Events by Treatment Group', n: 5, tags: ['S', 'C'], status: 'ready' },
    { id: '14-5.02', title: 'TEAEs by System Organ Class and Preferred Term', n: 2, tags: ['S', 'C'], status: 'ready' },
    { id: '14-6.05', title: 'Shifts of Laboratory Values, Threshold Ranges', n: 8, tags: ['S'], status: 'ready' },
    { id: '14-7.01', title: 'Vital Signs at Baseline and End of Treatment', n: 6, tags: ['S', 'O'], status: 'decision', open: true },
    { id: '14-7.02', title: 'Vital Signs Change from Baseline at End of Treatment', n: 6, tags: ['S', 'O'], status: 'decision', open: true },
    { id: '14-7.03', title: 'Weight Change from Baseline at End of Treatment', n: 2, tags: ['S', 'O'], status: 'decision', open: true }
  ];
  const tablesMore = 13; /* 30 shells in total; 17 listed */

  const openPoint = {
    title: 'End-of-treatment record',
    affects: ['14-7.01', '14-7.02', '14-7.03'],
    sap: 'SAP §11.2: “Vital signs will be summarized at baseline and at the last on-treatment assessment (end of treatment).”',
    readingA: 'last record with <code>ADY ≤ TRTEDT</code> (follows the SAP text)',
    readingB: 'record flagged <code>AVISIT = \'End of Treatment\'</code> in ADaM (as delivered)',
    probe: 'Systolic BP, mean at EOT, Placebo / Low / High — A <b>131.4 / 133.0 / 132.6</b> vs B <b>130.8 / 132.1 / 131.9</b>: differ at reporting precision; 9 subjects change record.',
    why: 'This is the same ambiguity behind the three documented mismatches between the open replication and the original CSR for these tables.'
  };

  /* Screen 3 — Table 14-2.01, ITT population. All counts and statistics REAL. */
  const demog = {
    id: '14-2.01',
    title: 'Summary of Demographic and Baseline Characteristics',
    population: 'ITT population',
    groups: [
      { label: 'Age (years)', variable: 'AGE', type: 'cont', rows: [
        { label: 'n', stat: 'n', values: ['86', '84', '84', '254'] },
        { label: 'Mean (SD)', stat: 'mean_sd', values: ['75.2 (8.59)', '75.7 (8.29)', '74.4 (7.89)', '75.1 (8.25)'] },
        { label: 'Median', stat: 'median', values: ['76.0', '77.5', '76.0', '77.0'] },
        { label: 'Min, Max', stat: 'min_max', values: ['52, 89', '51, 88', '56, 88', '51, 89'] }
      ] },
      { label: 'Age group, n (%)', variable: 'AGEGR1', type: 'cat', rows: [
        { label: '<65', level: '<65', counts: [14, 8, 11, 33] },
        { label: '65–80', level: '65-80', counts: [42, 47, 55, 144] },
        { label: '>80', level: '>80', counts: [30, 29, 18, 77] }
      ] },
      { label: 'Sex, n (%)', variable: 'SEX', type: 'cat', rows: [
        { label: 'Female', level: 'F', counts: [53, 50, 40, 143] },
        { label: 'Male', level: 'M', counts: [33, 34, 44, 111] }
      ] },
      { label: 'Race, n (%)', variable: 'RACE', type: 'cat', rows: [
        { label: 'White', level: 'WHITE', counts: [78, 78, 74, 230] },
        { label: 'Black or African American', level: 'BLACK OR AFRICAN AMERICAN', counts: [8, 6, 9, 23] },
        { label: 'American Indian or Alaska Native', level: 'AMERICAN INDIAN OR ALASKA NATIVE', counts: [0, 0, 1, 1] }
      ] },
      { label: 'Ethnicity, n (%)', variable: 'ETHNIC', type: 'cat', rows: [
        { label: 'Hispanic or Latino', level: 'HISPANIC OR LATINO', counts: [3, 6, 3, 12] },
        { label: 'Not Hispanic or Latino', level: 'NOT HISPANIC OR LATINO', counts: [83, 78, 81, 242] }
      ] }
    ],
    footnote: 'Percentages are based on the number of subjects in the ITT population in each treatment group. Age is at informed consent. Source: ADSL; ARS analysis set AS_ITT.'
  };

  function pct(k, n) { return k === 0 ? '0' : k + ' (' + (100 * k / n).toFixed(1) + ')'; }

  /* Flatten the table into addressable cells: id = <VAR>.<stat|level>.<armIndex> */
  function demogCells() {
    const cells = [];
    demog.groups.forEach(g => {
      g.rows.forEach(r => {
        arms.forEach((a, i) => {
          const value = g.type === 'cont' ? r.values[i] : pct(r.counts[i], a.n);
          cells.push({ id: g.variable + '.' + (g.type === 'cont' ? r.stat : r.level) + '.' + i, group: g, row: r, armIndex: i, arm: a, value });
        });
      });
    });
    return cells;
  }

  /* Deterministic pseudo-hash so the run record is stable per cell (ILLUSTRATIVE) */
  function fakeHash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    const hex = h.toString(16).padStart(8, '0');
    return hex.slice(0, 4) + '…' + hex.slice(-2);
  }

  const statMeta = {
    n: { method: 'Mth_desc_n', stats: '"N"', precision: 'integer', label: 'n' },
    mean_sd: { method: 'Mth_desc_mean_sd', stats: '"mean", "sd"', precision: 'mean 1 dp, SD 2 dp', label: 'Mean (SD)' },
    median: { method: 'Mth_desc_median', stats: '"median"', precision: '1 dp', label: 'Median' },
    min_max: { method: 'Mth_desc_min_max', stats: '"min", "max"', precision: 'as recorded (0 dp)', label: 'Min, Max' }
  };

  /* Per-cell lineage generated from the cell address */
  function lineage(cell) {
    const g = cell.group, r = cell.row, a = cell.arm, total = cell.armIndex === 3;
    const subsetWhere = '<code>ITTFL = \'Y\'</code>' + (total ? ' (all arms)' : ' and <code>TRT01P = \'' + a.trt + '\'</code>');
    const by = total ? '' : ', by = TRT01P';
    const dataset = total ? 'adsl_itt' : 'adsl_itt';
    let out = { cellLabel: '', value: cell.value };
    out.rowLabel = (g.type === 'cont' ? g.label.replace(/ \(.*\)/, '') + ', ' + statMeta[r.stat].label : g.label.replace(', n (%)', '') + ' = ' + r.label);
    out.armLabel = a.label;
    if (g.type === 'cont') {
      const m = statMeta[r.stat];
      out.subset = '<code>ADSL</code> where ' + subsetWhere + ' → <b>' + a.n + '</b> subjects; <code>' + g.variable + '</code> non-missing ' + a.n + ' of ' + a.n;
      out.n = a.n + ' of ' + a.n;
      out.node = 'An_14-2.01_' + g.variable + '_' + r.stat;
      out.method = m.method;
      out.precision = m.precision;
      out.code = 'cards::ard_continuous(' + dataset + by + ',\n  variables = ' + g.variable + ', statistic = ~ c(' + m.stats + '))';
      out.sap = '§8.1 “Continuous variables will be summarized by n, mean, standard deviation, median, minimum and maximum.”';
    } else {
      const k = r.counts[cell.armIndex];
      out.subset = '<code>ADSL</code> where ' + subsetWhere + ' → <b>' + a.n + '</b> subjects; <code>' + g.variable + '</code> non-missing ' + a.n + ' of ' + a.n;
      out.n = k + ' of ' + a.n + ' (denominator = analysis set N)';
      out.node = 'An_14-2.01_' + g.variable + '_n_pct';
      out.method = 'Mth_count_pct';
      out.precision = 'count integer, percentage 1 dp';
      out.code = 'cards::ard_categorical(' + dataset + by + ',\n  variables = ' + g.variable + ', statistic = ~ c("n", "p"))';
      out.sap = '§8.1 “Categorical variables will be summarized by frequency counts and percentages; the denominator is the number of subjects in the analysis population in each treatment group.”';
    }
    out.grouping = total ? 'none (arms pooled)' : 'TRT01P';
    out.hash = fakeHash(cell.id);
    out.run = 'R 4.4.1 · cards 0.5.0 · 2026-12-15 14:02 UTC';
    return out;
  }

  /* Screen 4 — change request (subgroup sizes REAL; everything else is the proposed spec diff) */
  const change = {
    from: 'clinical lead · 2026-12-15',
    request: 'Add a subgroup analysis of the primary endpoint (ADAS-Cog(11) change at Week 24) by baseline MMSE (<20 vs ≥20), and repeat Table 14-3.01 on the efficacy population instead of ITT.',
    impact: [
      { change: 'Population switch for 14-3.01', diff: '<s>AS_ITT (254)</s> → <b>AS_EFF (234)</b>', prespec: 'SAP §9.4 lists the efficacy population as a <b>sensitivity analysis</b>', kind: 'sens', tables: '14-3.01 regenerated' },
      { change: 'Subgroup by baseline MMSE', diff: 'new grouping <code>MMSETOT &lt; 20 / ≥ 20</code> × AS_ITT; same ANCOVA <code>Mth_ancova_chg</code>', prespec: 'not in SAP §9 or §12', kind: 'posthoc', tables: '14-3.01-S1, 14-3.01-S2 (new)' },
      { change: 'Everything else', diff: 'no change', prespec: '—', kind: 'none', tables: '28 tables byte-identical (hash-verified)' }
    ],
    subgroups: 'MMSE <20: <b>43 / 49 / 41</b> (133) · MMSE ≥20: <b>43 / 35 / 43</b> (121) — Placebo / Low / High, ITT',
    computed: 'Only after approval: LS mean change (SE) per arm and subgroup, difference vs placebo with 95% CI, interaction p-value flagged as exploratory.',
    ledger: [
      { key: 'pre', to: 31, display: '31', label: 'pre-specified inferential analyses (tests and estimates)' },
      { key: 'post', from: 0, to: 2, display: '0 → 2', label: 'post-hoc analyses after this request' },
      { key: 'hyp', display: '3 + 2', label: 'efficacy hypotheses: pre-specified + exploratory' },
      { key: 'sens', to: 1, display: '1', label: 'sensitivity analysis (SAP §9.4)' }
    ],
    report: [
      'Table 14-3.01 now uses the efficacy population (234 subjects; 20 ITT subjects without a post-baseline assessment excluded). Title and footnote updated; labelled <b>sensitivity analysis</b> per SAP §9.4.',
      'Two new tables 14-3.01-S1 / S2 by baseline MMSE carry the <span class="stamp sm">POST HOC</span> watermark and the footnote “exploratory, not pre-specified; no multiplicity adjustment”.',
      '28 tables unchanged; ARS specification version 1.3 → 1.4; diff stored with the package.'
    ],
    toast: '3 tables regenerated · ARS spec 1.3 → 1.4 · 28 tables byte-identical'
  };

  /* How it works */
  const steps = [
    { n: 1, title: 'Study model', llm: 'Extracts arms, populations, visits, baseline and key derivations, each with its SAP sentence.', eng: 'Checks every definition against the ADaM schema: variables, flags, N.', cp: 'CP1 · confirm once' },
    { n: 2, title: 'Analysis specification', llm: 'Maps each shell to ARS analyses; tags each definition Specified, Convention or Open.', eng: 'Materiality probes compute every plausible reading and ask only when results differ. Missing data becomes a derivation gap.', cp: 'CP2 · sign off, decide Open points' },
    { n: 3, title: 'Deterministic compute', llm: 'Writes code only for a method the library lacks, under unit tests.', eng: 'Runs the spec on ADaM in a sandbox with pharmaverse cards / cardx → analysis results dataset.', cp: null },
    { n: 4, title: 'Render', llm: 'Drafts titles and footnotes from the specification.', eng: 'tfrmt / gt render RTF, DOCX and PDF in the shell layout; every cell carries lineage.', cp: null },
    { n: 5, title: 'Verify & release', llm: 'Explains any failure in plain language.', eng: 'Shell match, cross-table invariants, lineage completeness, run-to-run stability.', cp: 'CP3 · approve the package' }
  ];

  /* Evaluation plan (pre-registered; no results yet) */
  const benchmark = {
    sets: [
      { k: 'A', name: 'Reference tables', size: '30 tables · ~3,400 cells', source: 'CDISC Pilot CDISCPILOT01 ADaM (PHUSE Test Data Factory) with Atorus Research’s open R replication of the CSR.', truth: 'Replication cells; the 8 tables with documented discrepancies are scored against replication and original.', tests: 'end-to-end correctness, shell fidelity, lineage' },
      { k: 'B', name: 'Second study', size: '≥ 15 tables', source: 'pharmaverseadam synthetic ADaM with pharmaverse / TLG-catalog reference outputs.', truth: 'Outputs of the reference programs.', tests: 'generalisation to other shells and conventions' },
      { k: 'C', name: 'Change requests', size: '≥ 30 tasks', source: 'Scripted modifications of A and B: analysis-set switch, subgroup, visit change, shell relabel, absent variable.', truth: 'Reference pipeline re-run with the same change, coded independently.', tests: 'change propagation, post-hoc labelling, unaffected tables byte-identical' },
      { k: 'D', name: 'Under-specification', size: '≥ 30 points', source: 'SAP and shell points admitting more than one reading, from the replication’s discrepancy notes plus a published rubric.', truth: 'Admissible readings and whether any reported cell changes.', tests: 'escalation recall and precision, silent-choice rate' }
    ],
    arms: [
      { k: '(a)', name: 'Direct LLM', model: 'Claude Opus 5.5', how: 'SAP, shells, ADaM and define.xml in context; code execution; one pass.' },
      { k: '(b)', name: 'Direct LLM + debugging', model: 'Claude Opus 5.5', how: 'Arm (a) with up to five execute-and-fix rounds — the strongest published pattern.' },
      { k: '(c)', name: 'Open-weight', model: 'Qwen3.5-class', how: 'Harness of arm (b); isolates model dependence and cost.' },
      { k: '(d)', name: 'TableForge', model: 'Claude Opus 5.5, as in (a)', how: 'Spec-first pipeline, deterministic engine, checkpoints — isolates the architecture, not the model.', hero: true }
    ],
    primary: 'Table pass rate: the share of tables whose numeric cells all match the reference within reporting precision.',
    secondary: ['Cell match rate by analysis type', 'Shell fidelity', 'Cross-table violations', 'Escalation recall / precision', 'Silent-choice rate', 'Change propagation', 'Traceability completeness', 'Interventions · minutes · $ per correct table', 'Stability over 3 runs'],
    analysis: 'Paired bootstrap 95% CIs (10,000 resamples over tables) and exact McNemar tests for pass/fail, reported by study and analysis type; every failure coded in a taxonomy. Human checkpoints are simulated by a fixed answer key that direct-LLM arms also receive.',
    when: 'Results at Stage 3 · January 5, 2027'
  };

  return { study, arms, definitions, tables, tablesMore, openPoint, demog, demogCells, lineage, change, steps, benchmark, pct };
})();
