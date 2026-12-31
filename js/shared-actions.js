// The reads that both this page's assistant and other sites' agents may call. They use
// only the data and the calculator, never the page, so one definition serves both.
import { Budget } from "./budget.js";
import { CostData } from "./cost-data.js";
import { MarketData } from "./market-data.js";

/**
 * Definitions of the public reads.
 */
export class SharedActions {
  static TOPICS = ["student_survey", "spending_by_area", "spending_by_kind", "minimum_wages", "bus_fares", "electricity", "ugm_dorms", "all_sources"];

  /**
   * Every public read.
   *
   * :return: Action definitions with effect "read".
   */
  static all() {
    return [
      SharedActions.costFacts(),
      SharedActions.marketPrices(),
      SharedActions.priceBasket(),
      SharedActions.estimateMonth(),
    ];
  }

  /**
   * Describe the read of published figures.
   *
   * :return: The action definition.
   */
  static costFacts() {
    return {
      name: "get_cost_facts",
      description: "Read published living-cost figures for Yogyakarta, each with its source, link and period. Call it before stating any rent, wage, fare, tariff or average. student_survey: average student month and meal price. spending_by_area: BPS average per person in each regency. spending_by_kind: what the average person spends on, urban and rural. ugm_dorms: starting rents, UGM students only. For food prices use website_find_market_prices.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["topic"],
        properties: {
          topic: {type: "string", enum: SharedActions.TOPICS, description: "The figures to read."},
        },
      },
      execute: SharedActions.readFacts,
    };
  }

  /**
   * Read one topic.
   *
   * :param args: The validated arguments with topic.
   * :return: The figures and their sources.
   */
  static readFacts(args) {
    const money = CostData.rupiah;
    const survey = CostData.SURVEY;
    const topics = {
      student_survey: () => ({
        averagePerMonth: money(survey.average),
        averageIn2020: money(survey.average2020),
        shares: Object.fromEntries(Object.entries(survey.shares).map(([name, share]) => (
          [name, `${share}%, about ${money((survey.average * share) / 100)}`]
        ))),
        oneMeal: `${money(survey.meal.average)} on average, from ${money(survey.meal.lowest)} to ${money(survey.meal.highest)}`,
        sources: [CostData.source("survey")],
      }),
      spending_by_area: () => ({
        note: "Average per person per month, children included.",
        areas: CostData.AREAS.map((area) => ({
          area: area.name, food: money(area.food), nonFood: money(area.nonFood), total: money(area.food + area.nonFood),
        })),
        sources: [CostData.source("food"), CostData.source("nonFood")],
      }),
      spending_by_kind: () => ({
        note: "Average per person per month in the whole province, children included.",
        kinds: CostData.GROUPS.map((group) => ({
          name: group.name, urban: money(group.urban), rural: money(group.rural), all: money(group.all),
        })),
        sources: [CostData.source("groups")],
      }),
      minimum_wages: () => ({
        province2027: money(CostData.PROVINCE_WAGE_2027),
        areas: CostData.AREAS.map((area) => ({
          area: area.name, wage2026: money(area.wage2026), wage2027: money(area.wage2027),
          rise: `${((area.wage2027 / area.wage2026 - 1) * 100).toFixed(2)}%`,
        })),
        sources: [CostData.source("wages")],
      }),
      bus_fares: () => ({
        oneRide: Object.values(CostData.BUS).map((bus) => `${bus.name}: ${money(bus.fare)}`),
        sources: [CostData.source("bus")],
      }),
      electricity: () => ({
        perKwh: Object.values(CostData.ELECTRICITY).map((tariff) => `${tariff.name}: Rp${tariff.perKwh.toLocaleString("en-US")}`),
        sources: [CostData.source("electricity")],
      }),
      ugm_dorms: () => ({
        dormitories: CostData.DORMS.map((dorm) => ({
          name: dorm.name, takes: dorm.residents, area: dorm.area, startingRentPerMonth: money(dorm.from),
        })),
        sources: [CostData.source("dorms")],
      }),
      all_sources: () => ({sources: Object.keys(CostData.SOURCES).map((key) => CostData.source(key))}),
    };
    return topics[args.topic]();
  }

  /**
   * Describe the search over market prices.
   *
   * :return: The action definition.
   */
  static marketPrices() {
    return {
      name: "find_market_prices",
      description: "Search the prices of 50 foods at Pasar Beringharjo and Pasar Prawirotaman on 31 December 2026, by English or Indonesian name. Returns each food's id, which website_price_basket and the basket fields need, its unit and both prices. Call it before stating a food price.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: {type: "string", maxLength: 60, description: "One food, such as rice, telur or chili. Empty lists all 50."},
        },
      },
      execute: SharedActions.findPrices,
    };
  }

  /**
   * Search the market prices.
   *
   * :param args: The validated arguments with query.
   * :return: The foods found, the date and the source.
   */
  static findPrices(args) {
    const found = MarketData.search(args.query);
    return {
      date: MarketData.DATE,
      foods: found.map((food) => ({
        id: food.id, english: food.english, indonesian: food.indonesian, unit: food.unit,
        beringharjo: CostData.rupiah(food.prices.beringharjo),
        prawirotaman: CostData.rupiah(food.prices.prawirotaman),
      })),
      nothingFound: found.length === 0,
      sources: [CostData.source("market")],
    };
  }

  /**
   * Describe a basket: the list of foods with amounts.
   *
   * :return: The schema.
   */
  static basketSchema() {
    return {
      type: "array",
      maxItems: Budget.MOST_ITEMS,
      description: "Foods with amounts per month.",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["item", "amount"],
        properties: {
          item: {type: "string", maxLength: 40, description: "Food id from website_find_market_prices."},
          amount: {type: "number", minimum: 0, maximum: 100, description: "In the food's unit, such as kg."},
        },
      },
    };
  }

  /**
   * Describe the read that prices a basket at both markets.
   *
   * :return: The action definition.
   */
  static priceBasket() {
    return {
      name: "price_basket",
      description: "Add up a shopping list at both markets and say which is cheaper. Changes nothing. Needs food ids from website_find_market_prices.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["basket"],
        properties: {basket: SharedActions.basketSchema()},
      },
      execute: SharedActions.addUpBasket,
    };
  }

  /**
   * Price a basket.
   *
   * :param args: The validated arguments with basket.
   * :return: Each line, both totals and the cheaper market, or a refusal.
   */
  static addUpBasket(args) {
    const checked = Budget.checkBasket(args.basket);
    if (!checked.ok) {
      return checked;
    }
    if (!checked.items.length) {
      return Budget.refuse("basket", "Name at least one food with an amount.");
    }
    const {lines, totals} = Budget.priceBasket(checked.items);
    const difference = totals.beringharjo - totals.prawirotaman;
    let cheaper = "Both cost the same";
    if (difference !== 0) {
      cheaper = `${MarketData.MARKETS[difference < 0 ? "beringharjo" : "prawirotaman"]}, by ${CostData.rupiah(Math.abs(difference))}`;
    }
    return {
      ok: true,
      lines: lines.map((line) => ({
        food: line.name, amount: `${line.amount} ${line.unit}`,
        beringharjo: CostData.rupiah(line.costs.beringharjo),
        prawirotaman: CostData.rupiah(line.costs.prawirotaman),
      })),
      totals: {
        beringharjo: CostData.rupiah(totals.beringharjo),
        prawirotaman: CostData.rupiah(totals.prawirotaman),
      },
      cheaper,
      date: MarketData.DATE,
      sources: [CostData.source("market")],
    };
  }

  /**
   * Describe the plan's fields, shared by the estimate and the planner.
   *
   * :return: Schema properties.
   */
  static planFields() {
    const rupiah = (description) => ({type: "number", minimum: 0, description: `${description}, in rupiah.`});
    return {
      area: {type: "string", enum: CostData.AREAS.map((area) => area.id), description: "Where the person lives. kota is Yogyakarta City. UGM's main campus is in Sleman."},
      rent: rupiah("Rent per month"),
      mealsOutPerDay: {type: "number", minimum: 0, description: "Bought meals per day, 0 to 6."},
      mealPrice: rupiah("Price of one bought meal"),
      market: {type: "string", enum: Object.keys(MarketData.MARKETS), description: "Where the groceries are bought."},
      basket: SharedActions.basketSchema(),
      busTripsPerWeek: {type: "number", minimum: 0, description: "Trans Jogja rides per week."},
      busFare: {type: "string", enum: Object.keys(CostData.BUS), description: "student covers students and certain groups."},
      electricityKwh: {type: "number", minimum: 0, description: "kWh per month, 0 if the rent includes it."},
      electricityTariff: {type: "string", enum: Object.keys(CostData.ELECTRICITY), description: "Connection size in VA."},
      other: rupiah("Everything else per month, such as phone, fuel, health and fun"),
    };
  }

  /**
   * Describe the read that works out a month without touching the page.
   *
   * :return: The action definition.
   */
  static estimateMonth() {
    return {
      name: "estimate_month",
      description: "Work out one person's month from their own numbers. Changes nothing. A field left out counts as 0 and is listed in notCounted, so say what is missing. The meal price defaults to the survey average. Never fill in a rent or habit the person did not give: ask, or offer the published figure and name it.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["area"],
        properties: SharedActions.planFields(),
      },
      execute: SharedActions.estimate,
    };
  }

  /**
   * Price a month from its fields.
   *
   * :param args: The validated plan fields.
   * :return: The month with its comparison, or a refusal.
   */
  static estimate(args) {
    const merged = Budget.merge(Budget.emptyPlan(), args);
    return merged.ok ? {ok: true, month: SharedActions.readable(Budget.price(merged.plan))} : merged;
  }

  /**
   * Turn a priced month into text amounts for a model.
   *
   * :param month: The result of Budget.price().
   * :return: The same month with readable amounts and its sources.
   */
  static readable(month) {
    const comparison = month.comparison;
    return {
      area: month.area,
      lines: month.lines.filter((line) => line.amount).map((line) => (
        {name: line.label, how: line.detail, amount: CostData.rupiah(line.amount)}
      )),
      total: CostData.rupiah(month.total),
      notCounted: month.notCounted,
      comparison: {
        minimumWage2027: CostData.rupiah(comparison.minimumWage2027),
        shareOfMinimumWage: `${comparison.shareOfMinimumWage}%`,
        leftOfMinimumWage: comparison.leftOfMinimumWage >= 0
          ? CostData.rupiah(comparison.leftOfMinimumWage)
          : `short by ${CostData.rupiah(-comparison.leftOfMinimumWage)}`,
        averageStudent2024: CostData.rupiah(comparison.averageStudent2024),
        averagePersonInArea2025: CostData.rupiah(comparison.averagePersonInArea2025),
      },
      basis: "30 days and 52/12 weeks a month.",
    };
  }
}
