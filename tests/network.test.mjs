// Checks that the published network, the manifest and the shared actions agree, with the
// runtime's own registry. Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { registerActions } from "../bridge/bridge-actions.js";
import { SharedActions } from "../js/shared-actions.js";
import { ActionRegistry } from "../runtime/actions.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";

const readJson = async (name) => JSON.parse(await readFile(new URL(`../${name}`, import.meta.url), "utf8"));
const manifest = await readJson("agent-manifest.json");
const config = await readJson("sebulan_di_jogja.network.json");
const SCOPE = {base: "https://sebulan.example", network: "sebulan_di_jogja"};

/**
 * Register the bridge's actions as the runtime would.
 *
 * :return: The actions by name.
 */
const bridgeCatalog = () => {
  const registry = new ActionRegistry();
  registerActions({register: registry.register.bind(registry, SCOPE)});
  return {registry, entries: new Map(registry.catalog(SCOPE).map((entry) => [entry.name, entry]))};
};

/**
 * Run a shared read through the runtime and return its result.
 *
 * :param name: The action's name.
 * :param args: Its arguments.
 * :return: A promise of the result.
 */
const run = async (name, args) => {
  const {registry, entries} = bridgeCatalog();
  const plan = registry.prepare({kind: "action", action: entries.get(name).ref, arguments: args});
  // The registry always asks its caller. Approve only because this action is a read.
  assert.equal(entries.get(name).effect, "read");
  const [receipt] = await registry.execute(plan, Boolean, "test");
  assert.equal(receipt.status, "succeeded");
  return receipt.result;
};

test("the network is valid and starts at the front agent", () => {
  const network = new AgentNetwork(config, "sebulan_di_jogja");
  validateNetwork(network);
  assert.equal(network.findFrontMan(), manifest.networks[0].front_man);
});

test("each action has an agent, and only planner_keeper can change the planner", () => {
  const agents = config.tools.filter((tool) => tool.instructions);
  for (const action of manifest.actions.agentTools) {
    assert.ok(agents.some((agent) => agent.tools.includes(`website_${action}`)), action);
  }
  const writers = agents.filter((agent) => agent.tools.includes("website_set_plan")).map((agent) => agent.name);
  assert.deepEqual(writers, ["planner_keeper"]);
});

test("the one partner is allowed by origin and labelled", () => {
  const partners = config.tools.flatMap((tool) => tool.tools || []).filter((tool) => tool.startsWith("https://"));
  assert.deepEqual(partners.map((url) => new URL(url).origin), manifest.allowed_peers);
  assert.ok(partners.every((url) => config.link_labels[url]));
});

test("other sites get the four public reads and never the visitor's planner", () => {
  const {entries} = bridgeCatalog();
  assert.deepEqual([...entries.keys()].sort(), ["estimate_month", "find_market_prices", "get_cost_facts", "price_basket"]);
  for (const entry of entries.values()) {
    assert.equal(entry.effect, "read");
  }
});

test("every topic answers with a source and a link", async () => {
  for (const topic of SharedActions.TOPICS) {
    const facts = await run("get_cost_facts", {topic});
    assert.ok(facts.sources.length > 0, topic);
    assert.ok(facts.sources.every((source) => source.url.startsWith("https://")), topic);
  }
});

test("the basket names the cheaper market", async () => {
  const basket = [{item: "rice-c4", amount: 5}, {item: "eggs", amount: 2}, {item: "oil-minyakita", amount: 1}];
  const priced = await run("price_basket", {basket});
  // Beringharjo 67,500 + 58,000 + 15,700. Prawirotaman 76,500 + 56,000 + 15,700.
  assert.deepEqual(priced.totals, {beringharjo: "Rp141,200", prawirotaman: "Rp148,200"});
  assert.equal(priced.cheaper, "Pasar Beringharjo, by Rp7,000");
  assert.equal((await run("price_basket", {basket: []})).ok, false);
});

test("an estimate says what it left out", async () => {
  const {month} = await run("estimate_month", {area: "bantul", rent: 600000, mealsOutPerDay: 2, mealPrice: 15000});
  assert.equal(month.total, "Rp1,500,000");
  assert.equal(month.comparison.leftOfMinimumWage, "Rp1,227,000");
  assert.deepEqual(month.notCounted, ["Groceries", "Trans Jogja", "Electricity", "Everything else"]);
  assert.equal((await run("estimate_month", {area: "bantul", rent: 99000000})).ok, false);
});

test("arguments outside the schema never run", () => {
  const {registry, entries} = bridgeCatalog();
  const prepare = (name, args) => () => registry.prepare({kind: "action", action: entries.get(name).ref, arguments: args});
  assert.throws(prepare("get_cost_facts", {topic: "secrets"}));
  assert.throws(prepare("estimate_month", {area: "sleman", salary: 1}));
});
