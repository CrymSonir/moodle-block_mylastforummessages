var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * A post, displayed in the list, cards or timeline layout.
 *
 * Mirrors the item_*.mustache templates so that both renderings share the same styles.
 *
 * @module     block_mylastforummessages/components/PostItem
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
function Subject({ post, strings, text }) {
  return /* @__PURE__ */ jsxDEV("a", { className: "mlfm-subject", href: post.url, children: [
    post.unread && /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: [
      strings.unread,
      " "
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 39,
      columnNumber: 29
    }, this),
    text
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 38,
    columnNumber: 9
  }, this);
}
__name(Subject, "Subject");
function Meta({ post, display, strings }) {
  return /* @__PURE__ */ jsxDEV("div", { className: "mlfm-meta-top", children: [
    post.isnews && /* @__PURE__ */ jsxDEV("span", { className: "mlfm-badge mlfm-badge-news", children: [
      /* @__PURE__ */ jsxDEV("i", { className: "icon fa fa-newspaper fa-fw", "aria-hidden": "true" }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 51,
        columnNumber: 21
      }, this),
      strings.announcement
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 50,
      columnNumber: 17
    }, this),
    display.showcourse && /* @__PURE__ */ jsxDEV("a", { className: "mlfm-badge mlfm-badge-course", href: post.courseurl, title: post.coursefullname, children: post.coursename }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 55,
      columnNumber: 17
    }, this),
    display.showforum && /* @__PURE__ */ jsxDEV("a", { className: "mlfm-forum", href: post.forumurl, children: post.forumname }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 59,
      columnNumber: 35
    }, this)
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 48,
    columnNumber: 9
  }, this);
}
__name(Meta, "Meta");
function Time({ post }) {
  return /* @__PURE__ */ jsxDEV("time", { dateTime: post.timeiso, title: post.timefull, children: post.timerelative }, void 0, false, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 66,
    columnNumber: 12
  }, this);
}
__name(Time, "Time");
function Replies({ post, strings }) {
  return /* @__PURE__ */ jsxDEV("span", { className: "mlfm-replies", children: [
    /* @__PURE__ */ jsxDEV("i", { className: "icon fa fa-comments fa-fw", title: strings.replies, role: "img", "aria-label": strings.replies }, void 0, false, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 73,
      columnNumber: 13
    }, this),
    post.replycount
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 72,
    columnNumber: 9
  }, this);
}
__name(Replies, "Replies");
function Excerpt({ post, display }) {
  return display.showexcerpt && post.excerpt ? /* @__PURE__ */ jsxDEV("p", { className: "mlfm-excerpt", children: post.excerpt }, void 0, false, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 81,
    columnNumber: 50
  }, this) : null;
}
__name(Excerpt, "Excerpt");
function PostItem({ post, display, strings }) {
  const unread = post.unread ? " mlfm-unread" : "";
  const common = { "data-region": "post", "data-postid": post.id, "data-group": post.groupkey };
  if (display.layout === "cards") {
    return /* @__PURE__ */ jsxDEV("li", { className: `mlfm-item mlfm-card${unread}`, ...common, children: [
      /* @__PURE__ */ jsxDEV("div", { className: `mlfm-strip mlfm-colour-${post.coursecolour}` }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 94,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mlfm-card-body", children: [
        /* @__PURE__ */ jsxDEV(Meta, { post, display, strings }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 96,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("h3", { className: "mlfm-card-title", children: /* @__PURE__ */ jsxDEV(Subject, { post, strings, text: post.subject }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 97,
          columnNumber: 53
        }, this) }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 97,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV(Excerpt, { post, display }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 98,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 95,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mlfm-card-foot", children: [
        display.showavatar && /* @__PURE__ */ jsxDEV(
          "img",
          {
            src: post.authorpictureurl,
            className: "userpicture mlfm-avatar mlfm-avatar-sm",
            alt: "",
            width: "28",
            height: "28",
            loading: "lazy"
          },
          void 0,
          false,
          {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 102,
            columnNumber: 25
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("span", { className: "mlfm-card-author", children: [
          /* @__PURE__ */ jsxDEV("a", { href: post.authorurl, children: post.authorname }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 106,
            columnNumber: 25
          }, this),
          " ",
          /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "\xB7" }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 106,
            columnNumber: 72
          }, this),
          " ",
          /* @__PURE__ */ jsxDEV(Time, { post }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 106,
            columnNumber: 106
          }, this)
        ] }, void 0, true, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 105,
          columnNumber: 21
        }, this),
        display.showreplycount && /* @__PURE__ */ jsxDEV(Replies, { post, strings }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 108,
          columnNumber: 48
        }, this)
      ] }, void 0, true, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 100,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 93,
      columnNumber: 13
    }, this);
  }
  if (display.layout === "timeline") {
    return /* @__PURE__ */ jsxDEV("li", { className: `mlfm-item mlfm-tl-item${post.isreply ? " mlfm-tl-reply" : ""}${unread}`, ...common, children: [
      post.showgroupheader && /* @__PURE__ */ jsxDEV("div", { className: "mlfm-tl-group", "data-region": "groupheader", children: post.grouplabel }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 117,
        columnNumber: 42
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mlfm-tl-line1", children: [
        /* @__PURE__ */ jsxDEV("a", { href: post.authorurl, className: "mlfm-tl-author", children: post.authorname }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 119,
          columnNumber: 21
        }, this),
        " ",
        post.isreply ? strings["timeline:replied"] : strings["timeline:posted"],
        " ",
        /* @__PURE__ */ jsxDEV(Subject, { post, strings, text: post.discussionname }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 121,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 118,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mlfm-tl-line2", children: [
        display.showcourse && /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("a", { href: post.courseurl, children: post.coursename }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 125,
            columnNumber: 27
          }, this),
          " ",
          /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "\xB7" }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 125,
            columnNumber: 74
          }, this),
          " "
        ] }, void 0, true, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 125,
          columnNumber: 25
        }, this),
        display.showforum && /* @__PURE__ */ jsxDEV(Fragment, { children: [
          /* @__PURE__ */ jsxDEV("a", { href: post.forumurl, children: post.forumname }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 128,
            columnNumber: 27
          }, this),
          " ",
          /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "\xB7" }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 128,
            columnNumber: 72
          }, this),
          " "
        ] }, void 0, true, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 128,
          columnNumber: 25
        }, this),
        /* @__PURE__ */ jsxDEV(Time, { post }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 130,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 123,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 116,
      columnNumber: 13
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("li", { className: `mlfm-item${unread}`, ...common, children: [
    display.showavatar && /* @__PURE__ */ jsxDEV(
      "img",
      {
        src: post.authorpictureurl,
        className: "userpicture mlfm-avatar",
        alt: "",
        width: "40",
        height: "40",
        loading: "lazy"
      },
      void 0,
      false,
      {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 139,
        columnNumber: 17
      },
      this
    ),
    /* @__PURE__ */ jsxDEV("div", { className: "mlfm-content", children: [
      /* @__PURE__ */ jsxDEV(Meta, { post, display, strings }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 143,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(Subject, { post, strings, text: post.subject }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 144,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV(Excerpt, { post, display }, void 0, false, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 145,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mlfm-meta-bottom", children: [
        /* @__PURE__ */ jsxDEV("a", { href: post.authorurl, children: post.authorname }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 147,
          columnNumber: 21
        }, this),
        " ",
        /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "\xB7" }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 147,
          columnNumber: 68
        }, this),
        " ",
        /* @__PURE__ */ jsxDEV(Time, { post }, void 0, false, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 147,
          columnNumber: 102
        }, this),
        display.showreplycount && post.replycount > 0 && /* @__PURE__ */ jsxDEV(Fragment, { children: [
          " ",
          /* @__PURE__ */ jsxDEV(Replies, { post, strings }, void 0, false, {
            fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
            lineNumber: 148,
            columnNumber: 74
          }, this)
        ] }, void 0, true, {
          fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
          lineNumber: 148,
          columnNumber: 71
        }, this)
      ] }, void 0, true, {
        fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
        lineNumber: 146,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
      lineNumber: 142,
      columnNumber: 13
    }, this)
  ] }, void 0, true, {
    fileName: "public/blocks/mylastforummessages/js/esm/src/components/PostItem.tsx",
    lineNumber: 137,
    columnNumber: 9
  }, this);
}
__name(PostItem, "PostItem");
export {
  PostItem as default
};
//# sourceMappingURL=PostItem.dev.js.map
