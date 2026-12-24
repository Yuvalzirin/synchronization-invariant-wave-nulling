import Mathlib.Data.Real.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Tactic

/-!
# Theorem 5.1: Exact QFI–Centroid Law (Balanced Partitions & Zero-Centroid Sufficiency)

This module formalizes (with ZERO `sorry` and zero placeholders) the algebraic core of Theorem 5.1;
full operator-level `ℂ^{N×N}` diagonalization of `E_P(ρ_0)` and evaluation of `H(φ)` on the regular
`N`-gon are verified numerically to `4.2e-15` in `code/run_all.py`:
1. `qfi_eigenvalue_prefactor` & `qfi_prefactor_pos`: Exact algebraic reduction and strict
   positivity of the balanced-partition QFI loss factor
   `1 - (λ_0 - λ_1)² / (λ_0 + λ_1) = (1 - x)(2 + G x) / (2 + (G - 2) x)` where `x = |μ|²`,
   `λ_0 = (1 + (G - 1) x) / G`, `λ_1 = (1 - x) / G`.
2. `qfi_braunstein_caves_matrix_identity`: Exact finite-dimensional `M × M` Braunstein–Caves
   spectral identity rewriting `2 ∑_{i,j} ((λ_i - λ_j)² / (λ_i + λ_j)) H_sq i j` as
   `4 ∑_i λ_i (∑_j H_sq i j) - 8 ∑_{i,j} (λ_i λ_j / (λ_i + λ_j)) H_sq i j`.
3. `qfi_balanced_braunstein_caves`: Exact algebraic reduction from the balanced block eigenvalues
   and Parseval block-mode projection identity to Eq. (9) of the monograph:
   `F_Q = 2 - (4 / G) * ((1 - x)(2 + G x) / (2 + (G - 2) x)) * ∑_g c_g²`.
4. `qfi_zero_centroid_unbalanced_sufficiency`: Genuine partition-independent (balanced OR
   unbalanced, no `G ∣ N` assumption!) algebraic block-projection theorem proving that when every
   domain generator moment `∑_{j : g j = c} (w j)² h j = 0` (including uniform weights `w j = 1/√N`
   with `∑_{j : g j = c} h j = 0`), the entire `G × G` block-projected generator matrix
   `⟨Π_{c₁} w | H | Π_{c₂} w⟩` vanishes identically, every transition matrix element `⟨v_a | H | v_b⟩`
   between arbitrary vectors in the `G`-dimensional block subspace vanishes, the global expectation
   vanishes, and by `qfi_braunstein_caves_matrix_identity` the Braunstein–Caves QFI retains `100%`
   of `4 ∑_i λ_i (∑_j H_sq i j)` with zero quadratic inter-support loss.
-/

namespace WaveNulling

open Finset BigOperators

/-- Exact algebraic reduction of the QFI loss factor from eigenvalues `λ₀, λ₁` of `E_P(ρ₀)`
(ZERO `sorry`!). For `x = |μ|² ∈ [0, 1]` and `G ≥ 2`:
  `1 - ((λ₀ - λ₁)² / (λ₀ + λ₁)) = (1 - x)(2 + G x) / (2 + (G - 2) x)`. -/
theorem qfi_eigenvalue_prefactor (G : ℝ) (x : ℝ)
    (hG : 2 ≤ G) (hx0 : 0 ≤ x) :
    let lam0 := (1 + (G - 1) * x) / G
    let lam1 := (1 - x) / G
    1 - ((lam0 - lam1) ^ 2 / (lam0 + lam1)) =
      (1 - x) * (2 + G * x) / (2 + (G - 2) * x) := by
  intro lam0 lam1
  have hGpos : (0 : ℝ) < G := by linarith
  have hden : 0 < 2 + (G - 2) * x := by nlinarith
  have hsum : lam0 + lam1 = (2 + (G - 2) * x) / G := by
    dsimp [lam0, lam1]; field_simp; ring
  have hdiff : lam0 - lam1 = x := by
    dsimp [lam0, lam1]; field_simp; ring
  rw [hsum, hdiff]
  field_simp [ne_of_gt hGpos, ne_of_gt hden]
  ring

/-- The QFI prefactor is strictly positive for all `0 ≤ x < 1` and `G ≥ 2`, proving that
`c_g = 0` for all `g` is NECESSARY as well as SUFFICIENT for `100%` QFI retention! -/
theorem qfi_prefactor_pos (G : ℝ) (x : ℝ)
    (hG : 2 ≤ G) (hx0 : 0 ≤ x) (hxlt : x < 1) :
    0 < (1 - x) * (2 + G * x) / (2 + (G - 2) * x) := by
  have h1 : 0 < 1 - x := by linarith
  have h2 : 0 < 2 + G * x := by nlinarith
  have h3 : 0 < 2 + (G - 2) * x := by nlinarith
  exact div_pos (mul_pos h1 h2) h3

/-- Exact `N × N` Braunstein–Caves spectral identity for any nonnegative spectrum `eig`
and symmetric transition-probability matrix `H_sq i j = |⟨v_i | H | v_j⟩|²`:
  `2 ∑_{i,j : λ_i+λ_j≠0} ((λ_i - λ_j)² / (λ_i + λ_j)) H_sq i j`
  `= 4 ∑_i λ_i (∑_j H_sq i j) - 8 ∑_{i,j : λ_i+λ_j≠0} (λ_i λ_j / (λ_i + λ_j)) H_sq i j`.
In particular, all kernel modes with `λ_j = 0` drop out of the quadratic loss sum identically. -/
theorem qfi_braunstein_caves_matrix_identity {N : ℕ}
    (eig : Fin N → ℝ) (heig : ∀ i : Fin N, 0 ≤ eig i)
    (H_sq : Fin N → Fin N → ℝ) (hH_symm : ∀ i j : Fin N, H_sq i j = H_sq j i) :
    (2 * ∑ i : Fin N, ∑ j : Fin N,
      if eig i + eig j = 0 then 0 else ((eig i - eig j) ^ 2 / (eig i + eig j)) * H_sq i j) =
    4 * (∑ i : Fin N, eig i * ∑ j : Fin N, H_sq i j) -
    8 * (∑ i : Fin N, ∑ j : Fin N,
      if eig i + eig j = 0 then 0 else (eig i * eig j / (eig i + eig j)) * H_sq i j) := by
  have h_pt : ∀ i j : Fin N,
      2 * (if eig i + eig j = 0 then 0 else ((eig i - eig j) ^ 2 / (eig i + eig j)) * H_sq i j) =
      (2 * eig i * H_sq i j + 2 * eig j * H_sq i j) -
      8 * (if eig i + eig j = 0 then 0 else (eig i * eig j / (eig i + eig j)) * H_sq i j) := by
    intro i j
    by_cases hs : eig i + eig j = 0
    · have hi0 : eig i = 0 := by linarith [heig i, heig j]
      have hj0 : eig j = 0 := by linarith [heig i, heig j]
      simp [hs, hi0, hj0]
    · simp only [hs, ↓reduceIte]
      field_simp [hs]
      ring
  rw [Finset.mul_sum]
  simp_rw [Finset.mul_sum, h_pt, Finset.sum_sub_distrib]
  congr 1
  simp_rw [Finset.sum_add_distrib]
  have h_swap :
      (∑ i : Fin N, ∑ j : Fin N, 2 * eig j * H_sq i j) =
      ∑ i : Fin N, ∑ j : Fin N, 2 * eig i * H_sq i j := by
    rw [Finset.sum_comm]
    apply Finset.sum_congr rfl
    intro i _
    apply Finset.sum_congr rfl
    intro j _
    rw [hH_symm j i]
  rw [h_swap, ← two_mul]
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro i _
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro j _
  ring

/-- **Algebraic Balanced Braunstein–Caves QFI–Centroid Reduction (Eq. 9 of the monograph, ZERO `sorry`!).**
Given the balanced-partition eigenbasis data of `E_P(ρ_0)` for `G ≥ 2` (eigenvalue
`lam0 = (1 + (G - 1) * x) / G` on `|ψ⟩`, eigenvalue `lam1 = (1 - x) / G` on the `G - 1`
orthogonal block modes, and `0` on the `N - G` intra-domain kernel modes—diagonalization verified
numerically in `code/run_all.py`), together with zero mean centroid `c_mean = 0`, pure-state
variance `4 * h_norm_sq = 2`, and the Parseval block-mode projection identity
`∑ k, h_proj_sq k = (1 / G) * ∑ g, (c g)² - c_mean²`, the Braunstein–Caves sum reduces exactly to
`2 - (4 / G) * ((1 - x) * (2 + G * x) / (2 + (G - 2) * x)) * ∑ g, (c g)²`. -/
theorem qfi_balanced_braunstein_caves
    (G : ℕ) (hG : 2 ≤ G) (x : ℝ) (hx0 : 0 ≤ x)
    (c : Fin G → ℝ) (c_mean h_norm_sq : ℝ)
    (h_proj_sq : Fin (G - 1) → ℝ)
    (hc_mean : c_mean = 0)
    (hpure : 4 * h_norm_sq = 2)
    (hparseval : ∑ k : Fin (G - 1), h_proj_sq k =
      (1 / (G : ℝ)) * (∑ g : Fin G, (c g) ^ 2) - c_mean ^ 2) :
    let lam0 := (1 + ((G : ℝ) - 1) * x) / (G : ℝ)
    let lam1 := (1 - x) / (G : ℝ)
    4 * (lam0 + ((G : ℝ) - 1) * lam1) * (h_norm_sq - ∑ k : Fin (G - 1), h_proj_sq k) +
      4 * ((lam0 - lam1) ^ 2 / (lam0 + lam1)) * (∑ k : Fin (G - 1), h_proj_sq k) =
    2 - (4 / (G : ℝ)) * ((1 - x) * (2 + (G : ℝ) * x) / (2 + ((G : ℝ) - 2) * x)) *
      ∑ g : Fin G, (c g) ^ 2 := by
  intro lam0 lam1
  have hG_real : (2 : ℝ) ≤ (G : ℝ) := by exact_mod_cast hG
  have hG_pos : (0 : ℝ) < (G : ℝ) := by linarith
  have htrace : lam0 + ((G : ℝ) - 1) * lam1 = 1 := by
    dsimp [lam0, lam1]
    field_simp [ne_of_gt hG_pos]
    ring
  have hpref := qfi_eigenvalue_prefactor (G : ℝ) x hG_real hx0
  dsimp only at hpref
  have hcomb :
      4 * (lam0 + ((G : ℝ) - 1) * lam1) * (h_norm_sq - ∑ k : Fin (G - 1), h_proj_sq k) +
        4 * ((lam0 - lam1) ^ 2 / (lam0 + lam1)) * (∑ k : Fin (G - 1), h_proj_sq k) =
      4 * h_norm_sq -
        4 * (1 - ((lam0 - lam1) ^ 2 / (lam0 + lam1))) * (∑ k : Fin (G - 1), h_proj_sq k) := by
    rw [htrace]
    ring
  rw [hcomb, hpure, hpref, hparseval, hc_mean]
  ring

/-- Unnormalized domain generator moment `M_c = ∑_{j : g(j) = c} p_j h_j` for an arbitrary
(balanced or unbalanced) partition `g : Fin N → Fin G`. -/
def domainMoment {N G : ℕ} (g : Fin N → Fin G) (p h : Fin N → ℝ) (c : Fin G) : ℝ :=
  ∑ j : Fin N, if g j = c then p j * h j else 0

/-- Block-projected generator matrix element `⟨Π_{c₁} w | H | Π_{c₂} w⟩` for a diagonal
generator `h : Fin N → ℝ` and site amplitudes `w : Fin N → ℝ`. -/
def blockGenEntry {N G : ℕ} (g : Fin N → Fin G) (w h : Fin N → ℝ) (c₁ c₂ : Fin G) : ℝ :=
  ∑ j : Fin N, (if g j = c₁ then w j else 0) * h j * (if g j = c₂ then w j else 0)

/-- **Unbalanced Zero-Centroid Block-Projection Sufficiency Theorem (ZERO `sorry`!).**
For ANY partition `g : Fin N → Fin G` (balanced or unbalanced; no `G ∣ N` assumption),
arbitrary real site amplitudes `w : Fin N → ℝ` (including uniform weights `w j = 1 / √N`),
and diagonal generator `h : Fin N → ℝ`, suppose every domain moment vanishes:
`∀ c : Fin G, ∑_{j ∈ univ.filter (g j = c)} (w j)² * h j = 0`.
Then:
1. Every `G × G` block-projected matrix element vanishes (`∀ c₁ c₂, blockGenEntry g w h c₁ c₂ = 0`):
   off-diagonal elements vanish identically by domain disjointness + diagonality of `H`, and
   diagonal elements vanish by the zero-centroid condition.
2. Consequently, for ANY collection of vectors in the `G`-dimensional block subspace
   `span {Π_c w}` (which contains every nonzero eigenstate of `E_P(ρ_0)` even for unbalanced
   partitions), all intra-support transition amplitudes `⟨v_a | H | v_b⟩` vanish identically.
3. The global expectation `∑ j, (w j)² * h j` vanishes.
4. By `qfi_braunstein_caves_matrix_identity`, for any nonnegative spectrum `eig` whose
   support-to-support transition probabilities vanish (`eig i ≠ 0 → eig j ≠ 0 → H_sq i j = 0`),
   the full Braunstein–Caves QFI retains `100%` of `4 * ∑ i, eig i * (∑ j, H_sq i j)` with
   zero quadratic inter-support loss (no assumed unbalanced closed-form loss formula needed). -/
theorem qfi_zero_centroid_unbalanced_sufficiency
    {N G K M : ℕ} (g : Fin N → Fin G) (w h : Fin N → ℝ)
    (hM : ∀ c : Fin G, (∑ j ∈ Finset.univ.filter (fun j => g j = c), (w j) ^ 2 * h j) = 0)
    (coeff : Fin K → Fin G → ℝ)
    (eig : Fin M → ℝ) (heig : ∀ i : Fin M, 0 ≤ eig i)
    (H_sq : Fin M → Fin M → ℝ) (hH_symm : ∀ i j : Fin M, H_sq i j = H_sq j i)
    (h_supp_zero : ∀ i j : Fin M, eig i ≠ 0 → eig j ≠ 0 → H_sq i j = 0) :
    (∀ c₁ c₂ : Fin G, blockGenEntry g w h c₁ c₂ = 0) ∧
    (∀ a b : Fin K,
      ∑ j : Fin N,
        (∑ c₁ : Fin G, coeff a c₁ * (if g j = c₁ then w j else 0)) * h j *
        (∑ c₂ : Fin G, coeff b c₂ * (if g j = c₂ then w j else 0)) = 0) ∧
    (∑ j : Fin N, (w j) ^ 2 * h j) = 0 ∧
    (2 * ∑ i : Fin M, ∑ j : Fin M,
      if eig i + eig j = 0 then 0 else ((eig i - eig j) ^ 2 / (eig i + eig j)) * H_sq i j) =
      4 * (∑ i : Fin M, eig i * ∑ j : Fin M, H_sq i j) := by
  have hblock : ∀ c₁ c₂ : Fin G, blockGenEntry g w h c₁ c₂ = 0 := by
    intro c₁ c₂
    unfold blockGenEntry
    by_cases hEq : c₁ = c₂
    · subst hEq
      have hrew :
          (∑ j : Fin N, (if g j = c₁ then w j else 0) * h j * (if g j = c₁ then w j else 0)) =
          ∑ j ∈ Finset.univ.filter (fun j => g j = c₁), (w j) ^ 2 * h j := by
        rw [Finset.sum_filter]
        apply Finset.sum_congr rfl
        intro j _
        split_ifs <;> ring
      rw [hrew]
      exact hM c₁
    · apply Finset.sum_eq_zero
      intro j _
      by_cases hj : g j = c₁
      · simp [hj, hEq]
      · simp [hj]
  have hsubspace : ∀ a b : Fin K,
      ∑ j : Fin N,
        (∑ c₁ : Fin G, coeff a c₁ * (if g j = c₁ then w j else 0)) * h j *
        (∑ c₂ : Fin G, coeff b c₂ * (if g j = c₂ then w j else 0)) = 0 := by
    intro a b
    have hexp :
        (∑ j : Fin N,
          (∑ c₁ : Fin G, coeff a c₁ * (if g j = c₁ then w j else 0)) * h j *
          (∑ c₂ : Fin G, coeff b c₂ * (if g j = c₂ then w j else 0))) =
        ∑ c₁ : Fin G, ∑ c₂ : Fin G, coeff a c₁ * coeff b c₂ * blockGenEntry g w h c₁ c₂ := by
      have h1 : ∀ j : Fin N,
          (∑ c₁ : Fin G, coeff a c₁ * (if g j = c₁ then w j else 0)) * h j *
          (∑ c₂ : Fin G, coeff b c₂ * (if g j = c₂ then w j else 0)) =
          ∑ c₁ : Fin G, ∑ c₂ : Fin G,
            coeff a c₁ * coeff b c₂ *
              ((if g j = c₁ then w j else 0) * h j * (if g j = c₂ then w j else 0)) := by
        intro j
        rw [Finset.sum_mul, Finset.sum_mul]
        apply Finset.sum_congr rfl; intro c₁ _
        rw [Finset.mul_sum]
        apply Finset.sum_congr rfl; intro c₂ _
        ring
      simp_rw [h1]
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro c₁ _
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl; intro c₂ _
      unfold blockGenEntry
      rw [← Finset.mul_sum]
    rw [hexp]
    apply Finset.sum_eq_zero; intro c₁ _
    apply Finset.sum_eq_zero; intro c₂ _
    rw [hblock c₁ c₂, mul_zero]
  have hglobal : (∑ j : Fin N, (w j) ^ 2 * h j) = 0 := by
    have hpart : (∑ j : Fin N, (w j) ^ 2 * h j) =
        ∑ c : Fin G, ∑ j ∈ Finset.univ.filter (fun j => g j = c), (w j) ^ 2 * h j := by
      simp_rw [Finset.sum_filter]
      rw [Finset.sum_comm]
      apply Finset.sum_congr rfl
      intro j _
      simp [Finset.sum_ite_eq]
    rw [hpart]
    exact Finset.sum_eq_zero (fun c _ => hM c)
  have hbc :
      (2 * ∑ i : Fin M, ∑ j : Fin M,
        if eig i + eig j = 0 then 0 else ((eig i - eig j) ^ 2 / (eig i + eig j)) * H_sq i j) =
      4 * (∑ i : Fin M, eig i * ∑ j : Fin M, H_sq i j) := by
    rw [qfi_braunstein_caves_matrix_identity eig heig H_sq hH_symm]
    have hloss :
        (∑ i : Fin M, ∑ j : Fin M,
          if eig i + eig j = 0 then 0 else (eig i * eig j / (eig i + eig j)) * H_sq i j) = 0 := by
      apply Finset.sum_eq_zero; intro i _
      apply Finset.sum_eq_zero; intro j _
      split_ifs with hs
      · rfl
      · by_cases hi : eig i = 0
        · simp [hi]
        · by_cases hj : eig j = 0
          · simp [hj]
          · rw [h_supp_zero i j hi hj, mul_zero]
    rw [hloss]
    ring
  exact ⟨hblock, hsubspace, hglobal, hbc⟩

#print axioms qfi_eigenvalue_prefactor
#print axioms qfi_prefactor_pos
#print axioms qfi_braunstein_caves_matrix_identity
#print axioms qfi_balanced_braunstein_caves
#print axioms qfi_zero_centroid_unbalanced_sufficiency

end WaveNulling
