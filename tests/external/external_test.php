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

use core_external\external_api;

defined('MOODLE_INTERNAL') || die();

global $CFG;
require_once($CFG->dirroot . '/webservice/tests/helpers.php');
require_once($CFG->dirroot . '/user/externallib.php');

/**
 * Tests of the web services.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversClass(get_posts::class)]
#[\PHPUnit\Framework\Attributes\CoversClass(mark_all_read::class)]
final class external_test extends \externallib_advanced_testcase {
    /**
     * Adds a block to the dashboard of a user.
     *
     * @param \stdClass $user
     * @param array $config
     * @return int Block instance id
     */
    protected function add_dashboard_block(\stdClass $user, array $config = []): int {
        global $DB;
        $context = \context_user::instance($user->id);
        return $DB->insert_record('block_instances', (object) [
            'blockname' => 'mylastforummessages',
            'parentcontextid' => $context->id,
            'showinsubcontexts' => 0,
            'pagetypepattern' => 'my-index',
            'subpagepattern' => null,
            'defaultregion' => 'content',
            'defaultweight' => 0,
            'configdata' => base64_encode(serialize((object) $config)),
            'timecreated' => time(),
            'timemodified' => time(),
        ]);
    }

    public function test_get_posts_and_mark_all_read(): void {
        global $CFG;
        $this->resetAfterTest();
        $CFG->forum_trackreadposts = 1;
        $CFG->forum_allowforcedreadtracking = 1;

        $generator = $this->getDataGenerator();
        $course = $generator->create_course();
        $student = $generator->create_and_enrol($course, 'student');
        $teacher = $generator->create_and_enrol($course, 'editingteacher');
        $forum = $generator->create_module('forum', ['course' => $course->id, 'trackingtype' => FORUM_TRACKING_FORCED]);
        $forumgenerator = $generator->get_plugin_generator('mod_forum');
        for ($i = 1; $i <= 3; $i++) {
            $forumgenerator->create_discussion(['course' => $course->id, 'forum' => $forum->id, 'userid' => $teacher->id,
                'name' => 'Discussion ' . $i, 'timemodified' => time() - 100 + $i]);
        }
        $instanceid = $this->add_dashboard_block($student, ['displaypostnumber' => 2, 'layout' => 'timeline']);
        $this->setUser($student);

        $result = external_api::clean_returnvalue(get_posts::execute_returns(), get_posts::execute($instanceid, 'all', 0));
        $this->assertSame('timeline', $result['layout']);
        $this->assertSame(['Discussion 3', 'Discussion 2'], array_column($result['posts'], 'subject'));
        $this->assertTrue($result['hasmore']);
        $this->assertSame(3, $result['unreadcount']);

        $result = external_api::clean_returnvalue(
            get_posts::execute_returns(),
            get_posts::execute($instanceid, 'all', 1, 'cards')
        );
        $this->assertSame('cards', $result['layout']);
        $this->assertSame(['Discussion 1'], array_column($result['posts'], 'subject'));
        $this->assertFalse($result['hasmore']);

        $result = external_api::clean_returnvalue(mark_all_read::execute_returns(), mark_all_read::execute($instanceid));
        $this->assertSame(['count' => 3, 'unreadcount' => 0], $result);
    }

    public function test_get_posts_search(): void {
        $this->resetAfterTest();
        $generator = $this->getDataGenerator();
        $course = $generator->create_course();
        $student = $generator->create_and_enrol($course, 'student');
        $forum = $generator->create_module('forum', ['course' => $course->id]);
        $forumgenerator = $generator->get_plugin_generator('mod_forum');
        $forumgenerator->create_discussion(['course' => $course->id, 'forum' => $forum->id, 'userid' => $student->id,
            'name' => 'Exam dates', 'message' => 'Planning']);
        $forumgenerator->create_discussion(['course' => $course->id, 'forum' => $forum->id, 'userid' => $student->id,
            'name' => 'Holidays', 'message' => 'Planning']);
        $instanceid = $this->add_dashboard_block($student);
        $this->setUser($student);

        $result = external_api::clean_returnvalue(
            get_posts::execute_returns(),
            get_posts::execute($instanceid, 'all', 0, '', '  exam ')
        );
        $this->assertSame(['Exam dates'], array_column($result['posts'], 'subject'));

        $result = external_api::clean_returnvalue(
            get_posts::execute_returns(),
            get_posts::execute($instanceid, 'all', 0, '', 'nothing')
        );
        $this->assertSame([], $result['posts']);
        $this->assertSame(get_string('empty:search:title', 'block_mylastforummessages'), $result['emptytitle']);
        $this->assertSame(get_string('empty:search', 'block_mylastforummessages', 'nothing'), $result['emptymessage']);
    }

    public function test_layout_preference(): void {
        $this->resetAfterTest();
        $user = $this->getDataGenerator()->create_user();
        $instanceid = $this->add_dashboard_block($user);
        $this->setUser($user);

        $name = \block_mylastforummessages\local\options::PREF_LAYOUT . $instanceid;
        $result = \core_user_external::set_user_preferences([['name' => $name, 'value' => 'timeline', 'userid' => 0]]);
        $this->assertEmpty($result['warnings']);
        $options = (new \block_mylastforummessages\local\options())->apply_user_layout($instanceid);
        $this->assertSame('timeline', $options->layout);

        // Invalid values are discarded and the block falls back to the configured layout.
        \core_user_external::set_user_preferences([['name' => $name, 'value' => 'invalid', 'userid' => 0]]);
        $this->assertSame('', get_user_preferences($name));
        $options = (new \block_mylastforummessages\local\options())->apply_user_layout($instanceid);
        $this->assertSame(\block_mylastforummessages\local\options::LAYOUT_LIST, $options->layout);

        // Another user cannot change this preference.
        $other = $this->getDataGenerator()->create_user();
        $result = \core_user_external::set_user_preferences([['name' => $name, 'value' => 'list', 'userid' => $other->id]]);
        $this->assertSame('nopermission', $result['warnings'][0]['warningcode']);
    }

    public function test_dashboard_block_of_another_user_is_refused(): void {
        $this->resetAfterTest();
        $owner = $this->getDataGenerator()->create_user();
        $other = $this->getDataGenerator()->create_user();
        $instanceid = $this->add_dashboard_block($owner);
        $this->setUser($other);

        $this->expectException(\required_capability_exception::class);
        get_posts::execute($instanceid);
    }
}
