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

/**
 * Tests of the posts query and formatter.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversClass(post_query::class)]
#[\PHPUnit\Framework\Attributes\CoversClass(post_formatter::class)]
final class post_query_test extends \advanced_testcase {
    /** @var \stdClass */
    protected $course;
    /** @var \stdClass */
    protected $student;
    /** @var \stdClass */
    protected $teacher;
    /** @var \mod_forum_generator */
    protected $forumgenerator;

    protected function setUp(): void {
        parent::setUp();
        $this->resetAfterTest();
        $generator = $this->getDataGenerator();
        $this->course = $generator->create_course();
        $this->student = $generator->create_and_enrol($this->course, 'student');
        $this->teacher = $generator->create_and_enrol($this->course, 'editingteacher');
        $this->forumgenerator = $generator->get_plugin_generator('mod_forum');
    }

    /**
     * Creates a discussion.
     *
     * @param \stdClass $forum
     * @param \stdClass $user
     * @param array $extra
     * @return \stdClass
     */
    protected function discussion(\stdClass $forum, \stdClass $user, array $extra = []): \stdClass {
        global $DB;
        $discussion = $this->forumgenerator->create_discussion(array_merge([
            'course' => $forum->course,
            'forum' => $forum->id,
            'userid' => $user->id,
        ], $extra));
        $discussion->firstpost = $DB->get_field('forum_discussions', 'firstpost', ['id' => $discussion->id]);
        return $discussion;
    }

    /**
     * Returns the subjects returned for a user.
     *
     * @param \stdClass $user
     * @param options $options
     * @param int $page
     * @return string[]
     */
    protected function subjects(\stdClass $user, options $options, int $page = 0): array {
        [$posts] = (new post_query($user, $options))->get_posts($page);
        return array_map(fn($post) => $post->parent ? $post->subject : $post->discussionname, $posts);
    }

    /**
     * Builds options.
     *
     * @param array $values
     * @return options
     */
    protected function options(array $values = []): options {
        $options = new options();
        $options->limit = 10;
        foreach ($values as $key => $value) {
            $options->$key = $value;
        }
        return $options;
    }

    public function test_posts_created_in_the_same_second_are_all_returned_newest_first(): void {
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id]);
        $time = time() - 100;
        $this->discussion($forum, $this->teacher, ['name' => 'A', 'timemodified' => $time]);
        $this->discussion($forum, $this->teacher, ['name' => 'B', 'timemodified' => $time]);
        $this->discussion($forum, $this->teacher, ['name' => 'C', 'timemodified' => $time + 10]);

        $this->assertSame(['C', 'B', 'A'], $this->subjects($this->student, $this->options()));
    }

    public function test_pagination(): void {
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id]);
        for ($i = 1; $i <= 5; $i++) {
            $this->discussion($forum, $this->teacher, ['name' => 'D' . $i, 'timemodified' => time() - 100 + $i]);
        }
        $query = new post_query($this->student, $this->options(['limit' => 2]));

        [$posts, $hasmore] = $query->get_posts(0);
        $this->assertCount(2, $posts);
        $this->assertTrue($hasmore);
        [$posts, $hasmore] = $query->get_posts(2);
        $this->assertCount(1, $posts);
        $this->assertFalse($hasmore);
    }

    public function test_only_accessible_forums_are_used(): void {
        $generator = $this->getDataGenerator();
        $visible = $generator->create_module('forum', ['course' => $this->course->id]);
        $hidden = $generator->create_module('forum', ['course' => $this->course->id, 'visible' => 0]);
        $othercourse = $generator->create_course();
        $other = $generator->create_module('forum', ['course' => $othercourse->id]);
        $this->discussion($visible, $this->teacher, ['name' => 'Visible']);
        $this->discussion($hidden, $this->teacher, ['name' => 'Hidden']);
        $this->discussion($other, $this->teacher, ['name' => 'Other course']);

        $this->assertSame(['Visible'], $this->subjects($this->student, $this->options()));
    }

    public function test_forum_type_and_news_filter(): void {
        $generator = $this->getDataGenerator();
        $news = $generator->create_module('forum', ['course' => $this->course->id, 'type' => 'news']);
        $general = $generator->create_module('forum', ['course' => $this->course->id]);
        $this->discussion($news, $this->teacher, ['name' => 'News', 'timemodified' => time() - 10]);
        $this->discussion($general, $this->teacher, ['name' => 'General', 'timemodified' => time() - 20]);

        $this->assertSame(['News'], $this->subjects($this->student, $this->options(['forumtype' => options::FORUMTYPE_NEWS])));
        $this->assertSame(
            ['General'],
            $this->subjects($this->student, $this->options(['forumtype' => options::FORUMTYPE_GENERAL]))
        );
        $this->assertSame(['News'], $this->subjects($this->student, $this->options(['filter' => options::FILTER_NEWS])));
        $this->assertSame(['News', 'General'], $this->subjects($this->student, $this->options()));
    }

    public function test_separate_groups(): void {
        $generator = $this->getDataGenerator();
        $groupa = $generator->create_group(['courseid' => $this->course->id]);
        $groupb = $generator->create_group(['courseid' => $this->course->id]);
        $generator->create_group_member(['groupid' => $groupa->id, 'userid' => $this->student->id]);
        $forum = $generator->create_module('forum', ['course' => $this->course->id, 'groupmode' => SEPARATEGROUPS]);
        $this->discussion($forum, $this->teacher, ['name' => 'Group A', 'groupid' => $groupa->id, 'timemodified' => time() - 10]);
        $this->discussion($forum, $this->teacher, ['name' => 'Group B', 'groupid' => $groupb->id, 'timemodified' => time() - 20]);
        $this->discussion($forum, $this->teacher, ['name' => 'Everybody', 'timemodified' => time() - 30]);

        $this->assertSame(['Group A', 'Everybody'], $this->subjects($this->student, $this->options()));
        $this->assertSame(['Group A', 'Group B', 'Everybody'], $this->subjects($this->teacher, $this->options()));
    }

    public function test_replies_private_replies_and_own_posts(): void {
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id]);
        $other = $this->getDataGenerator()->create_and_enrol($this->course, 'student');
        $discussion = $this->discussion($forum, $this->student, ['name' => 'Question', 'timemodified' => time() - 50]);
        $this->forumgenerator->create_post(['discussion' => $discussion->id, 'parent' => $discussion->firstpost,
            'userid' => $this->teacher->id, 'subject' => 'Public reply', 'created' => time() - 40]);
        $this->forumgenerator->create_post(['discussion' => $discussion->id, 'parent' => $discussion->firstpost,
            'userid' => $this->teacher->id, 'subject' => 'Private reply',
            'privatereplyto' => $this->student->id, 'created' => time() - 30]);

        $this->assertSame(['Question'], $this->subjects($other, $this->options()));
        $this->assertSame(['Public reply', 'Question'], $this->subjects($other, $this->options(['includereplies' => true])));
        $this->assertSame(
            ['Private reply', 'Public reply', 'Question'],
            $this->subjects($this->student, $this->options(['includereplies' => true]))
        );
        $this->assertSame(
            ['Private reply', 'Public reply'],
            $this->subjects($this->student, $this->options(['includereplies' => true, 'includeown' => false]))
        );
    }

    public function test_mine_filter_period_and_search(): void {
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id]);
        $old = $this->discussion($forum, $this->teacher, ['name' => 'Old topic', 'timemodified' => time() - 10 * DAYSECS]);
        $this->discussion($forum, $this->teacher, ['name' => 'Recent topic', 'message' => 'Déjà vu', 'timemodified' => time()]);
        $this->forumgenerator->create_post(['discussion' => $old->id, 'parent' => $old->firstpost, 'userid' => $this->student->id,
            'created' => time() - 9 * DAYSECS]);

        $this->assertSame(['Old topic'], $this->subjects($this->student, $this->options(['filter' => options::FILTER_MINE])));
        $this->assertSame(['Recent topic'], $this->subjects($this->student, $this->options(['period' => 7])));
        $this->assertSame(['Recent topic'], $this->subjects($this->student, $this->options(['search' => 'déjà'])));
    }

    public function test_unread_count_and_mark_all_read(): void {
        global $CFG;
        $CFG->forum_trackreadposts = 1;
        $CFG->forum_allowforcedreadtracking = 1;
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id,
            'trackingtype' => FORUM_TRACKING_FORCED]);
        $this->discussion($forum, $this->teacher, ['name' => 'One', 'timemodified' => time() - 20]);
        $this->discussion($forum, $this->teacher, ['name' => 'Two', 'timemodified' => time() - 10]);
        $this->discussion($forum, $this->student, ['name' => 'Mine', 'timemodified' => time() - 5]);

        $query = new post_query($this->student, $this->options());
        $this->assertTrue($query->can_track());
        $this->assertSame(2, $query->count_unread());
        [$posts] = $query->get_posts();
        $this->assertSame(
            ['Mine' => 0, 'Two' => 1, 'One' => 1],
            array_combine(array_column($posts, 'discussionname'), array_map('intval', array_column($posts, 'unread')))
        );
        $this->assertSame(['Two', 'One'], $this->subjects($this->student, $this->options(['filter' => options::FILTER_UNREAD])));

        $this->assertSame(2, $query->mark_all_read());
        $this->assertSame(0, $query->count_unread());
    }

    public function test_formatter_excerpt_is_utf8_safe_plain_text(): void {
        global $PAGE;
        $forum = $this->getDataGenerator()->create_module('forum', ['course' => $this->course->id, 'type' => 'news']);
        $this->discussion($forum, $this->teacher, ['name' => 'Été', 'timemodified' => time() - 120,
            'message' => '<p>Éléphant <strong>àéèùç</strong> &amp;</p><p>' . str_repeat('é', 50) . '</p>']);

        $options = $this->options(['excerptlength' => 20]);
        $query = new post_query($this->student, $options);
        $data = (new post_formatter($query, $PAGE))->export_page();

        $this->assertTrue($data['hasposts']);
        $post = $data['posts'][0];
        $this->assertSame('Été', $post['subject']);
        $this->assertTrue($post['isnews']);
        $this->assertStringNotContainsString('<', $post['excerpt']);
        $this->assertTrue(mb_check_encoding($post['excerpt'], 'UTF-8'));
        $this->assertStringStartsWith('Éléphant àéèùç &', $post['excerpt']);
        $this->assertLessThanOrEqual(20, \core_text::strlen($post['excerpt']));
        $now = $query->get_now();
        $this->assertSame($now - 120 >= usergetmidnight($now) ? 'today' : 'yesterday', $post['groupkey']);
        $this->assertSame(get_string('minutesago', 'block_mylastforummessages', 2), $post['timerelative']);
    }
}
