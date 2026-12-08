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
 * Types shared by the components of the block.
 *
 * @module     block_mylastforummessages/common/types
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export type FilterName = 'all' | 'unread' | 'news' | 'mine';
export type LayoutName = 'list' | 'cards' | 'timeline';
export type GroupKey = 'today' | 'yesterday' | 'thisweek' | 'older';

/** A post, as exported by post_formatter::export_post(). */
export interface Post {
    id: number;
    discussionid: number;
    subject: string;
    discussionname: string;
    excerpt: string;
    url: string;
    authorname: string;
    authorurl: string;
    authorpictureurl: string;
    timecreated: number;
    timeiso: string;
    timefull: string;
    timerelative: string;
    groupkey: GroupKey;
    grouplabel: string;
    showgroupheader: boolean;
    coursename: string;
    coursefullname: string;
    courseurl: string;
    coursecolour: number;
    forumname: string;
    forumurl: string;
    isnews: boolean;
    isreply: boolean;
    unread: boolean;
    replycount: number;
}

/** A page of posts, as returned by block_mylastforummessages_get_posts. */
export interface PostPage {
    layout: LayoutName;
    filter: FilterName;
    showavatar: boolean;
    showcourse: boolean;
    showforum: boolean;
    showreplycount: boolean;
    showexcerpt: boolean;
    excerptlines: number;
    posts: Post[];
    hasposts: boolean;
    hasmore: boolean;
    page: number;
    emptytitle: string;
    emptymessage: string;
    unreadcount?: number;
}

/** Display options of the posts. */
export interface DisplayOptions {
    layout: LayoutName;
    showavatar: boolean;
    showcourse: boolean;
    showforum: boolean;
    showreplycount: boolean;
    showexcerpt: boolean;
    excerptlines: number;
}

/** Strings passed by the server, to render without waiting for string requests. */
export interface Strings {
    announcement: string;
    changelayout: string;
    clearsearch: string;
    filters: string;
    loaderror: string;
    loading: string;
    loadmore: string;
    markallread: string;
    markedasread: string;
    newposts: string;
    newpostsone: string;
    replies: string;
    retry: string;
    search: string;
    searchplaceholder: string;
    'timeline:posted': string;
    'timeline:replied': string;
    unread: string;
    viewall: string;
}

/** Props of the root component, see \block_mylastforummessages\output\main::export_for_react(). */
export interface LastPostsProps {
    instanceid: number;
    filter: FilterName;
    layout: LayoutName;
    filters: Array<{filter: FilterName; label: string}>;
    layouts: Array<{layout: LayoutName; label: string}>;
    cantrack: boolean;
    unreadcount: number;
    initial: PostPage;
    refreshinterval: number;
    viewallurl: string;
    strings: Strings;
}

/** State of a list of posts for a filter and a search. */
export interface ListState {
    posts: Post[];
    hasmore: boolean;
    page: number;
    emptytitle: string;
    emptymessage: string;
}
