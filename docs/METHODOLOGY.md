# Emission Calculation & Uncertainty Methodology

## 1. Core Activity-Based Model

Each emission line item $i$ follows the transparent IPCC activity-based identity:

$$E_i = A_i \times EF_i$$

where:
- $A_i$ is the annualized per-person activity quantity (e.g., $\text{km/yr}$, $\text{kWh/yr}$, $\text{m}^3/\text{yr}$, $\text{kg/yr}$, or $\text{servings/yr}$),
- $EF_i$ is the versioned emission factor from the active registry (`v2024.1` or `v2023.1`).

### Household Allocation
Shared residential utilities (electricity, heating fuels, household solid waste) are allocated equally per capita across household members $N \ge 1$:

$$A_{\text{person}} = \frac{A_{\text{household}}}{N}$$

Shared private car trips divide vehicle emissions by average passenger occupancy $O \ge 1$:

$$A_{\text{car,person}} = \frac{\text{km}_{\text{month}} \times 12}{O}$$

### Dynamic Türkiye Grid Coupling for Electric Vehicles (BEV)
Rather than hard-coding a foreign BEV tailpipe-equivalent value, electric vehicle emissions dynamically couple vehicle energy intensity ($0.180\ \text{kWh/km}$) with the user's selected Türkiye grid factor $EF_{\text{grid}}$ (default EVÇED low-voltage consumption point $0.474\ \text{kgCO}_2\text{e/kWh}$):

$$EF_{\text{BEV}} = 0.180 \times EF_{\text{grid}}$$

### Bill-Based (TL) Fallback Estimation
When a user enters a monthly Turkish Lira (TL) electricity or natural gas bill instead of metered units, the engine converts using the editable residential average tariff $P$:

$$A_{\text{month}} = \frac{\text{Bill}_{\text{TRY}}}{P}$$

and propagates an additional $\pm 10\%$ billing-conversion uncertainty in quadrature with the underlying factor uncertainty.

---

## 2. Uncertainty Propagation

Each factor carries an uncertainty class (`low`, `medium`, `high`) with asymmetric lower and upper percentage bounds $(u_{i,\text{low}}, u_{i,\text{high}})$. For any extra conversion uncertainty $u_{\text{extra}}$ (e.g. TL bill conversion):

$$u'_{i,\text{low}} = \sqrt{u_{i,\text{low}}^2 + u_{\text{extra}}^2}, \qquad u'_{i,\text{high}} = \sqrt{u_{i,\text{high}}^2 + u_{\text{extra}}^2}$$

Item bounds are $L_i = \max(0,\ E_i(1 - u'_{i,\text{low}}/100))$ and $H_i = E_i(1 + u'_{i,\text{high}}/100)$.

Assuming independent category uncertainties, the system reports the **Root-Sum-Square (RSS / quadrature)** total range as the primary interval alongside conservative linear bounds:

$$E_{\text{total}} = \sum_{i=1}^{n} E_i$$

$$L_{\text{RSS}} = \max\!\left(0,\ E_{\text{total}} - \sqrt{\sum_{i=1}^{n}(E_i - L_i)^2}\right), \qquad H_{\text{RSS}} = E_{\text{total}} + \sqrt{\sum_{i=1}^{n}(H_i - E_i)^2}$$

---

## 3. Savings-Ranked Recommendations & What-If Recalculation

For each applicable mitigation action $a$, the engine creates a modified input copy $\mathbf{x}' = T_a(\mathbf{x})$ and re-executes `calculate_footprint(x')`:

$$\Delta E_a = E_{\text{total}}(\mathbf{x}) - E_{\text{total}}(T_a(\mathbf{x}))$$

Recommendations with $\Delta E_a > 1\ \text{kgCO}_2\text{e/yr}$ are sorted strictly descending by $\Delta E_a$ (following Wynes & Nicholas, 2017). When a user selects multiple What-If actions simultaneously, the transformations are applied sequentially and the entire engine recalculates so combined interactions (e.g., car modal shift + EV switch) never double-count savings.
