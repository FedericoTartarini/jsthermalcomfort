// The inverse of `v_relative`, the air speed a relative air speed came from,
// which pythermalcomfort lacks (deviation _shared-195).
import { notOfType } from "../_internal/errors.ts";
import { ACTIVITY_AIR_SPEED_PER_MET, v_relative } from "./v_relative.ts";

/** Decimals kept of the air speed: far finer than `v_relative`'s 0.001, far coarser than float noise. */
const AIR_SPEED_DECIMALS = 9;

/**
 * Estimates the air speed that gives a relative air speed at a metabolic
 * rate: the inverse of `v_relative`, `vr − 0.3 (M − 1)` above 1 met and `vr`
 * itself at or below it.
 *
 * `v_relative` of the answer is `vr` to that function's rounding of 0.001,
 * which is why the answer is not itself rounded to 0.001: that would move the
 * relative air speed by 0.001 where 0.3 (M − 1) falls half way between two
 * steps.
 *
 * Still air is asked first. `v_relative` rounds the activity's share, so the
 * subtraction would give still air back up to 0.0005 either side of 0. The
 * answer is negative only when `vr` is below the activity's share, which no
 * air speed gives. NaN in any argument gives NaN.
 *
 * @param vr - relative air speed, [m/s]
 * @param met - metabolic rate, [met]
 * @returns air speed, [m/s]
 * @throws `TypeError` for an argument that is not a number.
 *
 * @example
 * ```ts
 * import { v_relative_inverse } from "jsthermalcomfort";
 * console.log(v_relative_inverse(0.7, 2)); // 0.4
 * ```
 */
export function v_relative_inverse(vr: number, met: number): number {
  for (const [key, value] of Object.entries({ vr, met })) {
    if (typeof (value as unknown) !== "number")
      throw notOfType(key, "a number");
  }
  if ([vr, met].some((value) => Number.isNaN(value))) return NaN;
  if (v_relative(0, met) === vr) return 0;
  if (met <= 1) return vr;
  return Number(
    (vr - ACTIVITY_AIR_SPEED_PER_MET * (met - 1)).toFixed(AIR_SPEED_DECIMALS),
  );
}
