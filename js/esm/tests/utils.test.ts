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
 * Tests of the pure helpers.
 *
 * @module     block_mylastforummessages/tests/utils
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {appendPage, findNewPosts, listFromPage, markListRead, mergeFreshPosts, newPostsLabel,
    withGroupHeaders} from '../src/common/utils';
import {makePage, makePost} from './fixtures';

describe('withGroupHeaders', () => {
    it('shows the header of the first post of each group only', () => {
        const posts = withGroupHeaders([
            makePost(4, {groupkey: 'today'}),
            makePost(3, {groupkey: 'today', showgroupheader: true}),
            makePost(2, {groupkey: 'older'}),
        ]);
        expect(posts.map((post) => post.showgroupheader)).toEqual([true, false, true]);
    });
});

describe('appendPage', () => {
    it('appends the next page without duplicates and recomputes the group headers', () => {
        const list = listFromPage(makePage([makePost(3), makePost(2)], {hasmore: true}));
        const next = appendPage(list, makePage([makePost(2), makePost(1, {groupkey: 'older'})], {page: 1}));
        expect(next.posts.map((post) => post.id)).toEqual([3, 2, 1]);
        expect(next.posts[2].showgroupheader).toBe(true);
        expect(next.hasmore).toBe(false);
        expect(next.page).toBe(1);
    });
});

describe('new posts', () => {
    const list = listFromPage(makePage([makePost(2, {timerelative: '5 min ago'}), makePost(1)]));

    it('finds only the posts newer than the displayed ones', () => {
        const fresh = [makePost(4), makePost(3), makePost(2), makePost(0, {timecreated: 500})];
        expect(findNewPosts(list, fresh).map((post) => post.id)).toEqual([4, 3]);
    });

    it('considers every post as new in an empty list', () => {
        expect(findNewPosts(listFromPage(makePage([])), [makePost(1)])).toHaveLength(1);
    });

    it('inserts the new posts and refreshes the displayed ones', () => {
        const merged = mergeFreshPosts(list, [makePost(3), makePost(2, {timerelative: '10 min ago'})]);
        expect(merged.posts.map((post) => post.id)).toEqual([3, 2, 1]);
        expect(merged.posts[1].timerelative).toBe('10 min ago');
    });

    it('formats the label', () => {
        expect(newPostsLabel(1, 'one', '{$a} many')).toBe('one');
        expect(newPostsLabel(3, 'one', '{$a} many')).toBe('3 many');
    });
});

describe('markListRead', () => {
    it('marks every post as read and keeps the list when nothing changes', () => {
        const list = listFromPage(makePage([makePost(2, {unread: true}), makePost(1)]));
        const read = markListRead(list);
        expect(read.posts.every((post) => !post.unread)).toBe(true);
        expect(markListRead(read)).toBe(read);
    });
});
