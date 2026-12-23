import assert from "node:assert/strict";
import test from "node:test";
import { memberImportConfig, corporateMemberImportConfig, volunteerImportConfig } from "./import-columns.ts";
import { validateRows } from "./import-validation.ts";
import { staticLocationCatalog } from "./location-catalog.ts";

const regions = [{ id: 1, name: "Addis Ababa" }, { id: 6, name: "Oromia" }];
const keys = (c) => c.columns.map((x) => x.key);

test("a super admin's template has a Region column and no note", () => {
  const c = memberImportConfig(regions, null, null);
  assert.ok(keys(c).includes("region"));
  assert.equal(c.notes, undefined);
});

test("the member template requires Registration Date", () => {
  const c = memberImportConfig(regions, null, null);
  const column = c.columns.find((x) => x.key === "registrationDate");
  assert.ok(column);
  assert.equal(column.label, "Registration Date");
  assert.equal(column.required, true);
  assert.equal(column.kind, "date");
});

test("the corporate member template also requires Registration Date", () => {
  const c = corporateMemberImportConfig(regions, null, null);
  const column = c.columns.find((x) => x.key === "registrationDate");
  assert.ok(column);
  assert.equal(column.required, true);
});

test("a regional admin's template drops Region and names the region", () => {
  const c = memberImportConfig(regions, regions[0]);
  assert.ok(!keys(c).includes("region"));
  assert.match(c.notes[0], /Addis Ababa/);
  assert.match(c.notes[0], /no Region column/);
});

test("a zonal admin's template names the zone and has no area columns", () => {
  const c = memberImportConfig(regions, regions[0], { zone: "Nifas Silk Lafto" });
  assert.ok(!keys(c).includes("region"));
  assert.match(c.notes[0], /Addis Ababa \/ Nifas Silk Lafto zone/);
  assert.match(c.notes[0], /Region, Zone or Woreda/);
});

test("a woreda admin's template names the woreda", () => {
  const c = memberImportConfig(regions, regions[0], { woreda: "Woreda 03" });
  assert.match(c.notes[0], /Addis Ababa \/ Woreda 03/);
});

test("a regional admin's volunteer template says every row goes to their region", () => {
  const c = volunteerImportConfig(regions, regions[1]);
  assert.match(c.notes[0], /Oromia/);
  assert.match(c.notes[0], /no Region column/i);
});

const locations = staticLocationCatalog();
const regionList = [{ id: 1, name: "Addis Ababa" }, { id: 6, name: "Oromia" }, { id: 11, name: "Harari" }];
const base = { firstName: "Abebe", fatherName: "Kebede", phone: "0967123456", registrationDate: "2024-03-15", membershipType: "REGULAR" };

test("a super admin's member template has Zone and Woreda after Region", () => {
  const c = memberImportConfig(regions, null, null);
  const order = keys(c);
  assert.ok(order.indexOf("zone") > order.indexOf("region"));
  assert.equal(order.indexOf("woreda"), order.indexOf("zone") + 1);
  assert.equal(c.columns.find((x) => x.key === "zone").required, true);
  assert.equal(c.columns.find((x) => x.key === "woreda").required, true);
});

test("a regional admin's member template drops Region but keeps Zone and Woreda", () => {
  const c = memberImportConfig(regions, regions[0], null);
  assert.ok(!keys(c).includes("region"));
  assert.ok(keys(c).includes("zone") && keys(c).includes("woreda"));
});

test("an admin locked to a zone or woreda gets neither column", () => {
  for (const area of [{ zone: "Bole" }, { woreda: "Woreda 03" }]) {
    const c = memberImportConfig(regions, regions[0], area);
    assert.ok(!keys(c).includes("zone") && !keys(c).includes("woreda"));
  }
});

test("the member template carries the live form fields", () => {
  const c = memberImportConfig(regions, null, null);
  for (const key of ["education", "educationOther", "occupation", "area", "languages", "kebele"]) assert.ok(keys(c).includes(key), key);
  assert.ok(c.columns.find((x) => x.key === "education").options.includes("Other"));
  assert.ok(!keys(corporateMemberImportConfig(regions, null, null)).includes("education"));
});

test("the volunteer template has Region, Zone, Woreda and Other education", () => {
  const c = volunteerImportConfig(regions, null, null);
  for (const key of ["region", "zone", "woreda", "educationOther"]) assert.ok(keys(c).includes(key), key);
  assert.ok(c.columns.find((x) => x.key === "education").options.includes("Other"));
  assert.ok(!keys(volunteerImportConfig(regions, regions[1])).includes("region"));
});

test("zone and woreda are checked against the catalogue and saved as ids", () => {
  const c = memberImportConfig(regionList, null, null, locations);
  const bole = locations.zones.find((z) => z.regionId === 1 && z.name === "Bole");
  const woreda = locations.woredas.find((w) => w.zoneId === bole.id);
  const [ok, wrongZone, wrongWoreda, missing] = validateRows(c.columns, [
    { rowNumber: 2, values: { ...base, region: "1 - Addis Ababa", zone: "bole", woreda: woreda.name } },
    { rowNumber: 3, values: { ...base, phone: "0967123457", region: "1 - Addis Ababa", zone: "Nowhere", woreda: "x" } },
    { rowNumber: 4, values: { ...base, phone: "0967123458", region: "1 - Addis Ababa", zone: "Bole", woreda: "Nowhere" } },
    { rowNumber: 5, values: { ...base, phone: "0967123459", region: "1 - Addis Ababa", zone: "", woreda: "" } },
  ], { regions: regionList, locations });
  assert.deepEqual(ok.issues, []);
  assert.equal(ok.clean.zoneId, bole.id);
  assert.equal(ok.clean.woredaId, woreda.id);
  assert.deepEqual(wrongZone.issues.map((i) => i.key), ["zone"]);
  assert.deepEqual(wrongWoreda.issues.map((i) => i.key), ["woreda"]);
  assert.deepEqual(missing.issues.map((i) => i.key).sort(), ["woreda", "zone"]);
});

test("a zone from another region is rejected", () => {
  const c = memberImportConfig(regionList, null, null, locations);
  const [row] = validateRows(c.columns, [{ rowNumber: 2, values: { ...base, region: "6 - Oromia", zone: "Bole", woreda: "Woreda 01" } }], { regions: regionList, locations });
  assert.deepEqual(row.issues.map((i) => i.key), ["zone"]);
});

test("Harari skips Zone, requires a real Woreda and uses the internal zone", () => {
  const c = memberImportConfig(regionList, null, null, locations);
  const [ok, noWoreda, dummy] = validateRows(c.columns, [
    { rowNumber: 2, values: { ...base, region: "11 - Harari", zone: "", woreda: "Erer" } },
    { rowNumber: 3, values: { ...base, phone: "0967123457", region: "11 - Harari", zone: "", woreda: "" } },
    { rowNumber: 4, values: { ...base, phone: "0967123458", region: "11 - Harari", zone: "", woreda: "Woreda 01" } },
  ], { regions: regionList, locations });
  assert.deepEqual(ok.issues, []);
  assert.equal(ok.clean.zoneId, "ZONE_harari");
  assert.equal(ok.clean.woredaId, "WOREDA_harari_erer_hr");
  assert.deepEqual(noWoreda.issues.map((i) => i.key), ["woreda"]);
  assert.deepEqual(dummy.issues.map((i) => i.key), ["woreda"]);
  assert.ok(!locations.woredas.some((w) => w.zoneId === "ZONE_harari" && /^Woreda \d+$/.test(w.name)));
});

test("a regional admin's rows are checked against their own region", () => {
  const c = memberImportConfig(regionList, regionList[2], null, locations);
  const [row] = validateRows(c.columns, [{ rowNumber: 2, values: { ...base, woreda: "Sofi" } }], { regions: regionList, locations, lockedRegionId: 11 });
  assert.deepEqual(row.issues, []);
  assert.equal(row.clean.woredaId, "WOREDA_harari_sofi");
});

const volunteer = { phone: "0967123456", firstName: "Sara", fatherName: "Belay", gender: "Female", education: "Degree", region: "1 - Addis Ababa" };

test("volunteer education Other needs typed text and saves that text", () => {
  const c = volunteerImportConfig(regionList, null, null, locations);
  const bole = locations.zones.find((z) => z.regionId === 1 && z.name === "Bole");
  const place = { zone: "Bole", woreda: locations.woredas.find((w) => w.zoneId === bole.id).name };
  const [typed, empty, listed] = validateRows(c.columns, [
    { rowNumber: 2, values: { ...volunteer, ...place, education: "Other", educationOther: "Diploma" } },
    { rowNumber: 3, values: { ...volunteer, ...place, phone: "0967123457", education: "Other", educationOther: "" } },
    { rowNumber: 4, values: { ...volunteer, ...place, phone: "0967123458", education: "Degree", educationOther: "ignored" } },
  ], { regions: regionList, locations });
  assert.deepEqual(typed.issues, []);
  assert.equal(typed.clean.education, "Diploma");
  assert.deepEqual(empty.issues.map((i) => i.key), ["educationOther"]);
  assert.deepEqual(listed.issues, []);
  assert.equal(listed.clean.education, "Degree");
});

test("volunteer template locks follow the admin's zone or woreda", () => {
  const zonal = volunteerImportConfig(regions, regions[0], { zone: "Bole" });
  assert.ok(!keys(zonal).includes("zone") && !keys(zonal).includes("woreda"));
  assert.match(zonal.notes[0], /Bole zone/);
  const woreda = volunteerImportConfig(regions, regions[0], { woreda: "Woreda 03" });
  assert.ok(!keys(woreda).includes("zone") && !keys(woreda).includes("woreda"));
  assert.match(woreda.notes[0], /Woreda 03/);
  assert.match(woreda.notes[0], /All volunteers/);
  const regional = volunteerImportConfig(regions, regions[0], null);
  assert.ok(keys(regional).includes("zone") && keys(regional).includes("woreda"));
});
