# Sebulan di Jogja

What does a month in Yogyakarta, Indonesia cost? *Sebulan* means one month.

This is an open agentic website. A visitor puts in rent, meals, groceries and bus rides,
and a receipt adds up the month. An assistant in the page answers questions from the same
figures, in English or Indonesian, and other sites' agents can ask it too. Every figure
has a public source and a date.

- Site: https://imamjauhar.github.io/sebulan-di-jogja/
- Network URL for other agents: https://imamjauhar.github.io/sebulan-di-jogja/sebulan_di_jogja

It uses plain HTML, CSS and JavaScript modules, with no build step for the page and no
server. It follows the
[Worldwide Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md),
Profile 0.3.

## Who it is for

Students, workers and newcomers who ask "is my money enough?" before they move. The usual
answers online are one round number with no source. Here each number names its page and
date, and what the site does not know it says.

## Try it

1. The planner starts at the average student's month from the 2024 survey. Change any
   number, or press **Clear all**.
2. Under **Two markets, one day**, search a food in English or Indonesian and press
   **Add**. It goes into your groceries.
3. The receipt compares your month with the average student, the average person in your
   area and the 2027 minimum wage there.
4. Under **Ask Sebulan**, open **⚙ AI model settings**, connect a provider and ask, for
   example, "Compare 5 kg of rice, 2 kg of eggs and 1 liter of oil at both markets."

The planner and tables work without an AI key. When you are done with the assistant, use
**Delete setup** in its settings and close the tab.

## The agents

| Agent | Job | What it can call |
| --- | --- | --- |
| `sebulan_guide` | Talks with the visitor and answers from the data | `get_cost_facts`, `find_market_prices`, `price_basket`, `estimate_month`, `get_plan`, `planner_keeper` and the partner shop |
| `planner_keeper` | Changes the planner, and nothing else | `get_plan`, `find_market_prices`, `set_plan` |

- The sums are done by `js/budget.js`, not by the model.
- `set_plan` opens a dialog with the old and the new total before anything changes, and
  Undo on the page brings the old numbers back. The runtime calls this effect
  "irreversible", because that is the one that asks first.
- The site refuses numbers it cannot use, such as a rent above Rp20,000,000, with a reason
  the assistant passes on.

## Other sites can call it

`bridge/bridge-actions.js` shares the four reads (`get_cost_facts`, `find_market_prices`,
`price_basket`, `estimate_month`) with every site. They return published figures or work
out numbers the caller sends. The visitor's own planner is never shared.

## The partner

When a visitor asks what a shop charges right now, the assistant can ask the shop
assistant of [Rumah Arny](https://kasirku.trade/toko/rumah-arny), an Indonesian shop on
Kasirku with its own agent, at the network URL
`https://kasirku.trade/toko/rumah-arny/shop_assistant`. The browser first shows a card
with the shop's address and the request. The assistant is told to send product names only.
**Always allow** skips the card for that shop until the page is reloaded. The shop's
network then runs in the visitor's browser, on the visitor's key.

## Privacy

The planner sends nothing anywhere and saves nothing: a reload clears it. The assistant
sends the visitor's messages, and the figures and planner values it reads, to the AI
provider the visitor picks. The key stays in the visitor's browser and goes only to that
provider.

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `styles.css`, `fonts/` | The page |
| `js/cost-data.js`, `js/market-data.js` | The figures and their sources. See [DATA.md](DATA.md) |
| `js/budget.js` | Checks and prices a plan |
| `js/app.js` | The planner, tables and Undo |
| `js/shared-actions.js` | The reads for this page's agents and for other sites |
| `site-actions.js`, `bridge/bridge-actions.js` | Register the actions here and for other sites |
| `sebulan_di_jogja.hocon` | The agent network's source |
| `sebulan_di_jogja.network.json`, `agent-manifest.json`, `links.json` | The published network |
| `site.js` | Starts the assistant and its dialog |
| `runtime/` | The browser runtime, copied unchanged from the agentify-website skill (Apache 2.0) |
| `tests/` | Tests for the sums, the data and the network |

## Run and test

With Node.js 22 or newer and a copy of
[agentic-web](https://github.com/cognizant-ai-labs/agentic-web) next to this folder:

```shell
node ../agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8080
node --test "tests/*.test.mjs"
node ../agentic-web/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
```

After a change to the `.hocon` file or the manifest, build the network again:

```shell
node ../agentic-web/skills/agentify-website/scripts/build_network.mjs sebulan_di_jogja.hocon --manifest agent-manifest.json
```

## Limits

- Food prices are one day's, from two city markets. Rents cover UGM's dormitories and the
  survey's average, not single rooms by street.
- The student survey is from 2024 and the spending figures from 2025. Prices have moved
  since.
- The site has no live connection to its sources. DATA.md says how to update it.

## Credits

Made by Imam Jauhar Muchlish with Claude, from the agentify-website skill of the agentic-web
project. Code: MIT, see [LICENSE](LICENSE). `runtime/` is Apache 2.0, see
[runtime/LICENSE.txt](runtime/LICENSE.txt). Fonts: Bricolage Grotesque and Spline Sans Mono,
SIL Open Font License, see `fonts/`.
