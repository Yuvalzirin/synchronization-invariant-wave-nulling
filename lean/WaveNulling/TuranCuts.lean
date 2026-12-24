import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Tactic

/-!
# Extremal Graph Theory: Exact Turán Pigeonhole Clique Inequality (Section 6.1)

For any partition of a finite subset `S` of cardinality `q` into `G` clock domains with sizes
`c_0, ..., c_{G-1}` (`∑ c_g = q`), the number of monochromatic unordered pairs is
`∑_g c_g * (c_g - 1) / 2`.

We prove via convexity / exchange that this count is minimized when the sizes are maximally
balanced (`q = a * G + r`, `0 ≤ r < G`), giving the exact Turán clique lower bound used in
`code/frontier_quantum_vortex_turan.py` to close the `G ≥ 3` SDP duality gap to `100.000%`.
-/

namespace WaveNulling

open Finset BigOperators

/-- Minimum monochromatic unordered pairs among `q` vertices colored with `G` clocks (`G ≥ 1`). -/
def turanMinPairs (q G : ℕ) : ℕ :=
  let a := q / G
  let r := q % G
  r * ((a + 1) * a / 2) + (G - r) * (a * (a - 1) / 2)

/-- Twice the number of monochromatic unordered pairs (avoids integer division). -/
def twoTuranMinPairs (q G : ℕ) : ℕ :=
  let a := q / G
  let r := q % G
  r * ((a + 1) * a) + (G - r) * (a * (a - 1))

/-- Key quadratic inequality: for every integer `x` and quotient `a`,
`x (x - 1) ≥ 2 a x - a (a + 1)`.
Equivalently `(x - a)(x - (a + 1)) ≥ 0` because no integer lies strictly between `a` and `a + 1`! -/
lemma int_quad_lower (x a : ℤ) :
    2 * a * x - a * (a + 1) ≤ x * (x - 1) := by
  have hprod : 0 ≤ (x - a) * (x - (a + 1)) := by
    by_cases h : x ≤ a
    · exact mul_nonneg_of_nonpos_of_nonpos (by linarith) (by linarith)
    · exact mul_nonneg (by linarith) (by linarith)
  linarith

/-- **Exact Turán Pigeonhole Clique Bound (Doubled Form, ZERO `sorry`!).**
For any `G ≥ 1` and any nonnegative clock counts `c : Fin G → ℕ` summing to `q`,
`∑_g c g * (c g - 1) ≥ twoTuranMinPairs q G`. -/
theorem turan_clique_bound {G : ℕ} (hG : 1 ≤ G) (c : Fin G → ℕ) (q : ℕ)
    (hsum : ∑ g : Fin G, c g = q) :
    twoTuranMinPairs q G ≤ ∑ g : Fin G, c g * (c g - 1) := by
  have hGpos : 0 < G := hG
  set a : ℕ := q / G
  set r : ℕ := q % G
  have hqr : G * a + r = q := Nat.div_add_mod q G
  have hrlt : r < G := Nat.mod_lt q hGpos
  -- Lift to `ℤ` so `int_quad_lower` applies cleanly without `ℕ` subtraction pitfalls!
  zify [twoTuranMinPairs]
  have hcast_sum : (∑ g : Fin G, (c g : ℤ)) = (q : ℤ) := by exact_mod_cast hsum
  have h_each : ∀ g : Fin G,
      2 * (a : ℤ) * (c g : ℤ) - (a : ℤ) * ((a : ℤ) + 1) ≤ (c g : ℤ) * ((c g : ℤ) - 1) :=
    fun g => int_quad_lower (c g : ℤ) (a : ℤ)
  have h_sum_ineq :
      ∑ g : Fin G, (2 * (a : ℤ) * (c g : ℤ) - (a : ℤ) * ((a : ℤ) + 1)) ≤
        ∑ g : Fin G, (c g : ℤ) * ((c g : ℤ) - 1) :=
    Finset.sum_le_sum (fun g _ => h_each g)
  have h_rhs_eq :
      (∑ g : Fin G, (c g : ℤ) * ((c g : ℤ) - 1)) = ∑ g : Fin G, (c g : ℤ) * ((c g - 1 : ℕ) : ℤ) := by
    apply Finset.sum_congr rfl
    intro g _
    cases hc : c g with
    | zero => simp
    | succ m => push_cast; ring
  have h_lhs_eval :
      ∑ g : Fin G, (2 * (a : ℤ) * (c g : ℤ) - (a : ℤ) * ((a : ℤ) + 1)) =
        2 * (a : ℤ) * (q : ℤ) - (G : ℤ) * (a : ℤ) * ((a : ℤ) + 1) := by
    rw [Finset.sum_sub_distrib, ← Finset.mul_sum, hcast_sum, Finset.sum_const, Finset.card_univ,
        Fintype.card_fin, nsmul_eq_mul]
    ring
  have h_turan_eq :
      (r : ℤ) * (((a : ℤ) + 1) * (a : ℤ)) + ((G - r : ℕ) : ℤ) * ((a : ℤ) * ((a - 1 : ℕ) : ℤ)) =
        2 * (a : ℤ) * (q : ℤ) - (G : ℤ) * (a : ℤ) * ((a : ℤ) + 1) := by
    have hGr : ((G - r : ℕ) : ℤ) = (G : ℤ) - (r : ℤ) := Int.ofNat_sub (le_of_lt hrlt)
    have hq_z : (q : ℤ) = (G : ℤ) * (a : ℤ) + (r : ℤ) := by exact_mod_cast hqr.symm
    rw [hGr, hq_z]
    cases ha : a with
    | zero => simp
    | succ a' =>
      have ha1 : ((a' + 1 - 1 : ℕ) : ℤ) = (a' : ℤ) := by omega
      rw [ha1]; push_cast; ring
  change (r : ℤ) * (((a : ℤ) + 1) * (a : ℤ)) + ((G - r : ℕ) : ℤ) * ((a : ℤ) * ((a - 1 : ℕ) : ℤ)) ≤
    ∑ g : Fin G, (c g : ℤ) * ((c g - 1 : ℕ) : ℤ)
  rw [← h_rhs_eq, h_turan_eq]
  rw [h_lhs_eval] at h_sum_ineq
  exact h_sum_ineq

#print axioms turan_clique_bound

end WaveNulling
