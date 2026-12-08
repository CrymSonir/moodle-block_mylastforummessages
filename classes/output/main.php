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

namespace block_mylastforummessages\output;

use block_mylastforummessages\local\options;
use block_mylastforummessages\local\post_formatter;
use block_mylastforummessages\local\post_query;
use core\output\renderable;
use core\output\renderer_base;
use core\output\templatable;
use core\url;

/**
 * Main content of the block.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class main implements renderable, templatable {
    /** @var int The block instance id. */
    protected int $instanceid;

    /** @var post_query The posts query. */
    protected post_query $query;

    /**
     * Constructor.
     *
     * @param int $instanceid The block instance id.
     * @param post_query $query The posts query.
     */
    public function __construct(int $instanceid, post_query $query) {
        $this->instanceid = $instanceid;
        $this->query = $query;
    }

    /**
     * Name of the React component rendering the block (Moodle 5.3+).
     */
    public const REACT_COMPONENT = '@moodle/lms/block_mylastforummessages/LastPosts';

    /**
     * Exports the props of the React component.
     *
     * @return array
     */
    public function export_for_react(): array {
        global $PAGE;

        $options = $this->query->get_options();
        $cantrack = $this->query->can_track();
        $component = 'block_mylastforummessages';

        $filters = [];
        if ($options->showtabs) {
            foreach ($options->get_available_filters($cantrack) as $filter) {
                $filters[] = ['filter' => $filter, 'label' => get_string('filter:' . $filter, $component)];
            }
        }
        $layouts = [];
        foreach ([options::LAYOUT_LIST, options::LAYOUT_CARDS, options::LAYOUT_TIMELINE] as $layout) {
            $layouts[] = ['layout' => $layout, 'label' => get_string('layout:' . $layout, $component)];
        }

        $strings = [];
        foreach (
            ['announcement', 'changelayout', 'clearsearch', 'filters', 'loaderror', 'loadmore', 'markallread',
                'markedasread', 'newposts', 'newpostsone', 'replies', 'searchplaceholder', 'timeline:posted',
                'timeline:replied', 'unread', 'viewall'] as $key
        ) {
            $strings[$key] = get_string($key, $component);
        }
        $strings['loading'] = get_string('loading');
        $strings['retry'] = get_string('retry');
        $strings['search'] = get_string('search');

        $viewall = new url('/blocks/mylastforummessages/index.php', ['instanceid' => $this->instanceid]);

        return [
            'instanceid' => $this->instanceid,
            'filter' => $options->filter,
            'layout' => $options->layout,
            'filters' => count($filters) > 1 ? $filters : [],
            'layouts' => $layouts,
            'cantrack' => $cantrack,
            'unreadcount' => $cantrack ? $this->query->count_unread() : 0,
            'initial' => (new post_formatter($this->query, $PAGE))->export_page(0),
            'refreshinterval' => $options->refreshinterval,
            'viewallurl' => $viewall->out(false),
            'strings' => $strings,
        ];
    }

    /**
     * Exports the data for the main template.
     *
     * @param renderer_base $output
     * @return array
     */
    public function export_for_template(renderer_base $output): array {
        global $PAGE;

        $options = $this->query->get_options();
        $cantrack = $this->query->can_track();
        $unreadcount = $cantrack ? $this->query->count_unread() : 0;

        $tabs = [];
        if ($options->showtabs) {
            foreach ($options->get_available_filters($cantrack) as $filter) {
                $tabs[] = [
                    'filter' => $filter,
                    'label' => get_string('filter:' . $filter, 'block_mylastforummessages'),
                    'active' => $filter === $options->filter,
                    'isunread' => $filter === options::FILTER_UNREAD,
                    'unreadcount' => $unreadcount,
                    'hasunread' => $unreadcount > 0,
                ];
            }
        }

        $formatter = new post_formatter($this->query, $PAGE);
        $viewall = new url('/blocks/mylastforummessages/index.php', ['instanceid' => $this->instanceid]);

        return [
            'uniqid' => \html_writer::random_id('mlfm'),
            'instanceid' => $this->instanceid,
            'filter' => $options->filter,
            'layout' => $options->layout,
            'tabs' => $tabs,
            'hastabs' => count($tabs) > 1,
            'list' => $formatter->export_page(0),
            'cantrack' => $cantrack,
            'unreadcount' => $unreadcount,
            'hasunread' => $unreadcount > 0,
            'viewallurl' => $viewall->out(false),
        ];
    }
}
