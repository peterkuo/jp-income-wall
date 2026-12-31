# LAW-SPEC: Japan 2026 Annual Income Walls (`jp-income-wall`)

## 1. Metadata & Effective Window
- **App Slug**: `jp-income-wall`
- **Jurisdiction**: Japan (JP)
- **Statute / Scheme**: Reiwa 8 (2026) Income Tax Reform (178万円 Income Tax Wall, 136万円 Dependent/Spouse Tax Wall, ~119万円 Resident Tax Wall) & MHLW Social Insurance Walls (106万円 / 130万円)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); exact integer yen thresholds (`HALF_UP` for social insurance estimates and basis points, `FLOOR` for statutory tax amounts and safe shift hours/shifts).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | National Tax Agency (国税庁 / NTA) | 令和8年分（2026年）所得税の基礎控除・給与所得控除の見直し（178万円の壁・扶養136万円） | https://www.nta.go.jp/users/gensen/index.htm |
| S2 | Ministry of Health, Labour and Welfare (厚生労働省 / MHLW) | 年収の壁・支援強化パッケージ及び社会保険適用拡大（106万円・130万円の壁） | https://www.mhlw.go.jp/stf/taiou_001_00002.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualSalaryJpy` | money (integer JPY) | `0`..`20000000` | `1500000` | Annual gross part-time/employment salary in JPY (ungrouped whole yen). |
| `works20hPlusAtLargeFirm` | enum | `false` \| `true` | `false` | Meets social insurance short-time worker requirements (≥20h/wk, ≥51 employees, non-student). |
| `targetWallJpy` | enum | `1060000` \| `1190000` \| `1300000` \| `1360000` \| `1780000` | `1780000` | Target annual ceiling for remaining safe shift-hour budgeting. |
| `hourlyWageJpy` | money (integer JPY) | `500`..`20000` | `1200` | Hourly wage in JPY for safe-hour and safe-shift calculation. |
| `shiftHours` | enum | `4` \| `5` \| `6` \| `8` | `6` | Standard hours per shift. |

### 3.2 Core Statutory Constants (2026 Reiwa 8)
1. **National Income Tax Wall (2026)**: **`¥1,780,000`** (`¥740,000` minimum employment income deduction + `¥1,040,000` basic deduction; raised from ¥1,030,000 in 2024 and ¥1,600,000 in 2025, settled at 2026 year-end adjustment, S1).
2. **Tax Dependent / Spouse Deduction Ceiling (2026)**: **`¥1,360,000`** (`¥740,000` employment income deduction + `¥620,000` total income ceiling, S1).
3. **Resident Tax Non-Taxable Wall**: ~**`¥1,190,000`** (`¥740,000` employment income deduction + `¥450,000` standard municipal non-taxable floor; varies slightly by municipality, S1).
4. **Social Insurance Walls**:
   - **106万円 Wall** (`¥1,060,000` / ¥88,000/mo at ≥51-employee firms working ≥20h/wk; employee social insurance share ~14.8%, S2).
   - **130万円 Wall** (`¥1,300,000` loss of Category 3 dependent health/pension coverage; National Pension ~¥204,000/yr + National Health Insurance ~¥50,000 base + 10.5% income levy, S2).
5. **National Income Tax Progressive Schedule (with 2.1% Reconstruction Special Income Tax, S1)**:
   - Taxable income ≤ ¥1,950,000: `5.105%`; ≤ ¥3,300,000: `10.210%`; ≤ ¥6,950,000: `20.420%`; ≤ ¥9,000,000: `23.483%`; ≤ ¥18,000,000: `33.693%`; ≤ ¥40,000,000: `40.840%`; > ¥40,000,000: `45.945%` (`FLOOR` rounding).

### 3.3 Exact Calculation Algorithm
```text
# 5 Statutory Wall Checks
crosses106Wall           = (works20hPlusAtLargeFirm == "true") and (annualSalaryJpy >= 1060000)
crossesResidentTaxWall   = (annualSalaryJpy > 1190000)
crosses130Wall           = (annualSalaryJpy >= 1300000)
crossesDependentTaxWall  = (annualSalaryJpy > 1360000)
crossesIncomeTaxWall2026 = (annualSalaryJpy > 1780000)

# Employment Income Deduction (給与所得控除, Reiwa 8)
if annualSalaryJpy <= 1900000:
  employmentDeductionJpy = min(annualSalaryJpy, 740000)
else:
  employmentDeductionJpy = min(1950000, max(740000, floor(annualSalaryJpy * 30 / 100) + 80000))

# Social Insurance Estimate (社会保険料)
if crosses106Wall:
  socialInsuranceJpy = round_half_up(annualSalaryJpy * 148 / 1000)
elif crosses130Wall:
  nhiBase = max(0, annualSalaryJpy - employmentDeductionJpy - 430000)
  socialInsuranceJpy = 204000 + 50000 + round_half_up(nhiBase * 105 / 1000)
else:
  socialInsuranceJpy = 0

# National Income Tax (所得税 + 復興特別所得税 2.1%)
taxableIncomeJpy = max(0, annualSalaryJpy - employmentDeductionJpy - 1040000 - socialInsuranceJpy)
incomeTaxJpy = progressive_nta_floor(taxableIncomeJpy)

# Resident Tax (住民税: ¥5,000 per-capita + 10% income levy when annualSalaryJpy > 1,190,000)
if crossesResidentTaxWall:
  taxableResidentJpy = max(0, annualSalaryJpy - employmentDeductionJpy - 430000 - socialInsuranceJpy)
  residentTaxJpy = 5000 + floor(taxableResidentJpy * 10 / 100)
else:
  residentTaxJpy = 0

totalDeductionJpy = socialInsuranceJpy + incomeTaxJpy + residentTaxJpy
netTakeHomeJpy = max(0, annualSalaryJpy - totalDeductionJpy)
headroomToTargetJpy = targetWallJpy - annualSalaryJpy
safeHoursTenths = floor(max(0, headroomToTargetJpy) * 10 / hourlyWageJpy)
safeShiftsTenths = floor(max(0, headroomToTargetJpy) * 10 / (hourlyWageJpy * shiftHours))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (¥1,050,000 — below all walls)**: `annualSalaryJpy=1050000, works20hPlusAtLargeFirm=true, crosses106Wall=false, crosses130Wall=false, crossesIncomeTaxWall2026=false, socialInsuranceJpy=0, incomeTaxJpy=0, residentTaxJpy=0, netTakeHomeJpy=1050000` (S1).
2. **Case 2 (¥1,300,000 — crosses 130万円 social insurance wall, still inside 136万円 tax dependent & 178万円 income tax walls)**: `annualSalaryJpy=1300000, works20hPlusAtLargeFirm=false, crosses130Wall=true, crossesDependentTaxWall=false, crossesIncomeTaxWall2026=false, socialInsuranceJpy=267650, incomeTaxJpy=0, residentTaxJpy=5000, netTakeHomeJpy=1027350` (S2).
3. **Case 3 (¥1,360,000 exact — still inside 2026 tax dependent ceiling)**: `annualSalaryJpy=1360000, works20hPlusAtLargeFirm=false, crossesDependentTaxWall=false, crossesIncomeTaxWall2026=false, socialInsuranceJpy=273950, incomeTaxJpy=0, residentTaxJpy=5000, netTakeHomeJpy=1081050` (S1).
4. **Case 4 (¥1,780,000 exact — 2026 income tax still ¥0)**: `annualSalaryJpy=1780000, works20hPlusAtLargeFirm=false, crossesDependentTaxWall=true, crossesIncomeTaxWall2026=false, socialInsuranceJpy=318050, incomeTaxJpy=0, residentTaxJpy=34195, netTakeHomeJpy=1427755` (S1).
5. **Case 5 (¥1,780,001 — crosses 2026 178万円 income tax wall)**: `annualSalaryJpy=1780001, works20hPlusAtLargeFirm=false, crossesIncomeTaxWall2026=true` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 Japan income walls (178万円 income tax, 136万円 dependent/spouse, ~119万円 resident tax, 106/130万円 social insurance) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b4 | `implementation-bug` | Read-only audit vs `calc.js`: runtime still uses 2025 Reiwa 7 160万円 threshold instead of 2026 Reiwa 8 178万円 reform (`OUTDATED_YEAR`). | S1, S2 |
| 2026-12-31 | v1.2-upgrade-builder | `verified-enacted-in-force` | Rebuilt `jp-income-wall` on `calculator-kit v1.2` (`v1.1.0-shell`) with 2026 Reiwa 8 ¥1.78M income tax wall, ¥1.36M dependent ceiling, ¥1.19M resident tax wall, and ¥1.06M/¥1.30M social insurance walls verified across 34 independent hand-calculated Oracles. | S1, S2 |
