// The reads that every other site's agents may call, through bridge/action-bridge.html.
// They return published figures or work out numbers the caller sends. The visitor's own
// planner is not here: it stays on this site's page.
import { SharedActions } from "../js/shared-actions.js";

/**
 * Shares the public reads with every site.
 */
class BridgeActions {
  /**
   * Register the shared reads.
   *
   * :param actions: The runtime's registry with a register(definition) method.
   */
  static registerActions(actions) {
    for (const definition of SharedActions.all()) {
      actions.register({...definition, availability: "bridge", callerOrigins: ["*"]});
    }
  }
}

export const registerActions = BridgeActions.registerActions;
