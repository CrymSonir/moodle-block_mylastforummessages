var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Toolbar of the block: search field and layout switcher.
 *
 * @module     block_mylastforummessages/components/Toolbar
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useId, useRef, useState } from "react";
import Pending from "@moodle/lms/core/pending";
const SEARCH_DEBOUNCE_MS = 400;
const PENDING_KEY = "block_mylastforummessages/search";
const LAYOUT_ICONS = {
  list: "fa-list",
  cards: "fa-border-all",
  timeline: "fa-timeline"
};
function Toolbar({ layout, layouts, strings, onLayoutChange, onSearch }) {
  const inputId = `mlfm-search-${useId().replace(/:/g, "")}`;
  const [value, setValue] = useState("");
  const timer = useRef(null);
  const input = useRef(null);
  const cancel = /* @__PURE__ */ __name(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
      Pending.complete(PENDING_KEY);
    }
  }, "cancel");
  useEffect(() => cancel, []);
  const submit = /* @__PURE__ */ __name((next, delay) => {
    cancel();
    Pending.pending(PENDING_KEY);
    timer.current = setTimeout(() => {
      timer.current = null;
      onSearch(next.trim());
      Pending.complete(PENDING_KEY);
    }, delay);
  }, "submit");
  const clear = /* @__PURE__ */ __name(() => {
    setValue("");
    submit("", 0);
    input.current?.focus();
  }, "clear");
  return /* @__PURE__ */ jsxDEV("div", { className: "mlfm-toolbar", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mlfm-search", role: "search", children: [
      /* @__PURE__ */ jsxDEV("label", { htmlFor: inputId, className: "visually-hidden", children: strings.search }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
        lineNumber: 87,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("i", { className: "icon fa fa-magnifying-glass fa-fw mlfm-search-icon", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
        lineNumber: 88,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(
        "input",
        {
          ref: input,
          id: inputId,
          type: "search",
          className: "form-control form-control-sm",
          placeholder: strings.searchplaceholder,
          value,
          maxLength: 100,
          autoComplete: "off",
          "data-action": "search",
          onChange: (event) => {
            setValue(event.target.value);
            submit(event.target.value, SEARCH_DEBOUNCE_MS);
          },
          onKeyDown: (event) => {
            if (event.key === "Escape" && value !== "") {
              event.preventDefault();
              clear();
            } else if (event.key === "Enter") {
              event.preventDefault();
              submit(value, 0);
            }
          }
        },
        void 0,
        false,
        {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
          lineNumber: 89,
          columnNumber: 17
        },
        this
      ),
      value !== "" && /* @__PURE__ */ jsxDEV(
        "button",
        {
          type: "button",
          className: "btn btn-link btn-sm mlfm-search-clear",
          onClick: clear,
          title: strings.clearsearch,
          children: [
            /* @__PURE__ */ jsxDEV("i", { className: "icon fa fa-xmark fa-fw", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
              lineNumber: 116,
              columnNumber: 25
            }, this),
            /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: strings.clearsearch }, void 0, false, {
              fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
              lineNumber: 117,
              columnNumber: 25
            }, this)
          ]
        },
        void 0,
        true,
        {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
          lineNumber: 114,
          columnNumber: 21
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
      lineNumber: 86,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "btn-group btn-group-sm mlfm-layouts", role: "group", "aria-label": strings.changelayout, children: layouts.map(({ layout: name, label }) => /* @__PURE__ */ jsxDEV(
      "button",
      {
        type: "button",
        className: `btn btn-outline-secondary${name === layout ? " active" : ""}`,
        "aria-pressed": name === layout,
        title: label,
        "data-layout": name,
        onClick: () => onLayoutChange(name),
        children: [
          /* @__PURE__ */ jsxDEV("i", { className: `icon fa ${LAYOUT_ICONS[name]} fa-fw m-0`, "aria-hidden": "true" }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
            lineNumber: 132,
            columnNumber: 25
          }, this),
          /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: label }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
            lineNumber: 133,
            columnNumber: 25
          }, this)
        ]
      },
      name,
      true,
      {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
        lineNumber: 123,
        columnNumber: 21
      },
      this
    )) }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
      lineNumber: 121,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/Toolbar.tsx",
    lineNumber: 85,
    columnNumber: 9
  }, this);
}
__name(Toolbar, "Toolbar");
export {
  SEARCH_DEBOUNCE_MS,
  Toolbar as default
};
//# sourceMappingURL=Toolbar.dev.js.map
