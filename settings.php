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
 * Admin settings: default values of the block instances.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_mylastforummessages\local\options;

defined('MOODLE_INTERNAL') || die;

if ($ADMIN->fulltree) {
    $component = 'block_mylastforummessages';

    $settings->add(new admin_setting_heading(
        'block_mylastforummessages/defaultsheading',
        get_string('settings:defaults', $component),
        get_string('settings:defaults_desc', $component)
    ));

    $settings->add(new admin_setting_configselect(
        'block_mylastforummessages/layout',
        get_string('config:layout', $component),
        get_string('config:layout_help', $component),
        'auto',
        options::get_layout_choices()
    ));

    $settings->add(new admin_setting_configtext(
        'block_mylastforummessages/displaypostnumber',
        get_string('displaypostnumber', $component),
        get_string('displaypostnumberdesc', $component),
        5,
        PARAM_INT
    ));

    $settings->add(new admin_setting_configselect(
        'block_mylastforummessages/excerptlines',
        get_string('config:excerptlines', $component),
        '',
        2,
        options::get_excerpt_choices()
    ));

    $settings->add(new admin_setting_configtext(
        'block_mylastforummessages/messagelenghtmax',
        get_string('messagelenghtmax', $component),
        get_string('messagelenghtmaxdesc', $component),
        200,
        PARAM_INT
    ));

    $settings->add(new admin_setting_configselect(
        'block_mylastforummessages/forumtype',
        get_string('forumtype', $component),
        get_string('forumtype_desc', $component),
        'all',
        options::get_forumtype_choices()
    ));

    $settings->add(new admin_setting_configselect(
        'block_mylastforummessages/period',
        get_string('period', $component),
        get_string('period_desc', $component),
        0,
        options::get_period_choices()
    ));

    $settings->add(new admin_setting_configcheckbox(
        'block_mylastforummessages/includereplies',
        get_string('includereplies', $component),
        get_string('includereplies_help', $component),
        0
    ));

    $settings->add(new admin_setting_configcheckbox(
        'block_mylastforummessages/includeown',
        get_string('includeown', $component),
        '',
        1
    ));

    $settings->add(new admin_setting_configcheckbox(
        'block_mylastforummessages/showtabs',
        get_string('config:showtabs', $component),
        '',
        1
    ));

    $settings->add(new admin_setting_configselect(
        'block_mylastforummessages/refreshinterval',
        get_string('refreshinterval', $component),
        get_string('refreshinterval_desc', $component),
        options::DEFAULT_REFRESH_INTERVAL,
        options::get_refresh_interval_choices()
    ));
}
