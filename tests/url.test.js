// const { calculateImpedance } = require('../src/impedanceFunctions.js');
import { expect, test } from "vitest";
import { circuitComponents } from "../src/circuitComponents.js";
import { capacitorUnits, frequencyUnits, inductorUnits, lengthUnits, normalizeUnit, resistorUnits } from "../src/commonFunctions.js";
import { updateObjectFromUrl, normalizeS1pCircuit } from "../src/urlFunctions.js"; // Import the syncObjectToUrl function

const initialState = {
  zo: 50,
  frequency: 2440,
  frequencyUnit: "MHz",
  fSpan: 0,
  fSpanUnit: "MHz",
  fRes: 10,
  zMarkers: [],
  vswrCircles: [],
  qCircles: [],
  nfCircles: [],
  gainInCircles: [],
  gainOutCircles: [],
};

const initialCircuit = [{ name: "blackBox", ...circuitComponents.blackBox.default }];

test("URL clicked them all", () => {
  const params = new URLSearchParams(
    "circuit=blackBox_50_0_0__shortedCap_1_pF_0_0_0__seriesCap_1_pF_0_0_0__shortedInd_1_nH_0_0__seriesInd_1_nH_0_0__shortedRes_50_%CE%A9_0_0__seriesRes_50_%CE%A9_0_0__seriesRlc_50_%CE%A9_1_nH_1_pF__custom_sah_%7B%220%22%3A%7B%22real%22%3A11%2C%22imaginary%22%3A12%7D%2C%221000%22%3A%7B%22real%22%3A30%2C%22imaginary%22%3A30%7D%2C%221000000%22%3A%7B%22real%22%3A63%2C%22imaginary%22%3A60%7D%2C%221000000000%22%3A%7B%22real%22%3A90%2C%22imaginary%22%3A90%7D%2C%221500000000000%22%3A%7B%22real%22%3A120%2C%22imaginary%22%3A123%7D%7D__transmissionLine_1_mm_0_50_1__stub_1_mm_0_50_1__shortedStub_30_mm_0_50_1__transformer_4_nH_3_nH_2&fRes=17",
  );
  var [stateInURL, defaultCircuit, urlContainsState] = updateObjectFromUrl(initialState, initialCircuit, params);

  expect(stateInURL).toEqual({
    zo: 50,
    frequency: 2440,
    frequencyUnit: "MHz",
    fSpan: 0,
    fSpanUnit: "MHz",
    fRes: 17,
    zMarkers: [],
    vswrCircles: [],
    qCircles: [],
    nfCircles: [],
    gainInCircles: [],
    gainOutCircles: [],
  });

  expect(urlContainsState).toEqual(true);
  expect(defaultCircuit).toEqual([
    {
      name: "blackBox",
      real: 50,
      imaginary: 0,
      tolerance: 0,
    },
    {
      name: "shortedCap",
      value: 1,
      unit: "pF",
      tolerance: 0,
      esr: 0,
      esl: 0,
    },
    {
      name: "seriesCap",
      value: 1,
      unit: "pF",
      tolerance: 0,
      esr: 0,
      esl: 0,
    },
    {
      name: "shortedInd",
      value: 1,
      unit: "nH",
      tolerance: 0,
      esr: 0,
    },
    {
      name: "seriesInd",
      value: 1,
      unit: "nH",
      tolerance: 0,
      esr: 0,
    },
    {
      name: "shortedRes",
      value: 50,
      unit: "Ω",
      tolerance: 0,
      esl: 0,
    },
    {
      name: "seriesRes",
      value: 50,
      unit: "Ω",
      tolerance: 0,
      esl: 0,
    },
    {
      name: "seriesRlc",
      value: 50,
      unit: "Ω",
      value_l: 1,
      unit_l: "nH",
      value_c: 1,
      unit_c: "pF",
    },
    {
      name: "custom",
      interpolation: "sah",
      value: {
        0: {
          real: 11,
          imaginary: 12,
        },
        1000: {
          real: 30,
          imaginary: 30,
        },
        1000000: {
          real: 63,
          imaginary: 60,
        },
        1000000000: {
          real: 90,
          imaginary: 90,
        },
        1500000000000: {
          real: 120,
          imaginary: 123,
        },
      },
    },
    {
      name: "transmissionLine",
      value: 1,
      unit: "mm",
      tolerance: 0,
      zo: 50,
      eeff: 1,
    },
    {
      name: "stub",
      value: 1,
      unit: "mm",
      tolerance: 0,
      zo: 50,
      eeff: 1,
    },
    {
      name: "shortedStub",
      value: 30,
      unit: "mm",
      tolerance: 0,
      zo: 50,
      eeff: 1,
    },
    {
      name: "transformer",
      l1: 4,
      unit_l1: "nH",
      l2: 3,
      unit_l2: "nH",
      k: 2,
      model: "coupledInductor",
    },
  ]);
});

test("normalizeS1pCircuit migrates legacy layout", () => {
  const legacy = [
    { name: "blackBox", real: 8, imaginary: 1.5, tolerance: 0 },
    { name: "seriesInd", value: 10, unit: "nH", tolerance: 0, esr: 0 },
    { name: "shortedCap", value: 1, unit: "pF", tolerance: 0, esr: 0, esl: 0 },
    { name: "sparam", type: "s1p", data: {}, noise: [], settings: { freq_unit: "Hz", param: "S", format: "RI", zo: 50 }, error: null },
  ];
  const migrated = normalizeS1pCircuit(legacy);
  expect(migrated[0].name).toBe("sparam");
  expect(migrated[0].type).toBe("s1p");
  expect(migrated[1].name).toBe("shortedCap");
  expect(migrated[2].name).toBe("seriesInd");
  expect(migrated[3].name).toBe("loadTerm");
  expect(migrated[3].real).toBe(8);
  expect(migrated[3].imaginary).toBe(1.5);
});

test("normalizeS1pCircuit leaves new layout unchanged", () => {
  const circuit = [
    { name: "sparam", type: "s1p", data: {}, noise: [], settings: { freq_unit: "Hz", param: "S", format: "RI", zo: 50 }, error: null },
    { name: "seriesInd", value: 10, unit: "nH", tolerance: 0, esr: 0 },
    { name: "loadTerm", real: 50, imaginary: 0 },
  ];
  expect(normalizeS1pCircuit(circuit)).toEqual(circuit);
});

test("LLM-generated URL with ohm unit resolves to valid resistor unit", () => {
  const params = new URLSearchParams("frequency=14.1&circuit=blackBox_50_0_0__seriesRlc_1000000_ohm_1_uH_127.6_pF&utm_source=chatgpt.com");
  const [stateInURL, defaultCircuit, urlContainsState] = updateObjectFromUrl(initialState, initialCircuit, params);

  expect(urlContainsState).toBe(true);
  expect(stateInURL.frequency).toBe(14.1);
  expect(defaultCircuit).toEqual([
    { name: "blackBox", real: 50, imaginary: 0, tolerance: 0 },
    {
      name: "seriesRlc",
      value: 1000000,
      unit: "Ω",
      value_l: 1,
      unit_l: "uH",
      value_c: 127.6,
      unit_c: "pF",
    },
  ]);
});

test("normalizeUnit handles aliases, case, Unicode, and invalid fallbacks", () => {
  // Resistor units (preserve M vs m distinction)
  expect(normalizeUnit("ohm", resistorUnits, "Ω")).toBe("Ω");
  expect(normalizeUnit("Ohms", resistorUnits, "Ω")).toBe("Ω");
  expect(normalizeUnit("Ω", resistorUnits, "Ω")).toBe("Ω");
  expect(normalizeUnit("kohm", resistorUnits, "Ω")).toBe("KΩ");
  expect(normalizeUnit("kΩ", resistorUnits, "Ω")).toBe("KΩ");
  expect(normalizeUnit("Mohm", resistorUnits, "Ω")).toBe("MΩ");
  expect(normalizeUnit("megohm", resistorUnits, "Ω")).toBe("MΩ");
  expect(normalizeUnit("mohm", resistorUnits, "Ω")).toBe("mΩ");
  expect(normalizeUnit("mΩ", resistorUnits, "Ω")).toBe("mΩ");
  expect(normalizeUnit("invalid", resistorUnits, "Ω")).toBe("Ω");
  expect(normalizeUnit(undefined, resistorUnits, "Ω")).toBe("Ω");

  // Inductor & capacitor units
  expect(normalizeUnit("µH", inductorUnits, "nH")).toBe("uH");
  expect(normalizeUnit("μH", inductorUnits, "nH")).toBe("uH");
  expect(normalizeUnit("nh", inductorUnits, "nH")).toBe("nH");
  expect(normalizeUnit("pF", inductorUnits, "nH")).toBe("nH");
  expect(normalizeUnit("µF", capacitorUnits, "pF")).toBe("uF");
  expect(normalizeUnit("PF", capacitorUnits, "pF")).toBe("pF");
  expect(normalizeUnit("ohm", capacitorUnits, "pF")).toBe("pF");

  // Length units
  expect(normalizeUnit("µm", lengthUnits, "mm")).toBe("um");
  expect(normalizeUnit("lambda", lengthUnits, "mm")).toBe("λ");
  expect(normalizeUnit("degrees", lengthUnits, "mm")).toBe("deg");
  expect(normalizeUnit("°", lengthUnits, "mm")).toBe("deg");
  expect(normalizeUnit("inches", lengthUnits, "mm")).toBe("mm");

  // Frequency units
  expect(normalizeUnit("KHz", frequencyUnits, "MHz")).toBe("kHz");
  expect(normalizeUnit("ghz", frequencyUnits, "MHz")).toBe("GHz");
  expect(normalizeUnit("badUnit", frequencyUnits, "MHz")).toBe("MHz");
});

test("URL parsing normalizes aliases and falls back for invalid units on all components", () => {
  const params = new URLSearchParams(
    "frequencyUnit=ghz&fSpanUnit=invalid&circuit=" +
      [
        "blackBox_50_0_0",
        "shortedCap_2_invalid_0_0_0",
        "seriesCap_3_µF_0_0_0",
        "shortedInd_4_bad_0_0",
        "seriesInd_5_μH_0_0",
        "shortedRes_10_kohm_0_0",
        "seriesRes_100_bogus_0_0",
        "seriesRlc_50_badR_2_badL_3_badC",
        "transmissionLine_10_lambda_0_50_1",
        "stub_90_degrees_0_50_1",
        "shortedStub_5_bogusLen_0_50_1",
        "transformer_1_badL1_2_µH_0.9_coupledInductor",
      ].join("__"),
  );
  const [stateInURL, defaultCircuit] = updateObjectFromUrl(initialState, initialCircuit, params);

  expect(stateInURL.frequencyUnit).toBe("GHz");
  expect(stateInURL.fSpanUnit).toBe("MHz");
  expect(
    defaultCircuit.map((c) => ({ name: c.name, unit: c.unit, unit_l: c.unit_l, unit_c: c.unit_c, unit_l1: c.unit_l1, unit_l2: c.unit_l2 })),
  ).toEqual([
    { name: "blackBox", unit: undefined, unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "shortedCap", unit: "pF", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "seriesCap", unit: "uF", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "shortedInd", unit: "nH", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "seriesInd", unit: "uH", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "shortedRes", unit: "KΩ", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "seriesRes", unit: "Ω", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "seriesRlc", unit: "Ω", unit_l: "nH", unit_c: "pF", unit_l1: undefined, unit_l2: undefined },
    { name: "transmissionLine", unit: "λ", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "stub", unit: "deg", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "shortedStub", unit: "mm", unit_l: undefined, unit_c: undefined, unit_l1: undefined, unit_l2: undefined },
    { name: "transformer", unit: undefined, unit_l: undefined, unit_c: undefined, unit_l1: "nH", unit_l2: "uH" },
  ]);
});
