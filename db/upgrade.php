<?php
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
 * Upgrade steps.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Upgrades the plugin.
 *
 * @param int $oldversion
 * @return bool
 */
function xmldb_block_mylastforummessages_upgrade($oldversion) {
    if ($oldversion < 2026120801) {
        // The "only announcements" checkbox is replaced by the forum type select.
        $onlyannouncement = get_config('block_mylastforummessages', 'onlyannoucement');
        if ($onlyannouncement !== false) {
            set_config('forumtype', $onlyannouncement ? 'news' : 'all', 'block_mylastforummessages');
            unset_config('onlyannoucement', 'block_mylastforummessages');
        }
        upgrade_block_savepoint(true, 2026120801, 'mylastforummessages');
    }

    return true;
}
