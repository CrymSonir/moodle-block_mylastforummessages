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

namespace block_mylastforummessages\local;

use context_course;
use core\output\user_picture;
use core\url;
use moodle_page;
use stdClass;

/**
 * Turns the records returned by post_query into template data.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class post_formatter {
    /** @var int Number of colours available for courses. */
    public const COLOURS = 8;

    /** @var post_query The query the posts come from. */
    protected post_query $query;

    /** @var moodle_page The page used to build user picture URLs. */
    protected moodle_page $page;

    /**
     * Constructor.
     *
     * @param post_query $query
     * @param moodle_page $page
     */
    public function __construct(post_query $query, moodle_page $page) {
        $this->query = $query;
        $this->page = $page;
    }

    /**
     * Exports a page of posts for the posts template.
     *
     * @param int $page Zero based page number.
     * @return array
     */
    public function export_page(int $page = 0): array {
        [$records, $hasmore] = $this->query->get_posts($page);
        return $this->export_list($records, $hasmore, $page);
    }

    /**
     * Exports a list of posts for the posts template.
     *
     * @param stdClass[] $records Records returned by post_query::get_posts().
     * @param bool $hasmore Whether there are more posts.
     * @param int $page Zero based page number.
     * @return array
     */
    public function export_list(array $records, bool $hasmore, int $page): array {
        $options = $this->query->get_options();
        $forums = $this->query->get_forums();

        $posts = [];
        $previousgroup = null;
        foreach ($records as $record) {
            $forum = $forums[$record->forum] ?? null;
            if (!$forum) {
                continue;
            }
            $post = $this->export_post($record, $forum);
            $post['showgroupheader'] = $post['groupkey'] !== $previousgroup;
            $previousgroup = $post['groupkey'];
            $posts[] = $post;
        }

        return [
            'layout' => $options->layout,
            'islist' => $options->layout === options::LAYOUT_LIST,
            'iscards' => $options->layout === options::LAYOUT_CARDS,
            'istimeline' => $options->layout === options::LAYOUT_TIMELINE,
            'filter' => $options->filter,
            'showavatar' => $options->showavatar,
            'showcourse' => $options->showcourse,
            'showforum' => $options->showforum,
            'showreplycount' => $options->showreplycount,
            'showexcerpt' => $options->excerptlines > 0,
            'excerptlines' => $options->excerptlines,
            'posts' => $posts,
            'hasposts' => !empty($posts),
            'hasmore' => $hasmore,
            'page' => $page,
            'emptytitle' => $options->search !== ''
                ? get_string('empty:search:title', 'block_mylastforummessages')
                : get_string('empty:' . $options->filter . ':title', 'block_mylastforummessages'),
            'emptymessage' => $options->search !== ''
                ? get_string('empty:search', 'block_mylastforummessages', $options->search)
                : get_string('empty:' . $options->filter, 'block_mylastforummessages'),
        ];
    }

    /**
     * Exports a single post.
     *
     * @param stdClass $record
     * @param stdClass $forum
     * @return array
     */
    public function export_post(stdClass $record, stdClass $forum): array {
        $course = $this->query->get_course($forum->course);
        $coursecontext = context_course::instance($forum->course);
        $modcontext = $forum->context;

        $author = user_picture::unalias($record, null, 'authorid', 'author');
        $picture = new user_picture($author);
        $picture->size = 64;

        $isreply = !empty($record->parent);
        $subject = $isreply ? $record->subject : $record->discussionname;
        $created = (int) $record->created;
        [$groupkey, $grouplabel] = $this->get_time_group($created);

        return [
            'id' => (int) $record->id,
            'discussionid' => (int) $record->discussion,
            'subject' => format_string($subject, true, ['context' => $modcontext]),
            'discussionname' => format_string($record->discussionname, true, ['context' => $modcontext]),
            'excerpt' => $this->get_excerpt($record, $modcontext),
            'url' => (new url('/mod/forum/discuss.php', ['d' => $record->discussion], 'p' . $record->id))->out(false),
            'authorname' => fullname($author, has_capability('moodle/site:viewfullnames', $modcontext)),
            'authorurl' => (new url('/user/view.php', ['id' => $author->id, 'course' => $forum->course]))->out(false),
            'authorpictureurl' => $picture->get_url($this->page)->out(false),
            'timecreated' => $created,
            'timeiso' => date('c', $created),
            'timefull' => userdate($created, get_string('strftimedatetime', 'langconfig')),
            'timerelative' => $this->get_relative_time($created),
            'groupkey' => $groupkey,
            'grouplabel' => $grouplabel,
            'coursename' => format_string($course->shortname ?? '', true, ['context' => $coursecontext]),
            'coursefullname' => format_string($course->fullname ?? '', true, ['context' => $coursecontext]),
            'courseurl' => (new url('/course/view.php', ['id' => $forum->course]))->out(false),
            'coursecolour' => $forum->course % self::COLOURS,
            'forumname' => format_string($forum->name, true, ['context' => $modcontext]),
            'forumurl' => (new url('/mod/forum/view.php', ['id' => $forum->cmid]))->out(false),
            'isnews' => $forum->type === 'news',
            'isreply' => $isreply,
            'unread' => !empty($record->unread),
            'replycount' => (int) $record->replycount,
        ];
    }

    /**
     * Returns the plain text excerpt of a post.
     *
     * @param stdClass $record
     * @param \context $context
     * @return string
     */
    protected function get_excerpt(stdClass $record, \context $context): string {
        $options = $this->query->get_options();
        if ($options->excerptlines <= 0) {
            return '';
        }
        $html = format_text($record->message, $record->messageformat, ['context' => $context, 'para' => false]);
        // Block-level tags become spaces so that words of consecutive paragraphs are not glued together.
        $html = preg_replace('~<(br|/p|/div|/li|/h[1-6]|/tr|/blockquote)\b[^>]*>~i', ' ', $html);
        $text = html_entity_decode(strip_tags($html), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = trim(preg_replace('/\s+/u', ' ', $text));
        if ($options->excerptlength > 0) {
            $text = shorten_text($text, $options->excerptlength, true);
        }
        return $text;
    }

    /**
     * Returns a short human readable date relative to now.
     *
     * @param int $time
     * @return string
     */
    protected function get_relative_time(int $time): string {
        $now = $this->query->get_now();
        $diff = max(0, $now - $time);
        $midnight = usergetmidnight($now);

        if ($diff < MINSECS) {
            return get_string('justnow', 'block_mylastforummessages');
        }
        if ($diff < HOURSECS) {
            return get_string('minutesago', 'block_mylastforummessages', (int) floor($diff / MINSECS));
        }
        if ($time >= $midnight) {
            return get_string('hoursago', 'block_mylastforummessages', (int) floor($diff / HOURSECS));
        }
        if ($time >= $midnight - DAYSECS) {
            return get_string(
                'yesterdayat',
                'block_mylastforummessages',
                userdate($time, get_string('strftimetime', 'langconfig'))
            );
        }
        if ($time >= $midnight - 6 * DAYSECS) {
            return userdate($time, get_string('strftimedaytime', 'langconfig'));
        }
        return userdate($time, get_string('strftimedateshort', 'langconfig'));
    }

    /**
     * Returns the timeline group of a date.
     *
     * @param int $time
     * @return array [key, label]
     */
    protected function get_time_group(int $time): array {
        $midnight = usergetmidnight($this->query->get_now());
        if ($time >= $midnight) {
            $key = 'today';
        } else if ($time >= $midnight - DAYSECS) {
            $key = 'yesterday';
        } else if ($time >= $midnight - 6 * DAYSECS) {
            $key = 'thisweek';
        } else {
            $key = 'older';
        }
        return [$key, get_string('group:' . $key, 'block_mylastforummessages')];
    }
}
