// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Pure helpers of the block, kept free of React to be easily tested.
 *
 * @module     block_mylastforummessages/common/utils
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {FilterName, ListState, Post, PostPage} from './types';

/**
 * Key of the cache of lists.
 *
 * @param filter active filter.
 * @param search active search.
 */
export const listKey = (filter: FilterName, search: string): string => `${filter}|${search}`;

/**
 * Recomputes the timeline group headers: only the first post of each group shows its header.
 *
 * @param posts posts sorted from the newest.
 */
export const withGroupHeaders = (posts: Post[]): Post[] => {
    let previous: string | null = null;
    return posts.map((post) => {
        const showgroupheader = post.groupkey !== previous;
        previous = post.groupkey;
        return post.showgroupheader === showgroupheader ? post : {...post, showgroupheader};
    });
};

/**
 * Builds the state of a list from the first page returned by the server.
 *
 * @param page first page of posts.
 */
export const listFromPage = (page: PostPage): ListState => ({
    posts: withGroupHeaders(page.posts),
    hasmore: page.hasmore,
    page: page.page,
    emptytitle: page.emptytitle,
    emptymessage: page.emptymessage,
});

/**
 * Appends a following page to a list, ignoring the posts already displayed.
 *
 * @param list current list.
 * @param page next page returned by the server.
 */
export const appendPage = (list: ListState, page: PostPage): ListState => {
    const known = new Set(list.posts.map((post) => post.id));
    return {
        ...list,
        posts: withGroupHeaders([...list.posts, ...page.posts.filter((post) => !known.has(post.id))]),
        hasmore: page.hasmore,
        page: page.page,
    };
};

/**
 * Returns the posts of a fresh first page that are newer than the displayed ones.
 *
 * @param list current list.
 * @param fresh posts of the first page just fetched.
 */
export const findNewPosts = (list: ListState, fresh: Post[]): Post[] => {
    const known = new Set(list.posts.map((post) => post.id));
    const newest = list.posts.reduce((max, post) => Math.max(max, post.timecreated), 0);
    return fresh.filter((post) => !known.has(post.id) && post.timecreated >= newest);
};

/**
 * Inserts new posts at the top of a list and refreshes the displayed ones (relative times, unread state...).
 *
 * @param list current list.
 * @param fresh posts of the first page just fetched, sorted from the newest.
 */
export const mergeFreshPosts = (list: ListState, fresh: Post[]): ListState => {
    const freshById = new Map(fresh.map((post) => [post.id, post]));
    const added = findNewPosts(list, fresh);
    const updated = list.posts.map((post) => freshById.get(post.id) ?? post);
    return {...list, posts: withGroupHeaders([...added, ...updated])};
};

/**
 * Marks every post of a list as read.
 *
 * @param list list of posts.
 */
export const markListRead = (list: ListState): ListState => (
    list.posts.some((post) => post.unread)
        ? {...list, posts: list.posts.map((post) => (post.unread ? {...post, unread: false} : post))}
        : list
);

/**
 * Formats the label announcing new posts.
 *
 * @param count number of new posts.
 * @param one label for a single post.
 * @param many label for several posts, containing {$a}.
 */
export const newPostsLabel = (count: number, one: string, many: string): string => (
    count === 1 ? one : many.replace('{$a}', String(count))
);
