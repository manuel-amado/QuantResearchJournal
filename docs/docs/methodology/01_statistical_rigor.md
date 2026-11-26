# Statistical Rigor & The Deflated Sharpe Ratio

## 1. The Multiple Testing Curse

In quantitative financial research, the probability of selecting an overfitted model increases monotonically with the number of trials evaluated. 

If $K$ independent strategy variations are tested at a standard nominal significance level $\alpha = 0.05$:
$$\text{False Discovery Rate} = 1 - (1 - \alpha)^K \longrightarrow 1.0 \quad \text{as } K \gg 100$$

When algorithms mine thousands of parameter permutations, traditional backtested Sharpe ratios become statistical artifacts.

---

## 2. The Deflated Sharpe Ratio (Bailey & López de Prado)

The Deflated Sharpe Ratio (DSR) corrects for selection bias and non-normal asset return profiles:

$$\text{DSR} = Z\left[ \frac{(\widehat{SR} - SR^*) \sqrt{T-1}}{\sqrt{1 - \gamma_3 \widehat{SR} + \frac{\gamma_4 - 1}{4} \widehat{SR}^2}} \right]$$

Where:
- $\widehat{SR}$: Sample annualized Sharpe ratio.
- $SR^*$: Expected maximum Sharpe ratio given $K$ trials.
- $T$: Track record sample length.
- $\gamma_3, \gamma_4$: Skewness and kurtosis of daily returns.

Any model exhibiting $\text{DSR} \le 0.50$ is rejected as a statistical false positive.
