var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Data-access layer of the block: every AJAX call lives here.
 *
 * @module     block_mylastforummessages/repository
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { fetchOne } from "@moodle/lms/core/ajax";
const getPosts = /* @__PURE__ */ __name((args) => fetchOne({
  methodname: "block_mylastforummessages_get_posts",
  args: {
    instanceid: args.instanceid,
    filter: args.filter,
    page: args.page ?? 0,
    layout: args.layout ?? "",
    search: args.search ?? ""
  }
}), "getPosts");
const markAllRead = /* @__PURE__ */ __name((instanceid) => fetchOne({
  methodname: "block_mylastforummessages_mark_all_read",
  args: { instanceid }
}), "markAllRead");
const setLayoutPreference = /* @__PURE__ */ __name((instanceid, layout) => {
  fetchOne({
    methodname: "core_user_set_user_preferences",
    args: { preferences: [{ name: `block_mylastforummessages_layout_${instanceid}`, value: layout, userid: 0 }] }
  }).catch(() => void 0);
}, "setLayoutPreference");
export {
  getPosts,
  markAllRead,
  setLayoutPreference
};
//# sourceMappingURL=repository.dev.js.map
