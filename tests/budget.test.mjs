// Checks the sums against amounts worked out by hand, and the data against the totals
// its sources print. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { Budget } from "../js/budget.js";
import { CostData } from "../js/cost-data.js";
import { MarketData } from "../js/market-data.js";

test("the starting plan adds up to the survey's average", () => {
  assert.equal(Budget.price(Budget.surveyPlan()).total, 2966514);
});

test("a full month matches the sum done by hand", () => {
  const merged = Budget.merge(Budget.emptyPlan(), {
    area: "kota", rent: 650000, mealsOutPerDay: 2, market: "prawirotaman",
    basket: [{item: "rice-c4", amount: 5}, {item: "eggs", amount: 2}],
    busTripsPerWeek: 10, busFare: "student", electricityKwh: 40, electricityTariff: "1300", other: 300000,
  });
  assert.equal(merged.ok, true);
  const month = Budget.price(merged.plan);
  const amounts = Object.fromEntries(month.lines.map((line) => [line.id, line.amount]));
  assert.deepEqual(amounts, {
    rent: 650000,
    meals: 1020000, // 2 x 30 x 17,000
    groceries: 132500, // 5 x 15,300 + 2 x 28,000
    bus: 117000, // 10 x 52/12 x 2,700
    electricity: 57788, // 40 x 1,444.70
    other: 300000,
  });
  assert.equal(month.total, 2277288);
  assert.equal(month.comparison.shareOfMinimumWage, 76); // of 3,015,487
  assert.equal(month.comparison.leftOfMinimumWage, 738199);
  assert.deepEqual(month.notCounted, []);
});

test("fields left out are named, not guessed", () => {
  const month = Budget.price(Budget.merge(Budget.emptyPlan(), {rent: 420000}).plan);
  assert.deepEqual(month.notCounted, ["Meals bought", "Groceries", "Trans Jogja", "Electricity", "Everything else"]);
});

test("bad input is refused with the field, and the plan stays as it was", () => {
  const plan = Budget.surveyPlan();
  const before = structuredClone(plan);
  const cases = [
    [{rent: -1}, "rent"],
    [{rent: Number.NaN}, "rent"],
    [{rent: 20000001}, "rent"],
    [{mealsOutPerDay: 6.5}, "mealsOutPerDay"],
    [{area: "jakarta"}, "area"],
    [{electricityTariff: "450"}, "electricityTariff"],
    [{basket: [{item: "caviar", amount: 1}]}, "basket"],
    [{basket: [{item: "eggs", amount: 0}]}, "basket"],
    [{basket: [{item: "eggs", amount: 60}, {item: "eggs", amount: 60}]}, "basket"],
    [{basket: "eggs"}, "basket"],
  ];
  for (const [changes, field] of cases) {
    const result = Budget.merge(plan, changes);
    assert.equal(result.ok, false);
    assert.equal(result.field, field);
    assert.ok(result.reason.length > 10);
  }
  assert.deepEqual(plan, before);
  assert.equal(Budget.merge(plan, {rent: 20000000, mealsOutPerDay: 6}).ok, true);
});

test("the same food twice becomes one line", () => {
  const checked = Budget.checkBasket([{item: "tofu", amount: 1.5}, {item: "tofu", amount: 0.5}]);
  assert.deepEqual(checked.items, [{item: "tofu", amount: 2}]);
});

test("spending by kind adds up to the totals BPS prints", () => {
  const sum = (kind, field) => CostData.GROUPS.filter((group) => group.kind === kind)
    .reduce((total, group) => total + group[field], 0);
  const printed = {food: {urban: 805684, rural: 641980, all: 766284}, "non-food": {urban: 1220849, rural: 622876, all: 1076928}};
  for (const [kind, totals] of Object.entries(printed)) {
    for (const [field, total] of Object.entries(totals)) {
      // BPS rounds each line, so a sum may be one or two rupiah off.
      assert.ok(Math.abs(sum(kind, field) - total) <= 2, `${kind} ${field}`);
    }
  }
});

test("wage rises match the percentages the province announced", () => {
  const announced = {kota: "6.65", sleman: "8.01", bantul: "8.69", "kulon-progo": "8.86", gunungkidul: "10.44"};
  for (const area of CostData.AREAS) {
    assert.equal(((area.wage2027 / area.wage2026 - 1) * 100).toFixed(2), announced[area.id]);
  }
});

test("every food has one id, two prices and a findable name in both languages", () => {
  const items = MarketData.items();
  assert.equal(items.length, 50);
  assert.equal(new Set(items.map((item) => item.id)).size, 50);
  for (const item of items) {
    assert.ok(Object.values(item.prices).every((price) => Number.isInteger(price) && price > 0), item.id);
    assert.ok(MarketData.search(item.indonesian).some((found) => found.id === item.id), item.indonesian);
    assert.ok(MarketData.search(item.english).some((found) => found.id === item.id), item.english);
  }
  assert.deepEqual(MarketData.search("telur").map((item) => item.id), ["eggs", "eggs-kampung"]);
  assert.deepEqual(MarketData.search("durian"), []);
});

test("every source has a name, a link and a period", () => {
  for (const source of Object.values(CostData.SOURCES)) {
    assert.ok(source.name && source.period);
    assert.equal(new URL(source.url).protocol, "https:");
  }
});
