import { two_nodes_gagge } from "./two_nodes_gagge.ts";
import type { GaggeTwoNodesInputs, SET } from "./two_nodes_gagge.ts";
import { BASE_INPUTS_POSITION, parseInputs } from "../_internal/define.ts";
import {
  buildOutputs,
  deepFreeze,
  toComputedOutputs,
} from "../_internal/modelInfo.ts";
import type { InputsOf, ModelInfo } from "../_internal/modelInfo.ts";
import { round } from "../_internal/round.ts";
import { Postures } from "../utilities/options.ts";

/** Describes the standards, inputs and outputs of {@link set_tmp}. */
export const SET_TMP_INFO = deepFreeze({
  name: "set_tmp",
  label: "Standard Effective Temperature",
  standards: [],
  inputs: {
    tdb: { kind: "numeric", unit: "°C" },
    tr: { kind: "numeric", unit: "°C" },
    v: { kind: "numeric", unit: "m/s" },
    rh: { kind: "numeric", unit: "%" },
    met: { kind: "numeric", unit: "met" },
    clo: { kind: "numeric", unit: "clo" },
    wme: { kind: "numeric", unit: "met", default: 0.0 },
    body_surface_area: { kind: "numeric", unit: "m²", default: 1.8258 },
    p_atm: { kind: "numeric", unit: "Pa", default: 101325 },
    position: { ...BASE_INPUTS_POSITION, default: Postures.standing },
    round_output: { kind: "bool", default: true },
    calculate_ce: { kind: "bool", default: false },
  },
  outputs: {
    set: { kind: "numeric", nullable: true, unit: "°C" },
  },
} as const satisfies ModelInfo);

/**
 * @interface
 * @hidden
 */
export type SETInputs = InputsOf<typeof SET_TMP_INFO>;

/**
 * Calculate the Standard Effective Temperature (SET).
 *
 * The SET is the
 * temperature of a hypothetical isothermal environment at 50% (rh), <0.1 m/s
 * (20 fpm) average air speed (v), and tr = tdb, in which the total heat loss
 * from the skin of an imaginary occupant wearing clothing, standardized for
 * the activity concerned is the same as that from a person in the actual
 * environment with actual clothing and activity level. [Gagge1986](../../docs/references.md#gagge1986)
 *
 * @param inputs
 * @param inputs.tdb - Dry bulb air temperature, [°C].
 * @param inputs.tr - Mean radiant temperature, [°C].
 * @param inputs.v - Air speed, [m/s].
 * @param inputs.rh - Relative humidity, [%].
 * @param inputs.met - Metabolic rate, [met].
 * @param inputs.clo - Clothing insulation, [clo].
 * @param inputs.wme - External work, [met]. Defaults to 0.
 * @param inputs.body_surface_area - Body surface area, default value 1.8258 [m2]
 *
 * > [!NOTE]
 * > The body surface area can be calculated using the function
 * > `body_surface_area`.
 * @param inputs.p_atm - Atmospheric pressure, default value 101325 [Pa]
 * @param inputs.position - Select either "sitting" or "standing". Defaults to "standing".
 * @param inputs.round_output - If true, rounds output value. If false, it does not round it. Defaults to true.
 * @param inputs.calculate_ce - If true, calculates `set` as {@link two_nodes_gagge} does with
 * `calculate_ce` true. Defaults to false.
 *
 * @returns An object containing the Standard Effective Temperature. See `SET` for more details.
 * To access the `set` value, use the corresponding property of the returned `SET` object, e.g., `result.set`.
 *
 * - `set` - Standard effective temperature, [°C].
 * - `warnings` - Added: the call's {@link ModelWarning} rows, in the order of its checks.
 *
 * @remarks
 * SET comes from the two-node model of Gagge et al. (1986) [Gagge1986](../../docs/references.md#gagge1986), which the
 * authors presented for hot or cold, dry or humid environments, at rest and during
 * exercise. This function does not restrict inputs to the ASHRAE 55 ranges, so it
 * can be used outdoors. For outdoor use:
 *
 * * `tr` must include absorbed short-wave solar radiation, because the model has no
 *   separate solar input. Derive it from a globe temperature with
 *   `mean_radiant_tmp`, or estimate it with a
 *   radiation model.
 * * The model simulates 60 minutes of exposure, starting from a thermally neutral
 *   person. SET describes the state after that hour, not after a longer exposure.
 * * The model has no upper limit on body temperature. Under extreme heat loads it
 *   returns core temperatures that no person would survive, for example 47.8 °C at
 *   `tdb: 50, tr: 90, v: 0.1, rh: 90, met: 4, clo: 0.5`. Check `t_core` from
 *   {@link two_nodes_gagge} before
 *   interpreting SET in such conditions.
 *
 * @example
 * ```ts
 * import { set_tmp } from "jsthermalcomfort/models";
 *
 * const result = set_tmp({ tdb: 25, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 });
 * console.log(result.set); // 24.3
 *
 * const results = [25, 25].map((tdb) =>
 *   set_tmp({ tdb, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 }),
 * );
 * console.log(results.map(({ set }) => set)); // [24.3, 24.3]
 * ```
 */
export function set_tmp(inputs: SETInputs): SET {
  // Validate inputs using the SETInputs class
  const {
    tdb,
    tr,
    v,
    rh,
    met,
    clo,
    wme,
    body_surface_area,
    p_atm,
    position,
    round_output,
    calculate_ce,
  } = parseInputs(SET_TMP_INFO, inputs);

  let set_array = toComputedOutputs(
    SET_TMP_INFO,
    two_nodes_gagge({
      tdb,
      tr,
      v,
      rh,
      met,
      clo,
      wme,
      body_surface_area,
      p_atm,
      position: position as GaggeTwoNodesInputs["position"],
      calculate_ce,
      round_output: false,
    }),
  ).set;

  if (round_output) {
    set_array = round(set_array, 1);
  }

  return buildOutputs(SET_TMP_INFO, { set: set_array }, []);
}
