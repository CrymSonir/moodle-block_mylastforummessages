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
 * Block displaying the latest forum posts of the courses of the user.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_mylastforummessages\local\options;
use block_mylastforummessages\local\post_query;
use block_mylastforummessages\output\main;

/**
 * Block displaying the latest forum posts of the courses of the user.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class block_mylastforummessages extends block_base {
    /**
     * Initialises the block.
     */
    public function init() {
        $this->title = get_string('pluginname', 'block_mylastforummessages');
    }

    /**
     * The block has an admin settings page.
     *
     * @return bool
     */
    public function has_config() {
        return true;
    }

    /**
     * Applies the instance configuration.
     */
    public function specialization() {
        if (!empty($this->config->title)) {
            $this->title = format_string($this->config->title, true, ['context' => $this->context]);
        }
    }

    /**
     * Pages where the block can be added.
     *
     * @return array
     */
    public function applicable_formats() {
        return ['all' => false, 'my' => true, 'site-index' => true, 'course-view' => true];
    }

    /**
     * Several instances can be added to the same page (with different settings).
     *
     * @return bool
     */
    public function instance_allow_multiple() {
        return true;
    }

    /**
     * Returns the block content.
     *
     * @return stdClass
     */
    public function get_content() {
        global $USER;

        if ($this->content !== null) {
            return $this->content;
        }

        $this->content = new stdClass();
        $this->content->text = '';
        $this->content->footer = '';

        if (empty($this->instance) || !isloggedin()) {
            return $this->content;
        }

        $options = options::from_block_config($this->config, $this->context->get_parent_context(), $this->instance->region);
        $options->apply_user_layout($this->instance->id);
        $renderable = new main($this->instance->id, new post_query($USER, $options));

        if (method_exists(\core\output\html_writer::class, 'react_component')) {
            // Moodle 5.3+: React component, mounted by core/react_autoinit.
            $this->content->text = \core\output\html_writer::react_component(
                main::REACT_COMPONENT,
                $renderable->export_for_react()
            );
        } else {
            $this->content->text = $this->page->get_renderer('core')->render_from_template(
                'block_mylastforummessages/main',
                $renderable->export_for_template($this->page->get_renderer('core'))
            );
        }

        return $this->content;
    }

    /**
     * Returns the configuration exposed to the web services (e.g. the Moodle app).
     *
     * @return stdClass
     */
    public function get_config_for_external() {
        $plugin = get_config('block_mylastforummessages');
        unset($plugin->version);
        return (object) [
            'instance' => !empty($this->config) ? $this->config : new stdClass(),
            'plugin' => $plugin,
        ];
    }
}
