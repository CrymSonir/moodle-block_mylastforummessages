var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * List of posts with its "Show more" button.
 *
 * @module     block_mylastforummessages/components/PostList
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Button } from "@moodlehq/design-system";
import PostItem from "@moodle/lms/block_mylastforummessages/components/PostItem";
function PostList({ list, display, strings, loadingMore, onLoadMore }) {
  const style = { "--mlfm-lines": display.excerptlines };
  return /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("ul", { className: `mlfm-items mlfm-layout-${display.layout}`, "data-region": "items", style, children: list.posts.map((post) => /* @__PURE__ */ jsxDEV(PostItem, { post, display, strings }, post.id, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostList.tsx",
      lineNumber: 46,
      columnNumber: 43
    }, this)) }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostList.tsx",
      lineNumber: 45,
      columnNumber: 13
    }, this),
    list.hasmore && /* @__PURE__ */ jsxDEV("div", { className: "mlfm-more", "data-region": "loadmore", children: /* @__PURE__ */ jsxDEV(
      Button,
      {
        variant: "secondary",
        size: "sm",
        label: loadingMore ? strings.loading : strings.loadmore,
        disabled: loadingMore,
        "aria-busy": loadingMore,
        "data-action": "loadmore",
        onClick: onLoadMore
      },
      void 0,
      false,
      {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostList.tsx",
        lineNumber: 50,
        columnNumber: 21
      },
      this
    ) }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostList.tsx",
      lineNumber: 49,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostList.tsx",
    lineNumber: 44,
    columnNumber: 9
  }, this);
}
__name(PostList, "PostList");
export {
  PostList as default
};
//# sourceMappingURL=PostList.dev.js.map
