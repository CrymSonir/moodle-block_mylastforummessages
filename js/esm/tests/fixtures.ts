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
 * Test fixtures.
 *
 * @module     block_mylastforummessages/tests/fixtures
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {LastPostsProps, Post, PostPage} from '../src/common/types';

/**
 * Builds a post.
 *
 * @param id post id.
 * @param extra overridden fields.
 */
export const makePost = (id: number, extra: Partial<Post> = {}): Post => ({
    id,
    discussionid: id,
    subject: `Post ${id}`,
    discussionname: `Post ${id}`,
    excerpt: `Excerpt ${id}`,
    url: `https://example.com/mod/forum/discuss.php?d=${id}#p${id}`,
    authorname: 'Marie Durand',
    authorurl: 'https://example.com/user/view.php?id=3',
    authorpictureurl: 'https://example.com/pix/u/f2.png',
    timecreated: 1000 + id,
    timeiso: '2026-12-08T10:42:00+01:00',
    timefull: '8 December 2026, 10:42',
    timerelative: '5 min ago',
    groupkey: 'today',
    grouplabel: 'Today',
    showgroupheader: false,
    coursename: 'MATHS',
    coursefullname: 'Mathematics',
    courseurl: 'https://example.com/course/view.php?id=2',
    coursecolour: 2,
    forumname: 'Announcements',
    forumurl: 'https://example.com/mod/forum/view.php?id=4',
    isnews: false,
    isreply: false,
    unread: false,
    replycount: 0,
    ...extra,
});

/**
 * Builds a page of posts.
 *
 * @param posts posts of the page.
 * @param extra overridden fields.
 */
export const makePage = (posts: Post[], extra: Partial<PostPage> = {}): PostPage => ({
    layout: 'list',
    filter: 'all',
    showavatar: true,
    showcourse: true,
    showforum: true,
    showreplycount: true,
    showexcerpt: true,
    excerptlines: 2,
    posts,
    hasposts: posts.length > 0,
    hasmore: false,
    page: 0,
    emptytitle: 'You are up to date!',
    emptymessage: 'No new message in your courses.',
    ...extra,
});

/**
 * Builds the props of the root component.
 *
 * @param extra overridden props.
 */
export const makeProps = (extra: Partial<LastPostsProps> = {}): LastPostsProps => ({
    instanceid: 7,
    filter: 'all',
    layout: 'list',
    filters: [
        {filter: 'all', label: 'All'},
        {filter: 'unread', label: 'Unread'},
        {filter: 'news', label: 'Announcements'},
    ],
    layouts: [
        {layout: 'list', label: 'List'},
        {layout: 'cards', label: 'Cards'},
        {layout: 'timeline', label: 'Timeline'},
    ],
    cantrack: true,
    unreadcount: 2,
    initial: makePage([makePost(3, {unread: true}), makePost(2, {unread: true}), makePost(1)], {hasmore: true}),
    refreshinterval: 0,
    viewallurl: 'https://example.com/blocks/mylastforummessages/index.php?instanceid=7',
    strings: {
        announcement: 'Announcement',
        changelayout: 'Display',
        clearsearch: 'Clear the search',
        filters: 'Filter the messages',
        loaderror: 'The messages could not be loaded.',
        loading: 'Loading...',
        loadmore: 'Show more',
        markallread: 'Mark all as read',
        markedasread: 'Messages marked as read',
        newposts: '{$a} new messages',
        newpostsone: '1 new message',
        replies: 'Replies',
        retry: 'Retry',
        search: 'Search',
        searchplaceholder: 'Search a message…',
        'timeline:posted': 'posted',
        'timeline:replied': 'replied to',
        unread: 'Unread',
        viewall: 'View all messages',
    },
    ...extra,
});
