/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.jpIncomeWallCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('jp-income-wall: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "jp-reiwa8-walls-2026",
    region: "JP",
    taxYear: 2026,
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-12-31",
    reviewDue: "2027-01-01",
    authority: "National Tax Agency (国税庁 / NTA) & Ministry of Health, Labour and Welfare (厚生労働省 / MHLW)",
    officialUrl: "https://www.nta.go.jp/users/gensen/index.htm",
    currency: "JPY",
    timeZone: "Asia/Tokyo"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'jp-income-wall-state-v2',
    mirrorV2: 'jp-income-wall-mirror-v2',
    optIn: 'jp-income-wall-optin-v2',
    optInGen: 'jp-income-wall-optingen-v2',
    lang: 'jp-income-wall-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "annualSalaryJpy": "1500000",
  "works20hPlusAtLargeFirm": "false",
  "targetWallJpy": "1780000",
  "hourlyWageJpy": "1200",
  "shiftHours": "6"
});

  const PRESETS = Object.freeze({
  "partTime150": {
    "annualSalaryJpy": "1500000",
    "works20hPlusAtLargeFirm": "false",
    "targetWallJpy": "1780000",
    "hourlyWageJpy": "1200",
    "shiftHours": "6"
  },
  "largeFirm105": {
    "annualSalaryJpy": "1050000",
    "works20hPlusAtLargeFirm": "true",
    "targetWallJpy": "1060000",
    "hourlyWageJpy": "1250",
    "shiftHours": "5"
  },
  "dependent136": {
    "annualSalaryJpy": "1360000",
    "works20hPlusAtLargeFirm": "false",
    "targetWallJpy": "1360000",
    "hourlyWageJpy": "1200",
    "shiftHours": "6"
  },
  "taxWall178": {
    "annualSalaryJpy": "1780000",
    "works20hPlusAtLargeFirm": "false",
    "targetWallJpy": "1780000",
    "hourlyWageJpy": "1300",
    "shiftHours": "8"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeJpIncomeWall: evaluate,
    evaluateRuntimeWithDrafts
  });
});
