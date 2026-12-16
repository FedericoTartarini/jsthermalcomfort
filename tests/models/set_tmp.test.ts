import { describe, expect, test } from "vitest";
import {
  set_tmp,
  SET_TMP_INFO,
  two_nodes_gagge,
} from "../../src/models/index.ts";
import { set_tmp as from_root } from "../../src/index.ts";
import { round } from "../../src/_internal/round.ts";
import { DEFAULT_TOLERANCE } from "../parity/harness.ts";
import { test_data_urls } from "./comftest.ts";
import { describeModelContract } from "./modelContract.ts";
import { approx, loadTestData, validateResult } from "./testUtils.ts";

type Inputs = Parameters<typeof set_tmp>[0];

const { testData: reference_table, tolerances: tolerance } = await loadTestData(
  test_data_urls.setTmp,
);

// Mirrors pythermalcomfort v4.9.0 tests/test_set.py. Upstream's arrays are
// called element-wise.
describe("test_set", () => {
  test.each(reference_table.data)("test_set_url: fixture case %#", (entry) => {
    const { inputs, outputs } = entry;
    const result = set_tmp({
      ...(inputs as unknown as Inputs),
      round_output: true,
    });

    validateResult(result, outputs, tolerance, inputs);
  });

  // Deviation _shared-7: the parse throws RangeError for a NaN input.
  test("test_set_nan_for_nan_input", () => {
    const inputs = { tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };
    expect(set_tmp({ tdb: 25, ...inputs }).set).toBe(24.3);
    expect(() => set_tmp({ tdb: NaN, ...inputs })).toThrow(RangeError);
  });

  // Each point is outside one of the ASHRAE 55 ranges that set_tmp applied in version
  // 4.8.1 and earlier, so each returned NaN then (#580).
  const OUTSIDE_ASHRAE55 = [
    { tdb: 41, tr: 20, v: 0.1, met: 1.1, clo: 0.5, set: 33.8 },
    { tdb: 20, tr: 41, v: 0.1, met: 1.1, clo: 0.5, set: 30.0 },
    { tdb: 20, tr: 20, v: 2.1, met: 1.1, clo: 0.5, set: 13.0 },
    { tdb: 20, tr: 20, v: 0.1, met: 0.7, clo: 0.5, set: 17.3 },
    { tdb: 20, tr: 20, v: 0.1, met: 1.1, clo: 2.1, set: 29.8 },
    { tdb: 39, tr: 39, v: 0.1, met: 3.9, clo: 1.9, set: 46.6 },
  ].map(({ set, ...point }) => ({ set, inputs: { ...point, rh: 50 } }));

  test.each(OUTSIDE_ASHRAE55)(
    "test_set_outside_ashrae55_ranges: $inputs",
    ({ inputs, set }) => {
      const expected = round(two_nodes_gagge(inputs).set ?? NaN, 1);
      expect(set_tmp(inputs).set).toBe(expected);
      expect(expected).toBe(set);
    },
  );

  test("test_set_outdoor_sun", () => {
    const result = set_tmp({
      tdb: 30,
      tr: 55,
      v: 0.5,
      rh: 50,
      met: 1.2,
      clo: 0.5,
    });
    expect(result.set).toBe(35.4);
  });

  // The library takes no limit_inputs, which upstream deprecates (deviation set_tmp-9).
  test.each([true, false])(
    "test_set_limit_inputs_is_deprecated[%s]",
    (limit_inputs) => {
      for (const { inputs } of OUTSIDE_ASHRAE55)
        expect(() =>
          set_tmp({ ...inputs, limit_inputs } as unknown as Inputs),
        ).toThrow(new TypeError("limit_inputs is not an input of set_tmp()."));
    },
  );

  test("test_set_no_warning_without_limit_inputs", () => {
    expect(
      set_tmp({ tdb: 25, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 }).warnings,
    ).toEqual([]);
  });

  // test_limit_inputs_removed_by_4_11 reads the signature.
  test("test_limit_inputs_removed_by_4_11", () => {
    expect(SET_TMP_INFO.inputs).not.toHaveProperty("limit_inputs");
  });

  test("test_set_continuous_at_critical_wettedness", () => {
    // np.round(np.arange(32.5, 34.0, 0.001), 3): 1,500 temperatures
    const t = Array.from({ length: 1500 }, (_, i) => (32500 + i) / 1000);
    const result = t.map(
      (tdb) =>
        set_tmp({
          tdb,
          tr: tdb,
          v: 0.1,
          rh: 70,
          met: 1.1,
          clo: 0.5,
          round_output: false,
        }).set,
    );
    const diff = result
      .slice(1)
      .map((value, i) => (value ?? NaN) - (result[i] ?? NaN));
    const max_step = Math.max(...diff.map(Math.abs));
    expect(max_step).toBeLessThan(0.01);
    // monotonic, so cooling_effect has a single root
    expect(diff.every((step) => step > 0)).toBe(true);
  });
});

const valid = { tdb: 25, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };

describeModelContract(set_tmp, SET_TMP_INFO, valid);

const call = (inputs: unknown) =>
  set_tmp(inputs as Parameters<typeof set_tmp>[0]);

// What upstream's tests leave out, measured on pythermalcomfort 4.7.0 in the
// parity image.
describe("set_tmp (JS-only)", () => {
  // Decision 321; upstream's set is NaN here, measured on 4.8.1 in the parity image.
  test("a null set from two_nodes_gagge gives upstream's NaN set, as null", () => {
    const cold = { tdb: -234, tr: -234, v: 0.1, rh: 0, met: 1.2, clo: 0.5 };
    expect(set_tmp(cold).set).toBe(null);
  });

  // Upstream's set is NaN where the vapour pressure is not finite, measured on 4.8.1 in the parity image (models/two_nodes_gagge.py:267-297).
  test("a tdb of -238 gives a null set", () => {
    const cold = { tdb: -238, tr: 25, v: 0.1, met: 1.2, clo: 0.5 };
    for (const rh of [50, 0]) expect(set_tmp({ ...cold, rh }).set).toBe(null);
  });

  // Upstream raises StopIteration at tdb -241, where the vapour pressure is finite, measured on 4.8.1 in the parity image (deviation two_nodes_gagge-7).
  test("a tdb of -241 still throws Max iterations exceeded", () => {
    const cold = { tdb: -241, tr: 25, v: 0.1, rh: 50, met: 1.2, clo: 0.5 };
    expect(() => set_tmp(cold)).toThrow(new Error("Max iterations exceeded"));
  });

  // models/set_tmp.py:109-110.
  test("the docstring's example gives its output", () => {
    expect(call(valid)).toEqual({ set: 24.3, warnings: [] });
  });

  test("round_output false returns the unrounded set", () => {
    expect(
      approx(
        call({ ...valid, round_output: false }).set,
        24.314907736364308,
        DEFAULT_TOLERANCE,
      ),
    ).toBe(true);
  });

  // models/two_nodes_gagge.py:152-165, :388-393: the SET path passes 1 as position, which computes as standing.
  test.each(["sitting", "standing"])(
    "calculate_ce takes the SET path, whatever the position, %s",
    (position) => {
      const { set } = call({
        ...valid,
        position,
        calculate_ce: true,
        round_output: false,
      });
      expect(approx(set, 24.662342565066787, DEFAULT_TOLERANCE)).toBe(true);
    },
  );

  // models/set_tmp.py:100-103, measured on 4.9.0 in the parity image.
  test("the docstring's extreme point has a core temperature of 47.8 °C", () => {
    const extreme = { tdb: 50, tr: 90, v: 0.1, rh: 90, met: 4, clo: 0.5 };
    expect(round(two_nodes_gagge(extreme).t_core ?? NaN, 1)).toBe(47.8);
    expect(call(extreme)).toEqual({ set: 61.9, warnings: [] });
  });

  // Deviation set_tmp-1: upstream checks no range and names no standard.
  test("INFO has no applicability and no standards", () => {
    expect(SET_TMP_INFO.standards).toEqual([]);
    for (const input of Object.values(SET_TMP_INFO.inputs))
      expect(input).not.toHaveProperty("applicability");
  });

  test("is exported from the package root as from its subpath", () => {
    expect(from_root).toBe(set_tmp);
  });
});
