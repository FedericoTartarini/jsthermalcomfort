import { deepFreeze } from "./modelInfo.ts";
import type { Bound, UnitSymbol } from "./modelInfo.ts";

/**
 * The operative temperature `to` at and above which the adaptive models apply
 * the cooling effect, upstream's `to >= 25.0`
 * (`_internal/adaptive_cooling_effect.py:35`): the bound includes its `min`.
 * A consumer that draws {@link adaptive_ashrae}'s or {@link adaptive_en}'s
 * upper limits reads it here.
 */
export const ADAPTIVE_COOLING_EFFECT_ONSET = deepFreeze({
  to: { unit: "°C", applicability: { min: 25.0 } },
} as const satisfies Record<
  string,
  { unit: UnitSymbol; applicability: Bound }
>);

/**
 * Return the adaptive cooling effect for an air speed and operative temperature.
 *
 * The cooling effect is non-zero only when operative temperature is at or
 * above 25 °C **and** air speed meets the minimum threshold (0.6 m/s).
 *
 * @param v - Air speed, [m/s].
 * @param to - Operative temperature, [°C].
 * @returns Cooling effect magnitude, [°C].
 */
export function adaptive_cooling_effect(v: number, to: number): number {
  const magnitude = v >= 1.2 ? 2.2 : v >= 0.9 ? 1.8 : v >= 0.6 ? 1.2 : 0.0;
  const { min } = ADAPTIVE_COOLING_EFFECT_ONSET.to.applicability;
  return to >= min ? magnitude : 0.0;
}
