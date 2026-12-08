var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Filter tabs (All, Unread, Announcements, My discussions) with keyboard navigation.
 *
 * @module     block_mylastforummessages/components/FilterTabs
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useRef } from "react";
import { Badge } from "@moodlehq/design-system";
function FilterTabs({ filters, active, unreadcount, panelId, label, onChange }) {
  const tabs = useRef([]);
  const handleKeyDown = /* @__PURE__ */ __name((event, index) => {
    const last = filters.length - 1;
    const targets = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last
    };
    if (!(event.key in targets)) {
      return;
    }
    event.preventDefault();
    const target = targets[event.key];
    tabs.current[target]?.focus();
    onChange(filters[target].filter);
  }, "handleKeyDown");
  return /* @__PURE__ */ jsxDEV("ul", { className: "nav nav-tabs mlfm-tabs", role: "tablist", "aria-label": label, children: filters.map(({ filter, label: tablabel }, index) => {
    const selected = filter === active;
    return /* @__PURE__ */ jsxDEV("li", { className: "nav-item", role: "presentation", children: /* @__PURE__ */ jsxDEV(
      "button",
      {
        ref: (element) => {
          tabs.current[index] = element;
        },
        type: "button",
        role: "tab",
        className: `nav-link${selected ? " active" : ""}`,
        "aria-selected": selected,
        "aria-controls": panelId,
        tabIndex: selected ? 0 : -1,
        "data-filter": filter,
        onClick: () => onChange(filter),
        onKeyDown: (event) => handleKeyDown(event, index),
        children: [
          tablabel,
          filter === "unread" && unreadcount > 0 && /* @__PURE__ */ jsxDEV(
            Badge,
            {
              label: String(unreadcount),
              variant: "primary",
              pill: true,
              className: "mlfm-count ms-1",
              "data-region": "unreadcount"
            },
            void 0,
            false,
            {
              fileName: "public/blocks/mylastforummessages/js/esm/src/components/FilterTabs.tsx",
              lineNumber: 83,
              columnNumber: 33
            },
            this
          )
        ]
      },
      void 0,
      true,
      {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/FilterTabs.tsx",
        lineNumber: 67,
        columnNumber: 25
      },
      this
    ) }, filter, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/FilterTabs.tsx",
      lineNumber: 66,
      columnNumber: 21
    }, this);
  }) }, void 0, false, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/FilterTabs.tsx",
    lineNumber: 62,
    columnNumber: 9
  }, this);
}
__name(FilterTabs, "FilterTabs");
export {
  FilterTabs as default
};
//# sourceMappingURL=FilterTabs.dev.js.map
