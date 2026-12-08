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
 * Library functions of block_mylastforummessages.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_mylastforummessages\local\options;

/**
 * Returns the user preferences the users can update through the web services.
 *
 * @return array
 */
function block_mylastforummessages_user_preferences(): array {
    return [
        '/^' . preg_quote(options::PREF_LAYOUT, '/') . '\d+$/' => [
            'isregex' => true,
            'type' => PARAM_ALPHA,
            'null' => NULL_NOT_ALLOWED,
            'default' => '',
            'choices' => [options::LAYOUT_LIST, options::LAYOUT_CARDS, options::LAYOUT_TIMELINE],
            'permissioncallback' => [core_user::class, 'is_current_user'],
        ],
    ];
}
