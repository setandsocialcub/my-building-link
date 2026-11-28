import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { publicBrandName } from "./brand-identity";
import { brandingValue, mergeDraft, type BuildingBranding } from "./branding";

describe("CIVIQUE identity and property preservation", () => {
  test("retired public platform defaults resolve to CIVIQUE", () => {
    assert.equal(publicBrandName("OONAH"), "CIVIQUE");
    assert.equal(publicBrandName("oonah.life"), "CIVIQUE");
    assert.equal(publicBrandName("Residence"), "CIVIQUE");
    assert.equal(publicBrandName(null), "CIVIQUE");
  });

  test("intentional property names remain unchanged", () => {
    assert.equal(publicBrandName("Peppers"), "Peppers");
    assert.equal(publicBrandName("The Residence at Park"), "The Residence at Park");
  });

  test("draft preview affects only its property and leaves the published identity intact", () => {
    const property = { id: "branding-a", building_id: "building-a", community_name: "Peppers" } as BuildingBranding;
    const other = { id: "branding-b", building_id: "building-b", community_name: "Park House" } as BuildingBranding;
    const preview = mergeDraft(property, { community_name: "Peppers Club" });
    assert.equal(preview?.building_id, "building-a");
    assert.equal(brandingValue(preview, "community_name"), "Peppers Club");
    assert.equal(brandingValue(property, "community_name"), "Peppers");
    assert.equal(brandingValue(other, "community_name"), "Park House");
  });
});