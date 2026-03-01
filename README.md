# Bond Yield Calculator

Full-stack bond yield calculator built with NestJS and React (TypeScript). Computes current yield, yield to maturity (YTM) via bisection, total interest earned, premium/discount classification, and a per-period cash flow schedule.

## Architecture

```
backend/
  src/
    bond/
      controller   ← HTTP boundary (POST /bond/calculate)
      service       ← orchestration (no math)
      engine/
        bond-math   ← pure functions: YTM (bisection), current yield
        cashflow    ← pure function: cash flow schedule generator
      dto/          ← request validation (class-validator) + response shape

frontend/
  src/
    api/            ← fetch wrapper for the backend
    components/     ← BondForm, ResultsCard, CashflowTable
    types/          ← TypeScript interfaces mirroring backend DTOs
```

**Design principle:** the `engine/` layer contains pure functions with zero framework dependencies. The service orchestrates them; the controller handles HTTP. Changing a formula never requires touching the controller, and swapping the transport layer never requires touching the math.

## Formulas

**Current Yield**

$$CY = \frac{FV \times c}{P}$$

**Bond Price (DCF)**

$$P = \sum_{t=1}^{n} \frac{C}{(1 + r)^t} + \frac{FV}{(1 + r)^n}$$

where $C = \frac{FV \times c}{k}$, $n = T \times k$, and $r$ is the per-period yield.

**Yield to Maturity**

YTM is the rate $r$ that satisfies $P = \text{BondPrice}(r)$. There is no closed-form solution when coupons are present, so it is solved numerically.

| Symbol | Meaning |
|--------|---------|
| $FV$   | Face value |
| $c$    | Annual coupon rate (decimal) |
| $P$    | Market price |
| $T$    | Years to maturity |
| $k$    | Coupon frequency (1 = annual, 2 = semi-annual) |
| $C$    | Coupon payment per period |
| $n$    | Total number of periods |

## Why Bisection

| Criterion | Bisection | Newton-Raphson |
|-----------|-----------|----------------|
| Convergence guarantee | Always converges if bracket is valid | Can diverge with poor initial guess |
| Requires derivative | No | Yes |
| Implementation complexity | Minimal | Moderate |
| Speed | ~50 iterations for 1e-10 tolerance | ~5-8 iterations |
| Debuggability | Trivial — bounds shrink monotonically | Harder to trace divergence |

Bisection was chosen because reliability matters more than speed for a single-bond calculation that runs in < 1ms. It requires no derivative computation, never diverges, and is trivial to explain in an interview. The bounds `[-0.5, 10.0]` cover negative yields through extreme discount scenarios.

## Assumptions

- Coupons are paid at fixed intervals (annual or semi-annual), equally spaced.
- The bond pays face value at maturity (bullet repayment, no amortisation).
- Settlement date defaults to today; all payment dates are derived by advancing calendar months.
- `annualCouponRate` is passed as a decimal (e.g. `0.05` for 5%).
- `yearsToMaturity` is a positive integer.
- YTM is annualised as `perPeriodRate × periodsPerYear` (simple convention, not compounded).

## Running the Project

### Prerequisites

- Node.js >= 20
- npm

### Backend (port 3000)

```bash
cd backend
npm install
npm run start:dev
```

Swagger UI: [http://localhost:3000/api](http://localhost:3000/api)

### Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Tests

```bash
cd backend
npm test
```

## API

### `POST /bond/calculate`

**Request**

```json
{
  "faceValue": 1000,
  "annualCouponRate": 0.05,
  "marketPrice": 950,
  "yearsToMaturity": 5,
  "couponFrequency": 2
}
```

`couponFrequency`: `1` = annual, `2` = semi-annual.

**Response**

```json
{
  "currentYield": 0.05263157894736842,
  "yieldToMaturity": 0.061776246409019464,
  "totalInterestEarned": 250,
  "premiumOrDiscount": "discount",
  "cashFlowSchedule": [
    {
      "period": 1,
      "date": "2026-09-01",
      "couponPayment": 25,
      "cumulativeInterest": 25,
      "remainingPrincipal": 1000
    },
    {
      "period": 2,
      "date": "2027-03-01",
      "couponPayment": 25,
      "cumulativeInterest": 50,
      "remainingPrincipal": 1000
    },
    "... remaining periods ...",
    {
      "period": 10,
      "date": "2031-03-01",
      "couponPayment": 25,
      "cumulativeInterest": 250,
      "remainingPrincipal": 0
    }
  ]
}
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | NestJS 10, TypeScript 5 |
| Frontend | React 19, Vite 7, TypeScript 5 |
| Validation | class-validator, class-transformer |
| Docs | Swagger / OpenAPI 3 |
| Tests | Jest, ts-jest |
