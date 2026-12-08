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
 * Web service calls of the block.
 *
 * @module     block_mylastforummessages/repository
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {call as fetchMany} from 'core/ajax';

/**
 * Fetches a page of posts.
 *
 * @param {Number} instanceid Block instance id
 * @param {String} filter Active filter
 * @param {Number} page Zero based page number
 * @param {String} layout Layout currently displayed
 * @returns {Promise}
 */
export const getPosts = (instanceid, filter, page, layout) => fetchMany([{
    methodname: 'block_mylastforummessages_get_posts',
    args: {instanceid, filter, page, layout},
}])[0];

/**
 * Marks every unread post of the block as read.
 *
 * @param {Number} instanceid Block instance id
 * @returns {Promise}
 */
export const markAllRead = (instanceid) => fetchMany([{
    methodname: 'block_mylastforummessages_mark_all_read',
    args: {instanceid},
}])[0];
