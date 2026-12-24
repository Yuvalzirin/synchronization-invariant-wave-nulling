import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Data.Real.Basic
import Mathlib.Data.Fin.Basic
import Mathlib.Tactic

/-!
# Theorem 2.1: Distributional Universality of Grouped Phase Errors

We formalize the exact algebraic decomposition proving that under i.i.d. inter-clock phase
errors (characteristic modulus `muSq = |E[e^{i beta}]|^2 < 1`) and i.i.d. per-channel
residual jitter (`nuSq = |E[e^{i eps}]|^2 > 0`), the expected spatial mean squared pressure
splits into:
  `E(P) = nuSq * muSq * E_sync + nuSq * (1 - muSq) * E_unif(P) + (1 - nuSq) * diagSum`.

Consequently, `E(P1) < E(P2)` if and only if `E_unif(P1) < E_unif(P2)`: the complete
preference ordering and all finite-radius phase transitions are strictly distribution-invariant.
-/

namespace WaveNulling

open Finset BigOperators

/-- Partition-dependent uniform-phase energy `Tr(W M_P)`. -/
def E_unif {N G : ℕ} (W : Fin N → Fin N → ℝ) (g : Fin N → Fin G) : ℝ :=
  ∑ j : Fin N, ∑ k : Fin N, if g j = g k then W j k else 0

/-- Synchronized field energy `∑_{j,k} W_{jk}` (partition-independent). -/
def E_sync {N : ℕ} (W : Fin N → Fin N → ℝ) : ℝ :=
  ∑ j : Fin N, ∑ k : Fin N, W j k

/-- Diagonal self-energy `∑_j W_{jj}` (partition-independent). -/
def diagSum {N : ℕ} (W : Fin N → Fin N → ℝ) : ℝ :=
  ∑ j : Fin N, W j j

/-- Entrywise coherence factor for i.i.d. grouped clocks + i.i.d. per-channel jitter. -/
def coherenceWeight {N G : ℕ} (g : Fin N → Fin G) (muSq nuSq : ℝ) (j k : Fin N) : ℝ :=
  if j = k then 1
  else if g j = g k then nuSq
  else nuSq * muSq

/-- Expected energy under arbitrary i.i.d. clock and channel phase distributions. -/
def E_expected {N G : ℕ} (W : Fin N → Fin N → ℝ) (g : Fin N → Fin G) (muSq nuSq : ℝ) : ℝ :=
  ∑ j : Fin N, ∑ k : Fin N, W j k * coherenceWeight g muSq nuSq j k

/-- Exact pointwise algebraic identity for the coherence weight. -/
lemma coherenceWeight_eq {N G : ℕ} (g : Fin N → Fin G) (muSq nuSq : ℝ) (j k : Fin N) :
    coherenceWeight g muSq nuSq j k =
      nuSq * muSq
      + nuSq * (1 - muSq) * (if g j = g k then (1 : ℝ) else 0)
      + (1 - nuSq) * (if j = k then (1 : ℝ) else 0) := by
  unfold coherenceWeight
  by_cases hjk : j = k
  · subst hjk
    simp
    ring
  · by_cases hgg : g j = g k
    · simp [hjk, hgg]
      ring
    · simp [hjk, hgg]

/-- **Theorem 2.1 (Distributional Universality Decomposition).** -/
theorem distributional_universality_decomp {N G : ℕ}
    (W : Fin N → Fin N → ℝ) (g : Fin N → Fin G) (muSq nuSq : ℝ) :
    E_expected W g muSq nuSq =
      nuSq * muSq * E_sync W
      + nuSq * (1 - muSq) * E_unif W g
      + (1 - nuSq) * diagSum W := by
  unfold E_expected E_sync E_unif diagSum
  simp_rw [coherenceWeight_eq]
  simp only [mul_add, sum_add_distrib, ← mul_sum]
  congr 1
  · congr 1
    · rw [mul_sum]; apply Finset.sum_congr rfl; intro j _
      rw [mul_sum]; apply Finset.sum_congr rfl; intro k _; ring
    · rw [mul_sum]; apply Finset.sum_congr rfl; intro j _
      rw [mul_sum]; apply Finset.sum_congr rfl; intro k _
      split_ifs <;> ring
  · rw [mul_sum]; apply Finset.sum_congr rfl; intro j _
    simp only [mul_ite, mul_one, mul_zero, sum_ite_eq, mem_univ, ↓reduceIte]
    ring

/-- **Corollary (Strict Order & Crossover Invariance).**
For any non-degenerate i.i.d. clock error (`muSq < 1`) and non-vanishing channel coherence
(`0 < nuSq`), the energy comparison between any two partitions `g₁, g₂` (balanced or unbalanced)
is strictly equivalent to comparing `E_unif`. -/
theorem order_invariance {N G : ℕ} (W : Fin N → Fin N → ℝ)
    (g₁ g₂ : Fin N → Fin G) (muSq nuSq : ℝ)
    (hmu : muSq < 1) (hnu : 0 < nuSq) :
    E_expected W g₁ muSq nuSq < E_expected W g₂ muSq nuSq ↔
      E_unif W g₁ < E_unif W g₂ := by
  rw [distributional_universality_decomp, distributional_universality_decomp]
  have hpos : 0 < nuSq * (1 - muSq) := mul_pos hnu (sub_pos.mpr hmu)
  constructor
  · intro h
    have h' : nuSq * (1 - muSq) * E_unif W g₁ < nuSq * (1 - muSq) * E_unif W g₂ := by linarith
    exact lt_of_mul_lt_mul_left h' (le_of_lt hpos)
  · intro h
    have h' : nuSq * (1 - muSq) * E_unif W g₁ < nuSq * (1 - muSq) * E_unif W g₂ :=
      mul_lt_mul_of_pos_left h hpos
    linarith

#print axioms distributional_universality_decomp
#print axioms order_invariance

end WaveNulling
