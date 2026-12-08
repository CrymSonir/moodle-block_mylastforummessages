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
 * Instance configuration form.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_mylastforummessages\local\options;

/**
 * Instance configuration form.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class block_mylastforummessages_edit_form extends block_edit_form {
    /**
     * Adds the block specific fields.
     *
     * @param MoodleQuickForm $mform
     */
    protected function specific_definition($mform) {
        $defaults = options::defaults();
        $component = 'block_mylastforummessages';

        // Display.
        $mform->addElement('header', 'displayheader', get_string('config:display', $component));

        $mform->addElement('text', 'config_title', get_string('config:title', $component));
        $mform->setType('config_title', PARAM_TEXT);
        $mform->addHelpButton('config_title', 'config:title', $component);

        $mform->addElement(
            'select',
            'config_layout',
            get_string('config:layout', $component),
            options::get_layout_choices()
        );
        $mform->setDefault('config_layout', get_config($component, 'layout') ?: options::LAYOUT_AUTO);
        $mform->addHelpButton('config_layout', 'config:layout', $component);

        $mform->addElement(
            'select',
            'config_displaypostnumber',
            get_string('displaypostnumber', $component),
            array_combine(range(1, 20), range(1, 20))
        );
        $mform->setDefault('config_displaypostnumber', min(20, $defaults->limit));

        $mform->addElement(
            'select',
            'config_excerptlines',
            get_string('config:excerptlines', $component),
            options::get_excerpt_choices()
        );
        $mform->setDefault('config_excerptlines', $defaults->excerptlines);

        $checkboxes = [];
        foreach (['showavatar', 'showcourse', 'showforum', 'showreplycount', 'showtabs'] as $flag) {
            $checkboxes[] = $mform->createElement('advcheckbox', 'config_' . $flag, '', get_string('config:' . $flag, $component));
            $mform->setDefault('config_' . $flag, $defaults->$flag ? 1 : 0);
        }
        $mform->addGroup($checkboxes, 'displayflags', get_string('config:elements', $component), '<br>', false);

        // Source.
        $mform->addElement('header', 'sourceheader', get_string('config:source', $component));

        $mform->addElement(
            'select',
            'config_forumtype',
            get_string('forumtype', $component),
            options::get_forumtype_choices()
        );
        $mform->setDefault('config_forumtype', $defaults->forumtype);

        if ($this->page->course->id != SITEID) {
            $mform->addElement('select', 'config_coursescope', get_string('config:coursescope', $component), [
                options::SCOPE_ALL => get_string('config:coursescope:all', $component),
                options::SCOPE_CURRENT => get_string('config:coursescope:current', $component),
            ]);
            $mform->setDefault('config_coursescope', options::SCOPE_CURRENT);
        }

        $mform->addElement(
            'select',
            'config_period',
            get_string('period', $component),
            options::get_period_choices()
        );
        $mform->setDefault('config_period', $defaults->period);

        $mform->addElement('advcheckbox', 'config_includereplies', get_string('includereplies', $component));
        $mform->setDefault('config_includereplies', $defaults->includereplies ? 1 : 0);
        $mform->addHelpButton('config_includereplies', 'includereplies', $component);

        $mform->addElement('advcheckbox', 'config_includeown', get_string('includeown', $component));
        $mform->setDefault('config_includeown', $defaults->includeown ? 1 : 0);
    }
}
