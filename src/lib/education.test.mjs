import assert from "node:assert/strict";
import test from "node:test";
import { educationOtherText, educationSelectValue, educationToSave, isEducationLevelField } from "./education.ts";

const listed = ["Degree", "Masters", "Other"];

test("Other saves the typed text, anything else saves the choice", () => {
  assert.equal(educationToSave("Other", "  Diploma "), "Diploma");
  assert.equal(educationToSave("Other", ""), "");
  assert.equal(educationToSave("Degree", "ignored"), "Degree");
});

test("a saved value outside the list reopens as Other plus its text", () => {
  assert.equal(educationSelectValue("Diploma", listed), "Other");
  assert.equal(educationOtherText("Diploma", listed), "Diploma");
  assert.equal(educationSelectValue("Degree", listed), "Degree");
  assert.equal(educationOtherText("Degree", listed), "");
  assert.equal(educationSelectValue("", listed), "");
});

test("only the education level field matches, not field of study", () => {
  assert.ok(isEducationLevelField({ id: "educationLevel", type: "select" }));
  assert.ok(!isEducationLevelField({ id: "educationalBackground", type: "text" }));
  assert.ok(!isEducationLevelField({ id: "fieldOfStudy", label: "Field of study", type: "select" }));
});
