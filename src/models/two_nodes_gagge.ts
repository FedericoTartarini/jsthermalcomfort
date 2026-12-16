import { BASE_INPUTS_POSITION, parseInputs } from "../_internal/define.ts";
import { buildOutputs, deepFreeze } from "../_internal/modelInfo.ts";
import type {
  InputsOf,
  ModelInfo,
  ModelWarning,
  OutputsOf,
} from "../_internal/modelInfo.ts";
import { round } from "../_internal/round.ts";
import { p_sat_torr } from "../psychrometrics/p_sat_torr.ts";
import { met_to_w_m2 } from "../utilities/constants.ts";
import { Postures } from "../utilities/options.ts";

/** Describes the standards, inputs and outputs of {@link two_nodes_gagge}. */
export const TWO_NODES_GAGGE_INFO = deepFreeze({
  name: "two_nodes_gagge",
  label: "Gagge et al. two-node model",
  standards: [],
  inputs: {
    tdb: { kind: "numeric", unit: "°C" },
    tr: { kind: "numeric", unit: "°C" },
    v: { kind: "numeric", unit: "m/s" },
    rh: { kind: "numeric", unit: "%" },
    met: { kind: "numeric", unit: "met" },
    clo: { kind: "numeric", unit: "clo" },
    wme: { kind: "numeric", unit: "met", default: 0 },
    body_surface_area: { kind: "numeric", unit: "m²", default: 1.8258 },
    p_atm: { kind: "numeric", unit: "Pa", default: 101325 },
    position: { ...BASE_INPUTS_POSITION, default: Postures.standing },
    max_skin_blood_flow: { kind: "numeric", unit: "kg/h/m²", default: 90 },
    round_output: { kind: "bool", default: true },
    max_sweating: { kind: "numeric", unit: "mL/h/m²", default: 500 },
    w_max: { kind: "numeric", unit: null, default: 0 },
    calculate_ce: { kind: "bool", default: false },
  },
  outputs: {
    e_skin: { kind: "numeric", nullable: true, unit: "W/m²" },
    e_rsw: { kind: "numeric", nullable: true, unit: "W/m²" },
    e_max: { kind: "numeric", nullable: true, unit: "W/m²" },
    q_sensible: { kind: "numeric", nullable: true, unit: "W/m²" },
    q_skin: { kind: "numeric", nullable: true, unit: "W/m²" },
    q_res: { kind: "numeric", nullable: true, unit: "W/m²" },
    t_core: { kind: "numeric", nullable: true, unit: "°C" },
    t_skin: { kind: "numeric", nullable: true, unit: "°C" },
    m_bl: { kind: "numeric", nullable: true, unit: "kg/h/m²" },
    m_rsw: { kind: "numeric", nullable: true, unit: "mL/h/m²" },
    w: { kind: "numeric", nullable: true, unit: null },
    w_max: { kind: "numeric", nullable: true, unit: null },
    set: { kind: "numeric", nullable: true, unit: "°C" },
    et: { kind: "numeric", nullable: true, unit: "°C" },
    pmv_gagge: { kind: "numeric", nullable: true, unit: null },
    pmv_set: { kind: "numeric", nullable: true, unit: null },
    disc: { kind: "numeric", nullable: true, unit: null },
    t_sens: { kind: "numeric", nullable: true, unit: null },
  },
} as const satisfies ModelInfo);

/**
 * @interface
 * @hidden
 */
export type GaggeTwoNodesInputs = InputsOf<typeof TWO_NODES_GAGGE_INFO>;

/**
 * Object to represent the results of the two-node model of human temperature
 * regulation.
 *
 * @interface
 * @hidden
 */
export type GaggeTwoNodes = OutputsOf<typeof TWO_NODES_GAGGE_INFO>;

/**
 * Object to represent the Standard Effective Temperature (SET).
 *
 * - `set` - Standard effective temperature, [°C].
 *
 * @interface
 * @hidden
 */
export type SET = Pick<GaggeTwoNodes, "set" | "warnings">;

/**
 * Gagge Two-node model of human temperature regulation Gagge et al (1986)
 * [Gagge1986](../../docs/references.md#gagge1986).
 *
 * [Gagge1986](../../docs/references.md#gagge1986) This model can be used to calculate a variety of indices, including:
 *
 * * Gagge's version of Fanger's Predicted Mean Vote (PMV). This function uses the Fanger's PMV equations but it replaces the heat loss and gain terms with those calculated by the two-node model developed by Gagge et al. (1986) [Gagge1986](../../docs/references.md#gagge1986).
 * * PMV SET and the predicted thermal sensation based on SET [Gagge1986](../../docs/references.md#gagge1986). This function is similar in all aspects to the PMV Gagge above however, it uses the `set_tmp` equation to calculate the dry heat loss by convection.
 * * Thermal discomfort (DISC) as the relative thermoregulatory strain necessary to restore a state of comfort and thermal equilibrium by sweating [Gagge1986](../../docs/references.md#gagge1986). DISC is described numerically as: comfortable and pleasant (0), slightly uncomfortable but acceptable (1), uncomfortable and unpleasant (2), very uncomfortable (3), limited tolerance (4), and intolerable (5). The range of each category is ± 0.5 numerically. In the cold, the classical negative category descriptions used for Fanger's PMV apply [Gagge1986](../../docs/references.md#gagge1986).
 * * Heat gains and losses via convection, radiation, and conduction.
 * * The Standard Effective Temperature (SET).
 * * The New Effective Temperature (ET).
 * * The Predicted Thermal Sensation (TSENS).
 * * The Predicted Percent Dissatisfied Due to Draft (PD).
 * * Predicted Percent Satisfied With the Level of Air Movement (PS).
 *
 * @param inputs
 * @param inputs.tdb - Dry bulb air temperature, [°C].
 * @param inputs.tr - Mean radiant temperature, [°C].
 * @param inputs.v - Air speed, [m/s].
 * @param inputs.rh - Relative humidity, [%].
 * @param inputs.met - Metabolic rate, [met].
 * @param inputs.clo - Clothing insulation, [clo].
 * @param inputs.wme - External work, [met]. Defaults to 0.
 * @param inputs.body_surface_area - Body surface area, default value 1.8258 [m2]. Defaults to 1.8258.
 *
 * > [!NOTE]
 * > The body surface area can be calculated using the function
 * > `body_surface_area`.
 * @param inputs.p_atm - Atmospheric pressure, default value 101325 [Pa]. Defaults to 101325.
 * @param inputs.position - Select either "sitting" or "standing". Defaults to "standing".
 * @param inputs.max_skin_blood_flow - Maximum blood flow from the core to the skin, [kg/h/m2]. Defaults to 90.
 * @param inputs.round_output - If true, rounds output value. If false, it does not round it. Defaults to true.
 * @param inputs.max_sweating - Maximum rate at which regulatory sweat is generated, [mL/h/m2]. Defaults to 500.
 * @param inputs.w_max - Maximum skin wettedness (w) adimensional, greater than 0.06 and at most 1. 0.06
 * is the wettedness from skin diffusion alone, without sweating, so it is
 * excluded. Defaults to False, which computes it from `v` and `clo`. False and 0
 * both mean the value is computed; True and NaN are rejected.
 * @param inputs.calculate_ce - If true, returns only `set`, unrounded, as the cooling effect needs it
 * (see {@link cooling_effect}): for the standing position whatever `position` is, with the
 * default `max_skin_blood_flow`, `max_sweating` and `w_max`, and without the correction of the
 * convective heat transfer coefficient for a metabolic rate above 0.85 met. Defaults to false.
 *
 * @returns An object containing the results of the two-node model of human temperature regulation.
 * See `GaggeTwoNodes` for more details.
 * To access the results, use the corresponding properties of the returned `GaggeTwoNodes` object, e.g., `result.e_skin`.
 *
 * - `e_skin` - Total rate of evaporative heat loss from skin, [W/m2]. Equal to e_rsw + e_diff.
 * - `e_rsw` - Rate of evaporative heat loss from sweat evaporation, [W/m2].
 * - `e_max` - Maximum rate of evaporative heat loss from skin, [W/m2].
 * - `q_sensible` - Sensible heat loss from skin, [W/m2].
 * - `q_skin` - Total rate of heat loss from skin, [W/m2]. Equal to q_sensible + e_skin.
 * - `q_res` - Total rate of heat loss through respiration, [W/m2].
 * - `t_core` - Core temperature, [°C].
 * - `t_skin` - Skin temperature, [°C].
 * - `m_bl` - Skin blood flow, [kg/h/m2].
 * - `m_rsw` - Rate at which regulatory sweat is generated, [mL/h/m2].
 * - `w` - Skin wettedness, adimensional. Ranges from 0 to 1.
 * - `w_max` - Skin wettedness (w) practical upper limit, adimensional. Ranges from 0 to 1.
 * - `set` - Standard Effective Temperature (SET).
 * - `et` - New Effective Temperature (ET).
 * - `pmv_gagge` - PMV Gagge.
 * - `pmv_set` - PMV SET.
 * - `disc` - Thermal discomfort.
 * - `t_sens` - Predicted Thermal Sensation.
 * - `warnings` - Added: the call's {@link ModelWarning} rows, in the order of its checks.
 *
 * @remarks
 * Gagge et al. (1986) [Gagge1986](../../docs/references.md#gagge1986) presented the two-node model for hot or cold, dry
 * or humid environments, at rest and during exercise. This function does not restrict
 * inputs to the ASHRAE 55 ranges, so SET and DISC can be calculated outdoors. For
 * outdoor use:
 *
 * * `tr` must include absorbed short-wave solar radiation, because the model has no
 *   separate solar input. Derive it from a globe temperature with
 *   `mean_radiant_tmp`, or estimate it with a
 *   radiation model.
 * * The model simulates 60 minutes of exposure, starting from a thermally neutral
 *   person. SET and DISC describe the state after that hour, not after a longer
 *   exposure.
 * * The model has no upper limit on body temperature. Under extreme heat loads it
 *   returns core temperatures that no person would survive, for example 47.8 °C at
 *   `tdb: 50, tr: 90, v: 0.1, rh: 90, met: 4, clo: 0.5`. Check `t_core` before
 *   interpreting SET or DISC in such conditions.
 *
 * @example
 * ```ts
 * import { two_nodes_gagge } from "jsthermalcomfort/models";
 *
 * const result = two_nodes_gagge({
 *   tdb: 25,
 *   tr: 25,
 *   v: 0.1,
 *   rh: 50,
 *   clo: 0.5,
 *   met: 1.2,
 * });
 * console.log(result.w); // 0.12
 *
 * const results = [25, 25].map((tdb) =>
 *   two_nodes_gagge({ tdb, tr: 25, v: 0.3, rh: 50, met: 1.2, clo: 0.5 }),
 * );
 * console.log(results.map(({ e_skin }) => e_skin)); // [16.17, 16.17]
 * ```
 */
export function two_nodes_gagge(
  inputs: GaggeTwoNodesInputs & { calculate_ce: true },
): SET;
export function two_nodes_gagge(
  inputs: GaggeTwoNodesInputs & { calculate_ce?: false | undefined },
): GaggeTwoNodes;
export function two_nodes_gagge(
  inputs: GaggeTwoNodesInputs,
): SET | GaggeTwoNodes;
export function two_nodes_gagge(
  inputs: GaggeTwoNodesInputs,
): SET | GaggeTwoNodes {
  // Validate inputs using the GaggeTwoNodesInputs class
  let {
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
    max_skin_blood_flow,
    round_output,
    max_sweating,
    w_max,
    calculate_ce,
  } = parseInputs(TWO_NODES_GAGGE_INFO, inputs);
  // At 0.06 no regulatory sweat is left at the cap, so disc divides by zero
  if (w_max !== 0 && (w_max <= 0.06 || w_max > 1)) {
    const message =
      "w_max must be greater than 0.06 and at most 1 " +
      "(False or 0 means the model computes it).";
    throw new RangeError(message);
  }

  const warnings: ModelWarning[] = [];

  const vapor_pressure = (rh * p_sat_torr(tdb)) / 100;

  if (calculate_ce) {
    const result = _gagge_two_nodes_optimized_return_set(
      tdb,
      tr,
      v,
      met,
      clo,
      vapor_pressure,
      wme,
      body_surface_area,
      p_atm,
      1,
    );
    return buildOutputs(
      { outputs: { set: TWO_NODES_GAGGE_INFO.outputs.set } },
      { set: result },
      warnings,
    );
  }

  let _set,
    e_skin,
    e_rsw,
    e_max,
    q_sensible,
    q_skin,
    q_res,
    t_core,
    t_skin,
    m_bl,
    m_rsw,
    w,
    et,
    pmv_gagge,
    pmv_set,
    disc,
    t_sens;
  [
    _set,
    e_skin,
    e_rsw,
    e_max,
    q_sensible,
    q_skin,
    q_res,
    t_core,
    t_skin,
    m_bl,
    m_rsw,
    w,
    w_max,
    et,
    pmv_gagge,
    pmv_set,
    disc,
    t_sens,
  ] = _gagge_two_nodes_optimized(
    tdb,
    tr,
    v,
    met,
    clo,
    vapor_pressure,
    wme,
    body_surface_area,
    p_atm,
    position,
    calculate_ce,
    max_skin_blood_flow,
    max_sweating,
    w_max,
  );

  const output = {
    e_skin: e_skin,
    e_rsw: e_rsw,
    e_max: e_max,
    q_sensible: q_sensible,
    q_skin: q_skin,
    q_res: q_res,
    t_core: t_core,
    t_skin: t_skin,
    m_bl: m_bl,
    m_rsw: m_rsw,
    w: w,
    w_max: w_max,
    set: _set,
    et: et,
    pmv_gagge: pmv_gagge,
    pmv_set: pmv_set,
    disc: disc,
    t_sens: t_sens,
  };

  if (round_output) {
    for (const key of Object.keys(output) as (keyof typeof output)[]) {
      output[key] = round(output[key], 2);
    }
  }

  return buildOutputs(TWO_NODES_GAGGE_INFO, output, warnings);
}

export function _gagge_two_nodes_optimized(
  tdb: number,
  tr: number,
  v: number,
  met: number,
  clo: number,
  vapor_pressure: number,
  wme: number,
  body_surface_area: number,
  p_atm: number,
  position: string | number | null,
  calculate_ce = false,
  max_skin_blood_flow = 90,
  max_sweating = 500,
  w_max: number | null = null,
): readonly [
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
] {
  // A missing or infinite input never converges in the clothing temperature loop
  // below, so return NaN for every output instead of raising StopIteration.
  if (!(
    Number.isFinite(tdb) &&
    Number.isFinite(tr) &&
    Number.isFinite(v) &&
    Number.isFinite(met) &&
    Number.isFinite(clo) &&
    Number.isFinite(vapor_pressure)
  )) {
    const nan = NaN;
    return [
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
      nan,
    ];
  }

  // Initial variables as defined in the ASHRAE 55-2020
  const air_speed = 0.1 > v ? 0.1 : v;
  const k_clo = 0.25;
  const body_weight = 70; // body weight in kg
  const met_factor = 58.2; // met conversion factor
  const sbc = 0.000000056697; // Stefan-Boltzmann constant (W/m2K4)
  const c_sw = 170; // driving coefficient for regulatory sweating
  const c_dil = 120; // driving coefficient for vasodilation ashrae says 50 see page 9.19
  const c_str = 0.5; // driving coefficient for vasoconstriction

  const temp_skin_neutral = 33.7;
  const temp_core_neutral = 36.8;
  let alfa = 0.1;
  const temp_body_neutral =
    alfa * temp_skin_neutral + (1 - alfa) * temp_core_neutral;
  const skin_blood_flow_neutral = 6.3;

  let t_skin = temp_skin_neutral;
  let t_core = temp_core_neutral;
  let m_bl = skin_blood_flow_neutral;

  // initialize some variables
  let e_skin = 0.1 * met; // total evaporative heat loss, W
  let q_sensible = 0; // total sensible heat loss, W
  let w = 0; // skin wettedness
  let _set = 0; // standard effective temperature
  let e_rsw = 0; // heat lost by vaporization sweat
  let e_diff = 0; // vapor diffusion through skin
  let e_max = 0; // maximum evaporative capacity
  let m_rsw = 0; // regulatory sweating
  let q_res = 0; // heat loss due to respiration
  let et = 0; // effective temperature
  let e_req = 0; // evaporative heat loss required for tmp regulation
  let r_ea = 0;
  let r_ecl = 0;
  let c_res = 0; // convective heat loss respiration

  const pressure_in_atmospheres = p_atm / 101325;
  const length_time_simulation = 60; // length time simulation
  let n_simulation = 1;

  const r_clo = 0.155 * clo; // thermal resistance of clothing, C M^2 /W
  const f_a_cl = 1.0 + 0.15 * clo; // increase in body surface area due to clothing
  const lr = 2.2 / pressure_in_atmospheres; // Lewis ratio
  const rm = (met - wme) * met_factor; // metabolic rate
  let m = met * met_factor; // metabolic rate

  let e_comfort = 0.42 * (rm - met_factor); // evaporative heat loss during comfort
  e_comfort = 0 > e_comfort ? 0 : e_comfort;

  let i_cl = 1.0; // permeation efficiency of water vapour naked skin
  if (clo > 0) {
    i_cl = 0.45; // permeation efficiency of water vapour through the clothing layer
  }

  if (w_max === null || w_max === 0) {
    // if the user did not pass a value of w_max
    w_max = 0.38 * Math.pow(air_speed, -0.29); // critical skin wettedness naked
    if (clo > 0) {
      w_max = 0.59 * Math.pow(air_speed, -0.08); // critical skin wettedness clothed
    }
  }

  // h_cc corrected convective heat transfer coefficient
  let h_cc = 3.0 * Math.pow(pressure_in_atmospheres, 0.53);
  // h_fc forced convective heat transfer coefficient, W/(m2 °C)
  const h_fc = 8.600001 * Math.pow(air_speed * pressure_in_atmospheres, 0.53);
  h_cc = h_fc > h_cc ? h_fc : h_cc;
  if (!calculate_ce && met > 0.85) {
    const h_c_met = 5.66 * Math.pow(met - 0.85, 0.39);
    h_cc = h_c_met > h_cc ? h_c_met : h_cc;
  }

  let h_r = 4.7; // linearized radiative heat transfer coefficient
  let h_t = h_r + h_cc; // sum of convective and radiant heat transfer coefficient W/(m2*K)
  let r_a = 1.0 / (f_a_cl * h_t); // resistance of air layer to dry heat
  let t_op = (h_r * tr + h_cc * tdb) / h_t; // operative temperature

  let t_body = alfa * t_skin + (1 - alfa) * t_core; // mean body temperature, °C

  // respiration
  q_res = 0.0023 * m * (44.0 - vapor_pressure); // latent heat loss due to respiration
  c_res = 0.0014 * m * (34.0 - tdb); // sensible convective heat loss respiration

  while (n_simulation < length_time_simulation) {
    n_simulation += 1;

    const iteration_limit = 150; // for following while loop
    // t_cl temperature of the outer surface of clothing
    let t_cl = (r_a * t_skin + r_clo * t_op) / (r_a + r_clo); // initial guess
    let n_iterations = 0;
    let tc_converged = false;

    while (!tc_converged) {
      // 0.95 is the clothing emissivity from ASHRAE fundamentals Ch. 9.7 Eq. 35
      if (position === Postures.sitting) {
        // 0.7 ratio between radiation area of the body and the body area
        h_r =
          4.0 * 0.95 * sbc * Math.pow((t_cl + tr) / 2.0 + 273.15, 3.0) * 0.7;
      } else {
        // if standing
        // 0.73 ratio between radiation area of the body and the body area
        h_r =
          4.0 * 0.95 * sbc * Math.pow((t_cl + tr) / 2.0 + 273.15, 3.0) * 0.73;
      }
      h_t = h_r + h_cc;
      r_a = 1.0 / (f_a_cl * h_t);
      t_op = (h_r * tr + h_cc * tdb) / h_t;
      const t_cl_new = (r_a * t_skin + r_clo * t_op) / (r_a + r_clo);
      if (Math.abs(t_cl_new - t_cl) <= 0.01) {
        tc_converged = true;
      }
      t_cl = t_cl_new;
      n_iterations += 1;

      if (n_iterations > iteration_limit) {
        const max_iteration_exceeded = "Max iterations exceeded";
        throw new Error(max_iteration_exceeded);
      }
    }

    q_sensible = (t_skin - t_op) / (r_a + r_clo); // total sensible heat loss, W
    // hf_cs rate of energy transport between core and skin, W
    // 5.28 is the average body tissue conductance in W/(m2 C)
    // 1.163 is the thermal capacity of blood in Wh/(L C)
    const hf_cs = (t_core - t_skin) * (5.28 + 1.163 * m_bl);
    const s_core = m - hf_cs - q_res - c_res - wme; // rate of energy storage in the core
    const s_skin = hf_cs - q_sensible - e_skin; // rate of energy storage in the skin
    const tc_sk = 0.97 * alfa * body_weight; // thermal capacity skin
    const tc_cr = 0.97 * (1 - alfa) * body_weight; // thermal capacity core
    const d_t_sk = (s_skin * body_surface_area) / (tc_sk * 60.0); // rate of change skin temperature °C per minute
    const d_t_cr = (s_core * body_surface_area) / (tc_cr * 60.0); // rate of change core temperature °C per minute
    t_skin = t_skin + d_t_sk;
    t_core = t_core + d_t_cr;
    t_body = alfa * t_skin + (1 - alfa) * t_core;
    // sk_sig thermoregulatory control signal from the skin
    const sk_sig = t_skin - temp_skin_neutral;
    const warm_sk = Number(sk_sig > 0) * sk_sig; // vasodilation signal
    const colds = Number(-1.0 * sk_sig > 0) * (-1.0 * sk_sig); // vasoconstriction signal
    // c_reg_sig thermoregulatory control signal from the core, °C
    const c_reg_sig = t_core - temp_core_neutral;
    // c_warm vasodilation signal
    const c_warm = Number(c_reg_sig > 0) * c_reg_sig;
    // c_cold vasoconstriction signal
    const c_cold = Number(-1.0 * c_reg_sig > 0) * (-1.0 * c_reg_sig);
    // bd_sig thermoregulatory control signal from the body
    const bd_sig = t_body - temp_body_neutral;
    const warm_b = Number(bd_sig > 0) * bd_sig;
    m_bl = (skin_blood_flow_neutral + c_dil * c_warm) / (1 + c_str * colds);
    m_bl = max_skin_blood_flow < m_bl ? max_skin_blood_flow : m_bl;
    m_bl = 0.5 > m_bl ? 0.5 : m_bl;
    m_rsw = c_sw * warm_b * Math.exp(warm_sk / 10.7); // regulatory sweating
    m_rsw = max_sweating < m_rsw ? max_sweating : m_rsw;
    e_rsw = 0.68 * m_rsw; // heat lost by vaporization sweat
    r_ea = 1.0 / (lr * f_a_cl * h_cc); // evaporative resistance air layer
    r_ecl = r_clo / (lr * i_cl);
    e_req = rm - q_res - c_res - q_sensible; // evaporative heat loss required for tmp regulation
    e_max =
      (Math.exp(18.6686 - 4030.183 / (t_skin + 235.0)) - vapor_pressure) /
      (r_ea + r_ecl);
    if (e_max === 0) {
      // added this otherwise e_rsw / e_max cannot be calculated
      e_max = 0.001;
    }
    let p_rsw = e_rsw / e_max; // ratio heat loss sweating to max heat loss sweating
    w = 0.06 + 0.94 * p_rsw; // skin wetness
    e_diff = w * e_max - e_rsw; // vapor diffusion through skin
    if (w > w_max) {
      w = w_max;
      // inverse of w = 0.06 + 0.94 * p_rsw, as in Gagge et al. (1986). The ASHRAE 55
      // code uses w_max / 0.94, which makes SET discontinuous at the cap (#489)
      p_rsw = (w_max - 0.06) / 0.94;
      e_rsw = p_rsw * e_max;
      e_diff = 0.06 * (1.0 - p_rsw) * e_max;
    }
    if (e_max < 0) {
      e_diff = 0;
      e_rsw = 0;
      w = w_max;
    }
    e_skin = e_rsw + e_diff; // total evaporative heat loss sweating and vapor diffusion
    m_rsw = e_rsw / 0.68; // back calculating the mass of regulatory sweating as a function of e_rsw
    const met_shivering = 19.4 * colds * c_cold; // met shivering W/m2
    m = rm + met_shivering;
    alfa = 0.0417737 + 0.7451833 / (m_bl + 0.585417);
  }

  const q_skin = q_sensible + e_skin; // total heat loss from skin, W
  // p_s_sk saturation vapour pressure of water of the skin
  const p_s_sk = Math.exp(18.6686 - 4030.183 / (t_skin + 235.0));

  // standard environment - where _s at end of the variable names stands for standard
  const h_r_s = h_r; // standard environment radiative heat transfer coefficient

  let h_c_s = 3.0 * Math.pow(pressure_in_atmospheres, 0.53);
  if (!calculate_ce && met > 0.85) {
    const h_c_met = 5.66 * Math.pow(met - 0.85, 0.39);
    h_c_s = h_c_met > h_c_s ? h_c_met : h_c_s;
  }
  h_c_s = 3.0 > h_c_s ? 3.0 : h_c_s;

  const h_t_s = h_c_s + h_r_s; // sum of convective and radiant heat transfer coefficient W/(m2*K)
  const r_clo_s = 1.52 / (met - wme / met_factor + 0.6944) - 0.1835; // thermal resistance of clothing, °C M^2 /W
  const r_cl_s = 0.155 * r_clo_s; // thermal insulation of the clothing in M2K/W
  const f_a_cl_s = 1.0 + k_clo * r_clo_s; // increase in body surface area due to clothing
  const f_cl_s = 1.0 / (1.0 + 0.155 * f_a_cl_s * h_t_s * r_clo_s); // ratio of surface clothed body over nude body
  const i_m_s = 0.45; // permeation efficiency of water vapour through the clothing layer
  const i_cl_s =
    (((i_m_s * h_c_s) / h_t_s) * (1 - f_cl_s)) /
    (h_c_s / h_t_s - f_cl_s * i_m_s); // clothing vapor permeation efficiency
  const r_a_s = 1.0 / (f_a_cl_s * h_t_s); // resistance of air layer to dry heat
  const r_ea_s = 1.0 / (lr * f_a_cl_s * h_c_s);
  const r_ecl_s = r_cl_s / (lr * i_cl_s);
  const h_d_s = 1.0 / (r_a_s + r_cl_s);
  const h_e_s = 1.0 / (r_ea_s + r_ecl_s);

  // calculate Standard Effective Temperature (SET)
  let delta = 0.0001;
  let dx = 100.0;
  let set_old = round(t_skin - q_skin / h_d_s, 2);
  let iterations = 0;
  while (Math.abs(dx) > 0.01) {
    const err_1 =
      q_skin -
      h_d_s * (t_skin - set_old) -
      w *
        h_e_s *
        (p_s_sk - 0.5 * Math.exp(18.6686 - 4030.183 / (set_old + 235.0)));
    const err_2 =
      q_skin -
      h_d_s * (t_skin - (set_old + delta)) -
      w *
        h_e_s *
        (p_s_sk -
          0.5 * Math.exp(18.6686 - 4030.183 / (set_old + delta + 235.0)));
    _set = set_old - (delta * err_1) / (err_2 - err_1);
    dx = _set - set_old;
    set_old = _set;
    iterations += 1;
    if (Math.abs(dx) > 0.01 && iterations === 1000)
      throw new Error("Max iterations exceeded");
  }

  // calculate Effective Temperature (ET)
  const h_d = 1 / (r_a + r_clo);
  const h_e = 1 / (r_ea + r_ecl);
  let et_old = t_skin - q_skin / h_d;
  delta = 0.0001;
  dx = 100.0;
  iterations = 0;
  while (Math.abs(dx) > 0.01) {
    const err_1 =
      q_skin -
      h_d * (t_skin - et_old) -
      w *
        h_e *
        (p_s_sk - 0.5 * Math.exp(18.6686 - 4030.183 / (et_old + 235.0)));
    const err_2 =
      q_skin -
      h_d * (t_skin - (et_old + delta)) -
      w *
        h_e *
        (p_s_sk -
          0.5 * Math.exp(18.6686 - 4030.183 / (et_old + delta + 235.0)));
    et = et_old - (delta * err_1) / (err_2 - err_1);
    dx = et - et_old;
    et_old = et;
    iterations += 1;
    if (Math.abs(dx) > 0.01 && iterations === 1000)
      throw new Error("Max iterations exceeded");
  }

  const tbm_l = (0.194 / met_to_w_m2) * rm + 36.301; // lower limit for evaporative regulation
  const tbm_h = (0.347 / met_to_w_m2) * rm + 36.669; // upper limit for evaporative regulation

  let t_sens = 0.4685 * (t_body - tbm_l); // predicted thermal sensation
  if (t_body >= tbm_l && t_body < tbm_h) {
    t_sens = (w_max * 4.7 * (t_body - tbm_l)) / (tbm_h - tbm_l);
  } else if (t_body >= tbm_h) {
    t_sens = w_max * 4.7 + 0.4685 * (t_body - tbm_h);
  }

  let disc: number;
  if (t_sens > 0 && 0 > e_max * w_max - e_comfort - e_diff) {
    disc = 6.0;
  } else {
    disc = (4.7 * (e_rsw - e_comfort)) / (e_max * w_max - e_comfort - e_diff); // predicted thermal discomfort
  }
  if (disc <= 0) {
    disc = t_sens;
  }
  if (disc > 6) {
    disc = 6.0;
  }

  // PMV Gagge
  const pmv_gagge =
    (0.303 * Math.exp(-0.036 * m) + 0.028) * (e_req - e_comfort - e_diff);

  // PMV SET
  const dry_set = h_d_s * (t_skin - _set);
  const e_req_set = rm - c_res - q_res - dry_set;
  const pmv_set =
    (0.303 * Math.exp(-0.036 * m) + 0.028) * (e_req_set - e_comfort - e_diff);

  // Predicted  Percent  Satisfied  With  the  Level  of  Air  Movement
  // ps = 100 * (1.13 * (t_op**0.5) - 0.24 * t_op + 2.7 * (v**0.5) - 0.99 * v)

  return [
    _set,
    e_skin,
    e_rsw,
    e_max,
    q_sensible,
    q_skin,
    q_res,
    t_core,
    t_skin,
    m_bl,
    m_rsw,
    w,
    w_max,
    et,
    pmv_gagge,
    pmv_set,
    disc,
    t_sens,
  ];
}

function _gagge_two_nodes_optimized_return_set(
  tdb: number,
  tr: number,
  v: number,
  met: number,
  clo: number,
  vapor_pressure: number,
  wme: number,
  body_surface_area: number,
  p_atm: number,
  position: number,
): number {
  return _gagge_two_nodes_optimized(
    tdb,
    tr,
    v,
    met,
    clo,
    vapor_pressure,
    wme,
    body_surface_area,
    p_atm,
    position,
    true,
  )[0];
}
