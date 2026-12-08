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

namespace block_mylastforummessages\external;

use block_mylastforummessages\local\options;
use block_mylastforummessages\local\post_query;
use context_block;
use context_user;
use core_external\external_api;

/**
 * Helpers shared by the web services working on a block instance.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
trait block_query_trait {
    /**
     * Validates the block instance and builds the query for the current user.
     *
     * @param int $instanceid
     * @param string $filter
     * @param string $search Free text search.
     * @return post_query
     */
    protected static function get_block_query(int $instanceid, string $filter, string $search = ''): post_query {
        global $DB, $USER;

        $record = $DB->get_record('block_instances', ['id' => $instanceid, 'blockname' => 'mylastforummessages'], '*', MUST_EXIST);
        $context = context_block::instance($record->id);
        external_api::validate_context($context);

        // Dashboard blocks of another user are not accessible.
        $parentcontext = $context->get_parent_context();
        if ($parentcontext instanceof context_user && (int) $parentcontext->instanceid !== (int) $USER->id) {
            throw new \required_capability_exception($context, 'moodle/block:view', 'nopermissions', '');
        }
        require_capability('moodle/block:view', $context);

        $block = block_instance('mylastforummessages', $record);
        $options = options::from_block_config($block->config ?: null, $parentcontext, $record->defaultregion);
        $options->set_filter($filter);
        $options->search = options::clean_search($search);

        return new post_query($USER, $options);
    }
}
