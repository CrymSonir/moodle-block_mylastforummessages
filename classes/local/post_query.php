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

use stdClass;

defined('MOODLE_INTERNAL') || die();

require_once($CFG->dirroot . '/mod/forum/lib.php');

/**
 * Fetches the latest forum posts a user is allowed to see, using a single SQL query.
 *
 * Access rules (course visibility, activity availability, group mode, timed discussions,
 * private replies and Q&A forums) are resolved per forum and turned into SQL conditions.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class post_query {
    /** @var int Maximum number of posts marked as read in one call. */
    public const MAX_MARK_READ = 5000;

    /** @var stdClass The user the posts are fetched for. */
    protected stdClass $user;

    /** @var options The display and filtering options. */
    protected options $options;

    /** @var int Reference timestamp. */
    protected int $now;

    /** @var array|null Accessible forums indexed by id. */
    protected ?array $forums = null;

    /** @var array Courses of the accessible forums indexed by id. */
    protected array $courses = [];

    /** @var int Counter used to generate unique SQL parameter names. */
    protected int $paramcount = 0;

    /**
     * Constructor.
     *
     * @param stdClass $user The user record (must contain the trackforums and lastlogin fields).
     * @param options $options The display and filtering options.
     * @param int|null $now Reference timestamp, mainly for unit tests.
     */
    public function __construct(stdClass $user, options $options, ?int $now = null) {
        $this->user = $user;
        $this->options = $options;
        $this->now = $now ?? time();
    }

    /**
     * Returns the options.
     *
     * @return options
     */
    public function get_options(): options {
        return $this->options;
    }

    /**
     * Returns the reference timestamp.
     *
     * @return int
     */
    public function get_now(): int {
        return $this->now;
    }

    /**
     * Whether the user can track read posts in at least one accessible forum.
     *
     * @return bool
     */
    public function can_track(): bool {
        foreach ($this->get_forums() as $forum) {
            if ($forum->tracked) {
                return true;
            }
        }
        return false;
    }

    /**
     * Returns the course record of an accessible forum.
     *
     * @param int $courseid
     * @return stdClass|null
     */
    public function get_course(int $courseid): ?stdClass {
        $this->get_forums();
        return $this->courses[$courseid] ?? null;
    }

    /**
     * Returns the forums the user can read, indexed by forum id.
     *
     * Each forum contains: id, course, type, name, cmid, context, tracked and the access restrictions.
     *
     * @return stdClass[]
     */
    public function get_forums(): array {
        global $CFG, $DB;

        if ($this->forums !== null) {
            return $this->forums;
        }

        $this->forums = [];
        $cms = [];
        foreach ($this->get_candidate_courses() as $course) {
            $modinfo = get_fast_modinfo($course, $this->user->id);
            foreach ($modinfo->get_instances_of('forum') as $forumid => $cm) {
                if (!$cm->uservisible || !has_capability('mod/forum:viewdiscussion', $cm->context, $this->user)) {
                    continue;
                }
                $cms[$forumid] = $cm;
                $this->courses[$course->id] = $modinfo->get_course();
            }
        }
        if (!$cms) {
            return $this->forums;
        }

        $records = $DB->get_records_list('forum', 'id', array_keys($cms), '', 'id, course, type, name, trackingtype');
        $usergroups = [];
        foreach ($records as $record) {
            $cm = $cms[$record->id];
            $context = $cm->context;

            if ($this->options->forumtype === options::FORUMTYPE_NEWS && $record->type !== 'news') {
                continue;
            }
            if ($this->options->forumtype === options::FORUMTYPE_GENERAL && $record->type === 'news') {
                continue;
            }

            $forum = new stdClass();
            $forum->id = (int) $record->id;
            $forum->course = (int) $record->course;
            $forum->type = $record->type;
            $forum->name = $record->name;
            $forum->cmid = (int) $cm->id;
            $forum->context = $context;
            $forum->tracked = forum_tp_is_tracked($record, $this->user);

            $forum->groupids = null;
            $groupmode = groups_get_activity_groupmode($cm, $this->courses[$forum->course]);
            if ($groupmode == SEPARATEGROUPS && !has_capability('moodle/site:accessallgroups', $context, $this->user)) {
                if (!isset($usergroups[$forum->course])) {
                    $usergroups[$forum->course] = groups_get_user_groups($forum->course, $this->user->id)[0] ?? [];
                }
                $forum->groupids = array_merge([-1], array_values($usergroups[$forum->course]));
            }

            $forum->timedrestricted = !empty($CFG->forum_enabletimedposts)
                && !has_capability('mod/forum:viewhiddentimedposts', $context, $this->user);
            $forum->privaterestricted = !has_capability('mod/forum:readprivatereplies', $context, $this->user);
            $forum->qandarestricted = $forum->type === 'qanda'
                && !has_capability('mod/forum:viewqandawithoutposting', $context, $this->user);

            $this->forums[$forum->id] = $forum;
        }

        return $this->forums;
    }

    /**
     * Returns a page of posts.
     *
     * @param int $page Zero based page number.
     * @return array [stdClass[] posts, bool hasmore]
     */
    public function get_posts(int $page = 0): array {
        global $DB;

        $where = $this->build_where();
        if ($where === null) {
            return [[], false];
        }
        [$wheresql, $params] = $where;
        [$unreadsql, $unreadparams] = $this->build_unread_select();

        $userfields = \core_user\fields::for_userpic()->get_sql('u', true, 'author', 'authorid');

        $sql = "SELECT p.id, p.discussion, p.parent, p.userid, p.created, p.modified, p.subject,
                       p.message, p.messageformat, p.privatereplyto,
                       d.name AS discussionname, d.forum, d.course,
                       (SELECT COUNT(rp.id)
                          FROM {forum_posts} rp
                         WHERE rp.discussion = p.discussion AND rp.parent <> 0 AND rp.deleted = 0) AS replycount,
                       $unreadsql AS unread
                       {$userfields->selects}
                  FROM {forum_posts} p
                  JOIN {forum_discussions} d ON d.id = p.discussion
                  JOIN {user} u ON u.id = p.userid
             LEFT JOIN {forum_read} fr ON fr.postid = p.id AND fr.userid = :fruserid
                       {$userfields->joins}
                 WHERE $wheresql
              ORDER BY p.created DESC, p.id DESC";
        $params = array_merge($params, $unreadparams, $userfields->params, ['fruserid' => $this->user->id]);

        $limit = $this->options->limit;
        $records = array_values($DB->get_records_sql($sql, $params, max(0, $page) * $limit, $limit + 1));
        $hasmore = count($records) > $limit;

        return [array_slice($records, 0, $limit), $hasmore];
    }

    /**
     * Counts the unread posts matching the options (ignoring the active filter).
     *
     * @return int
     */
    public function count_unread(): int {
        global $DB;

        $where = $this->build_where(options::FILTER_UNREAD);
        if ($where === null) {
            return 0;
        }
        [$wheresql, $params] = $where;
        $sql = "SELECT COUNT(p.id)
                  FROM {forum_posts} p
                  JOIN {forum_discussions} d ON d.id = p.discussion
             LEFT JOIN {forum_read} fr ON fr.postid = p.id AND fr.userid = :fruserid
                 WHERE $wheresql";
        return $DB->count_records_sql($sql, array_merge($params, ['fruserid' => $this->user->id]));
    }

    /**
     * Marks every unread post matching the options (ignoring the active filter) as read.
     *
     * @return int Number of posts marked as read.
     */
    public function mark_all_read(): int {
        global $DB;

        $where = $this->build_where(options::FILTER_UNREAD);
        if ($where === null) {
            return 0;
        }
        [$wheresql, $params] = $where;
        $sql = "SELECT p.id
                  FROM {forum_posts} p
                  JOIN {forum_discussions} d ON d.id = p.discussion
             LEFT JOIN {forum_read} fr ON fr.postid = p.id AND fr.userid = :fruserid
                 WHERE $wheresql";
        $postids = $DB->get_fieldset_sql($sql, array_merge($params, ['fruserid' => $this->user->id]));
        $postids = array_slice($postids, 0, self::MAX_MARK_READ);
        if ($postids) {
            forum_tp_mark_posts_read($this->user, $postids);
        }
        return count($postids);
    }

    /**
     * Returns the courses where forums are looked for.
     *
     * @return stdClass[]
     */
    protected function get_candidate_courses(): array {
        if ($this->options->courseid) {
            $course = get_course($this->options->courseid);
            return can_access_course($course, $this->user) ? [$course->id => $course] : [];
        }
        $courses = enrol_get_all_users_courses($this->user->id, true);
        // Site announcements are visible to every user without enrolment.
        $courses[SITEID] = get_site();
        return $courses;
    }

    /**
     * Builds the WHERE clause.
     *
     * @param string|null $filter The filter to apply, defaults to the options one.
     * @return array|null [sql, params] or null when nothing can match.
     */
    protected function build_where(?string $filter = null): ?array {
        global $DB;

        $filter = $filter ?? $this->options->filter;
        $forums = $this->get_forums();

        if ($filter === options::FILTER_NEWS) {
            $forums = array_filter($forums, fn($forum) => $forum->type === 'news');
        } else if ($filter === options::FILTER_UNREAD) {
            $forums = array_filter($forums, fn($forum) => $forum->tracked);
        }
        if (!$forums) {
            return null;
        }

        $where = ['p.deleted = 0'];
        $params = [];

        // Access rules, one OR clause per restricted forum and a single IN() for the others.
        $clauses = [];
        $unrestricted = [];
        foreach ($forums as $forum) {
            $conditions = [];
            if ($forum->groupids !== null) {
                [$insql, $inparams] = $DB->get_in_or_equal($forum->groupids, SQL_PARAMS_NAMED, $this->param('mlfmin') . '_');
                $conditions[] = "d.groupid $insql";
                $params += $inparams;
            }
            if ($forum->timedrestricted) {
                $u = $this->param();
                $n1 = $this->param();
                $n2 = $this->param();
                $conditions[] = "(d.userid = :$u OR (d.timestart <= :$n1 AND (d.timeend = 0 OR d.timeend > :$n2)))";
                $params += [$u => $this->user->id, $n1 => $this->now, $n2 => $this->now];
            }
            if ($forum->privaterestricted) {
                $u1 = $this->param();
                $u2 = $this->param();
                $conditions[] = "(p.privatereplyto = 0 OR p.privatereplyto = :$u1 OR p.userid = :$u2)";
                $params += [$u1 => $this->user->id, $u2 => $this->user->id];
            }
            if ($forum->qandarestricted) {
                $u = $this->param();
                $conditions[] = "(p.parent = 0 OR EXISTS (SELECT 1 FROM {forum_posts} qp
                                                           WHERE qp.discussion = p.discussion AND qp.userid = :$u))";
                $params += [$u => $this->user->id];
            }

            if ($conditions) {
                $f = $this->param();
                $clauses[] = "(d.forum = :$f AND " . implode(' AND ', $conditions) . ')';
                $params[$f] = $forum->id;
            } else {
                $unrestricted[] = $forum->id;
            }
        }
        if ($unrestricted) {
            [$insql, $inparams] = $DB->get_in_or_equal($unrestricted, SQL_PARAMS_NAMED, $this->param('mlfmin') . '_');
            $clauses[] = "d.forum $insql";
            $params += $inparams;
        }
        $where[] = '(' . implode(' OR ', $clauses) . ')';

        if ($filter === options::FILTER_UNREAD) {
            $c = $this->param();
            $where[] = "fr.id IS NULL AND p.modified >= :$c";
            $params[$c] = $this->get_read_cutoff();
        } else if ($filter === options::FILTER_MINE) {
            $u1 = $this->param();
            $u2 = $this->param();
            $where[] = "(EXISTS (SELECT 1 FROM {forum_posts} mp WHERE mp.discussion = p.discussion AND mp.userid = :$u1)
                         OR EXISTS (SELECT 1 FROM {forum_discussion_subs} ds
                                     WHERE ds.discussion = p.discussion AND ds.userid = :$u2 AND ds.preference > 0))";
            $params += [$u1 => $this->user->id, $u2 => $this->user->id];
        }

        if (!$this->options->includereplies) {
            $where[] = 'p.parent = 0';
        }
        if (!$this->options->includeown || $filter === options::FILTER_UNREAD) {
            $u = $this->param();
            $where[] = "p.userid <> :$u";
            $params[$u] = $this->user->id;
        }

        $since = $this->get_since();
        if ($since) {
            $s = $this->param();
            $where[] = "p.created >= :$s";
            $params[$s] = $since;
        }

        $search = trim($this->options->search);
        if ($search !== '') {
            $s1 = $this->param();
            $s2 = $this->param();
            $like = '%' . $DB->sql_like_escape($search) . '%';
            $where[] = '(' . $DB->sql_like('p.subject', ":$s1", false) . ' OR ' . $DB->sql_like('p.message', ":$s2", false) . ')';
            $params += [$s1 => $like, $s2 => $like];
        }

        return [implode(' AND ', $where), $params];
    }

    /**
     * Builds the SQL expression flagging unread posts.
     *
     * @return array [sql, params]
     */
    protected function build_unread_select(): array {
        global $DB;

        $tracked = array_keys(array_filter($this->get_forums(), fn($forum) => $forum->tracked));
        if (!$tracked) {
            return ['0', []];
        }
        [$insql, $params] = $DB->get_in_or_equal($tracked, SQL_PARAMS_NAMED, $this->param('mlfmin') . '_');
        $c = $this->param();
        $u = $this->param();
        $params[$c] = $this->get_read_cutoff();
        $params[$u] = $this->user->id;
        return ["CASE WHEN fr.id IS NULL AND p.modified >= :$c AND p.userid <> :$u AND d.forum $insql THEN 1 ELSE 0 END",
            $params];
    }

    /**
     * Returns the timestamp before which posts are considered as read by the forum module.
     *
     * @return int
     */
    protected function get_read_cutoff(): int {
        global $CFG;
        return $this->now - ((int) $CFG->forum_oldpostdays * DAYSECS);
    }

    /**
     * Returns the lower bound of the post creation date, or 0 for no limit.
     *
     * @return int
     */
    protected function get_since(): int {
        if ($this->options->period === options::PERIOD_LASTLOGIN) {
            return (int) ($this->user->lastlogin ?? 0);
        }
        if ($this->options->period > 0) {
            return $this->now - $this->options->period * DAYSECS;
        }
        return 0;
    }

    /**
     * Returns a unique SQL parameter name.
     *
     * @param string $prefix
     * @return string
     */
    protected function param(string $prefix = 'mlfm'): string {
        return $prefix . ($this->paramcount++);
    }
}
