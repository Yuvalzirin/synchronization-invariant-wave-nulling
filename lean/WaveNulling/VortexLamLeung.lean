import Mathlib.Data.Complex.Basic
import Mathlib.Data.ZMod.Basic
import Mathlib.Tactic

/-!
# Proposition 4.2: Lam–Leung Obstruction at (N = 12, G = 3, ℓ = 4) and Asymmetric (6, 3, 3) Escape

For `(N = 12, G = 3, ℓ = 4)`, the emitter weights `exp(i * 4 * 2πj / 12) = ω^j` are cube roots
of unity (`ω³ = 1`, `1 + ω + ω² = 0`, `ω ∉ ℝ`).

We prove completely (ZERO `sorry`!) that if a multiset of `a` ones, `b` copies of `ω`, and
`c` copies of `ω²` sums to `0`, then `a = b = c`, hence `3 ∣ (a + b + c)`.
Therefore:
  * No balanced `(4, 4, 4)` partition of `(12, 3, ℓ = 4)` can cancel at the origin (`¬ 3 ∣ 4`).
  * An asymmetric `(6, 3, 3)` partition satisfies `3 ∣ 6` and `3 ∣ 3`, shattering the wall!
-/

namespace WaveNulling

/-- Exact arithmetic core of the Lam–Leung obstruction for cube roots of unity.
In `ℂ` (or any field where `ω² + ω + 1 = 0` and `ω ∉ ℚ`), `a + b ω + c ω² = 0` forces `a = b = c`. -/
theorem cube_roots_vanishing_forces_equal_counts
    (ω : ℂ) (h_poly : ω ^ 2 + ω + 1 = 0) (h_im : ω.im ≠ 0)
    (a b c : ℕ)
    (h_sum : (a : ℂ) + (b : ℂ) * ω + (c : ℂ) * ω ^ 2 = 0) :
    a = b ∧ b = c := by
  have hω2 : ω ^ 2 = -1 - ω := by linear_combination h_poly
  rw [hω2] at h_sum
  have hlin : ((a : ℂ) - (c : ℂ)) + ((b : ℂ) - (c : ℂ)) * ω = 0 := by
    linear_combination h_sum
  have him_eq : (((a : ℂ) - (c : ℂ)) + ((b : ℂ) - (c : ℂ)) * ω).im = 0 := by
    rw [hlin]; simp
  simp only [Complex.add_im, Complex.sub_im, Complex.natCast_im, sub_self, zero_add,
             Complex.mul_im, Complex.sub_re, Complex.natCast_re, zero_mul, add_zero] at him_eq
  have hbc_real : (b : ℝ) - (c : ℝ) = 0 := (mul_eq_zero.mp him_eq).resolve_right h_im
  have hbc : b = c := by exact_mod_cast (sub_eq_zero.mp hbc_real)
  have hre_eq : (((a : ℂ) - (c : ℂ)) + ((b : ℂ) - (c : ℂ)) * ω).re = 0 := by
    rw [hlin]; simp
  rw [hbc] at hre_eq
  simp only [sub_self, zero_mul, add_zero, Complex.sub_re, Complex.natCast_re] at hre_eq
  have hac : a = c := by exact_mod_cast (sub_eq_zero.mp hre_eq)
  exact ⟨hac.trans hbc.symm, hbc⟩

/-- **Corollary (Lam–Leung Divisibility Theorem for Cube Roots of Unity).**
Every vanishing sum of `m` cube roots of unity satisfies `3 ∣ m`. -/
theorem cube_roots_vanishing_div_three
    (ω : ℂ) (h_poly : ω ^ 2 + ω + 1 = 0) (h_im : ω.im ≠ 0)
    (a b c : ℕ)
    (h_sum : (a : ℂ) + (b : ℂ) * ω + (c : ℂ) * ω ^ 2 = 0) :
    3 ∣ (a + b + c) := by
  obtain ⟨hab, hbc⟩ := cube_roots_vanishing_forces_equal_counts ω h_poly h_im a b c h_sum
  rw [hab, hbc]
  exact ⟨c, by ring⟩

/-- **Proposition 4.2 (Order-0 Obstruction on Balanced `(4, 4, 4)` Groups of `(N=12, G=3, ℓ=4)`).**
No subset of size `m = 4` can vanish at the origin. -/
theorem lam_leung_blocks_balanced_4
    (ω : ℂ) (h_poly : ω ^ 2 + ω + 1 = 0) (h_im : ω.im ≠ 0)
    (a b c : ℕ) (hsize : a + b + c = 4) :
    (a : ℂ) + (b : ℂ) * ω + (c : ℂ) * ω ^ 2 ≠ 0 := by
  intro hzero
  have hdiv := cube_roots_vanishing_div_three ω h_poly h_im a b c hzero
  rw [hsize] at hdiv
  omega

/-- **Asymmetric `(6, 3, 3)` Escape:** Both `m = 6` (`2, 2, 2`) and `m = 3` (`1, 1, 1`) vanish! -/
theorem asymmetric_633_escapes (ω : ℂ) (h_poly : ω ^ 2 + ω + 1 = 0) :
    ((2 : ℂ) + (2 : ℂ) * ω + (2 : ℂ) * ω ^ 2 = 0) ∧
    ((1 : ℂ) + (1 : ℂ) * ω + (1 : ℂ) * ω ^ 2 = 0) := by
  constructor
  · linear_combination (2 : ℂ) * h_poly
  · linear_combination h_poly

#print axioms cube_roots_vanishing_forces_equal_counts
#print axioms cube_roots_vanishing_div_three
#print axioms lam_leung_blocks_balanced_4
#print axioms asymmetric_633_escapes

end WaveNulling
