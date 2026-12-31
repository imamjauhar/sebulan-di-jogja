// The page: draws the planner and tables, and keeps the visitor's plan. The buttons, the
// form and the assistant all change the plan through the same methods of App.page.
import { Budget } from "./budget.js";
import { CostData } from "./cost-data.js";
import { MarketData } from "./market-data.js";

/**
 * The planner page and its one plan.
 */
export class App {
  /**
   * The page object, made once when this module loads.
   */
  static page = null;

  static NUMBER_FIELDS = Object.keys(Budget.LIMITS);
  static CHOICE_FIELDS = {area: "area", market: "market-choice", busFare: "busFare", electricityTariff: "electricityTariff"};
  static FIRST_FOODS = 12;
  static MOST_UNDO = 30;

  constructor() {
    this.plan = Budget.surveyPlan();
    this.history = [];
    this.typing = "";
    this.query = "";
    this.showAll = false;
    this.fillChoices();
    this.drawWages();
    this.drawSpending();
    this.drawSources();
    this.drawMarket();
    this.draw();
    this.listen();
  }

  /**
   * Shorthand for an element by id.
   *
   * :param id: The element's id.
   * :return: The element.
   */
  static el(id) {
    return document.getElementById(id);
  }

  /**
   * Make an element with a class and text.
   *
   * :param tag: The tag name.
   * :param text: Its text.
   * :param className: Its class, if any.
   * :return: The element.
   */
  static make(tag, text = "", className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) {
      node.className = className;
    }
    return node;
  }

  /**
   * Read the plan with its price, as plain data.
   *
   * :return: A copy of the plan and its priced month.
   */
  getPlan() {
    return {
      plan: {...this.plan, basket: this.plan.basket.map((entry) => ({...entry}))},
      month: Budget.price(this.plan),
      canUndo: this.history.length > 0,
    };
  }

  /**
   * Check a change without making it, so a dialog can show what it would do.
   *
   * :param changes: Plan fields to replace.
   * :return: {ok: true, before, after} with both totals and the changed lines, or the
   *   refusal.
   */
  checkPlan(changes) {
    const merged = Budget.merge(this.plan, changes);
    if (!merged.ok) {
      return merged;
    }
    const before = Budget.price(this.plan);
    const after = Budget.price(merged.plan);
    const changed = after.lines.filter((line, index) => (
      line.amount !== before.lines[index].amount || line.detail !== before.lines[index].detail
    ));
    return {ok: true, before: before.total, after: after.total, area: after.area, changed};
  }

  /**
   * Change the plan and redraw it. A refused change leaves everything as it was.
   *
   * :param changes: Plan fields to replace.
   * :param typing: The form field being typed in, if any.
   * :return: {ok: true, plan, month} or the refusal.
   */
  setPlan(changes, typing = "") {
    const merged = Budget.merge(this.plan, changes);
    if (!merged.ok) {
      return merged;
    }
    this.replace(merged.plan, typing);
    return {ok: true, ...this.getPlan()};
  }

  /**
   * Swap in a checked plan, remembering the old one for Undo. The digits typed into one
   * field count as one change.
   *
   * :param plan: The new plan.
   * :param typing: The form field being typed in, if any.
   */
  replace(plan, typing = "") {
    if (JSON.stringify(plan) !== JSON.stringify(this.plan)) {
      if (!typing || typing !== this.typing) {
        this.history.push(this.plan);
        this.history.splice(0, this.history.length - App.MOST_UNDO);
      }
      this.typing = typing;
      this.plan = plan;
    }
    App.el("planner-error").textContent = "";
    this.draw();
  }

  /**
   * Go back to the plan before the last change.
   */
  undo() {
    const last = this.history.pop();
    if (last) {
      this.typing = "";
      this.plan = last;
      App.el("planner-error").textContent = "";
      this.draw();
    }
  }

  /**
   * Fill the drop-down lists from the data.
   */
  fillChoices() {
    const fill = (id, entries) => {
      for (const [value, text] of entries) {
        const option = App.make("option", text);
        option.value = value;
        App.el(id).append(option);
      }
    };
    fill("area", CostData.AREAS.map((area) => [area.id, area.name]));
    fill("market-choice", Object.entries(MarketData.MARKETS));
    fill("busFare", Object.entries(CostData.BUS).map(([id, bus]) => [id, `${bus.name}, ${CostData.rupiah(bus.fare)}`]));
    fill("electricityTariff", Object.entries(CostData.ELECTRICITY).map(([id, tariff]) => [id, `${tariff.name}, Rp${tariff.perKwh.toLocaleString("en-US")}`]));
    fill("dorm", CostData.DORMS.map((dorm) => [String(dorm.from), `${dorm.name}, ${dorm.residents}, from ${CostData.rupiah(dorm.from)}`]));
    const meal = CostData.SURVEY.meal;
    App.el("meal-hint").textContent = `Students paid ${CostData.rupiah(meal.average)} per meal on average in 2024, from ${CostData.rupiah(meal.lowest)} to ${CostData.rupiah(meal.highest)}.`;
    App.el("network-url").textContent = new URL("../sebulan_di_jogja", import.meta.url).href;
  }

  /**
   * Draw everything that depends on the plan.
   */
  draw() {
    const month = Budget.price(this.plan);
    for (const field of App.NUMBER_FIELDS) {
      const input = App.el(field);
      // Leave the field being typed in alone, so "1." is not rewritten to "1".
      if (input !== document.activeElement || input.valueAsNumber !== this.plan[field]) {
        input.value = this.plan[field];
      }
      input.removeAttribute("aria-invalid");
    }
    for (const [field, id] of Object.entries(App.CHOICE_FIELDS)) {
      App.el(id).value = this.plan[field];
    }
    App.el("undo").disabled = this.history.length === 0;
    this.drawBasket();
    this.drawReceipt(month);
    this.drawComparison(month);
  }

  /**
   * Draw the visitor's groceries, each with its amount and a remove button.
   */
  drawBasket() {
    const priced = Budget.priceBasket(this.plan.basket);
    const rows = priced.lines.map((line) => {
      const row = App.make("li");
      const label = App.make("label", line.name);
      const amount = App.make("input");
      amount.type = "number";
      amount.min = "0.1";
      amount.step = "0.5";
      amount.value = line.amount;
      amount.dataset.item = line.item;
      label.append(amount, App.make("span", line.unit));
      const remove = App.make("button", "Remove", "quiet");
      remove.type = "button";
      remove.dataset.remove = line.item;
      remove.setAttribute("aria-label", `Remove ${line.name}`);
      row.append(label, App.make("b", CostData.rupiah(line.costs[this.plan.market])), remove);
      return row;
    });
    if (!rows.length) {
      const empty = App.make("li", "", "empty");
      const link = App.make("a", "Add foods from the market prices");
      link.href = "#market";
      empty.append(link);
      rows.push(empty);
    }
    App.el("basket").replaceChildren(...rows);
  }

  /**
   * Draw the receipt.
   *
   * :param month: The priced month.
   */
  drawReceipt(month) {
    const rows = [];
    for (const line of month.lines) {
      const name = App.make("dt", line.label);
      if (line.amount && line.detail) {
        name.append(App.make("small", line.detail));
      }
      const row = App.make("div", "", line.amount ? "" : "zero");
      row.append(name, App.make("dd", CostData.rupiah(line.amount)));
      rows.push(row);
    }
    App.el("receipt-lines").replaceChildren(...rows);
    App.el("receipt-area").textContent = month.area;
    App.el("total").textContent = CostData.rupiah(month.total);
    App.el("total-bar").textContent = CostData.rupiah(month.total);
    const left = month.comparison.leftOfMinimumWage;
    App.el("receipt-wage").textContent = left >= 0
      ? `${month.comparison.shareOfMinimumWage}% of the 2027 minimum wage in ${month.area}. ${CostData.rupiah(left)} would be left.`
      : `${month.comparison.shareOfMinimumWage}% of the 2027 minimum wage in ${month.area}, ${CostData.rupiah(-left)} more than it pays.`;
  }

  /**
   * Draw the visitor's month next to three published months.
   *
   * :param month: The priced month.
   */
  drawComparison(month) {
    const comparison = month.comparison;
    const bars = [
      ["Your month", month.total, "yours"],
      ["Average student, 2024 survey", comparison.averageStudent2024, ""],
      [`Average person in ${month.area}, 2025`, comparison.averagePersonInArea2025, ""],
      [`Minimum wage in ${month.area}, 2027`, comparison.minimumWage2027, "wage"],
    ];
    const longest = Math.max(...bars.map((bar) => bar[1]));
    App.el("compare-bars").replaceChildren(...bars.map(([label, amount, kind]) => App.bar(label, amount, longest, kind)));
  }

  /**
   * Make one labelled bar.
   *
   * :param label: What it shows.
   * :param amount: Its amount in rupiah.
   * :param longest: The amount of a full bar.
   * :param kind: Its class, if any.
   * :return: A list item.
   */
  static bar(label, amount, longest, kind) {
    const row = App.make("li", "", kind);
    const fill = App.make("i");
    fill.style.setProperty("--size", `${(100 * amount) / longest}%`);
    row.append(App.make("span", label), App.make("b", CostData.rupiah(amount)), fill);
    return row;
  }

  /**
   * Draw the market table for the current search.
   */
  drawMarket() {
    const found = MarketData.search(this.query);
    const all = this.showAll || this.query.trim() !== "";
    const shown = all ? found : found.slice(0, App.FIRST_FOODS);
    const rows = shown.map((food) => {
      const row = App.make("tr");
      const name = App.make("th", food.english);
      name.scope = "row";
      const local = App.make("small", food.indonesian);
      local.lang = "id";
      // The unit column does not fit on a phone, so the unit goes under the name there.
      name.append(local, App.make("small", `per ${food.unit}`, "phone-note"));
      const cells = Object.keys(MarketData.MARKETS).map((market) => {
        const price = food.prices[market];
        const lowest = price < Math.max(...Object.values(food.prices));
        return App.make("td", CostData.rupiah(price), lowest ? "num low" : "num");
      });
      const add = App.make("button", "Add", "quiet");
      add.type = "button";
      add.dataset.add = food.id;
      add.setAttribute("aria-label", `Add 1 ${food.unit} of ${food.english} to your groceries`);
      const last = App.make("td");
      last.append(add);
      row.append(name, App.make("td", food.unit), ...cells, last);
      return row;
    });
    if (!rows.length) {
      const row = App.make("tr");
      const cell = App.make("td", "The city's list has no food with that name.");
      cell.colSpan = 5;
      row.append(cell);
      rows.push(row);
    }
    document.querySelector("#market-table tbody").replaceChildren(...rows);
    App.el("show-all").hidden = all;
  }

  /**
   * Draw the wage table.
   */
  drawWages() {
    const rows = CostData.AREAS.map((area) => {
      const row = App.make("tr");
      const name = App.make("th", area.name);
      name.scope = "row";
      const rise = `${((area.wage2027 / area.wage2026 - 1) * 100).toFixed(2)}%`;
      // On a phone two columns are hidden, and this line under the name says the same.
      name.append(App.make("small", `Up ${rise} from ${CostData.rupiah(area.wage2026)} in 2026`, "phone-note"));
      row.append(name, ...[area.wage2026, area.wage2027].map((wage) => App.make("td", CostData.rupiah(wage), "num")),
        App.make("td", rise, "num"), App.make("td", CostData.rupiah(area.food + area.nonFood), "num"));
      return row;
    });
    document.querySelector("#wages-table tbody").replaceChildren(...rows);
  }

  /**
   * Draw spending by kind of goods, urban next to rural, largest first.
   */
  drawSpending() {
    const groups = [...CostData.GROUPS].sort((one, two) => two.urban - one.urban);
    const longest = groups[0].urban;
    App.el("spending-bars").replaceChildren(...groups.map((group) => {
      const row = App.make("li");
      row.append(App.make("span", group.name));
      for (const place of ["urban", "rural"]) {
        const bar = App.make("i", "", place);
        bar.style.setProperty("--size", `${(100 * group[place]) / longest}%`);
        const amount = App.make("b", CostData.rupiah(group[place]));
        amount.prepend(App.make("span", place === "urban" ? "Urban " : "Rural ", "sr"));
        row.append(bar, amount);
      }
      return row;
    }));
  }

  /**
   * Draw the list of sources.
   */
  drawSources() {
    App.el("source-list").replaceChildren(...Object.values(CostData.SOURCES).map((source) => {
      const row = App.make("li");
      const link = App.make("a", source.name);
      link.href = source.url;
      const facts = [source.period, source.published && `published ${source.published}`].filter(Boolean).join(", ");
      row.append(link, App.make("small", `${facts}. ${source.note || ""}`.trim()));
      return row;
    }));
  }

  /**
   * Connect the page's own controls to the same methods the assistant calls.
   */
  listen() {
    const planner = App.el("planner");
    planner.addEventListener("submit", (event) => event.preventDefault());
    planner.addEventListener("input", (event) => this.readField(event.target));
    planner.addEventListener("focusin", (event) => {
      if (event.target.dataset.item !== this.typing && event.target.name !== this.typing) {
        this.typing = "";
      }
    });
    planner.addEventListener("click", (event) => {
      const item = event.target.dataset?.remove;
      if (item) {
        this.setPlan({basket: this.plan.basket.filter((entry) => entry.item !== item)});
        App.el("market-choice").focus();
      }
    });
    App.el("start-survey").addEventListener("click", () => this.replace(Budget.surveyPlan()));
    App.el("clear").addEventListener("click", () => this.replace({...Budget.emptyPlan(), area: this.plan.area}));
    App.el("undo").addEventListener("click", () => this.undo());
    App.el("food-search").addEventListener("input", (event) => {
      this.query = event.target.value;
      this.drawMarket();
    });
    App.el("show-all").addEventListener("click", () => {
      this.showAll = true;
      this.drawMarket();
    });
    App.el("market-table").addEventListener("click", (event) => this.addFood(event.target));
  }

  /**
   * Take one changed field of the form into the plan, or show why it was refused.
   *
   * :param input: The field that changed.
   */
  readField(input) {
    let changes = null;
    if (input.id === "dorm") {
      changes = input.value ? {rent: Number(input.value)} : null;
      input.value = "";
    } else if (input.dataset.item) {
      const amount = input.valueAsNumber;
      // An emptied amount waits for the next digit instead of showing an error.
      changes = Number.isNaN(amount) ? null : {
        basket: this.plan.basket.map((entry) => (entry.item === input.dataset.item ? {...entry, amount} : entry)),
      };
    } else if (App.NUMBER_FIELDS.includes(input.name)) {
      changes = {[input.name]: input.value === "" ? 0 : input.valueAsNumber};
    } else if (input.name in App.CHOICE_FIELDS) {
      changes = {[input.name]: input.value};
    }
    if (!changes) {
      return;
    }
    const item = input.dataset.item;
    const result = this.setPlan(changes, item || (input.type === "number" ? input.name : ""));
    if (!result.ok) {
      input.setAttribute("aria-invalid", "true");
      App.el("planner-error").textContent = result.reason;
    } else if (item) {
      // The list was drawn again, so put the cursor back in the same food.
      document.querySelector(`#basket input[data-item="${item}"]`)?.focus();
    }
  }

  /**
   * Add one unit of a food from the market table.
   *
   * :param button: What was clicked in the table.
   */
  addFood(button) {
    const item = button.dataset?.add;
    if (!item) {
      return;
    }
    const result = this.setPlan({basket: [...this.plan.basket, {item, amount: 1}]});
    if (result.ok) {
      const entry = result.plan.basket.find((one) => one.item === item);
      button.textContent = `Added, ${entry.amount} ${MarketData.item(item).unit}`;
    } else {
      button.textContent = "Basket is full";
    }
  }
}

if (typeof document !== "undefined") {
  App.page = new App();
}
