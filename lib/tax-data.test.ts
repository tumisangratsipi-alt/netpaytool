import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateCaliforniaIncomeTax,
  calculateTax,
  californiaExemptionCredit,
  CA_SDI_RATE,
  SOCIAL_SECURITY_WAGE_BASE,
  STANDARD_DEDUCTION,
  STATE_TAX_RATES,
} from "./tax-data.ts";

function almostEqual(actual: number, expected: number, epsilon = 0.02) {
  assert.ok(
    Math.abs(actual - expected) <= epsilon,
    `expected ${expected}, got ${actual}`,
  );
}

describe("federal and FICA", () => {
  it("uses the 2026 single standard deduction before federal brackets", () => {
    const result = calculateTax(120000, "single", "TX");
    const taxable = 120000 - STANDARD_DEDUCTION.single;
    assert.equal(taxable, 103900);
    almostEqual(result.federalTax, 17570);
    almostEqual(result.socialSecurity, 7440);
    almostEqual(result.medicare, 1740);
    assert.equal(result.stateTax, 0);
    assert.equal(result.sdiTax, 0);
    assert.equal(result.stateTaxMethod, "none");
  });

  it("caps Social Security at the 2026 wage base", () => {
    const result = calculateTax(200000, "single", "FL");
    almostEqual(result.socialSecurity, SOCIAL_SECURITY_WAGE_BASE * 0.062);
  });

  it("adds the 0.9% Medicare surtax over $200,000 for single filers", () => {
    const result = calculateTax(220000, "single", "WA");
    almostEqual(result.medicare, 220000 * 0.0145 + 20000 * 0.009);
  });
});

describe("California progressive tax", () => {
  it("does not apply a flat 9.3% of gross on $120,000 single", () => {
    const result = calculateTax(120000, "single", "CA");
    const oldFlat = 120000 * 0.093;
    assert.equal(oldFlat, 11160);
    assert.notEqual(Math.round(result.stateTax), 11160);
    almostEqual(result.stateTax, 6770.86);
    almostEqual(result.sdiTax, 120000 * CA_SDI_RATE);
    assert.equal(result.stateTaxMethod, "california-progressive");
    assert.ok(result.effectiveStateRate < 0.093);
  });

  it("computes married and head of household from their own CA schedules", () => {
    const single = calculateTax(120000, "single", "CA");
    const married = calculateTax(120000, "married", "CA");
    const hoh = calculateTax(120000, "hoh", "CA");
    assert.ok(married.stateTax < single.stateTax);
    assert.ok(hoh.stateTax < single.stateTax);
    assert.notEqual(Math.round(married.stateTax), 11160);
    assert.notEqual(Math.round(hoh.stateTax), 11160);
    almostEqual(married.sdiTax, single.sdiTax);
  });

  it("matches the FTB schedule math for $120,000 single", () => {
    // Taxable income = 120000 - 5900 = 114100
    // 3310.88 + 9.3% of (114100 - 75197) = 6928.859
    // minus $158 exemption credit = 6770.859
    almostEqual(calculateCaliforniaIncomeTax(120000, "single"), 6770.859);
  });

  it("zeros California income tax when wages sit under the deduction and credit", () => {
    assert.equal(calculateCaliforniaIncomeTax(5000, "single"), 0);
  });

  it("phases out the personal exemption credit above the 2026 single threshold", () => {
    assert.equal(californiaExemptionCredit(120000, "single"), 158);
    const phased = californiaExemptionCredit(300000, "single");
    // (300000 - 260778) / 2500 = 15.6888, ceil 16 steps, 16 * $6 = $96
    assert.equal(phased, 62);
  });

  it("applies progressive CA tax on every California sibling salary used by the site", () => {
    for (const salary of [30000, 80000, 120000, 150000]) {
      const result = calculateTax(salary, "single", "CA");
      assert.equal(result.stateTaxMethod, "california-progressive");
      assert.notEqual(Math.round(result.stateTax), Math.round(salary * 0.093));
    }
  });
});

describe("other states", () => {
  it("keeps no-tax states at zero state income tax", () => {
    for (const code of ["AK", "FL", "NV", "NH", "SD", "TN", "TX", "WA", "WY"]) {
      const result = calculateTax(60000, "single", code);
      assert.equal(result.stateTax, 0);
      assert.equal(result.sdiTax, 0);
      assert.equal(result.stateTaxMethod, "none");
    }
  });

  it("applies the labelled flat rate for Georgia, New York, Ohio, and Texas", () => {
    const ga = calculateTax(50000, "single", "GA");
    almostEqual(ga.stateTax, 50000 * STATE_TAX_RATES.GA);
    assert.equal(ga.stateTaxMethod, "flat-effective");

    const ny = calculateTax(80000, "single", "NY");
    almostEqual(ny.stateTax, 80000 * STATE_TAX_RATES.NY);
    assert.equal(ny.stateTaxMethod, "flat-effective");

    const oh = calculateTax(55000, "single", "OH");
    almostEqual(oh.stateTax, 55000 * STATE_TAX_RATES.OH);

    const tx = calculateTax(100000, "single", "TX");
    assert.equal(tx.stateTax, 0);
    assert.equal(tx.stateTaxMethod, "none");
  });

  it("changes take-home when filing status changes in a flat-rate state", () => {
    const single = calculateTax(150000, "single", "NY");
    const married = calculateTax(150000, "married", "NY");
    const hoh = calculateTax(150000, "hoh", "NY");
    assert.ok(married.netAnnual > hoh.netAnnual);
    assert.ok(hoh.netAnnual > single.netAnnual);
    almostEqual(single.stateTax, married.stateTax);
  });
});
