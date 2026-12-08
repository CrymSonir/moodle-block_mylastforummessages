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
 * Data-access layer of the block: every AJAX call lives here.
 *
 * @module     block_mylastforummessages/repository
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {fetchOne} from '@moodle/lms/core/ajax';
import type {FilterName, LayoutName, PostPage} from './common/types';

/** Arguments of getPosts(). */
export interface GetPostsArgs {
    instanceid: number;
    filter: FilterName;
    page?: number;
    layout?: LayoutName;
    search?: string;
}

/**
 * Fetches a page of posts of a block instance.
 *
 * @param args block instance, filter, page, layout and search.
 */
export const getPosts = (args: GetPostsArgs): Promise<PostPage> => fetchOne<PostPage>({
    methodname: 'block_mylastforummessages_get_posts',
    args: {
        instanceid: args.instanceid,
        filter: args.filter,
        page: args.page ?? 0,
        layout: args.layout ?? '',
        search: args.search ?? '',
    },
});

/** Response of markAllRead(). */
export interface MarkAllReadResponse {
    count: number;
    unreadcount: number;
}

/**
 * Marks every unread post displayed by a block instance as read.
 *
 * @param instanceid block instance id.
 */
export const markAllRead = (instanceid: number): Promise<MarkAllReadResponse> => fetchOne<MarkAllReadResponse>({
    methodname: 'block_mylastforummessages_mark_all_read',
    args: {instanceid},
});

/**
 * Saves the layout chosen by the user for a block instance.
 * Failures are ignored: the layout reverts to the default on the next page load.
 *
 * @param instanceid block instance id.
 * @param layout chosen layout.
 */
export const setLayoutPreference = (instanceid: number, layout: LayoutName): void => {
    fetchOne({
        methodname: 'core_user_set_user_preferences',
        args: {preferences: [{name: `block_mylastforummessages_layout_${instanceid}`, value: layout, userid: 0}]},
    }).catch(() => undefined);
};
