// Works out one person's month. Plain functions with no page and no model: the planner,
// the page's agents and other sites' agents all get their numbers here.
import { CostData } from "./cost-data.js";
import { MarketData } from "./market-data.js";

/**
 * Checks a plan and prices it.
 */
export class Budget {
  static DAYS_PER_MONTH = 30;
  static WEEKS_PER_MONTH = 52 / 12;
  static MOST_ITEMS = 25;

  /**
   * The number fields of a plan: the name a person reads, and the highest value.
   */
  static LIMITS = {
    rent: {label: "Rent per month", max: 20000000},
    mealsOutPerDay: {label: "Meals bought per day", max: 6},
    mealPrice: {label: "Price per meal", max: 200000},
    busTripsPerWeek: {label: "Bus rides per week", max: 60},
    electricityKwh: {label: "Electricity per month", max: 2000},
    other: {label: "Everything else", max: 20000000},
  };

  /**
   * A plan with nothing in it.
   *
   * :return: A new plan.
   */
  static emptyPlan() {
    return {
      area: "sleman",
      rent: 0,
      mealsOutPerDay: 0,
      mealPrice: CostData.SURVEY.meal.average,
      market: "beringharjo",
      basket: [],
      busTripsPerWeek: 0,
      busFare: "general",
      electricityKwh: 0,
      electricityTariff: "900",
      other: 0,
    };
  }

  /**
   * The average student of the 2024 survey as a plan. The survey gives shares, not meals:
   * 1.5 bought meals a day at the survey's average price come within 1% of its food
   * share. The rest of the average goes to "other", so the total is the survey's.
   *
   * :return: A new plan.
   */
  static surveyPlan() {
    const survey = CostData.SURVEY;
    const plan = Budget.emptyPlan();
    plan.rent = Math.round((survey.average * survey.shares.Rent) / 100);
    plan.mealsOutPerDay = 1.5;
    plan.other = survey.average - plan.rent
      - plan.mealsOutPerDay * Budget.DAYS_PER_MONTH * plan.mealPrice;
    return plan;
  }

  /**
   * Put changes on top of a plan and check every field.
   *
   * :param plan: The plan to start from.
   * :param changes: The fields to replace.
   * :return: {ok: true, plan} with a new plan, or {ok: false, reason, field}.
   */
  static merge(plan, changes) {
    const next = {...plan, ...changes};
    for (const [field, limit] of Object.entries(Budget.LIMITS)) {
      const value = next[field];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > limit.max) {
        return Budget.refuse(field, `${limit.label} must be a number from 0 to ${limit.max.toLocaleString("en-US")}.`);
      }
    }
    const choices = {
      area: CostData.AREAS.map((area) => area.id),
      market: Object.keys(MarketData.MARKETS),
      busFare: Object.keys(CostData.BUS),
      electricityTariff: Object.keys(CostData.ELECTRICITY),
    };
    for (const [field, allowed] of Object.entries(choices)) {
      if (!allowed.includes(next[field])) {
        return Budget.refuse(field, `Choose one of: ${allowed.join(", ")}.`);
      }
    }
    const basket = Budget.checkBasket(next.basket);
    if (!basket.ok) {
      return basket;
    }
    next.basket = basket.items;
    return {ok: true, plan: next};
  }

  /**
   * Check a shopping basket and add up repeated foods.
   *
   * :param basket: A list of {item, amount}, with amounts in the food's own unit.
   * :return: {ok: true, items} with new entries, or {ok: false, reason, field}.
   */
  static checkBasket(basket) {
    if (!Array.isArray(basket)) {
      return Budget.refuse("basket", "The basket must be a list of foods with amounts.");
    }
    const amounts = new Map();
    for (const entry of basket) {
      const food = MarketData.item(entry?.item);
      if (!food) {
        return Budget.refuse("basket", `"${entry?.item}" is not in the market price list.`);
      }
      const amount = entry.amount;
      if (typeof amount !== "number" || !(amount > 0) || amount > 100) {
        return Budget.refuse("basket", `The amount of ${food.english} must be more than 0 and at most 100 ${food.unit}.`);
      }
      const sum = Math.round(((amounts.get(food.id) || 0) + amount) * 100) / 100;
      if (sum > 100) {
        return Budget.refuse("basket", `The amount of ${food.english} must be at most 100 ${food.unit}.`);
      }
      amounts.set(food.id, sum);
    }
    if (amounts.size > Budget.MOST_ITEMS) {
      return Budget.refuse("basket", `The basket holds at most ${Budget.MOST_ITEMS} foods.`);
    }
    return {ok: true, items: [...amounts].map(([item, amount]) => ({item, amount}))};
  }

  /**
   * Price a checked basket at both markets.
   *
   * :param items: Entries from checkBasket().
   * :return: One line per food, and each market's total.
   */
  static priceBasket(items) {
    const totals = {beringharjo: 0, prawirotaman: 0};
    const lines = items.map(({item, amount}) => {
      const food = MarketData.item(item);
      const costs = {};
      for (const market of Object.keys(totals)) {
        costs[market] = Math.round(food.prices[market] * amount);
        totals[market] += costs[market];
      }
      return {item, name: food.english, indonesian: food.indonesian, amount, unit: food.unit, costs};
    });
    return {lines, totals};
  }

  /**
   * Price a checked plan.
   *
   * :param plan: A plan from merge(), emptyPlan() or surveyPlan().
   * :return: The lines of the month, the total and how it compares.
   */
  static price(plan) {
    const area = CostData.area(plan.area);
    const fare = CostData.BUS[plan.busFare];
    const tariff = CostData.ELECTRICITY[plan.electricityTariff];
    const basket = Budget.priceBasket(plan.basket);
    const count = (value, digits = 1) => value.toLocaleString("en-US", {maximumFractionDigits: digits});
    const lines = [
      {id: "rent", label: "Rent", detail: "", amount: plan.rent},
      {
        id: "meals",
        label: "Meals bought",
        detail: `${count(plan.mealsOutPerDay)} a day at ${CostData.rupiah(plan.mealPrice)}`,
        amount: Math.round(plan.mealsOutPerDay * Budget.DAYS_PER_MONTH * plan.mealPrice),
      },
      {
        id: "groceries",
        label: "Groceries",
        detail: `${plan.basket.length} ${plan.basket.length === 1 ? "food" : "foods"}, ${MarketData.MARKETS[plan.market]}`,
        amount: basket.totals[plan.market],
      },
      {
        id: "bus",
        label: "Trans Jogja",
        detail: `${count(plan.busTripsPerWeek)} rides a week at ${CostData.rupiah(fare.fare)}`,
        amount: Math.round(plan.busTripsPerWeek * Budget.WEEKS_PER_MONTH * fare.fare),
      },
      {
        id: "electricity",
        label: "Electricity",
        detail: `${count(plan.electricityKwh)} kWh at Rp${count(tariff.perKwh, 2)}`,
        amount: Math.round(plan.electricityKwh * tariff.perKwh),
      },
      {id: "other", label: "Everything else", detail: "", amount: plan.other},
    ];
    const total = lines.reduce((sum, line) => sum + line.amount, 0);
    return {
      area: area.name,
      lines,
      total,
      notCounted: lines.filter((line) => line.amount === 0).map((line) => line.label),
      comparison: {
        minimumWage2027: area.wage2027,
        shareOfMinimumWage: Math.round((total / area.wage2027) * 100),
        leftOfMinimumWage: area.wage2027 - total,
        averageStudent2024: CostData.SURVEY.average,
        averagePersonInArea2025: area.food + area.nonFood,
      },
    };
  }

  /**
   * Say why something was refused, in the form the actions return.
   *
   * :param field: The plan field at fault.
   * :param reason: One sentence a visitor can read.
   * :return: The refusal.
   */
  static refuse(field, reason) {
    return {ok: false, reason, field};
  }
}
