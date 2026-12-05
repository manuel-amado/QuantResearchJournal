# Statistical Rigor, Multiple Testing & PBO

## 1. The Multiple Testing Curse & Selection Bias

In systematic quantitative research, evaluating $K$ candidate variations without adjusting significance thresholds guarantees false positives. At a nominal $\alpha = 0.05$:

$$\text{False Discovery Rate} = 1 - (1 - \alpha)^K \longrightarrow 1.0 \quad \text{as } K \gg 100$$

Traditional backtest metrics (gross Sharpe ratio, raw Profit Factor) become statistical artifacts when hundreds or thousands of parameter combinations are tested on finite historical samples.

---

## 2. Harvey, Liu & Zhu ($t \ge 3.00$) Significance Hurdle

Following Harvey, Liu & Zhu (2016), classical significance barriers ($t \ge 2.00$) fail under multi-hypothesis mining. All research tracks require out-of-sample verification against:

$$t\text{-stat} = \frac{\bar{r}}{\sigma_r / \sqrt{N}} \ge 3.00$$

This hurdle controls for data-snooping across cumulative research trials and prevents fragile anomalies from entering production.

---

## 3. The Deflated Sharpe Ratio (Bailey & López de Prado)

The Deflated Sharpe Ratio ($\text{DSR}$) corrects the observed Sharpe ratio for multiple testing ($K$ trials), sample length ($T$), skewness ($\gamma_3$), and kurtosis ($\gamma_4$) of returns:

$$\text{DSR} = \Phi\left[ \frac{(\widehat{SR} - SR^*) \sqrt{T-1}}{\sqrt{1 - \gamma_3 \widehat{SR} + \frac{\gamma_4 - 1}{4} \widehat{SR}^2}} \right]$$

Where $SR^*$ is the expected maximum Sharpe ratio achievable purely by chance after $K$ independent trials. Any strategy exhibiting $\text{DSR} \le 0.50$ is automatically rejected.

---

## 4. Probability of Backtest Overfitting ($\text{PBO} < 0.15$)

Using **Combinatorially Symmetric Cross-Validation (CSCV)**, historical return paths are partitioned into $S$ disjoint sub-periods and recombined across $\binom{S}{S/2}$ in-sample / out-of-sample splits. We measure the fraction of combinations where the in-sample optimal configuration underperforms the out-of-sample median:

- **Acceptance Threshold:** $\text{PBO} < 0.15$
- **Strict Tripartite Segregation:** Strategies are evaluated under chronological `65% In-Sample / 23% Out-of-Sample / 12% Blind Holdout` partitioning, with zero post-hoc parameter pruning by calendar day or hour without ex-ante economic rationale.
