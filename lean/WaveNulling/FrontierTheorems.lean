import Mathlib.Data.Real.Basic
import Mathlib.Data.Real.Sqrt
import Mathlib.Data.Complex.Basic
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Tactic

/-!
# Cross-Disciplinary Frontier Theorems (Decoherence Speed Limit, Gauss–Paley OAM Designs, & Self-Healing Arrays)

This module formalizes the algebraic core of three cross-disciplinary extensions (zero `sorry`):

1. **Decoherence-Assisted Wave Nulling Speed Limit & `G = 2` Anti-Synchronization Parallelogram Law**
   (`decoherence_speed_limit_cauchy_schwarz` & `anti_sync_parallelogram_G2`):
   * Real-component pointwise Cauchy–Schwarz bound `(∑_{g=1}^G u_g)² ≤ G ∑_{g=1}^G u_g²`, which
     applied to the real and imaginary parts of complex domain fields `p_g(x)` and integrated over
     space yields the universal `1 / G` decoherence-assisted nulling floor `E_sync ≤ G * E_unif`.
   * Exact `G = 2` parallelogram identity `2 * E_unif = E_sync + E_diff`, yielding the exact
     criterion `E_unif < E_sync ↔ E_diff < E_sync` for when an unsynchronized array strictly
     outperforms a `100%` phase-synchronized array.

2. **Gauss–Paley Quadratic-Residue OAM Minimax Optimality (`p ≡ 3 (mod 4)` vs. `p ≡ 1 (mod 4)`)**
   (`gauss_paley_parseval_minimax_lb`, `gauss_paley_mod4_orthogonality`, &
   `gauss_paley_mod4_one_suboptimal`):
   * Parseval minimax lower bound under the mandatory nearly-balanced `G = 2` load constraint
     `|m_0 - m_1| = 1` (equivalently `|S(0)| = 1` for odd prime `p`, giving
     `∑_{l≠0} |S(l)|² = p² - |S(0)|² = p² - 1`): any spectrum `M : Fin (p - 1) → ℝ` with
     `∑_l M_l = p² - 1` (`p > 1`) satisfies `∃ l, p + 1 ≤ M_l`.
   * Given the classical quadratic Gauss-sum values: when `p ≡ 3 (mod 4)`, `g_p` is purely
     imaginary (`re = 0`, `|g_p|² = p`), so `|±1 + χ(l) g_p|² = p + 1` for EVERY Legendre sign
     `χ(l) = ±1` and BOTH sign conventions (`{0} ∪ QR_p → +1` giving `+1 + χ g_p`, or
     `{0} ∪ QNR_p → -1` giving `-1 + χ g_p`), saturating the nearly-balanced Parseval lower bound
     with zero slack across all `p - 1` vortex modes.
   * Contrast for `p ≡ 1 (mod 4)`: `g_p` is purely real (`im = 0`, `re = √p`), causing constructive
     alignment `|1 + g_p|² = |-1 - g_p|² = p + 2√p + 1 > p + 1`.

3. **Self-Healing Multi-Board Catastrophic Hardware Failure Invariance**
   (`self_healing_board_failure_invariance`):
   * If each clock board `g : Fin G` independently cancels Taylor moments `0 .. S_ord - 1`, then
     after arbitrary catastrophic deaths leaving ANY subset `alive : Finset (Fin G)` of operational
     boards, the surviving array automatically preserves exact order-`S_ord` nulling with zero
     recalibration.
-/

namespace WaveNulling

open Finset BigOperators

/-! ## 1. Decoherence-Assisted Wave Nulling Speed Limit & `G = 2` Parallelogram Identity -/

/-- **Universal `1 / G` Decoherence Speed Limit (Real-Component Cauchy–Schwarz Bound, ZERO `sorry`!).**
For any `G ≥ 1` and real components `u : Fin G → ℝ`,
  `(∑ g : Fin G, u g)² ≤ G * ∑ g : Fin G, (u g)²`.
Applied separately to the real and imaginary parts of complex domain fields `p_g(x)` and
integrated over space, this yields the universal `1 / G` floor `E_sync ≤ G * E_unif`. -/
theorem decoherence_speed_limit_cauchy_schwarz {G : ℕ} (hG : 1 ≤ G) (u : Fin G → ℝ) :
    (∑ g : Fin G, u g) ^ 2 ≤ (G : ℝ) * ∑ g : Fin G, (u g) ^ 2 := by
  have hGpos : (0 : ℝ) < (G : ℝ) := by exact_mod_cast hG
  have hvar : 0 ≤ ∑ g : Fin G, ((G : ℝ) * u g - ∑ k : Fin G, u k) ^ 2 :=
    Finset.sum_nonneg (fun _ _ => sq_nonneg _)
  have hexpand :
      (∑ g : Fin G, ((G : ℝ) * u g - ∑ k : Fin G, u k) ^ 2) =
      (G : ℝ) * ((G : ℝ) * (∑ g : Fin G, (u g) ^ 2) - (∑ g : Fin G, u g) ^ 2) := by
    have hpt : ∀ g : Fin G,
        ((G : ℝ) * u g - ∑ k : Fin G, u k) ^ 2 =
        (G : ℝ) ^ 2 * (u g) ^ 2 - (2 * (G : ℝ) * ∑ k : Fin G, u k) * u g +
          (∑ k : Fin G, u k) ^ 2 := by
      intro g; ring
    simp_rw [hpt, Finset.sum_add_distrib, Finset.sum_sub_distrib, ← Finset.mul_sum,
             Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul]
    ring
  rw [hexpand] at hvar
  have hsub : 0 ≤ (G : ℝ) * (∑ g : Fin G, (u g) ^ 2) - (∑ g : Fin G, u g) ^ 2 :=
    nonneg_of_mul_nonneg_right hvar hGpos
  linarith

/-- **Exact `G = 2` Anti-Synchronization Parallelogram Identity (ZERO `sorry`!).**
For any bilinear/matrix kernel `W : Fin N → Fin N → ℝ` and 2-partition `b : Fin N → Bool` with
antipodal signs `s j = ±1`, `2 * E_unif = E_sync + E_diff`, and consequently an unsynchronized
2-clock array strictly beats a `100%` synchronized array (`E_unif < E_sync`) if and only if
the antipodal difference state has lower energy than the synchronized state (`E_diff < E_sync`). -/
theorem anti_sync_parallelogram_G2 {N : ℕ}
    (W : Fin N → Fin N → ℝ) (b : Fin N → Bool) :
    let s : Fin N → ℝ := fun j => if b j then 1 else -1
    let E_sync : ℝ := ∑ j : Fin N, ∑ k : Fin N, W j k
    let E_diff : ℝ := ∑ j : Fin N, ∑ k : Fin N, s j * s k * W j k
    let E_unif : ℝ := ∑ j : Fin N, ∑ k : Fin N, if b j = b k then W j k else 0
    2 * E_unif = E_sync + E_diff ∧ (E_unif < E_sync ↔ E_diff < E_sync) := by
  intro s E_sync E_diff E_unif
  have hpara : 2 * E_unif = E_sync + E_diff := by
    dsimp [E_unif, E_sync, E_diff, s]
    rw [Finset.mul_sum, ← Finset.sum_add_distrib]
    apply Finset.sum_congr rfl
    intro j _
    rw [Finset.mul_sum, ← Finset.sum_add_distrib]
    apply Finset.sum_congr rfl
    intro k _
    cases b j <;> cases b k <;> simp <;> ring
  refine ⟨hpara, ?_⟩
  constructor <;> intro hlt <;> linarith

/-! ## 2. Gauss–Paley Quadratic-Residue OAM Minimax Bound & `p mod 4` Dichotomy -/

/-- **Parseval Minimax Lower Bound for Nearly-Balanced `G = 2` Prime OAM Modes (ZERO `sorry`!).**
For an odd prime `p > 1` under the mandatory **nearly-balanced** `G = 2` load constraint
`|m_0 - m_1| = 1` (i.e., domain sizes `((p + 1)/2, (p - 1)/2)`, equivalently `|S(0)| = 1`),
Parseval's identity gives `∑_{l ≠ 0} |S(l)|² = p² - |S(0)|² = p² - 1`. (Note: without the
nearly-balanced constraint `|m_0 - m_1| = 1`, unbalanced partitions have
`∑_{l ≠ 0} |S(l)|² = p² - (m_0 - m_1)² < p² - 1`.)
For any non-zero-mode power spectrum `M : Fin (p - 1) → ℝ` satisfying `∑ l, M l = p² - 1`,
at least one non-zero mode satisfies `M l ≥ p + 1`. -/
theorem gauss_paley_parseval_minimax_lb (p : ℕ) (hp : 1 < p)
    (M : Fin (p - 1) → ℝ)
    (hsum : ∑ l : Fin (p - 1), M l = (p : ℝ) ^ 2 - 1) :
    ∃ l : Fin (p - 1), (p : ℝ) + 1 ≤ M l := by
  by_contra h
  push_neg at h
  have hne : (Finset.univ : Finset (Fin (p - 1))).Nonempty :=
    ⟨⟨0, by omega⟩, Finset.mem_univ _⟩
  have hlt : ∑ l : Fin (p - 1), M l < ∑ _l : Fin (p - 1), ((p : ℝ) + 1) :=
    Finset.sum_lt_sum_of_nonempty hne (fun l _ => h l)
  rw [Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul] at hlt
  have hsub : ((p - 1 : ℕ) : ℝ) = (p : ℝ) - 1 := by
    rw [Nat.cast_sub (le_of_lt hp), Nat.cast_one]
  rw [hsub, hsum] at hlt
  linarith [show ((p : ℝ) - 1) * ((p : ℝ) + 1) = (p : ℝ) ^ 2 - 1 by ring]

/-- **Gauss–Paley `p ≡ 3 (mod 4)` Complex-Norm Orthogonality Identity (ZERO `sorry`!).**
Given the classical quadratic Gauss-sum value for `p ≡ 3 (mod 4)` (`gaussSum.re = 0`,
`|gaussSum|² = p`), `±1` is purely real and `chi * gaussSum` is purely imaginary, so they are
orthogonal in `ℂ` for EVERY Legendre character sign `chi = ±1` (`chi² = 1`) and BOTH Paley
sign conventions (`{0} ∪ QR_p → +1` giving `S_Paley(l) = +1 + χ(l) g_p`, and
`{0} ∪ QNR_p → -1` giving `S_Paley(l) = -1 + χ(l) g_p`), yielding
`|1 + chi * gaussSum|² = |-1 + chi * gaussSum|² = p + 1` identically across all `p - 1` modes
and saturating `gauss_paley_parseval_minimax_lb` with zero slack! -/
theorem gauss_paley_mod4_orthogonality (p : ℕ) (gaussSum : ℂ) (chi : ℝ)
    (hre : gaussSum.re = 0)
    (hnorm : Complex.normSq gaussSum = (p : ℝ))
    (hchi : chi ^ 2 = 1) :
    Complex.normSq ((1 : ℂ) + (chi : ℂ) * gaussSum) = (p : ℝ) + 1 ∧
    Complex.normSq ((-1 : ℂ) + (chi : ℂ) * gaussSum) = (p : ℝ) + 1 := by
  rw [Complex.normSq_apply] at hnorm
  simp only [hre, mul_zero, zero_add] at hnorm
  constructor <;> (
    rw [Complex.normSq_apply]
    simp only [Complex.add_re, Complex.neg_re, Complex.one_re, Complex.mul_re,
               Complex.ofReal_re, Complex.ofReal_im, zero_mul, sub_zero,
               Complex.add_im, Complex.neg_im, Complex.one_im, Complex.mul_im,
               add_zero, zero_add, hre, mul_zero]
    linear_combination (gaussSum.im * gaussSum.im) * hchi + hnorm)

/-- **Gauss–Paley `p ≡ 1 (mod 4)` Complex-Norm Suboptimality Contrast (ZERO `sorry`!).**
Given the classical quadratic Gauss-sum value for `p ≡ 1 (mod 4)` (`0 < p`, `gaussSum.im = 0`,
`gaussSum.re = √p`), constructive alignment along the real axis occurs under BOTH Paley sign
conventions (`{0} ∪ QR_p → +1` on QRs `χ = +1`: `|1 + g|² = p + 2√p + 1 > p + 1`; and
`{0} ∪ QNR_p → -1` on QNRs `χ = -1`: `|-1 - g|² = p + 2√p + 1 > p + 1`). -/
theorem gauss_paley_mod4_one_suboptimal (p : ℕ) (hp : 0 < p) (gaussSum : ℂ)
    (him : gaussSum.im = 0)
    (hre : gaussSum.re = Real.sqrt (p : ℝ)) :
    Complex.normSq ((1 : ℂ) + gaussSum) = (p : ℝ) + 2 * Real.sqrt (p : ℝ) + 1 ∧
    Complex.normSq ((-1 : ℂ) + (-1 : ℂ) * gaussSum) = (p : ℝ) + 2 * Real.sqrt (p : ℝ) + 1 ∧
    (p : ℝ) + 1 < Complex.normSq ((1 : ℂ) + gaussSum) ∧
    (p : ℝ) + 1 < Complex.normSq ((-1 : ℂ) + (-1 : ℂ) * gaussSum) := by
  have hp_pos : (0 : ℝ) < (p : ℝ) := by exact_mod_cast hp
  have hsqrt_pos : 0 < Real.sqrt (p : ℝ) := Real.sqrt_pos.mpr hp_pos
  have hsqrt_sq : Real.sqrt (p : ℝ) ^ 2 = (p : ℝ) := Real.sq_sqrt (le_of_lt hp_pos)
  have heval_pos :
      Complex.normSq ((1 : ℂ) + gaussSum) = (p : ℝ) + 2 * Real.sqrt (p : ℝ) + 1 := by
    rw [Complex.normSq_apply]
    simp only [Complex.add_re, Complex.one_re, Complex.add_im, Complex.one_im, him, hre]
    nlinarith [hsqrt_sq]
  have heval_neg :
      Complex.normSq ((-1 : ℂ) + (-1 : ℂ) * gaussSum) =
        (p : ℝ) + 2 * Real.sqrt (p : ℝ) + 1 := by
    rw [Complex.normSq_apply]
    simp only [Complex.add_re, Complex.neg_re, Complex.one_re, Complex.mul_re,
               Complex.add_im, Complex.neg_im, Complex.one_im, Complex.mul_im,
               him, hre]
    nlinarith [hsqrt_sq]
  refine ⟨heval_pos, heval_neg, ?_, ?_⟩
  · rw [heval_pos]; linarith
  · rw [heval_neg]; linarith

/-! ## 3. Self-Healing Multi-Board Catastrophic Failure Invariance -/

/-- **Self-Healing Multi-Board Catastrophic Failure Invariance (ZERO `sorry`!).**
If every clock board `g : Fin G` independently cancels all Taylor/multipole moments
`r : Fin S_ord` (`∑_{j : clk j = g} mom j r = 0`), then for ANY surviving subset of
operational boards `alive : Finset (Fin G)` after arbitrary multi-board hardware failures,
the surviving subarray retains exact order-`S_ord` nulling (`∑_{j : clk j ∈ alive} mom j r = 0`)
with zero recalibration! -/
theorem self_healing_board_failure_invariance
    {N G S_ord : ℕ}
    (clk : Fin N → Fin G)
    (mom : Fin N → Fin S_ord → ℂ)
    (h_board : ∀ g : Fin G, ∀ r : Fin S_ord,
      (∑ j : Fin N, if clk j = g then mom j r else 0) = 0)
    (alive : Finset (Fin G)) :
    ∀ r : Fin S_ord, (∑ j : Fin N, if clk j ∈ alive then mom j r else 0) = 0 := by
  intro r
  have h_decomp :
      (∑ j : Fin N, if clk j ∈ alive then mom j r else 0) =
        ∑ g ∈ alive, ∑ j : Fin N, if clk j = g then mom j r else 0 := by
    rw [Finset.sum_comm]
    apply Finset.sum_congr rfl
    intro j _
    rw [Finset.sum_ite_eq]
  rw [h_decomp]
  exact Finset.sum_eq_zero (fun g _ => h_board g r)

#print axioms decoherence_speed_limit_cauchy_schwarz
#print axioms anti_sync_parallelogram_G2
#print axioms gauss_paley_parseval_minimax_lb
#print axioms gauss_paley_mod4_orthogonality
#print axioms gauss_paley_mod4_one_suboptimal
#print axioms self_healing_board_failure_invariance

end WaveNulling
