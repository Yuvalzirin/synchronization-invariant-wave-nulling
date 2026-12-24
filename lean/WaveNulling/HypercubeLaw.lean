import Mathlib.Data.Nat.Choose.Basic
import Mathlib.Data.Real.Sqrt
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Deriv
import Mathlib.Analysis.Calculus.MeanValue
import Mathlib.Topology.Order.IntermediateValue
import Mathlib.Tactic

/-!
# Theorem 3.3: Universal d-Hypercube Transition Law & 3D Cube 8-Way Degeneracy

Part 1 proves the exact Pascal binomial identity underlying `E_HALF(kr) - E_FACE(kr)` for
every dimension `d ≥ 1`.

Part 2 proves exact alternating Taylor polynomial bounds for `Real.sin` and `Real.cos`
valid for ALL `z ≥ 0` via a 4-step monotonicity induction (zero external bounds or `sorry`),
and applies `intermediate_value_Ioo'` to certify both 3D Cube (`d = 3`, `N = 8`, `G = 2`)
root brackets purely over `ℚ`:
  * `cube3_shell_root_exists`: `∃ t ∈ (2.33031932, 2.33031933), hypercubeDiff sinc3 3 t = 0`
  * `cube3_ball_root_exists`:  `∃ t ∈ (3.46967451, 3.46967452), hypercubeDiff ball3 3 t = 0`
-/

namespace WaveNulling

/-- Exact Pascal pairing identity powering Theorem 3.3 for all dimensions `d ≥ 1`, `k ≥ 1`. -/
theorem hypercube_pascal_pairing (d k : ℕ) (hd : 1 ≤ d) (hk : 1 ≤ k) :
    Nat.choose d (2 * k) - Nat.choose (d - 1) (2 * k) = Nat.choose (d - 1) (2 * k - 1) := by
  obtain ⟨d', rfl⟩ := Nat.exists_eq_succ_of_ne_zero (Nat.one_le_iff_ne_zero.mp hd)
  obtain ⟨m, hm⟩ := Nat.exists_eq_succ_of_ne_zero (by omega : 2 * k ≠ 0)
  rw [Nat.succ_sub_one, hm, Nat.choose_succ_succ, Nat.succ_sub_one]
  omega

/-- Closed-form d-dimensional hypercube energy difference (Eq. 6 of the monograph). -/
noncomputable def hypercubeDiff (K : ℝ → ℝ) (d : ℕ) (kr : ℝ) : ℝ :=
  (1 / (2 : ℝ) ^ d) *
    ∑ k ∈ Finset.Icc 1 (d / 2),
      ((Nat.choose (d - 1) (2 * k - 1) : ℝ) *
        (K (2 * kr * Real.sqrt (((2 * k - 1 : ℕ) : ℝ) / (d : ℝ))) +
         K (2 * kr * Real.sqrt (((2 * k : ℕ) : ℝ) / (d : ℝ)))))

/-- Exact 3D shell kernel `sinc(z) = sin(z) / z` (with `sinc 0 = 1`). -/
noncomputable def sinc3 (z : ℝ) : ℝ :=
  if z = 0 then 1 else Real.sin z / z

/-- Exact 3D ball kernel `3 j_1(z) / z = 3 (sin z - z cos z) / z^3` (with `ball3 0 = 1`). -/
noncomputable def ball3 (z : ℝ) : ℝ :=
  if z = 0 then 1 else 3 * (Real.sin z - z * Real.cos z) / z ^ 3

/-- Specialization of `hypercubeDiff` to `d = 3`:
`E_TETRA(kr) - E_FACES(kr) = (1/4) * (K(2 kr / sqrt 3) + K(2 kr sqrt(2/3)))`. -/
theorem cube3_diff_closed_form (K : ℝ → ℝ) (kr : ℝ) :
    hypercubeDiff K 3 kr =
      (1 / 4 : ℝ) * (K (2 * kr * Real.sqrt (1 / 3)) + K (2 * kr * Real.sqrt (2 / 3))) := by
  unfold hypercubeDiff
  norm_num [Finset.Icc_self]
  ring

/-! ## Alternating Taylor Polynomials for `sin` and `cos` (valid for all `z ≥ 0`) -/

/-- Taylor polynomial `∑_{j=0}^{M-1} (-1)^j z^{2j+1} / (2j+1)!`. -/
noncomputable def sinSum (M : ℕ) (z : ℝ) : ℝ :=
  ∑ j ∈ Finset.range M, (-1 : ℝ) ^ j * z ^ (2 * j + 1) / ((2 * j + 1).factorial : ℝ)

/-- Taylor polynomial `∑_{j=0}^{M-1} (-1)^j z^{2j} / (2j)!`. -/
noncomputable def cosSum (M : ℕ) (z : ℝ) : ℝ :=
  ∑ j ∈ Finset.range M, (-1 : ℝ) ^ j * z ^ (2 * j) / ((2 * j).factorial : ℝ)

/-- Reduced even-power polynomial for `sin(z)/z`: `∑_{j=0}^{M-1} (-1)^j x^j / (2j+1)!`. -/
def sinPolyQ (M : ℕ) (x : ℚ) : ℚ :=
  ∑ j ∈ Finset.range M, (-1 : ℚ) ^ j * x ^ j / ((2 * j + 1).factorial : ℚ)

/-- Reduced even-power polynomial for `cos(z)`: `∑_{j=0}^{M-1} (-1)^j x^j / (2j)!`. -/
def cosPolyQ (M : ℕ) (x : ℚ) : ℚ :=
  ∑ j ∈ Finset.range M, (-1 : ℚ) ^ j * x ^ j / ((2 * j).factorial : ℚ)

private lemma sinSum_eq_mul_sinPolyQ (M : ℕ) (x : ℚ) (z : ℝ) (hz : z ^ 2 = (x : ℝ)) :
    sinSum M z = z * (sinPolyQ M x : ℝ) := by
  unfold sinSum sinPolyQ
  push_cast
  rw [Finset.mul_sum]
  apply Finset.sum_congr rfl
  intro j _
  have hpow : z ^ (2 * j + 1) = z * (x : ℝ) ^ j := by
    rw [pow_succ, pow_mul, hz, mul_comm]
  rw [hpow]
  ring

private lemma cosSum_eq_cosPolyQ (M : ℕ) (x : ℚ) (z : ℝ) (hz : z ^ 2 = (x : ℝ)) :
    cosSum M z = (cosPolyQ M x : ℝ) := by
  unfold cosSum cosPolyQ
  push_cast
  apply Finset.sum_congr rfl
  intro j _
  have hpow : z ^ (2 * j) = (x : ℝ) ^ j := by
    rw [pow_mul, hz]
  rw [hpow]

private lemma sinSum_zero (M : ℕ) : sinSum M 0 = 0 := by
  unfold sinSum
  simp

private lemma cosSum_zero (M : ℕ) : cosSum (M + 1) 0 = 1 := by
  unfold cosSum
  rw [Finset.sum_range_succ']
  simp

private lemma hasDerivAt_sinSum (M : ℕ) (z : ℝ) :
    HasDerivAt (sinSum (M + 1)) (cosSum (M + 1) z) z := by
  unfold sinSum cosSum
  have h := HasDerivAt.sum (u := Finset.range (M + 1))
    (fun j _ => ((hasDerivAt_pow (2 * j + 1) z).const_mul ((-1 : ℝ) ^ j)).div_const
      ((2 * j + 1).factorial : ℝ))
  refine h.congr_deriv ?_
  apply Finset.sum_congr rfl
  intro j _
  have hfac : ((2 * j + 1).factorial : ℝ) = ((2 * j + 1 : ℕ) : ℝ) * ((2 * j).factorial : ℝ) := by
    exact_mod_cast Nat.factorial_succ (2 * j)
  have hne : ((2 * j + 1 : ℕ) : ℝ) ≠ 0 := by positivity
  rw [hfac]
  push_cast at hne ⊢
  field_simp [hne]
  ring

private lemma hasDerivAt_cosSum (M : ℕ) (z : ℝ) :
    HasDerivAt (cosSum (M + 1)) (-sinSum M z) z := by
  have heq : cosSum (M + 1) =
      fun x : ℝ => (∑ j ∈ Finset.range M,
        (-1 : ℝ) ^ (j + 1) * x ^ (2 * (j + 1)) / ((2 * (j + 1)).factorial : ℝ)) + 1 := by
    ext x
    unfold cosSum
    rw [Finset.sum_range_succ']
    simp
  rw [heq]
  have h := (HasDerivAt.sum (u := Finset.range M)
    (fun j _ => ((hasDerivAt_pow (2 * (j + 1)) z).const_mul ((-1 : ℝ) ^ (j + 1))).div_const
      ((2 * (j + 1)).factorial : ℝ))).add_const 1
  refine h.congr_deriv ?_
  unfold sinSum
  rw [← Finset.sum_neg_distrib]
  apply Finset.sum_congr rfl
  intro j _
  have hfac : ((2 * (j + 1)).factorial : ℝ) =
      ((2 * j + 2 : ℕ) : ℝ) * ((2 * j + 1).factorial : ℝ) := by
    have : 2 * (j + 1) = (2 * j + 1) + 1 := by omega
    rw [this]
    exact_mod_cast Nat.factorial_succ (2 * j + 1)
  have hne : ((2 * j + 2 : ℕ) : ℝ) ≠ 0 := by positivity
  have hsub : 2 * (j + 1) - 1 = 2 * j + 1 := by omega
  rw [hsub, hfac, pow_succ (-1 : ℝ) j]
  push_cast at hne ⊢
  field_simp [hne]
  ring

private lemma nonneg_of_deriv_nonneg {f f' : ℝ → ℝ}
    (hf0 : f 0 = 0)
    (hderiv : ∀ x : ℝ, HasDerivAt f (f' x) x)
    (hnonneg : ∀ x : ℝ, 0 ≤ x → 0 ≤ f' x) :
    ∀ z : ℝ, 0 ≤ z → 0 ≤ f z := by
  intro z hz
  have hmono : MonotoneOn f (Set.Ici 0) :=
    monotoneOn_of_deriv_nonneg (convex_Ici 0)
      (fun x _ => (hderiv x).continuousAt.continuousWithinAt)
      (fun x _ => (hderiv x).differentiableAt.differentiableWithinAt)
      (fun x hx => by
        rw [(hderiv x).deriv]
        exact hnonneg x (le_of_lt (by simpa [interior_Ici] using hx)))
  have := hmono (Set.left_mem_Ici) hz hz
  linarith

/-- Alternating Taylor inequalities for `sin` and `cos`, valid unconditionally for all `z ≥ 0`. -/
theorem trig_taylor_bounds (m : ℕ) :
    (∀ z : ℝ, 0 ≤ z → Real.cos z ≤ cosSum (2 * m + 1) z) ∧
    (∀ z : ℝ, 0 ≤ z → Real.sin z ≤ sinSum (2 * m + 1) z) ∧
    (∀ z : ℝ, 0 ≤ z → cosSum (2 * m + 2) z ≤ Real.cos z) ∧
    (∀ z : ℝ, 0 ≤ z → sinSum (2 * m + 2) z ≤ Real.sin z) := by
  induction m with
  | zero =>
    have h1 : ∀ z : ℝ, 0 ≤ z → Real.cos z ≤ cosSum 1 z := fun z _ => by
      unfold cosSum; simp [Real.cos_le_one z]
    have h2 : ∀ z : ℝ, 0 ≤ z → Real.sin z ≤ sinSum 1 z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => sinSum 1 x - Real.sin x)
        (f' := fun x => cosSum 1 x - Real.cos x)
        (by simp [sinSum_zero])
        (fun x => (hasDerivAt_sinSum 0 x).sub (Real.hasDerivAt_sin x))
        (fun x hx => sub_nonneg.mpr (h1 x hx)) z hz
      exact sub_nonneg.mp h
    have h3 : ∀ z : ℝ, 0 ≤ z → cosSum 2 z ≤ Real.cos z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => Real.cos x - cosSum 2 x)
        (f' := fun x => sinSum 1 x - Real.sin x)
        (by simp [cosSum_zero])
        (fun x => ((Real.hasDerivAt_cos x).sub (hasDerivAt_cosSum 1 x)).congr_deriv (by ring))
        (fun x hx => sub_nonneg.mpr (h2 x hx)) z hz
      exact sub_nonneg.mp h
    have h4 : ∀ z : ℝ, 0 ≤ z → sinSum 2 z ≤ Real.sin z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => Real.sin x - sinSum 2 x)
        (f' := fun x => Real.cos x - cosSum 2 x)
        (by simp [sinSum_zero])
        (fun x => (Real.hasDerivAt_sin x).sub (hasDerivAt_sinSum 1 x))
        (fun x hx => sub_nonneg.mpr (h3 x hx)) z hz
      exact sub_nonneg.mp h
    exact ⟨h1, h2, h3, h4⟩
  | succ m ih =>
    have h1 : ∀ z : ℝ, 0 ≤ z → Real.cos z ≤ cosSum (2 * m + 3) z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => cosSum (2 * m + 3) x - Real.cos x)
        (f' := fun x => Real.sin x - sinSum (2 * m + 2) x)
        (by simp [cosSum_zero])
        (fun x => ((hasDerivAt_cosSum (2 * m + 2) x).sub (Real.hasDerivAt_cos x)).congr_deriv (by ring))
        (fun x hx => sub_nonneg.mpr (ih.2.2.2 x hx)) z hz
      exact sub_nonneg.mp h
    have h2 : ∀ z : ℝ, 0 ≤ z → Real.sin z ≤ sinSum (2 * m + 3) z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => sinSum (2 * m + 3) x - Real.sin x)
        (f' := fun x => cosSum (2 * m + 3) x - Real.cos x)
        (by simp [sinSum_zero])
        (fun x => (hasDerivAt_sinSum (2 * m + 2) x).sub (Real.hasDerivAt_sin x))
        (fun x hx => sub_nonneg.mpr (h1 x hx)) z hz
      exact sub_nonneg.mp h
    have h3 : ∀ z : ℝ, 0 ≤ z → cosSum (2 * m + 4) z ≤ Real.cos z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => Real.cos x - cosSum (2 * m + 4) x)
        (f' := fun x => sinSum (2 * m + 3) x - Real.sin x)
        (by simp [cosSum_zero])
        (fun x => ((Real.hasDerivAt_cos x).sub (hasDerivAt_cosSum (2 * m + 3) x)).congr_deriv (by ring))
        (fun x hx => sub_nonneg.mpr (h2 x hx)) z hz
      exact sub_nonneg.mp h
    have h4 : ∀ z : ℝ, 0 ≤ z → sinSum (2 * m + 4) z ≤ Real.sin z := fun z hz => by
      have h := nonneg_of_deriv_nonneg (f := fun x => Real.sin x - sinSum (2 * m + 4) x)
        (f' := fun x => Real.cos x - cosSum (2 * m + 4) x)
        (by simp [sinSum_zero])
        (fun x => (Real.hasDerivAt_sin x).sub (hasDerivAt_sinSum (2 * m + 3) x))
        (fun x hx => sub_nonneg.mpr (h3 x hx)) z hz
      exact sub_nonneg.mp h
    exact ⟨h1, h2, h3, h4⟩

private lemma sinc3_bounds (m : ℕ) (x : ℚ) (z : ℝ) (hz : 0 < z) (hx : z ^ 2 = (x : ℝ)) :
    (sinPolyQ (2 * m + 2) x : ℝ) ≤ sinc3 z ∧ sinc3 z ≤ (sinPolyQ (2 * m + 1) x : ℝ) := by
  have hb := trig_taylor_bounds m
  unfold sinc3
  rw [if_neg (ne_of_gt hz)]
  constructor
  · rw [le_div_iff₀ hz]
    have h := hb.2.2.2 z (le_of_lt hz)
    rwa [sinSum_eq_mul_sinPolyQ _ x z hx, mul_comm] at h
  · rw [div_le_iff₀ hz]
    have h := hb.2.1 z (le_of_lt hz)
    rwa [sinSum_eq_mul_sinPolyQ _ x z hx, mul_comm] at h

private lemma ball3_bounds (m : ℕ) (x : ℚ) (z : ℝ) (hz : 0 < z) (hx : z ^ 2 = (x : ℝ))
    (hxpos : (0 : ℝ) < (x : ℝ)) :
    ((3 * (sinPolyQ (2 * m + 2) x - cosPolyQ (2 * m + 1) x) / x : ℚ) : ℝ) ≤ ball3 z ∧
    ball3 z ≤ ((3 * (sinPolyQ (2 * m + 1) x - cosPolyQ (2 * m + 2) x) / x : ℚ) : ℝ) := by
  have hb := trig_taylor_bounds m
  unfold ball3
  rw [if_neg (ne_of_gt hz)]
  have h1 := hb.2.2.2 z (le_of_lt hz)
  have h2 := hb.1 z (le_of_lt hz)
  have h3 := hb.2.1 z (le_of_lt hz)
  have h4 := hb.2.2.1 z (le_of_lt hz)
  rw [sinSum_eq_mul_sinPolyQ _ x z hx] at h1 h3
  rw [cosSum_eq_cosPolyQ _ x z hx] at h2 h4
  have hz3 : z ^ 3 = z * (x : ℝ) := by rw [pow_succ', hx]
  push_cast
  have hlo : z * (sinPolyQ (2 * m + 2) x : ℝ) - z * (cosPolyQ (2 * m + 1) x : ℝ) ≤
      Real.sin z - z * Real.cos z := by
    have hzcos : z * Real.cos z ≤ z * (cosPolyQ (2 * m + 1) x : ℝ) :=
      mul_le_mul_of_nonneg_left h2 (le_of_lt hz)
    linarith
  have hhi : Real.sin z - z * Real.cos z ≤
      z * (sinPolyQ (2 * m + 1) x : ℝ) - z * (cosPolyQ (2 * m + 2) x : ℝ) := by
    have hzcos : z * (cosPolyQ (2 * m + 2) x : ℝ) ≤ z * Real.cos z :=
      mul_le_mul_of_nonneg_left h4 (le_of_lt hz)
    linarith
  constructor
  · rw [hz3, div_le_div_iff₀ hxpos (mul_pos hz hxpos)]
    have := mul_le_mul_of_nonneg_left hlo (show 0 ≤ 3 * (x : ℝ) by positivity)
    linarith
  · rw [hz3, div_le_div_iff₀ (mul_pos hz hxpos) hxpos]
    have := mul_le_mul_of_nonneg_left hhi (show 0 ≤ 3 * (x : ℝ) by positivity)
    linarith

private lemma continuousOn_cube3_sinc (a b : ℝ) (ha : 0 < a) :
    ContinuousOn (hypercubeDiff sinc3 3) (Set.Icc a b) := by
  have heq : hypercubeDiff sinc3 3 =
      fun t => (1 / 4 : ℝ) * (sinc3 (2 * t * Real.sqrt (1 / 3)) + sinc3 (2 * t * Real.sqrt (2 / 3))) :=
    funext (cube3_diff_closed_form sinc3)
  rw [heq]
  have hs1 : (0 : ℝ) < Real.sqrt (1 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hs2 : (0 : ℝ) < Real.sqrt (2 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hlin1 : Continuous (fun t : ℝ => 2 * t * Real.sqrt (1 / 3)) :=
    (continuous_const.mul continuous_id).mul continuous_const
  have hlin2 : Continuous (fun t : ℝ => 2 * t * Real.sqrt (2 / 3)) :=
    (continuous_const.mul continuous_id).mul continuous_const
  refine ContinuousOn.mul continuousOn_const (ContinuousOn.add ?_ ?_)
  · refine ((Real.continuous_sin.comp hlin1).continuousOn.div hlin1.continuousOn
      (fun t ht => ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs1))).congr ?_
    intro t ht; dsimp only [sinc3, Function.comp_apply, Pi.div_apply]
    rw [if_neg (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs1))]
  · refine ((Real.continuous_sin.comp hlin2).continuousOn.div hlin2.continuousOn
      (fun t ht => ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs2))).congr ?_
    intro t ht; dsimp only [sinc3, Function.comp_apply, Pi.div_apply]
    rw [if_neg (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs2))]

private lemma continuousOn_cube3_ball (a b : ℝ) (ha : 0 < a) :
    ContinuousOn (hypercubeDiff ball3 3) (Set.Icc a b) := by
  have heq : hypercubeDiff ball3 3 =
      fun t => (1 / 4 : ℝ) * (ball3 (2 * t * Real.sqrt (1 / 3)) + ball3 (2 * t * Real.sqrt (2 / 3))) :=
    funext (cube3_diff_closed_form ball3)
  rw [heq]
  have hs1 : (0 : ℝ) < Real.sqrt (1 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hs2 : (0 : ℝ) < Real.sqrt (2 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hlin1 : Continuous (fun t : ℝ => 2 * t * Real.sqrt (1 / 3)) :=
    (continuous_const.mul continuous_id).mul continuous_const
  have hlin2 : Continuous (fun t : ℝ => 2 * t * Real.sqrt (2 / 3)) :=
    (continuous_const.mul continuous_id).mul continuous_const
  refine ContinuousOn.mul continuousOn_const (ContinuousOn.add ?_ ?_)
  · refine ((((continuous_const (y := (3 : ℝ))).mul ((Real.continuous_sin.comp hlin1).sub
      (hlin1.mul (Real.continuous_cos.comp hlin1)))).continuousOn).div
      (hlin1.pow 3).continuousOn
      (fun t ht => pow_ne_zero 3 (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs1)))).congr ?_
    intro t ht; dsimp only [ball3, Function.comp_apply, Pi.div_apply]
    rw [if_neg (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs1))]
  · refine ((((continuous_const (y := (3 : ℝ))).mul ((Real.continuous_sin.comp hlin2).sub
      (hlin2.mul (Real.continuous_cos.comp hlin2)))).continuousOn).div
      (hlin2.pow 3).continuousOn
      (fun t ht => pow_ne_zero 3 (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs2)))).congr ?_
    intro t ht; dsimp only [ball3, Function.comp_apply, Pi.div_apply]
    rw [if_neg (ne_of_gt (mul_pos (mul_pos (show (0 : ℝ) < 2 by norm_num) (lt_of_lt_of_le ha ht.1)) hs2))]

/-- **Certified 3D Cube Shell Root (exact rational Taylor bounds + IVT, ZERO `sorry`).** -/
theorem cube3_shell_root_exists :
    ∃ t : ℝ, (2.33031932 : ℝ) < t ∧ t < (2.33031933 : ℝ) ∧ hypercubeDiff sinc3 3 t = 0 := by
  set a : ℝ := (233031932 : ℝ) / 100000000
  set b : ℝ := (233031933 : ℝ) / 100000000
  have ha_pos : 0 < a := by norm_num [a]
  have hb_pos : 0 < b := by norm_num [b]
  have hab : a ≤ b := by norm_num [a, b]
  have hs1 : (0 : ℝ) < Real.sqrt (1 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hs2 : (0 : ℝ) < Real.sqrt (2 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hsq1 : ∀ t : ℝ, (2 * t * Real.sqrt (1 / 3)) ^ 2 = 4 * t ^ 2 / 3 := by
    intro t; rw [mul_pow, Real.sq_sqrt (by norm_num)]; ring
  have hsq2 : ∀ t : ℝ, (2 * t * Real.sqrt (2 / 3)) ^ 2 = 8 * t ^ 2 / 3 := by
    intro t; rw [mul_pow, Real.sq_sqrt (by norm_num)]; ring
  have hfa : 0 < hypercubeDiff sinc3 3 a := by
    rw [cube3_diff_closed_form]
    have hx1 : (2 * a * Real.sqrt (1 / 3)) ^ 2 = (((4 * ((233031932 : ℚ) / 100000000) ^ 2 / 3 : ℚ)) : ℝ) := by
      rw [hsq1]; push_cast [a]; ring
    have hx2 : (2 * a * Real.sqrt (2 / 3)) ^ 2 = (((8 * ((233031932 : ℚ) / 100000000) ^ 2 / 3 : ℚ)) : ℝ) := by
      rw [hsq2]; push_cast [a]; ring
    have hb1 := (sinc3_bounds 6 _ _ (by nlinarith) hx1).1
    have hb2 := (sinc3_bounds 6 _ _ (by nlinarith) hx2).1
    have hq : (0 : ℚ) < (sinPolyQ 14 (4 * ((233031932 : ℚ) / 100000000) ^ 2 / 3) +
        sinPolyQ 14 (8 * ((233031932 : ℚ) / 100000000) ^ 2 / 3)) / 4 := by
      norm_num [sinPolyQ, Finset.sum_range_succ, Nat.factorial]
    have hqR : (0 : ℝ) < (((sinPolyQ 14 (4 * ((233031932 : ℚ) / 100000000) ^ 2 / 3) +
        sinPolyQ 14 (8 * ((233031932 : ℚ) / 100000000) ^ 2 / 3)) / 4 : ℚ) : ℝ) := by
      exact_mod_cast hq
    push_cast at hqR hb1 hb2
    linarith
  have hfb : hypercubeDiff sinc3 3 b < 0 := by
    rw [cube3_diff_closed_form]
    have hx1 : (2 * b * Real.sqrt (1 / 3)) ^ 2 = (((4 * ((233031933 : ℚ) / 100000000) ^ 2 / 3 : ℚ)) : ℝ) := by
      rw [hsq1]; push_cast [b]; ring
    have hx2 : (2 * b * Real.sqrt (2 / 3)) ^ 2 = (((8 * ((233031933 : ℚ) / 100000000) ^ 2 / 3 : ℚ)) : ℝ) := by
      rw [hsq2]; push_cast [b]; ring
    have hb1 := (sinc3_bounds 6 _ _ (by nlinarith) hx1).2
    have hb2 := (sinc3_bounds 6 _ _ (by nlinarith) hx2).2
    have hq : (sinPolyQ 13 (4 * ((233031933 : ℚ) / 100000000) ^ 2 / 3) +
        sinPolyQ 13 (8 * ((233031933 : ℚ) / 100000000) ^ 2 / 3)) / 4 < (0 : ℚ) := by
      norm_num [sinPolyQ, Finset.sum_range_succ, Nat.factorial]
    have hqR : (((sinPolyQ 13 (4 * ((233031933 : ℚ) / 100000000) ^ 2 / 3) +
        sinPolyQ 13 (8 * ((233031933 : ℚ) / 100000000) ^ 2 / 3)) / 4 : ℚ) : ℝ) < (0 : ℝ) := by
      exact_mod_cast hq
    push_cast at hqR hb1 hb2
    linarith
  have hivt := intermediate_value_Ioo' hab (continuousOn_cube3_sinc a b ha_pos) ⟨hfb, hfa⟩
  obtain ⟨t, ⟨hta, htb⟩, ht0⟩ := hivt
  exact ⟨t, by simpa only [a] using (show (2.33031932 : ℝ) < t from by rw [show (2.33031932 : ℝ) = a by norm_num [a]]; exact hta),
            by simpa only [b] using (show t < (2.33031933 : ℝ) from by rw [show (2.33031933 : ℝ) = b by norm_num [b]]; exact htb), ht0⟩

/-- **Certified 3D Cube Ball Root (exact rational Taylor bounds + IVT, ZERO `sorry`).** -/
theorem cube3_ball_root_exists :
    ∃ t : ℝ, (3.46967451 : ℝ) < t ∧ t < (3.46967452 : ℝ) ∧ hypercubeDiff ball3 3 t = 0 := by
  set a : ℝ := (346967451 : ℝ) / 100000000
  set b : ℝ := (346967452 : ℝ) / 100000000
  have ha_pos : 0 < a := by norm_num [a]
  have hb_pos : 0 < b := by norm_num [b]
  have hab : a ≤ b := by norm_num [a, b]
  have hs1 : (0 : ℝ) < Real.sqrt (1 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hs2 : (0 : ℝ) < Real.sqrt (2 / 3) := Real.sqrt_pos.mpr (by norm_num)
  have hsq1 : ∀ t : ℝ, (2 * t * Real.sqrt (1 / 3)) ^ 2 = 4 * t ^ 2 / 3 := by
    intro t; rw [mul_pow, Real.sq_sqrt (by norm_num)]; ring
  have hsq2 : ∀ t : ℝ, (2 * t * Real.sqrt (2 / 3)) ^ 2 = 8 * t ^ 2 / 3 := by
    intro t; rw [mul_pow, Real.sq_sqrt (by norm_num)]; ring
  have hfa : 0 < hypercubeDiff ball3 3 a := by
    rw [cube3_diff_closed_form]
    set x1 : ℚ := 4 * ((346967451 : ℚ) / 100000000) ^ 2 / 3
    set x2 : ℚ := 8 * ((346967451 : ℚ) / 100000000) ^ 2 / 3
    have hx1 : (2 * a * Real.sqrt (1 / 3)) ^ 2 = (x1 : ℝ) := by
      rw [hsq1]; push_cast [a, x1]; ring
    have hx2 : (2 * a * Real.sqrt (2 / 3)) ^ 2 = (x2 : ℝ) := by
      rw [hsq2]; push_cast [a, x2]; ring
    have hb1 := (ball3_bounds 7 x1 _ (by nlinarith) hx1 (by norm_num [x1])).1
    have hb2 := (ball3_bounds 7 x2 _ (by nlinarith) hx2 (by norm_num [x2])).1
    have hq : (0 : ℚ) <
        ((3 * (sinPolyQ 16 x1 - cosPolyQ 15 x1) / x1) +
         (3 * (sinPolyQ 16 x2 - cosPolyQ 15 x2) / x2)) / 4 := by
      norm_num [x1, x2, sinPolyQ, cosPolyQ, Finset.sum_range_succ, Nat.factorial]
    have hqR : (0 : ℝ) <
        ((((3 * (sinPolyQ 16 x1 - cosPolyQ 15 x1) / x1) +
           (3 * (sinPolyQ 16 x2 - cosPolyQ 15 x2) / x2)) / 4 : ℚ) : ℝ) := by
      exact_mod_cast hq
    push_cast at hqR hb1 hb2
    linarith
  have hfb : hypercubeDiff ball3 3 b < 0 := by
    rw [cube3_diff_closed_form]
    set x1 : ℚ := 4 * ((346967452 : ℚ) / 100000000) ^ 2 / 3
    set x2 : ℚ := 8 * ((346967452 : ℚ) / 100000000) ^ 2 / 3
    have hx1 : (2 * b * Real.sqrt (1 / 3)) ^ 2 = (x1 : ℝ) := by
      rw [hsq1]; push_cast [b, x1]; ring
    have hx2 : (2 * b * Real.sqrt (2 / 3)) ^ 2 = (x2 : ℝ) := by
      rw [hsq2]; push_cast [b, x2]; ring
    have hb1 := (ball3_bounds 7 x1 _ (by nlinarith) hx1 (by norm_num [x1])).2
    have hb2 := (ball3_bounds 7 x2 _ (by nlinarith) hx2 (by norm_num [x2])).2
    have hq :
        ((3 * (sinPolyQ 15 x1 - cosPolyQ 16 x1) / x1) +
         (3 * (sinPolyQ 15 x2 - cosPolyQ 16 x2) / x2)) / 4 < (0 : ℚ) := by
      norm_num [x1, x2, sinPolyQ, cosPolyQ, Finset.sum_range_succ, Nat.factorial]
    have hqR :
        ((((3 * (sinPolyQ 15 x1 - cosPolyQ 16 x1) / x1) +
           (3 * (sinPolyQ 15 x2 - cosPolyQ 16 x2) / x2)) / 4 : ℚ) : ℝ) < (0 : ℝ) := by
      exact_mod_cast hq
    push_cast at hqR hb1 hb2
    linarith
  have hivt := intermediate_value_Ioo' hab (continuousOn_cube3_ball a b ha_pos) ⟨hfb, hfa⟩
  obtain ⟨t, ⟨hta, htb⟩, ht0⟩ := hivt
  exact ⟨t, by simpa only [a] using (show (3.46967451 : ℝ) < t from by rw [show (3.46967451 : ℝ) = a by norm_num [a]]; exact hta),
            by simpa only [b] using (show t < (3.46967452 : ℝ) from by rw [show (3.46967452 : ℝ) = b by norm_num [b]]; exact htb), ht0⟩

#print axioms hypercube_pascal_pairing
#print axioms cube3_diff_closed_form
#print axioms trig_taylor_bounds
#print axioms cube3_shell_root_exists
#print axioms cube3_ball_root_exists

end WaveNulling
