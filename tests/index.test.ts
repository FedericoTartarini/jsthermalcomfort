import { expect, describe, it } from "vitest";
import jsthermalcomfort, * as namedExports from "../src/index.ts";
import * as modelsExports from "../src/models/index.ts";

describe("NPM Package", () => {
  // The public surface of 2.0.0: a name added or removed here is a change to
  // the published API, so it fails until this list is updated on purpose.
  it("exports exactly these names from the root", () => {
    expect(Object.keys(namedExports).sort()).toMatchSnapshot();
  });

  it("should be an object", () => {
    expect(jsthermalcomfort).toBeInstanceOf(Object);
  });

  it("should have the utilities functions", () => {
    expect(jsthermalcomfort.utilities).toBeInstanceOf(Object);
  });

  it("should have the environment functions", () => {
    expect(jsthermalcomfort.environment).toBeInstanceOf(Object);
  });

  it("should have the clothing functions", () => {
    expect(jsthermalcomfort.clothing).toBeInstanceOf(Object);
  });

  it("should have the psychrometrics functions", () => {
    expect(jsthermalcomfort.psychrometrics).toBeInstanceOf(Object);
  });

  it("should have the models functions", () => {
    expect(jsthermalcomfort.models).toBeInstanceOf(Object);
  });

  it("should have models.heat_index_rothfusz", () => {
    expect(jsthermalcomfort.models).toHaveProperty("heat_index_rothfusz");
  });

  it("should have models.wci", () => {
    expect(jsthermalcomfort.models).toHaveProperty("wci");
  });

  it("should have models.phs", () => {
    expect(jsthermalcomfort.models).toHaveProperty("phs");
  });

  // Decision 360.
  it("should have models.ADAPTIVE_COOLING_EFFECT_ONSET", () => {
    expect(jsthermalcomfort.models).toHaveProperty(
      "ADAPTIVE_COOLING_EFFECT_ONSET",
    );
  });

  it("should have models.humidex", () => {
    expect(jsthermalcomfort.models).toHaveProperty("humidex");
  });

  it("should have models.net", () => {
    expect(jsthermalcomfort.models).toHaveProperty("net");
  });

  it("should have models.clo_tout", () => {
    expect(jsthermalcomfort.models).toHaveProperty("clo_tout");
  });

  it("should have models.wbgt", () => {
    expect(jsthermalcomfort.models).toHaveProperty("wbgt");
  });

  it("should have models.discomfort_index", () => {
    expect(jsthermalcomfort.models).toHaveProperty("discomfort_index");
  });

  it("should have models.two_nodes_gagge", () => {
    expect(jsthermalcomfort.models).toHaveProperty("two_nodes_gagge");
  });

  it("should have models.set_tmp", () => {
    expect(jsthermalcomfort.models).toHaveProperty("set_tmp");
  });

  it("should have models.adaptive_en", () => {
    expect(jsthermalcomfort.models).toHaveProperty("adaptive_en");
  });

  it("should have models.at", () => {
    expect(jsthermalcomfort.models).toHaveProperty("at");
  });

  // Upstream has no public pmv_ppd, only its two wrappers; the module stays,
  // holding the kernel and the logic the wrappers, pmv_athb and pmv share.
  it("should not have models.pmv_ppd", () => {
    expect(jsthermalcomfort.models).not.toHaveProperty("pmv_ppd");
    expect(namedExports).not.toHaveProperty("pmv_ppd");
  });

  it("should have models.pmv_ppd_iso and models.pmv_ppd_ashrae", () => {
    expect(jsthermalcomfort.models).toHaveProperty("pmv_ppd_iso");
    expect(jsthermalcomfort.models).toHaveProperty("pmv_ppd_ashrae");
  });

  it("should have models.adaptive_ashrae", () => {
    expect(jsthermalcomfort.models).toHaveProperty("adaptive_ashrae");
  });

  it("should have models.cooling_effect", () => {
    expect(jsthermalcomfort.models).toHaveProperty("cooling_effect");
  });

  it("should have models.solar_gain", () => {
    expect(jsthermalcomfort.models).toHaveProperty("solar_gain");
  });

  it("should have models.pmv_athb", () => {
    expect(jsthermalcomfort.models).toHaveProperty("pmv_athb");
  });

  it("should have models.pmv_a", () => {
    expect(jsthermalcomfort.models).toHaveProperty("pmv_a");
  });

  it("should have models.ankle_draft", () => {
    expect(jsthermalcomfort.models).toHaveProperty("ankle_draft");
  });

  it("should have models.pet_steady", () => {
    expect(jsthermalcomfort.models).toHaveProperty("pet_steady");
  });

  it("should have models.pmv_e", () => {
    expect(jsthermalcomfort.models).toHaveProperty("pmv_e");
  });

  it("should have models.vertical_tmp_grad_ppd", () => {
    expect(jsthermalcomfort.models).toHaveProperty("vertical_tmp_grad_ppd");
  });

  it("should have models.use_fans_heatwaves", () => {
    expect(jsthermalcomfort.models).toHaveProperty("use_fans_heatwaves");
  });

  // JOS3 has not been compared with pythermalcomfort (#191), so, as in 1.4.0,
  // it is only a member of the default export.
  it("should have models.JOS3, but not as a named export", () => {
    expect(jsthermalcomfort.models).toHaveProperty("JOS3");
    expect(namedExports).not.toHaveProperty("JOS3");
    expect(modelsExports).not.toHaveProperty("JOS3");
  });

  it("should have utilities.body_surface_area", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty("body_surface_area");
  });

  it("should have utilities.units_converter", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty("units_converter");
  });

  it("should have utilities.met_typical_tasks", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty("met_typical_tasks");
  });

  it("should have utilities.clo_typical_ensembles", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty("clo_typical_ensembles");
  });

  it("should have utilities.clo_individual_garments", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty(
      "clo_individual_garments",
    );
  });

  it("should have utilities.clo_individual_garment_groups", () => {
    expect(jsthermalcomfort.utilities).toHaveProperty(
      "clo_individual_garment_groups",
    );
    expect(namedExports.clo_individual_garment_groups).toBe(
      jsthermalcomfort.utilities.clo_individual_garment_groups,
    );
  });

  it.each([
    "c_to_k",
    "cp_vapour",
    "cp_water",
    "cp_air",
    "h_fg",
    "r_air",
    "g",
    "met_to_w_m2",
    "BodySurfaceAreaEquations",
    "f_r_garments",
    "DefaultSkinTemperature",
  ] as const)("should have utilities.%s, and at the root", (name) => {
    expect(jsthermalcomfort.utilities).toHaveProperty(name);
    expect(namedExports).toHaveProperty(name);
    expect(namedExports[name]).toBe(jsthermalcomfort.utilities[name]);
  });

  it("should have psychrometrics.antoine", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("antoine");
  });

  it("should have psychrometrics.p_sat", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("p_sat");
  });

  it("should have psychrometrics.p_sat_torr", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("p_sat_torr");
  });

  it("should have environment.operative_tmp", () => {
    expect(jsthermalcomfort.environment).toHaveProperty("operative_tmp");
  });

  it.each([
    "f_svv",
    "mean_radiant_tmp",
    "running_mean_outdoor_temperature",
    "scale_wind_speed_log",
    "v_relative",
    "v_relative_inverse",
  ] as const)("should have environment.%s, and at the root", (name) => {
    expect(jsthermalcomfort.environment).toHaveProperty(name);
    expect(namedExports[name]).toBe(jsthermalcomfort.environment[name]);
  });

  // v_relative and v_relative_inverse read it from v_relative's module only.
  it("should not have environment.ACTIVITY_AIR_SPEED_PER_MET", () => {
    expect(jsthermalcomfort.environment).not.toHaveProperty(
      "ACTIVITY_AIR_SPEED_PER_MET",
    );
    expect(namedExports).not.toHaveProperty("ACTIVITY_AIR_SPEED_PER_MET");
  });

  it.each(["f_svv", "running_mean_outdoor_temperature", "v_relative"])(
    "should not have utilities.%s",
    (name) => {
      expect(jsthermalcomfort.utilities).not.toHaveProperty(name);
    },
  );

  const clothing_functions = [
    "clo_area_factor",
    "clo_correction_factor_environment",
    "clo_dynamic_ashrae",
    "clo_dynamic_ashrae_inverse",
    "clo_dynamic_iso",
    "clo_dynamic_iso_vr",
    "clo_dynamic_iso_vr_inverse",
    "clo_insulation_air_layer",
    "clo_intrinsic_insulation_ensemble",
    "clo_total_insulation",
  ] as const;

  it.each(clothing_functions)(
    "should have clothing.%s, and at the root",
    (name) => {
      expect(jsthermalcomfort.clothing).toHaveProperty(name);
      expect(namedExports[name]).toBe(jsthermalcomfort.clothing[name]);
    },
  );

  it.each(clothing_functions)("should not have utilities.%s", (name) => {
    expect(jsthermalcomfort.utilities).not.toHaveProperty(name);
  });

  it("should not have psychrometrics.t_mrt", () => {
    expect(jsthermalcomfort.psychrometrics).not.toHaveProperty("t_mrt");
    expect(namedExports).not.toHaveProperty("t_mrt");
  });

  it("should have psychrometrics.enthalpy_air", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("enthalpy_air");
  });

  it("should have psychrometrics.wet_bulb_tmp", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("wet_bulb_tmp");
  });

  it("should have psychrometrics.dew_point_tmp", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("dew_point_tmp");
  });

  it("should have psychrometrics.hr_to_rh", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("hr_to_rh");
  });

  it("should have psychrometrics.rh_from_dew_point", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("rh_from_dew_point");
  });

  it("should have psychrometrics.rh_from_wet_bulb", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty("rh_from_wet_bulb");
  });

  it("should have psychrometrics.rh_from_vapour_pressure", () => {
    expect(jsthermalcomfort.psychrometrics).toHaveProperty(
      "rh_from_vapour_pressure",
    );
  });
});
