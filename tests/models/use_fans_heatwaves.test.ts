import { describe, expect, test } from "vitest";
import {
  use_fans_heatwaves,
  USE_FANS_HEATWAVES_INFO,
} from "../../src/models/index.ts";
import { use_fans_heatwaves as from_root } from "../../src/index.ts";
import { test_data_urls } from "./comftest.ts";
import { describeModelContract } from "./modelContract.ts";
import { loadTestData, validateResult } from "./testUtils.ts";

type Inputs = Parameters<typeof use_fans_heatwaves>[0];

const { testData: reference_table, tolerances: tolerance } = await loadTestData(
  test_data_urls.use_fans_heatwaves,
);

// Mirrors pythermalcomfort v4.9.0 tests/test_use_fans_heatwaves.py. Upstream's
// arrays are called element-wise.
describe("test_use_fans_heatwaves", () => {
  test.each(reference_table.data)(
    "test_use_fans_heatwaves: fixture case %#",
    (entry) => {
      const { inputs, outputs } = entry;
      const result = use_fans_heatwaves(inputs as unknown as Inputs);

      validateResult(result, outputs, tolerance, inputs);
    },
  );

  const FLAGS = [
    "heat_strain",
    "heat_strain_blood_flow",
    "heat_strain_w",
    "heat_strain_sweating",
  ] as const;
  const OUTPUTS = Object.keys(
    USE_FANS_HEATWAVES_INFO.outputs,
  ) as (keyof typeof USE_FANS_HEATWAVES_INFO.outputs)[];

  // A flag's 1.0 and 0.0 are true and false (docs/deviations/README.md, "flag").
  test("test_use_fans_heatwaves_limit_inputs_false_scalar", () => {
    const result = use_fans_heatwaves({
      tdb: 35,
      tr: 35,
      v: 1.0,
      rh: 50,
      met: 1.2,
      clo: 0.5,
      limit_inputs: false,
    });
    expect(result.e_skin).toBe(63.0);
    for (const name of FLAGS) expect(result[name]).toBe(false);
  });

  test("test_use_fans_heatwaves_limit_inputs_false_array", () => {
    const result = [35, 45].map((t) =>
      use_fans_heatwaves({
        tdb: t,
        tr: t,
        v: 1.0,
        rh: 50,
        met: 1.2,
        clo: 0.5,
        limit_inputs: false,
      }),
    );
    expect(result.map((r) => r.heat_strain)).toEqual([false, true]);
    expect(result.map((r) => r.heat_strain_blood_flow)).toEqual([false, true]);
    expect(result.map((r) => r.heat_strain_w)).toEqual([false, true]);
    expect(result.map((r) => r.heat_strain_sweating)).toEqual([false, false]);
    expect(result.map((r) => r.e_skin)).toEqual([63.0, 65.5]);
  });

  // Each case has one input outside the applicability limits, which are
  // 20 < tdb, tr < 50, 0.1 < v < 4.5, 0.7 < met < 2 and 0 < clo < 1.
  const OUT_OF_LIMITS = [
    { tdb: 55, tr: 55, v: 1.0, met: 1.2, clo: 0.5 },
    { tdb: 15, tr: 15, v: 0.2, met: 1.2, clo: 0.5 },
    { tdb: 35, tr: 35, v: 0.05, met: 1.2, clo: 0.5 },
    { tdb: 35, tr: 35, v: 6.0, met: 1.2, clo: 0.5 },
    { tdb: 35, tr: 35, v: 1.0, met: 2.5, clo: 0.5 },
    { tdb: 35, tr: 35, v: 1.0, met: 1.2, clo: 1.5 },
  ];

  // Upstream warns nothing with the gate off; the library returns the rows (deviation use_fans_heatwaves-3).
  test.each(OUT_OF_LIMITS)(
    "test_use_fans_heatwaves_limit_inputs_false_outside_limits[%o]",
    (inputs) => {
      const limited = use_fans_heatwaves({ rh: 50, ...inputs });
      expect(limited.warnings.length).toBeGreaterThan(0);
      expect(limited.e_skin).toBe(null);
      expect(limited.heat_strain).toBe(null);

      const result = use_fans_heatwaves({
        rh: 50,
        ...inputs,
        limit_inputs: false,
      });
      for (const name of OUTPUTS) expect(result[name]).not.toBe(null);
      expect(result.t_core).toBeGreaterThan(36.0);
      expect(result.t_core).toBeLessThan(42.0);
      expect(result.w).toBeGreaterThanOrEqual(0.0);
      expect(result.w).toBeLessThanOrEqual(result.w_max ?? NaN);
      expect(result.w_max).toBeLessThanOrEqual(1.0);
      expect(result.e_skin).toBeGreaterThanOrEqual(0.0);
      expect(result.m_bl).toBeGreaterThanOrEqual(0.0);
      expect(result.m_bl).toBeLessThanOrEqual(80.0);
    },
  );

  test("test_use_fans_heatwaves_limit_inputs_false_mixed_array", () => {
    const inputs = [
      { tdb: 35, tr: 35, v: 1.0 },
      { tdb: 55, tr: 55, v: 1.0 },
      { tdb: 15, tr: 15, v: 0.2 },
      { tdb: 40, tr: 40, v: 0.5 },
    ].map((point) => ({ ...point, rh: 50, met: 1.2, clo: 0.5 }));
    const limited = inputs.map((point) => use_fans_heatwaves(point));
    const unlimited = inputs.map((point) =>
      use_fans_heatwaves({ ...point, limit_inputs: false }),
    );
    const inside = [true, false, false, true];
    for (const name of OUTPUTS)
      inside.forEach((within, i) => {
        expect(unlimited[i]?.[name]).not.toBe(null);
        expect(limited[i]?.[name]).toBe(within ? unlimited[i]?.[name] : null);
      });
    // At 55 °C the body gains heat and strain is flagged. At 15 °C there is none.
    expect(unlimited.slice(1, 3).map((r) => r.heat_strain)).toEqual([
      true,
      false,
    ]);
    expect(unlimited[1]?.t_core).toBeGreaterThan(unlimited[0]?.t_core ?? NaN);
  });
});

const valid = { tdb: 35, tr: 35, v: 1.0, rh: 50, met: 1.2, clo: 0.5 };

describeModelContract(use_fans_heatwaves, USE_FANS_HEATWAVES_INFO, valid, {
  ...valid,
  tdb: 60,
});

const call = (inputs: unknown) =>
  use_fans_heatwaves(inputs as Parameters<typeof use_fans_heatwaves>[0]);
const flags = [
  "heat_strain",
  "heat_strain_blood_flow",
  "heat_strain_w",
  "heat_strain_sweating",
] as const;
const position_message =
  "position must be one of ['sitting', 'standing', 'standing, forced convection']";

// What upstream's tests leave out, measured on pythermalcomfort 4.7.0 in the
// parity image, and the flags on 4.8.1.
describe("use_fans_heatwaves (JS-only)", () => {
  // models/use_fans_heatwaves.py:91-92.
  test("the docstring's example gives its e_skin", () => {
    expect(call(valid).e_skin).toBe(63);
  });

  test("each maximum reached gives its flag", () => {
    const result = call({
      tdb: 45,
      tr: 45,
      v: 0.2,
      rh: 80,
      met: 1.8,
      clo: 0.9,
    });
    expect(flags.map((key) => result[key])).toEqual([true, true, true, false]);
    expect(result.m_bl).toBe(80);
  });

  // The kernel back-calculates an m_rsw of 99.99999999999999 at the cap.
  test("heat_strain_sweating compares the unrounded m_rsw, as upstream", () => {
    const result = call({
      tdb: 45,
      tr: 45,
      v: 0.5,
      rh: 30,
      met: 2.0,
      clo: 0.5,
      max_sweating: 100,
    });
    expect(result.m_rsw).toBe(100);
    expect(result.heat_strain_sweating).toBe(false);
  });

  // models/use_fans_heatwaves.py:197-198: np.around rounds the flags too.
  test("limit_inputs off with round_output on rounds every output", () => {
    const result = call({ ...valid, limit_inputs: false });
    expect(result.e_skin).toBe(63.0);
    expect(result.w).toBe(0.4);
    expect(flags.map((key) => result[key])).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });

  // Deviation use_fans_heatwaves-2, deviation use_fans_heatwaves-3.
  test.each([true, false])(
    "each bound broken gives a row, with limit_inputs %s",
    (limit_inputs) => {
      const out = { tdb: 60, tr: 10, v: 5, rh: 120, met: 3, clo: 1.5 };
      const { inputs } = USE_FANS_HEATWAVES_INFO;
      const result = call({ ...out, limit_inputs, round_output: false });
      expect(result.warnings).toEqual(
        (["tdb", "tr", "v", "rh", "met", "clo"] as const).map((key): unknown =>
          expect.objectContaining({
            key,
            value: out[key],
            bound: inputs[key].applicability,
          }),
        ),
      );
      expect(result.e_skin === null).toBe(limit_inputs);
      expect(result.heat_strain === null).toBe(limit_inputs);
    },
  );

  // models/use_fans_heatwaves.py:183-185.
  test("an rh row leaves the outputs unmasked", () => {
    const changed = { ...valid, rh: 120, round_output: false };
    const limited = call(changed);
    const unlimited = call({ ...changed, limit_inputs: false });
    expect(limited.warnings).toEqual([
      expect.objectContaining({ key: "rh", value: 120 }),
    ]);
    expect({ ...limited, warnings: [] }).toEqual({
      ...unlimited,
      warnings: [],
    });
  });

  // Upstream returns NaN for all 16 outputs where the vapour pressure is not finite, measured on 4.8.1 in the parity image (models/two_nodes_gagge.py:267-297).
  test.each([true, false])(
    "a tdb of -238 gives null for every output, with limit_inputs %s",
    (limit_inputs) => {
      const cold = { tdb: -238, tr: 25, v: 0.1, met: 1.2, clo: 0.5 };
      for (const rh of [50, 0]) {
        const result = use_fans_heatwaves({ ...cold, rh, limit_inputs });
        for (const key of Object.keys(USE_FANS_HEATWAVES_INFO.outputs))
          expect(result).toHaveProperty(key, null);
      }
    },
  );

  // Upstream raises StopIteration at tdb -241, where the vapour pressure is finite, measured on 4.8.1 in the parity image (deviation two_nodes_gagge-7).
  test.each([true, false])(
    "a tdb of -241 still throws Max iterations exceeded, with limit_inputs %s",
    (limit_inputs) => {
      const cold = { tdb: -241, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };
      expect(() => use_fans_heatwaves({ ...cold, limit_inputs })).toThrow(
        new Error("Max iterations exceeded"),
      );
    },
  );

  // classes_input.py:138-139: BaseInputs skips None, which the kernel takes as standing.
  test("null for position computes as standing", () => {
    expect(call({ ...valid, position: null })).toEqual(call(valid));
  });

  // Deviation use_fans_heatwaves-6, deviation use_fans_heatwaves-7.
  test("a position outside choice_field's throws its message", () => {
    expect(() => call({ ...valid, position: "lying" })).toThrow(
      new RangeError(position_message),
    );
    for (const position of [5, true, ["sitting"]])
      expect(() => call({ ...valid, position })).toThrow(
        new TypeError(position_message),
      );
  });

  test("is exported from the package root as from its subpath", () => {
    expect(from_root).toBe(use_fans_heatwaves);
  });
});
