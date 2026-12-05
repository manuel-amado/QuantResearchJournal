# Robustness Stress, Beta-Drift Quarantine & Portfolio Orthogonality

## 1. Outlier Fragility (`Ex-Top1` & `Ex-Top3` Stress)

A genuine structural risk premium must exhibit distributed expectancy across its trade distribution rather than relying on a single tail event. Every candidate undergoes an **outlier amputation gate**:

- Removing the single most profitable trade (`Ex-Top1`) must never turn net PnL negative or drop Profit Factor below $\text{PF}_{\text{ex-top1}} \ge 1.15$.
- Removing the top 3 trades or best calendar year must preserve positive expectancy.

Strategies that fail this check are quarantined as tail-luck artifacts rather than repeatable alpha.

---

## 2. Detrended Beta-Drift Quarantine & Treynor–Mazuy Convexity

Directional strategies operating in secularly trending markets often masquerade passive market beta as algorithmic timing skill. To separate true market timing from passive drift:

1. **Zero-Mean Synthetic Benchmark ($\mu = 0$):** Strategy signals are evaluated on detrended asset returns where secular drift is removed. Any engine whose expectancy collapses without underlying upward drift is rejected.
2. **White's Reality Check ($N = 10,000$ Bootstrap):** Null-hypothesis resampling verifies statistical dominance ($p < 0.05$).
3. **Treynor–Mazuy Convexity Test ($\gamma \ge 0$):** Regression of strategy excess returns against benchmark returns and squared benchmark returns confirms positive timing convexity rather than static directional exposure.

---

## 3. The Volatility-Targeting Double-Penalty Paradox

Classical volatility targeting scales position size inversely to trailing realized volatility ($w_t \propto \sigma_{\text{target}} / \hat{\sigma}_{t-1}$). Empirical audits across multi-asset engines reveal a structural failure mode when combined with ATR-normalized stops:

- **Double Penalty on Shock Rebounds:** Because stop distance already scales with current volatility (ATR), multiplying lot size inversely by realized volatility compresses risk exposure precisely after liquidity shocks—when conditional expected risk premia are highest—while expanding leverage during pre-crash volatility compression.
- **Institutional Resolution:** Position sizing must separate volatility-regime filtering from double-inverse exposure compression, preserving constant $1R$ risk budgets calibrated via Monte Carlo drawdown constraints.

---

## 4. Fundamental Law of Active Management & Orthogonality

Following Grinold & Kahn, portfolio Information Ratio scales with Information Coefficient ($\text{IC}$) and effective independent breadth ($BR$):

$$\text{IR} \approx \text{IC} \cdot \sqrt{BR}$$

Adding correlated variations of the same factor creates **Asset Stuffing** without expanding $BR$. Every new engine must maintain near-zero daily PnL correlation ($r < 0.20$) against the existing ensemble so diversification genuinely compresses portfolio drawdown without diluting risk-adjusted returns.
