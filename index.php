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
 * Page listing every recent forum post of the user, with filters and search.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use block_mylastforummessages\local\options;
use block_mylastforummessages\local\post_formatter;
use block_mylastforummessages\local\post_query;

require_once(__DIR__ . '/../../config.php');

$instanceid = optional_param('instanceid', 0, PARAM_INT);
$courseid = optional_param('courseid', 0, PARAM_INT);
$filter = optional_param('filter', options::FILTER_ALL, PARAM_ALPHA);
$period = optional_param('period', null, PARAM_INT);
$search = optional_param('search', '', PARAM_TEXT);
$layout = optional_param('layout', options::LAYOUT_LIST, PARAM_ALPHA);
$page = optional_param('page', 0, PARAM_INT);

require_login(null, false);

$params = array_filter([
    'instanceid' => $instanceid,
    'courseid' => $courseid,
    'filter' => $filter !== options::FILTER_ALL ? $filter : null,
    'period' => $period,
    'search' => $search,
    'layout' => $layout !== options::LAYOUT_LIST ? $layout : null,
], fn($value) => $value !== null && $value !== '' && $value !== 0);
$url = new moodle_url('/blocks/mylastforummessages/index.php', $params);

$PAGE->set_url($url, $page ? ['page' => $page] : []);
$PAGE->set_context(context_user::instance($USER->id));
$PAGE->set_pagelayout('standard');
$PAGE->set_title(get_string('allposts', 'block_mylastforummessages'));
$PAGE->set_heading(get_string('allposts', 'block_mylastforummessages'));
$PAGE->navbar->add(get_string('allposts', 'block_mylastforummessages'), $url);

// Inherit the source settings of the block the user comes from.
$config = null;
if ($instanceid) {
    $record = $DB->get_record('block_instances', ['id' => $instanceid, 'blockname' => 'mylastforummessages']);
    if ($record) {
        $config = block_instance('mylastforummessages', $record)->config ?: null;
    }
}
$options = options::from_block_config($config);
$options->limit = 20;
$options->excerptlines = max(2, $options->excerptlines);
$options->showtabs = false;
$options->layout = $layout === options::LAYOUT_CARDS ? options::LAYOUT_CARDS : options::LAYOUT_LIST;
$options->set_filter($filter);
$options->search = core_text::substr(trim($search), 0, 100);
if ($period !== null && array_key_exists($period, options::get_period_choices())) {
    $options->period = $period;
}

// Course filter, limited to the courses of the user.
$mycourses = enrol_get_my_courses(['id', 'shortname', 'fullname'], 'fullname ASC');
if ($courseid && isset($mycourses[$courseid])) {
    $options->courseid = $courseid;
} else {
    $courseid = 0;
}

$query = new post_query($USER, $options);
$formatter = new post_formatter($query, $PAGE);
[$records, $hasnext] = $query->get_posts($page);
$list = $formatter->export_list($records, false, $page);

$select = function (array $choices, $selected): array {
    $result = [];
    foreach ($choices as $value => $label) {
        $result[] = ['value' => $value, 'label' => $label, 'selected' => (string) $value === (string) $selected];
    }
    return $result;
};

$courses = [0 => get_string('allcourses', 'block_mylastforummessages')];
foreach ($mycourses as $course) {
    $courses[$course->id] = format_string($course->fullname, true, ['context' => context_course::instance($course->id)]);
}
$filters = [];
foreach ($options->get_available_filters($query->can_track()) as $value) {
    $filters[$value] = get_string('filter:' . $value, 'block_mylastforummessages');
}

$context = [
    'actionurl' => (new moodle_url('/blocks/mylastforummessages/index.php'))->out(false),
    'instanceid' => $instanceid,
    'courses' => $select($courses, $courseid),
    'filters' => $select($filters, $options->filter),
    'periods' => $select(options::get_period_choices(), $options->period),
    'layouts' => $select([
        options::LAYOUT_LIST => get_string('layout:list', 'block_mylastforummessages'),
        options::LAYOUT_CARDS => get_string('layout:cards', 'block_mylastforummessages'),
    ], $options->layout),
    'search' => $options->search,
    'list' => $list,
    'previousurl' => $page > 0 ? (new moodle_url($url, ['page' => $page - 1]))->out(false) : null,
    'nexturl' => $hasnext ? (new moodle_url($url, ['page' => $page + 1]))->out(false) : null,
];
$context['haspaging'] = $context['previousurl'] || $context['nexturl'];

echo $OUTPUT->header();
echo $OUTPUT->render_from_template('block_mylastforummessages/page', $context);
echo $OUTPUT->footer();
