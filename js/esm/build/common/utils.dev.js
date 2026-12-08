var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Pure helpers of the block, kept free of React to be easily tested.
 *
 * @module     block_mylastforummessages/common/utils
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
const listKey = /* @__PURE__ */ __name((filter, search) => `${filter}|${search}`, "listKey");
const withGroupHeaders = /* @__PURE__ */ __name((posts) => {
  let previous = null;
  return posts.map((post) => {
    const showgroupheader = post.groupkey !== previous;
    previous = post.groupkey;
    return post.showgroupheader === showgroupheader ? post : { ...post, showgroupheader };
  });
}, "withGroupHeaders");
const listFromPage = /* @__PURE__ */ __name((page) => ({
  posts: withGroupHeaders(page.posts),
  hasmore: page.hasmore,
  page: page.page,
  emptytitle: page.emptytitle,
  emptymessage: page.emptymessage
}), "listFromPage");
const appendPage = /* @__PURE__ */ __name((list, page) => {
  const known = new Set(list.posts.map((post) => post.id));
  return {
    ...list,
    posts: withGroupHeaders([...list.posts, ...page.posts.filter((post) => !known.has(post.id))]),
    hasmore: page.hasmore,
    page: page.page
  };
}, "appendPage");
const findNewPosts = /* @__PURE__ */ __name((list, fresh) => {
  const known = new Set(list.posts.map((post) => post.id));
  const newest = list.posts.reduce((max, post) => Math.max(max, post.timecreated), 0);
  return fresh.filter((post) => !known.has(post.id) && post.timecreated >= newest);
}, "findNewPosts");
const mergeFreshPosts = /* @__PURE__ */ __name((list, fresh) => {
  const freshById = new Map(fresh.map((post) => [post.id, post]));
  const added = findNewPosts(list, fresh);
  const updated = list.posts.map((post) => freshById.get(post.id) ?? post);
  return { ...list, posts: withGroupHeaders([...added, ...updated]) };
}, "mergeFreshPosts");
const markListRead = /* @__PURE__ */ __name((list) => list.posts.some((post) => post.unread) ? { ...list, posts: list.posts.map((post) => post.unread ? { ...post, unread: false } : post) } : list, "markListRead");
const newPostsLabel = /* @__PURE__ */ __name((count, one, many) => count === 1 ? one : many.replace("{$a}", String(count)), "newPostsLabel");
export {
  appendPage,
  findNewPosts,
  listFromPage,
  listKey,
  markListRead,
  mergeFreshPosts,
  newPostsLabel,
  withGroupHeaders
};
//# sourceMappingURL=utils.dev.js.map
