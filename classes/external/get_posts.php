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
use block_mylastforummessages\local\post_formatter;
use core_external\external_api;
use core_external\external_function_parameters;
use core_external\external_multiple_structure;
use core_external\external_single_structure;
use core_external\external_value;

/**
 * Returns a page of posts for a block instance.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class get_posts extends external_api {
    use block_query_trait;

    /**
     * Parameters.
     *
     * @return external_function_parameters
     */
    public static function execute_parameters(): external_function_parameters {
        return new external_function_parameters([
            'instanceid' => new external_value(PARAM_INT, 'Block instance id'),
            'filter' => new external_value(PARAM_ALPHA, 'Filter: all, unread, news or mine', VALUE_DEFAULT, 'all'),
            'page' => new external_value(PARAM_INT, 'Zero based page number', VALUE_DEFAULT, 0),
            'layout' => new external_value(PARAM_ALPHA, 'Layout currently displayed (list, cards or timeline)', VALUE_DEFAULT, ''),
            'search' => new external_value(PARAM_TEXT, 'Free text search', VALUE_DEFAULT, ''),
        ]);
    }

    /**
     * Returns a page of posts.
     *
     * @param int $instanceid
     * @param string $filter
     * @param int $page
     * @param string $layout
     * @param string $search
     * @return array
     */
    public static function execute(
        int $instanceid,
        string $filter = 'all',
        int $page = 0,
        string $layout = '',
        string $search = '',
    ): array {
        global $PAGE;

        [
            'instanceid' => $instanceid,
            'filter' => $filter,
            'page' => $page,
            'layout' => $layout,
            'search' => $search,
        ] = self::validate_parameters(self::execute_parameters(), [
            'instanceid' => $instanceid,
            'filter' => $filter,
            'page' => $page,
            'layout' => $layout,
            'search' => $search,
        ]);

        $query = self::get_block_query($instanceid, $filter, $search);
        // Keep the layout resolved when the block was rendered (it depends on the region the block is in).
        if ($layout !== '' && options::clean_layout($layout) === $layout && $layout !== options::LAYOUT_AUTO) {
            $query->get_options()->layout = $layout;
        }
        $result = (new post_formatter($query, $PAGE))->export_page(max(0, $page));
        $result['unreadcount'] = $query->can_track() ? $query->count_unread() : 0;
        return $result;
    }

    /**
     * Returned structure.
     *
     * @return external_single_structure
     */
    public static function execute_returns(): external_single_structure {
        return new external_single_structure([
            'layout' => new external_value(PARAM_ALPHA, 'Layout'),
            'islist' => new external_value(PARAM_BOOL, 'List layout'),
            'iscards' => new external_value(PARAM_BOOL, 'Cards layout'),
            'istimeline' => new external_value(PARAM_BOOL, 'Timeline layout'),
            'filter' => new external_value(PARAM_ALPHA, 'Active filter'),
            'showavatar' => new external_value(PARAM_BOOL, 'Display the author picture'),
            'showcourse' => new external_value(PARAM_BOOL, 'Display the course'),
            'showforum' => new external_value(PARAM_BOOL, 'Display the forum'),
            'showreplycount' => new external_value(PARAM_BOOL, 'Display the reply count'),
            'showexcerpt' => new external_value(PARAM_BOOL, 'Display the excerpt'),
            'excerptlines' => new external_value(PARAM_INT, 'Number of excerpt lines'),
            'posts' => new external_multiple_structure(self::post_structure()),
            'hasposts' => new external_value(PARAM_BOOL, 'Whether there are posts'),
            'hasmore' => new external_value(PARAM_BOOL, 'Whether more posts can be loaded'),
            'page' => new external_value(PARAM_INT, 'Page number'),
            'emptytitle' => new external_value(PARAM_TEXT, 'Empty state title'),
            'emptymessage' => new external_value(PARAM_TEXT, 'Empty state message'),
            'unreadcount' => new external_value(PARAM_INT, 'Number of unread posts'),
        ]);
    }

    /**
     * Structure of a post.
     *
     * @return external_single_structure
     */
    protected static function post_structure(): external_single_structure {
        return new external_single_structure([
            'id' => new external_value(PARAM_INT, 'Post id'),
            'discussionid' => new external_value(PARAM_INT, 'Discussion id'),
            'subject' => new external_value(PARAM_RAW, 'Formatted subject'),
            'discussionname' => new external_value(PARAM_RAW, 'Formatted discussion name'),
            'excerpt' => new external_value(PARAM_RAW, 'Plain text excerpt'),
            'url' => new external_value(PARAM_URL, 'Post URL'),
            'authorname' => new external_value(PARAM_RAW, 'Author full name'),
            'authorurl' => new external_value(PARAM_URL, 'Author profile URL'),
            'authorpictureurl' => new external_value(PARAM_URL, 'Author picture URL'),
            'timecreated' => new external_value(PARAM_INT, 'Creation time'),
            'timeiso' => new external_value(PARAM_RAW, 'Creation time, ISO 8601'),
            'timefull' => new external_value(PARAM_RAW, 'Creation time, full date'),
            'timerelative' => new external_value(PARAM_RAW, 'Creation time, relative'),
            'groupkey' => new external_value(PARAM_ALPHA, 'Timeline group key'),
            'grouplabel' => new external_value(PARAM_RAW, 'Timeline group label'),
            'showgroupheader' => new external_value(PARAM_BOOL, 'Whether the post starts a new timeline group'),
            'coursename' => new external_value(PARAM_RAW, 'Course short name'),
            'coursefullname' => new external_value(PARAM_RAW, 'Course full name'),
            'courseurl' => new external_value(PARAM_URL, 'Course URL'),
            'coursecolour' => new external_value(PARAM_INT, 'Course colour index'),
            'forumname' => new external_value(PARAM_RAW, 'Forum name'),
            'forumurl' => new external_value(PARAM_URL, 'Forum URL'),
            'isnews' => new external_value(PARAM_BOOL, 'Whether the forum is an announcement forum'),
            'isreply' => new external_value(PARAM_BOOL, 'Whether the post is a reply'),
            'unread' => new external_value(PARAM_BOOL, 'Whether the post is unread'),
            'replycount' => new external_value(PARAM_INT, 'Number of replies of the discussion'),
        ]);
    }
}
