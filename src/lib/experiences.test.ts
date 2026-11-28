import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { registrationOutcome, seatsLeft } from "./experiences";

describe("experience registration", () => {
  it("joins the waitlist when an experience is full", () => {
    assert.equal(registrationOutcome(10, 10), "waitlisted");
  });
  it("confirms a seat while capacity remains", () => {
    assert.equal(registrationOutcome(10, 9), "going");
    assert.equal(seatsLeft(10, 9), 1);
  });
  it("never fills an experience without a capacity limit", () => {
    assert.equal(registrationOutcome(null, 500), "going");
  });
});
