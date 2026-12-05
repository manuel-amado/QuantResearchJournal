# Crowding, Live Concurrency & Capital Granularity

## 1. Crowding & Alpha Decay (Chordia, Subrahmanyam & Tong)

Empirical market microstructure literature demonstrates that simple, widely published technical anomalies suffer progressive **alpha decay** once institutional and retail capital crowds into identical liquidity pools:

- As transaction costs fell and algorithmic execution commoditized classic daily oscillators and breakout heuristics, out-of-sample $t$-statistics compressed toward zero.
- Sustainable edges persist primarily around **structural institutional constraints**: mandatory benchmark rebalancing, calendar liquidity flows, volatility regime transitions, and cross-asset risk-transfer asymmetries where counterparties are price-insensitive.

---

## 2. Live Concurrency vs. Close-Date Aggregation Bias

Evaluating multi-strategy portfolios strictly by closed-trade timestamps (`out_date`) creates dangerous blind spots:

- **Hidden Peak Exposure:** Multiple engines may close on different days while having remained simultaneously open during the same macro shock, causing realized portfolio drawdown to breach risk limits even when closed-date statistics appear benign.
- **Sweep-Line Concurrency Auditing:** Exact open-interval sweep-line accounting measures peak simultaneous $R$-exposure tick by tick across the entire ensemble, enforcing strict portfolio concurrency caps (e.g., $\le 3.5R$–$5.0R$ depending on account mandate) before capital allocation.

---

## 3. Minimum Lot Granularity & Capital Feasibility

Theoretical volatility-parity weights fail when applied to finite accounts subject to exchange or CFD minimum contract sizes (`0.01` lots / contract increments):

- **Rounding Distortion:** In smaller accounts, rounding fractional risk budgets up or down to minimum tradable lot steps breaks equal-risk allocation and concentrates portfolio variance in high-tick-value instruments.
- **Profile-Specific Eligibility:** Rather than forcing one theoretical portfolio across incompatible capital bases, each engine is audited for physical lot feasibility per account tier, disabling ineligible venues instead of distorting position risk.
