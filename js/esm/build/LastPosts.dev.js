var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Root component of the block: latest forum posts with tabs, search, layouts and live updates.
 *
 * Mounted by core/react_autoinit from the markup produced by
 * \block_mylastforummessages\output\main::export_for_react().
 *
 * @module     block_mylastforummessages/LastPosts
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Button } from "@moodlehq/design-system";
import { requireAsync } from "@moodle/lms/core/amd";
import FilterTabs from "@moodle/lms/block_mylastforummessages/components/FilterTabs";
import Toolbar from "@moodle/lms/block_mylastforummessages/components/Toolbar";
import PostList from "@moodle/lms/block_mylastforummessages/components/PostList";
import Placeholder from "@moodle/lms/block_mylastforummessages/components/Placeholder";
import EmptyState from "@moodle/lms/block_mylastforummessages/components/EmptyState";
import { getPosts, markAllRead, setLayoutPreference } from "./repository";
import { appendPage, findNewPosts, listFromPage, listKey, markListRead, mergeFreshPosts, newPostsLabel } from "./common/utils";
const toast = /* @__PURE__ */ __name((message) => {
  requireAsync("core/toast").then((Toast) => Toast.add(message)).catch(() => void 0);
}, "toast");
function LastPosts(props) {
  const { instanceid, filters, layouts, cantrack, initial, refreshinterval, viewallurl, strings } = props;
  const panelId = `mlfm-panel-${useId().replace(/:/g, "")}`;
  const [filter, setFilter] = useState(props.filter);
  const [search, setSearch] = useState("");
  const [layout, setLayout] = useState(props.layout);
  const initialLists = { [listKey(props.filter, "")]: listFromPage(initial) };
  const [lists, setLists] = useState(() => initialLists);
  const [unreadcount, setUnreadcount] = useState(props.unreadcount);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [fresh, setFresh] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const [focusFirst, setFocusFirst] = useState(false);
  const key = listKey(filter, search);
  const list = lists[key];
  const request = useRef(0);
  const panel = useRef(null);
  const current = useRef({ filter, search, lists });
  current.current = { filter, search, lists };
  const display = {
    layout,
    showavatar: initial.showavatar,
    showcourse: initial.showcourse,
    showforum: initial.showforum,
    showreplycount: initial.showreplycount,
    showexcerpt: initial.showexcerpt,
    excerptlines: initial.excerptlines
  };
  const show = useCallback((nextFilter, nextSearch, force = false) => {
    const nextKey = listKey(nextFilter, nextSearch);
    const id = ++request.current;
    setError(false);
    if (!force && current.current.lists[nextKey]) {
      setLoading(false);
      return;
    }
    setLoading(true);
    getPosts({ instanceid, filter: nextFilter, search: nextSearch }).then((page) => {
      setLists((previous) => ({ ...previous, [nextKey]: listFromPage(page) }));
      if (page.unreadcount !== void 0) {
        setUnreadcount(page.unreadcount);
      }
      return page;
    }).catch(() => {
      if (id === request.current) {
        setError(true);
      }
    }).finally(() => {
      if (id === request.current) {
        setLoading(false);
      }
    });
  }, [instanceid]);
  const handleFilter = useCallback((next) => {
    setFilter(next);
    show(next, current.current.search);
  }, [show]);
  const handleSearch = useCallback((next) => {
    if (next === current.current.search) {
      return;
    }
    setSearch(next);
    show(current.current.filter, next);
  }, [show]);
  const handleLayout = useCallback((next) => {
    setLayout(next);
    setLayoutPreference(instanceid, next);
  }, [instanceid]);
  const handleLoadMore = useCallback(() => {
    if (!list) {
      return;
    }
    setLoadingMore(true);
    getPosts({ instanceid, filter, search, page: list.page + 1 }).then((page) => setLists((previous) => ({ ...previous, [key]: appendPage(previous[key], page) }))).catch(() => setError(true)).finally(() => setLoadingMore(false));
  }, [instanceid, filter, search, key, list]);
  const handleMarkAllRead = useCallback(() => {
    const snapshot = { lists: current.current.lists, unreadcount };
    setLists((previous) => Object.fromEntries(Object.entries(previous).map(([name, value]) => [
      name,
      name.startsWith("unread|") ? { ...value, posts: [], hasmore: false } : markListRead(value)
    ])));
    setUnreadcount(0);
    markAllRead(instanceid).then((result) => {
      setUnreadcount(result.unreadcount);
      toast(strings.markedasread);
      return result;
    }).catch(() => {
      setLists(snapshot.lists);
      setUnreadcount(snapshot.unreadcount);
      toast(strings.loaderror);
    });
  }, [instanceid, unreadcount, strings]);
  const handleShowFresh = useCallback(() => {
    if (!fresh) {
      return;
    }
    setLists((previous) => previous[fresh.key] ? { ...previous, [fresh.key]: mergeFreshPosts(previous[fresh.key], fresh.posts) } : previous);
    setFresh(null);
    setFocusFirst(true);
  }, [fresh]);
  useEffect(() => {
    if (focusFirst) {
      panel.current?.querySelector(".mlfm-subject")?.focus();
      setFocusFirst(false);
    }
  }, [focusFirst]);
  useEffect(() => {
    if (refreshinterval <= 0) {
      return void 0;
    }
    const delay = refreshinterval * 1e3;
    let last = Date.now();
    const check = /* @__PURE__ */ __name(() => {
      if (document.hidden) {
        return;
      }
      last = Date.now();
      const { filter: checkedFilter, search: checkedSearch } = current.current;
      const checkedKey = listKey(checkedFilter, checkedSearch);
      getPosts({ instanceid, filter: checkedFilter, search: checkedSearch }).then((page) => {
        if (page.unreadcount !== void 0) {
          setUnreadcount(page.unreadcount);
        }
        const known = current.current.lists[checkedKey];
        const { filter: nowFilter, search: nowSearch } = current.current;
        const count = known && listKey(nowFilter, nowSearch) === checkedKey ? findNewPosts(known, page.posts).length : 0;
        if (count > 0) {
          setFresh({ key: checkedKey, posts: page.posts, count });
          setAnnouncement(newPostsLabel(count, strings.newpostsone, strings.newposts));
        }
        return count;
      }).catch(() => void 0);
    }, "check");
    const timer = setInterval(check, delay);
    const handleVisibility = /* @__PURE__ */ __name(() => {
      if (!document.hidden && Date.now() - last >= delay) {
        check();
      }
    }, "handleVisibility");
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [instanceid, refreshinterval, strings]);
  const hastabs = filters.length > 1;
  let content;
  if (error) {
    content = /* @__PURE__ */ jsxDEV("div", { className: "alert alert-danger d-flex align-items-center justify-content-between gap-2", role: "alert", children: [
      /* @__PURE__ */ jsxDEV("span", { children: strings.loaderror }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
        lineNumber: 253,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(Button, { variant: "outline-danger", size: "sm", label: strings.retry, onClick: () => show(filter, search, true) }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
        lineNumber: 254,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
      lineNumber: 252,
      columnNumber: 13
    }, this);
  } else if (loading || !list) {
    content = /* @__PURE__ */ jsxDEV(Placeholder, { rows: Math.max(1, Math.min(initial.posts.length, 3)), label: strings.loading }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
      lineNumber: 258,
      columnNumber: 19
    }, this);
  } else if (list.posts.length === 0) {
    content = /* @__PURE__ */ jsxDEV(EmptyState, { title: list.emptytitle, message: list.emptymessage }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
      lineNumber: 260,
      columnNumber: 19
    }, this);
  } else {
    content = /* @__PURE__ */ jsxDEV(
      PostList,
      {
        list,
        display,
        strings,
        loadingMore,
        onLoadMore: handleLoadMore
      },
      void 0,
      false,
      {
        fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
        lineNumber: 263,
        columnNumber: 13
      },
      this
    );
  }
  return /* @__PURE__ */ jsxDEV(
    "div",
    {
      className: "block-mylastforummessages",
      "data-region": "mylastforummessages",
      "data-instanceid": instanceid,
      "data-filter": filter,
      "data-layout": layout,
      children: [
        hastabs && /* @__PURE__ */ jsxDEV(
          FilterTabs,
          {
            filters,
            active: filter,
            unreadcount,
            panelId,
            label: strings.filters,
            onChange: handleFilter
          },
          void 0,
          false,
          {
            fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
            lineNumber: 272,
            columnNumber: 17
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Toolbar,
          {
            layout,
            layouts,
            strings,
            onLayoutChange: handleLayout,
            onSearch: handleSearch
          },
          void 0,
          false,
          {
            fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
            lineNumber: 275,
            columnNumber: 13
          },
          this
        ),
        fresh && fresh.key === key && /* @__PURE__ */ jsxDEV("div", { className: "mlfm-fresh", children: /* @__PURE__ */ jsxDEV(
          Button,
          {
            variant: "primary",
            size: "sm",
            label: newPostsLabel(fresh.count, strings.newpostsone, strings.newposts),
            startIcon: /* @__PURE__ */ jsxDEV("i", { className: "icon fa fa-arrow-up fa-fw", "aria-hidden": "true" }, void 0, false, {
              fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
              lineNumber: 283,
              columnNumber: 36
            }, this),
            "data-action": "showfresh",
            onClick: handleShowFresh
          },
          void 0,
          false,
          {
            fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
            lineNumber: 279,
            columnNumber: 21
          },
          this
        ) }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
          lineNumber: 278,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV(
          "div",
          {
            ref: panel,
            id: panelId,
            className: "mlfm-panel",
            role: hastabs ? "tabpanel" : void 0,
            "aria-busy": loading,
            "data-region": "posts",
            children: content
          },
          void 0,
          false,
          {
            fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
            lineNumber: 289,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("div", { className: "visually-hidden", "aria-live": "polite", "aria-atomic": "true", children: announcement }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
          lineNumber: 299,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "mlfm-footer", children: [
          /* @__PURE__ */ jsxDEV("a", { href: viewallurl, children: strings.viewall }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
            lineNumber: 301,
            columnNumber: 17
          }, this),
          cantrack && unreadcount > 0 && /* @__PURE__ */ jsxDEV(
            "button",
            {
              type: "button",
              className: "btn btn-link btn-sm p-0",
              "data-action": "markallread",
              onClick: handleMarkAllRead,
              children: strings.markallread
            },
            void 0,
            false,
            {
              fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
              lineNumber: 303,
              columnNumber: 21
            },
            this
          )
        ] }, void 0, true, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
          lineNumber: 300,
          columnNumber: 13
        }, this)
      ]
    },
    void 0,
    true,
    {
      fileName: "public/blocks/mylastforummessages/js/esm/src/LastPosts.tsx",
      lineNumber: 269,
      columnNumber: 9
    },
    this
  );
}
__name(LastPosts, "LastPosts");
export {
  LastPosts as default
};
//# sourceMappingURL=LastPosts.dev.js.map
