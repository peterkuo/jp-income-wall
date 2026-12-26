'use strict';

// Japan Income Wall calculation engine (FY2025-2026 Reiwa 7 reform & classic baseline).
// All monetary values are in JPY internally.
const INCOME_WALLS = [1030000, 1060000, 1300000, 1500000];
const CHART_MIN = 800000;
const CHART_MAX = 2000000;
const CHART_STEP = 10000;

function normalizeConfig(input = {}) {
  const hourlyWage = clampNumber(input.hourlyWage, 500, 20000, 1200);
  const ytdYen = clampNumber(input.ytdYen, 0, 5000000, 820000);
  const targetWall = INCOME_WALLS.includes(Number(input.targetWall)) ? Number(input.targetWall) : 1300000;
  const insMode = input.insMode === '106' ? '106' : '130';
  const taxRule = input.taxRule === 'classic' ? 'classic' : 'reform2025';
  const shiftHours = clampNumber(input.shiftHours, 1, 16, 6);
  const inspectGross = clampNumber(input.inspectGross, CHART_MIN, CHART_MAX, targetWall);
  return { hourlyWage, ytdYen, targetWall, insMode, taxRule, shiftHours, inspectGross };
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

// Compute salary income deduction (給与所得控除).
function salaryDeduction(gross, taxRule) {
  if (gross <= 0) return 0;
  if (taxRule === 'classic') {
    if (gross <= 1625000) return Math.min(gross, 550000);
    if (gross <= 1800000) return Math.floor(gross * 0.4 - 100000);
    return Math.floor(gross * 0.3 + 80000);
  }
  // Reiwa 7 (2025-2026) reform raised the minimum salary deduction to 650,000 JPY up to 1.9M.
  if (gross <= 1900000) return Math.min(gross, 650000);
  return Math.floor(gross * 0.3 + 80000);
}

// Compute social insurance burden (社会保険料) at a given gross income.
function socialInsurance(gross, insMode) {
  if (gross <= 0) return 0;
  if (insMode === '106') {
    // 51+ employees, >=20h/wk, non-student: employee health + pension + employment ins (~14.8%).
    if (gross < 1060000) return 0;
    return Math.round(gross * 0.148);
  }
  // General dependent wall at 1,300,000 JPY: National Pension (~204k/yr) + National Health Insurance.
  if (gross < 1300000) return 0;
  const nationalPension = 204000;
  const nhiBase = Math.max(0, gross - 550000 - 430000);
  const nhi = 50000 + Math.round(nhiBase * 0.105);
  return nationalPension + nhi;
}

function evaluateIncome(gross, options = {}) {
  const g = Math.max(0, Math.round(Number(gross) || 0));
  const insMode = options.insMode === '106' ? '106' : '130';
  const taxRule = options.taxRule === 'classic' ? 'classic' : 'reform2025';

  const salDed = salaryDeduction(g, taxRule);
  const socIns = socialInsurance(g, insMode);

  // Income tax (所得税 + 2.1% reconstruction surtax = 5.105% in initial bracket)
  const basicDedIncome = taxRule === 'classic' ? 480000 : 950000;
  const taxableInc = Math.max(0, g - salDed - basicDedIncome - socIns);
  const incomeTax = Math.floor(taxableInc * 0.05105);

  // Resident tax (住民税: per-capita 5,000 JPY + 10% income levy above non-taxable threshold)
  const resZeroThreshold = taxRule === 'classic' ? 1000000 : 1100000;
  let residentTax = 0;
  if (g > resZeroThreshold) {
    const taxableRes = Math.max(0, g - salDed - 430000 - socIns);
    residentTax = 5000 + Math.floor(taxableRes * 0.10);
  }

  const totalDeduction = socIns + incomeTax + residentTax;
  const net = Math.max(0, g - totalDeduction);
  return {
    gross: g,
    net,
    socialIns: socIns,
    incomeTax,
    residentTax,
    totalDeduction
  };
}

function computeCliffCurve(options = {}) {
  const insMode = options.insMode === '106' ? '106' : '130';
  const taxRule = options.taxRule === 'classic' ? 'classic' : 'reform2025';
  const cliffGross = insMode === '106' ? 1060000 : 1300000;

  const points = [];
  for (let g = CHART_MIN; g <= CHART_MAX; g += CHART_STEP) {
    points.push(evaluateIncome(g, { insMode, taxRule }));
  }

  // Peak take-home right before the social insurance cliff (1 yen below threshold).
  const preCliff = evaluateIncome(cliffGross - 1000, { insMode, taxRule });
  const atCliff = evaluateIncome(cliffGross, { insMode, taxRule });
  let recoveryGross = null;
  for (let g = cliffGross; g <= 2500000; g += 10000) {
    const pt = evaluateIncome(g, { insMode, taxRule });
    if (pt.net >= preCliff.net) {
      recoveryGross = g;
      break;
    }
  }

  return {
    points,
    cliffGross,
    preCliffNet: preCliff.net,
    atCliffNet: atCliff.net,
    cliffDrop: Math.max(0, preCliff.net - atCliff.net),
    recoveryGross
  };
}

function computeShiftBudget(config) {
  const cfg = normalizeConfig(config);
  const headroomYen = cfg.targetWall - cfg.ytdYen;
  const safeHours = Math.max(0, headroomYen / cfg.hourlyWage);
  const safeShifts = safeHours / cfg.shiftHours;
  const ytdEval = evaluateIncome(cfg.ytdYen, cfg);
  const curve = computeCliffCurve(cfg);

  const inDeadzone =
    cfg.ytdYen >= curve.cliffGross &&
    curve.recoveryGross !== null &&
    cfg.ytdYen < curve.recoveryGross;

  let status = 'safe';
  if (headroomYen <= 0) status = 'over';
  else if (inDeadzone) status = 'deadzone';
  else if (headroomYen <= 100000) status = 'near';

  return {
    config: cfg,
    headroomYen,
    overYen: Math.max(0, -headroomYen),
    safeHours,
    safeShifts,
    status,
    inDeadzone,
    ytdEval,
    curve
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    INCOME_WALLS,
    CHART_MIN,
    CHART_MAX,
    normalizeConfig,
    evaluateIncome,
    computeCliffCurve,
    computeShiftBudget
  };
}
