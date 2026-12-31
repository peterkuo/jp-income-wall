'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "jp-income-wall",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "JP",
    "jurisdiction": "Japan (National Tax Agency / MHLW)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "National Tax Agency (国税庁 / NTA) & Ministry of Health, Labour and Welfare (厚生労働省 / MHLW)",
    "officialUrl": "https://www.nta.go.jp/users/gensen/index.htm",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Tokyo",
    "sources": [
      "National Tax Agency (国税庁 / NTA) — 令和8年分（2026年）所得税の基礎控除（104万円）・給与所得控除（最低74万円）の見直しによる178万円の壁、扶養・配偶者控除136万円上限、住民税非課税目安119万円。",
      "Ministry of Health, Labour and Welfare (厚生労働省 / MHLW) — 年収の壁・支援強化パッケージ及び社会保険適用拡大（106万円・130万円の壁）。"
    ],
    "exclusions": [
      "Resident tax non-taxable threshold (~¥1,190,000) and National Health Insurance (NHI) rates vary slightly by municipality and age (e.g., age 40–64 nursing care insurance surcharge is not modeled separately).",
      "Does not model itemized deductions (medical, life insurance, iDeCo, Furusato Nozei) or spouse special deduction phase-out tables beyond the ¥1,360,000 statutory tax dependent ceiling."
    ],
    "assumptions": [
      "All JPY amounts are exact whole yen; statutory tax amounts and safe shift hours/shifts truncate downward (FLOOR), while social insurance estimates and basis points use HALF_UP rounding.",
      "Social insurance at ≥51-employee firms working ≥20h/wk uses standard ~14.8% employee share (health + employees' pension + employment insurance) from ¥1,060,000; general Category 3 loss from ¥1,300,000 uses ¥204,000/yr National Pension + ¥50,000 base + 10.5% NHI estimate."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "jp-reiwa8-walls-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "jp2026"
    }
  ],
  "format": {
    "currency": "JPY",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "annualSalaryJpy",
      "type": "money",
      "min": "0",
      "max": "20000000",
      "default": "1500000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "works20hPlusAtLargeFirm",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "targetWallJpy",
      "type": "enum",
      "options": [
        "1060000",
        "1190000",
        "1300000",
        "1360000",
        "1780000"
      ],
      "default": "1780000",
      "privacy": "private",
      "required": true
    },
    {
      "id": "hourlyWageJpy",
      "type": "money",
      "min": "500",
      "max": "20000",
      "default": "1200",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "shiftHours",
      "type": "enum",
      "options": [
        "4",
        "5",
        "6",
        "8"
      ],
      "default": "6",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "jp2026": {
      "zero": "0",
      "one": "1",
      "ten": "10",
      "thirty": "30",
      "hundred": "100",
      "thousand": "1000",
      "tenThousand": "10000",
      "wall106": "1060000",
      "wallResident": "1190000",
      "wall130": "1300000",
      "wallDependent": "1360000",
      "wallIncomeTax2026": "1780000",
      "empDedMin2026": "740000",
      "empDedPivot": "1900000",
      "empDedAdd": "80000",
      "empDedCap": "1950000",
      "basicDedIncome2026": "1040000",
      "basicDedResident": "430000",
      "residentPerCapita": "5000",
      "socIns106RateNum": "148",
      "natPensionAnnual": "204000",
      "nhiPerCapita": "50000",
      "nhiRateNum": "105",
      "validBoolTable": {
        "false": "1",
        "true": "1"
      },
      "isLargeFirmTable": {
        "false": "0",
        "true": "1"
      },
      "targetWallTable": {
        "1060000": "1060000",
        "1190000": "1190000",
        "1300000": "1300000",
        "1360000": "1360000",
        "1780000": "1780000"
      },
      "shiftHoursTable": {
        "4": "4",
        "5": "5",
        "6": "6",
        "8": "8"
      },
      "incomeTaxBrackets": [
        {
          "upTo": "1950000",
          "rateNum": "5105"
        },
        {
          "upTo": "3300000",
          "rateNum": "10210"
        },
        {
          "upTo": "6950000",
          "rateNum": "20420"
        },
        {
          "upTo": "9000000",
          "rateNum": "23483"
        },
        {
          "upTo": "18000000",
          "rateNum": "33693"
        },
        {
          "upTo": "40000000",
          "rateNum": "40840"
        },
        {
          "upTo": null,
          "rateNum": "45945"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "guardSalary",
      "op": "round.clamp",
      "args": [
        "$in.annualSalaryJpy"
      ],
      "hardMin": "0",
      "hardMax": "20000000",
      "errorField": "annualSalaryJpy"
    },
    {
      "id": "largeFirmValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.works20hPlusAtLargeFirm"
      ]
    },
    {
      "id": "guardLargeFirm",
      "op": "round.clamp",
      "args": [
        "$n.largeFirmValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "works20hPlusAtLargeFirm"
    },
    {
      "id": "targetWallVal",
      "op": "lookup.exact",
      "args": [
        "$p.targetWallTable",
        "$in.targetWallJpy"
      ]
    },
    {
      "id": "guardTargetWall",
      "op": "round.clamp",
      "args": [
        "$n.targetWallVal"
      ],
      "hardMin": "1060000",
      "hardMax": "1780000",
      "errorField": "targetWallJpy"
    },
    {
      "id": "guardHourlyWage",
      "op": "round.clamp",
      "args": [
        "$in.hourlyWageJpy"
      ],
      "hardMin": "500",
      "hardMax": "20000",
      "errorField": "hourlyWageJpy"
    },
    {
      "id": "shiftHoursVal",
      "op": "lookup.exact",
      "args": [
        "$p.shiftHoursTable",
        "$in.shiftHours"
      ]
    },
    {
      "id": "guardShiftHours",
      "op": "round.clamp",
      "args": [
        "$n.shiftHoursVal"
      ],
      "hardMin": "4",
      "hardMax": "8",
      "errorField": "shiftHours"
    },
    {
      "id": "zeroVal",
      "op": "math.add",
      "args": [
        "$p.zero",
        "$p.zero"
      ]
    },
    {
      "id": "isLargeFirmFlag",
      "op": "lookup.exact",
      "args": [
        "$p.isLargeFirmTable",
        "$in.works20hPlusAtLargeFirm"
      ],
      "requires": [
        "$n.guardLargeFirm"
      ]
    },
    {
      "id": "isLargeFirm",
      "op": "logic.gt",
      "args": [
        "$n.isLargeFirmFlag",
        "$n.zeroVal"
      ]
    },
    {
      "id": "gte106",
      "op": "logic.gte",
      "args": [
        "$in.annualSalaryJpy",
        "$p.wall106"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "crosses106Wall",
      "op": "logic.and",
      "args": [
        "$n.isLargeFirm",
        "$n.gte106"
      ]
    },
    {
      "id": "crossesResidentTaxWall",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryJpy",
        "$p.wallResident"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "crosses130Wall",
      "op": "logic.gte",
      "args": [
        "$in.annualSalaryJpy",
        "$p.wall130"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "crossesDependentTaxWall",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryJpy",
        "$p.wallDependent"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "crossesIncomeTaxWall2026",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryJpy",
        "$p.wallIncomeTax2026"
      ],
      "requires": [
        "$n.guardSalary"
      ]
    },
    {
      "id": "c106Num",
      "op": "logic.if",
      "args": [
        "$n.crosses106Wall",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "cResNum",
      "op": "logic.if",
      "args": [
        "$n.crossesResidentTaxWall",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "c130Num",
      "op": "logic.if",
      "args": [
        "$n.crosses130Wall",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "cDepNum",
      "op": "logic.if",
      "args": [
        "$n.crossesDependentTaxWall",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "cIncNum",
      "op": "logic.if",
      "args": [
        "$n.crossesIncomeTaxWall2026",
        "$p.one",
        "$p.zero"
      ]
    },
    {
      "id": "wSum1",
      "op": "math.add",
      "args": [
        "$n.c106Num",
        "$n.cResNum"
      ]
    },
    {
      "id": "wSum2",
      "op": "math.add",
      "args": [
        "$n.wSum1",
        "$n.c130Num"
      ]
    },
    {
      "id": "wSum3",
      "op": "math.add",
      "args": [
        "$n.wSum2",
        "$n.cDepNum"
      ]
    },
    {
      "id": "wallsCrossedCount",
      "op": "math.add",
      "args": [
        "$n.wSum3",
        "$n.cIncNum"
      ]
    },
    {
      "id": "abovePivot",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryJpy",
        "$p.empDedPivot"
      ]
    },
    {
      "id": "empDedLow",
      "op": "math.min",
      "args": [
        "$in.annualSalaryJpy",
        "$p.empDedMin2026"
      ]
    },
    {
      "id": "empDedHighPct",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualSalaryJpy",
        "$p.thirty",
        "$p.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "empDedHighRaw",
      "op": "math.add",
      "args": [
        "$n.empDedHighPct",
        "$p.empDedAdd"
      ]
    },
    {
      "id": "empDedHighFloor",
      "op": "math.max",
      "args": [
        "$p.empDedMin2026",
        "$n.empDedHighRaw"
      ]
    },
    {
      "id": "empDedHighCapped",
      "op": "math.min",
      "args": [
        "$p.empDedCap",
        "$n.empDedHighFloor"
      ]
    },
    {
      "id": "employmentDeductionJpy",
      "op": "logic.if",
      "args": [
        "$n.abovePivot",
        "$n.empDedHighCapped",
        "$n.empDedLow"
      ]
    },
    {
      "id": "socIns106Amount",
      "op": "math.mulDivRound",
      "args": [
        "$in.annualSalaryJpy",
        "$p.socIns106RateNum",
        "$p.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "afterEmpDed",
      "op": "math.sub",
      "args": [
        "$in.annualSalaryJpy",
        "$n.employmentDeductionJpy"
      ]
    },
    {
      "id": "nhiBaseRaw",
      "op": "math.sub",
      "args": [
        "$n.afterEmpDed",
        "$p.basicDedResident"
      ]
    },
    {
      "id": "nhiBase",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.nhiBaseRaw"
      ]
    },
    {
      "id": "nhiVar",
      "op": "math.mulDivRound",
      "args": [
        "$n.nhiBase",
        "$p.nhiRateNum",
        "$p.thousand"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nhiTotal",
      "op": "math.add",
      "args": [
        "$p.nhiPerCapita",
        "$n.nhiVar"
      ]
    },
    {
      "id": "socIns130Amount",
      "op": "math.add",
      "args": [
        "$p.natPensionAnnual",
        "$n.nhiTotal"
      ]
    },
    {
      "id": "socInsNon106",
      "op": "logic.if",
      "args": [
        "$n.crosses130Wall",
        "$n.socIns130Amount",
        "$n.zeroVal"
      ]
    },
    {
      "id": "socialInsuranceJpy",
      "op": "logic.if",
      "args": [
        "$n.crosses106Wall",
        "$n.socIns106Amount",
        "$n.socInsNon106"
      ]
    },
    {
      "id": "afterBasicInc",
      "op": "math.sub",
      "args": [
        "$n.afterEmpDed",
        "$p.basicDedIncome2026"
      ]
    },
    {
      "id": "taxableIncomeRaw",
      "op": "math.sub",
      "args": [
        "$n.afterBasicInc",
        "$n.socialInsuranceJpy"
      ]
    },
    {
      "id": "taxableIncomeJpy",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.taxableIncomeRaw"
      ]
    },
    {
      "id": "incomeTaxNode",
      "op": "tier.progressive",
      "args": [
        "$n.taxableIncomeJpy",
        "$p.incomeTaxBrackets"
      ],
      "thresholdScale": "$p.one",
      "rateDenominator": "100000",
      "roundAt": "total",
      "rounding": "FLOOR"
    },
    {
      "id": "incomeTaxJpy",
      "op": "math.add",
      "args": [
        "$n.incomeTaxNode",
        "$n.zeroVal"
      ]
    },
    {
      "id": "taxableResRaw",
      "op": "math.sub",
      "args": [
        "$n.nhiBaseRaw",
        "$n.socialInsuranceJpy"
      ]
    },
    {
      "id": "taxableResidentJpy",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.taxableResRaw"
      ]
    },
    {
      "id": "residentIncomeLevy",
      "op": "math.mulDivRound",
      "args": [
        "$n.taxableResidentJpy",
        "$p.ten",
        "$p.hundred"
      ],
      "rounding": "FLOOR"
    },
    {
      "id": "residentTaxWhenCrossed",
      "op": "math.add",
      "args": [
        "$p.residentPerCapita",
        "$n.residentIncomeLevy"
      ]
    },
    {
      "id": "residentTaxJpy",
      "op": "logic.if",
      "args": [
        "$n.crossesResidentTaxWall",
        "$n.residentTaxWhenCrossed",
        "$n.zeroVal"
      ]
    },
    {
      "id": "dedSum1",
      "op": "math.add",
      "args": [
        "$n.socialInsuranceJpy",
        "$n.incomeTaxJpy"
      ]
    },
    {
      "id": "totalDeductionJpy",
      "op": "math.add",
      "args": [
        "$n.dedSum1",
        "$n.residentTaxJpy"
      ]
    },
    {
      "id": "netRaw",
      "op": "math.sub",
      "args": [
        "$in.annualSalaryJpy",
        "$n.totalDeductionJpy"
      ]
    },
    {
      "id": "netTakeHomeJpy",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.netRaw"
      ]
    },
    {
      "id": "hasSalary",
      "op": "logic.gt",
      "args": [
        "$in.annualSalaryJpy",
        "$n.zeroVal"
      ]
    },
    {
      "id": "effDenom",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$in.annualSalaryJpy",
        "$p.one"
      ]
    },
    {
      "id": "effBurdenRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalDeductionJpy",
        "$p.tenThousand",
        "$n.effDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveBurdenBps",
      "op": "logic.if",
      "args": [
        "$n.hasSalary",
        "$n.effBurdenRaw",
        "$n.zeroVal"
      ]
    },
    {
      "id": "headroomToTargetJpy",
      "op": "math.sub",
      "args": [
        "$n.targetWallVal",
        "$in.annualSalaryJpy"
      ],
      "requires": [
        "$n.guardTargetWall"
      ]
    },
    {
      "id": "remainingSafeYen",
      "op": "math.max",
      "args": [
        "$n.zeroVal",
        "$n.headroomToTargetJpy"
      ]
    },
    {
      "id": "safeHoursTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.remainingSafeYen",
        "$p.ten",
        "$in.hourlyWageJpy"
      ],
      "rounding": "FLOOR",
      "requires": [
        "$n.guardHourlyWage"
      ]
    },
    {
      "id": "yenPerShift",
      "op": "math.mul",
      "args": [
        "$in.hourlyWageJpy",
        "$n.shiftHoursVal"
      ],
      "requires": [
        "$n.guardShiftHours"
      ]
    },
    {
      "id": "safeShiftsTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.remainingSafeYen",
        "$p.ten",
        "$n.yenPerShift"
      ],
      "rounding": "FLOOR"
    }
  ],
  "outputs": [
    {
      "id": "netTakeHomeJpy",
      "ref": "$n.netTakeHomeJpy",
      "type": "money",
      "primary": true
    },
    {
      "id": "totalDeductionJpy",
      "ref": "$n.totalDeductionJpy",
      "type": "money",
      "primary": true
    },
    {
      "id": "safeHoursTenths",
      "ref": "$n.safeHoursTenths",
      "type": "integer",
      "primary": true
    },
    {
      "id": "headroomToTargetJpy",
      "ref": "$n.headroomToTargetJpy",
      "type": "money",
      "primary": true
    },
    {
      "id": "crosses106Wall",
      "ref": "$n.crosses106Wall",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "crossesResidentTaxWall",
      "ref": "$n.crossesResidentTaxWall",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "crosses130Wall",
      "ref": "$n.crosses130Wall",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "crossesDependentTaxWall",
      "ref": "$n.crossesDependentTaxWall",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "crossesIncomeTaxWall2026",
      "ref": "$n.crossesIncomeTaxWall2026",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "wallsCrossedCount",
      "ref": "$n.wallsCrossedCount",
      "type": "integer",
      "primary": false
    },
    {
      "id": "employmentDeductionJpy",
      "ref": "$n.employmentDeductionJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "socialInsuranceJpy",
      "ref": "$n.socialInsuranceJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "taxableIncomeJpy",
      "ref": "$n.taxableIncomeJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "incomeTaxJpy",
      "ref": "$n.incomeTaxJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "residentTaxJpy",
      "ref": "$n.residentTaxJpy",
      "type": "money",
      "primary": false
    },
    {
      "id": "effectiveBurdenBps",
      "ref": "$n.effectiveBurdenBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "safeShiftsTenths",
      "ref": "$n.safeShiftsTenths",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
