# LAW-SPEC: Japan 2026 Annual Income Walls (`jp-income-wall`)

## 1. Metadata & Effective Window
- **App Slug**: `jp-income-wall`
- **Jurisdiction**: Japan (JP)
- **Statute / Scheme**: Reiwa 8 (2026) Income Tax Reform (178万円 Income Tax Wall, 136万円 Dependent/Spouse Tax Wall, ~119万円 Resident Tax Wall) & MHLW Social Insurance Walls (106万円 / 130万円)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: JPY (¥); exact integer yen thresholds.
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | National Tax Agency (国税庁 / NTA) | 令和8年分（2026年）所得税の基礎控除・給与所得控除の見直し（178万円の壁・扶養136万円） | https://www.nta.go.jp/users/gensen/index.htm |
| S2 | Ministry of Health, Labour and Welfare (厚生労働省 / MHLW) | 年収の壁・支援強化パッケージ及び社会保険適用拡大（106万円・130万円の壁） | https://www.mhlw.go.jp/stf/taiou_001_00002.html |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualSalaryJpy` | integer | `>= 0` | `1500000` | Annual gross part-time/employment salary in JPY. |
| `works20hPlusAtLargeFirm` | boolean | `true` \| `false` | `false` | Meets social insurance short-time worker requirements (≥20h/wk, ≥51 employees). |

### 3.2 Core Statutory Constants (2026 Reiwa 8)
1. **National Income Tax Wall (2026)**: **`¥1,780,000`** (raised from ¥1,030,000 in 2024 and ¥1,600,000 in 2025 via higher basic + employment income deductions; settled at 2026 year-end adjustment, S1).
2. **Tax Dependent / Spouse Deduction Ceiling (2026)**: **`¥1,360,000`** (S1).
3. **Resident Tax Non-Taxable Wall**: ~**`¥1,190,000`** (varies slightly by municipality, S1).
4. **Social Insurance Walls**:
   - **106万円 Wall** (`¥1,060,000` / ¥88,000/mo at ≥51-employee firms working ≥20h/wk; wage requirement under legislative phase-out toward ≥20h/wk test, S2).
   - **130万円 Wall** (`¥1,300,000` loss of Category 3 dependent health/pension coverage, S2).

### 3.3 Exact Calculation Algorithm
```text
crosses106Wall = works20hPlusAtLargeFirm and (annualSalaryJpy >= 1060000)
crossesResidentTaxWall = (annualSalaryJpy > 1190000)
crosses130Wall = (annualSalaryJpy >= 1300000)
crossesDependentTaxWall = (annualSalaryJpy > 1360000)
crossesIncomeTaxWall2026 = (annualSalaryJpy > 1780000)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (¥1,050,000 — below all walls)**: `annualSalaryJpy=1050000, works20hPlusAtLargeFirm=true, crosses106Wall=false, crosses130Wall=false, crossesIncomeTaxWall2026=false` (S1).
2. **Case 2 (¥1,300,000 — crosses 130万円 social insurance wall, still inside 136万円 tax dependent & 178万円 income tax walls)**: `annualSalaryJpy=1300000, works20hPlusAtLargeFirm=false, crosses130Wall=true, crossesDependentTaxWall=false, crossesIncomeTaxWall2026=false` (S2).
3. **Case 3 (¥1,360,000 exact — still inside 2026 tax dependent ceiling)**: `annualSalaryJpy=1360000, works20hPlusAtLargeFirm=false, crossesDependentTaxWall=false, crossesIncomeTaxWall2026=false` (S1).
4. **Case 4 (¥1,780,000 exact — 2026 income tax still ¥0)**: `annualSalaryJpy=1780000, works20hPlusAtLargeFirm=false, crossesDependentTaxWall=true, crossesIncomeTaxWall2026=false` (S1).
5. **Case 5 (¥1,780,001 — crosses 2026 178万円 income tax wall)**: `annualSalaryJpy=1780001, works20hPlusAtLargeFirm=false, crossesIncomeTaxWall2026=true` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit Finding (`OUTDATED_YEAR`)**: `calc.js:3-69` implements the 2025 Reiwa 7 model (`¥1,600,000` income tax wall, `¥1,100,000` resident tax wall) instead of 2026 Reiwa 8 (`¥1,780,000` income tax wall, `¥1,360,000` dependent ceiling, `~¥1,190,000` resident tax wall), charging `¥9,189` income tax at `¥1,780,000` where 2026 tax is `¥0`.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 Japan income walls (178万円 income tax, 136万円 dependent/spouse, ~119万円 resident tax, 106/130万円 social insurance) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b4 | `implementation-bug` | Read-only audit vs `calc.js`: runtime still uses 2025 Reiwa 7 160万円 threshold instead of 2026 Reiwa 8 178万円 reform (`OUTDATED_YEAR`). | S1, S2 |
