// The actions this page's assistant can call. agent-manifest.json loads this module, and
// the model sees each action as website_<name>.
import { App } from "./js/app.js";
import { SharedActions } from "./js/shared-actions.js";

/**
 * Registers the public reads, and the two actions that need the visitor's own page.
 */
class SiteActions {
  /**
   * Register every action with the runtime.
   *
   * :param actions: The runtime's registry with a register(definition) method.
   */
  static registerActions(actions) {
    for (const definition of SharedActions.all()) {
      actions.register(definition);
    }
    actions.register(SiteActions.getPlanAction());
    actions.register(SiteActions.setPlanAction());
  }

  /**
   * Describe the read of the visitor's planner.
   *
   * :return: The action definition.
   */
  static getPlanAction() {
    return {
      name: "get_plan",
      description: "Read the visitor's own planner on this page: every field and the month it adds up to. Call it when they ask about their plan or total, and again in each turn that needs it, because they can change the page.",
      effect: "read",
      inputSchema: {type: "object", properties: {}, additionalProperties: false},
      execute: SiteActions.getPlan,
    };
  }

  /**
   * Read the planner.
   *
   * :return: The plan's fields and its month.
   */
  static getPlan() {
    const {plan, month} = App.page.getPlan();
    return {plan, month: SharedActions.readable(month)};
  }

  /**
   * Describe the change of the visitor's planner. It can be undone on the page, but the
   * spec (section 3.1) wants a visitor to see a write before it runs, and only this
   * effect opens the dialog.
   *
   * :return: The action definition.
   */
  static setPlanAction() {
    return {
      name: "set_plan",
      description: "Fill in the visitor's planner on this page. Call it only when they ask you to put numbers in the planner. Send only the fields to change: the rest stay. basket replaces the whole list. The browser shows them the new total and asks first. They can press Undo afterwards.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: SharedActions.planFields(),
      },
      execute: SiteActions.setPlan,
    };
  }

  /**
   * Change the planner through the page's own method.
   *
   * :param args: The validated fields the visitor agreed to.
   * :return: The new plan and month, or a refusal.
   */
  static setPlan(args) {
    const result = App.page.setPlan(args);
    return result.ok ? {ok: true, plan: result.plan, month: SharedActions.readable(result.month)} : result;
  }
}

export const registerActions = SiteActions.registerActions;
