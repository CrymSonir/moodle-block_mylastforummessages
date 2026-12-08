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

use context;
use stdClass;

/**
 * Display and filtering options, built from the admin defaults and the block instance configuration.
 *
 * @package    block_mylastforummessages
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class options {
    /** @var string Show every post. */
    public const FILTER_ALL = 'all';
    /** @var string Show unread posts only. */
    public const FILTER_UNREAD = 'unread';
    /** @var string Show posts from announcement forums only. */
    public const FILTER_NEWS = 'news';
    /** @var string Show posts from discussions the user took part in or is subscribed to. */
    public const FILTER_MINE = 'mine';

    /** @var string Every forum type. */
    public const FORUMTYPE_ALL = 'all';
    /** @var string Announcement forums only. */
    public const FORUMTYPE_NEWS = 'news';
    /** @var string Every forum except announcement forums. */
    public const FORUMTYPE_GENERAL = 'general';

    /** @var string Layout chosen depending on the block region. */
    public const LAYOUT_AUTO = 'auto';
    /** @var string Compact list layout. */
    public const LAYOUT_LIST = 'list';
    /** @var string Cards layout. */
    public const LAYOUT_CARDS = 'cards';
    /** @var string Timeline layout. */
    public const LAYOUT_TIMELINE = 'timeline';

    /** @var string Posts from every course of the user. */
    public const SCOPE_ALL = 'all';
    /** @var string Posts from the course the block is displayed in. */
    public const SCOPE_CURRENT = 'current';

    /** @var int Special period value: since the previous login of the user. */
    public const PERIOD_LASTLOGIN = -1;

    /** @var int Maximum number of posts per page. */
    public const MAX_LIMIT = 50;

    /** Maximum length of a search. */
    public const MAX_SEARCH_LENGTH = 100;

    /** Prefix of the user preference storing the layout chosen for a block instance. */
    public const PREF_LAYOUT = 'block_mylastforummessages_layout_';

    /** Default interval between two checks for new posts, in seconds. */
    public const DEFAULT_REFRESH_INTERVAL = 120;

    /** @var int Number of posts per page. */
    public int $limit = 5;
    /** @var int Maximum number of characters of the excerpt. */
    public int $excerptlength = 200;
    /** @var int Number of lines of the excerpt (0 hides it). */
    public int $excerptlines = 2;
    /** @var string One of the FORUMTYPE_* constants. */
    public string $forumtype = self::FORUMTYPE_ALL;
    /** @var int Restrict to this course id (0 = every course of the user). */
    public int $courseid = 0;
    /** @var int Number of days to look back (0 = unlimited, -1 = since last login). */
    public int $period = 0;
    /** @var bool Include replies or only discussion first posts. */
    public bool $includereplies = false;
    /** @var bool Include posts written by the current user. */
    public bool $includeown = true;
    /** @var string One of the FILTER_* constants. */
    public string $filter = self::FILTER_ALL;
    /** @var string Free text search. */
    public string $search = '';
    /** @var string One of the LAYOUT_* constants (never auto once resolved). */
    public string $layout = self::LAYOUT_LIST;
    /** @var bool Display the author picture. */
    public bool $showavatar = true;
    /** @var bool Display the course badge. */
    public bool $showcourse = true;
    /** @var bool Display the forum name. */
    public bool $showforum = true;
    /** @var bool Display the number of replies. */
    public bool $showreplycount = true;
    /** @var bool Display the filter tabs. */
    public bool $showtabs = true;

    /** @var int Interval between two checks for new posts, in seconds (0 to disable). */
    public int $refreshinterval = self::DEFAULT_REFRESH_INTERVAL;

    /**
     * Returns the admin defaults.
     *
     * @return options
     */
    public static function defaults(): options {
        $config = get_config('block_mylastforummessages');
        $options = new self();
        $options->limit = self::clean_limit($config->displaypostnumber ?? $options->limit);
        $options->excerptlength = max(0, (int) ($config->messagelenghtmax ?? $options->excerptlength));
        $options->excerptlines = max(0, (int) ($config->excerptlines ?? $options->excerptlines));
        $options->forumtype = self::clean_forumtype($config->forumtype ?? $options->forumtype);
        $options->period = (int) ($config->period ?? $options->period);
        $options->includereplies = !empty($config->includereplies ?? $options->includereplies);
        $options->includeown = !empty($config->includeown ?? $options->includeown);
        $options->layout = self::clean_layout($config->layout ?? self::LAYOUT_AUTO);
        $options->showtabs = !empty($config->showtabs ?? $options->showtabs);
        $options->refreshinterval = max(0, (int) ($config->refreshinterval ?? $options->refreshinterval));
        return $options;
    }

    /**
     * Builds the options of a block instance.
     *
     * @param stdClass|null $config The block instance configuration.
     * @param context|null $parentcontext The context the block is displayed in.
     * @param string $region The region the block is displayed in.
     * @return options
     */
    public static function from_block_config(?stdClass $config, ?context $parentcontext = null, string $region = ''): options {
        $options = self::defaults();
        $config = $config ?? new stdClass();

        if (isset($config->displaypostnumber)) {
            $options->limit = self::clean_limit($config->displaypostnumber);
        }
        if (isset($config->excerptlines)) {
            $options->excerptlines = max(0, (int) $config->excerptlines);
        }
        if (isset($config->forumtype)) {
            $options->forumtype = self::clean_forumtype($config->forumtype);
        }
        if (isset($config->period)) {
            $options->period = (int) $config->period;
        }
        foreach (['includereplies', 'includeown', 'showavatar', 'showcourse', 'showforum', 'showreplycount', 'showtabs'] as $flag) {
            if (isset($config->$flag)) {
                $options->$flag = !empty($config->$flag);
            }
        }
        if (isset($config->layout)) {
            $options->layout = self::clean_layout($config->layout);
        }
        $options->resolve_layout($region);

        if (($config->coursescope ?? self::SCOPE_ALL) === self::SCOPE_CURRENT && $parentcontext) {
            $coursecontext = $parentcontext->get_course_context(false);
            if ($coursecontext && $coursecontext->instanceid != SITEID) {
                $options->courseid = (int) $coursecontext->instanceid;
            }
        }

        return $options;
    }

    /**
     * Replaces the automatic layout by a concrete one depending on the region.
     *
     * @param string $region The block region, wide regions get the cards layout.
     * @return options
     */
    public function resolve_layout(string $region = ''): options {
        if ($this->layout === self::LAYOUT_AUTO) {
            $this->layout = ($region === 'content') ? self::LAYOUT_CARDS : self::LAYOUT_LIST;
        }
        return $this;
    }

    /**
     * Applies the layout chosen by the user for a block instance, if any.
     *
     * @param int $instanceid The block instance id.
     * @param stdClass|null $user The user, defaults to the current user.
     * @return options
     */
    public function apply_user_layout(int $instanceid, ?stdClass $user = null): options {
        $layout = get_user_preferences(self::PREF_LAYOUT . $instanceid, '', $user);
        if (in_array($layout, [self::LAYOUT_LIST, self::LAYOUT_CARDS, self::LAYOUT_TIMELINE], true)) {
            $this->layout = $layout;
        }
        return $this;
    }

    /**
     * Sets the active filter.
     *
     * @param string $filter
     * @return options
     */
    public function set_filter(string $filter): options {
        $allowed = [self::FILTER_ALL, self::FILTER_UNREAD, self::FILTER_NEWS, self::FILTER_MINE];
        $this->filter = in_array($filter, $allowed, true) ? $filter : self::FILTER_ALL;
        return $this;
    }

    /**
     * Returns the available filter tabs given the configuration.
     *
     * @param bool $cantrack Whether the user can track forums.
     * @return string[]
     */
    public function get_available_filters(bool $cantrack): array {
        $filters = [self::FILTER_ALL];
        if ($cantrack) {
            $filters[] = self::FILTER_UNREAD;
        }
        if ($this->forumtype === self::FORUMTYPE_ALL) {
            $filters[] = self::FILTER_NEWS;
        }
        $filters[] = self::FILTER_MINE;
        return $filters;
    }

    /**
     * Returns the choices of the interval between two checks for new posts.
     *
     * @return array
     */
    public static function get_refresh_interval_choices(): array {
        return [
            0 => get_string('never'),
            60 => get_string('numminutes', 'core', 1),
            120 => get_string('numminutes', 'core', 2),
            300 => get_string('numminutes', 'core', 5),
            600 => get_string('numminutes', 'core', 10),
        ];
    }

    /**
     * Cleans a free text search.
     *
     * @param string $search
     * @return string
     */
    public static function clean_search(string $search): string {
        return \core_text::substr(trim(clean_param($search, PARAM_TEXT)), 0, self::MAX_SEARCH_LENGTH);
    }

    /**
     * Cleans a limit value.
     *
     * @param mixed $limit
     * @return int
     */
    public static function clean_limit($limit): int {
        return min(self::MAX_LIMIT, max(1, (int) $limit));
    }

    /**
     * Cleans a forum type value.
     *
     * @param mixed $forumtype
     * @return string
     */
    public static function clean_forumtype($forumtype): string {
        $allowed = [self::FORUMTYPE_ALL, self::FORUMTYPE_NEWS, self::FORUMTYPE_GENERAL];
        return in_array($forumtype, $allowed, true) ? $forumtype : self::FORUMTYPE_ALL;
    }

    /**
     * Cleans a layout value.
     *
     * @param mixed $layout
     * @return string
     */
    public static function clean_layout($layout): string {
        $allowed = [self::LAYOUT_AUTO, self::LAYOUT_LIST, self::LAYOUT_CARDS, self::LAYOUT_TIMELINE];
        return in_array($layout, $allowed, true) ? $layout : self::LAYOUT_AUTO;
    }

    /**
     * Returns the layout choices.
     *
     * @return array
     */
    public static function get_layout_choices(): array {
        $component = 'block_mylastforummessages';
        return [
            self::LAYOUT_AUTO => get_string('layout:auto', $component),
            self::LAYOUT_LIST => get_string('layout:list', $component),
            self::LAYOUT_CARDS => get_string('layout:cards', $component),
            self::LAYOUT_TIMELINE => get_string('layout:timeline', $component),
        ];
    }

    /**
     * Returns the forum type choices.
     *
     * @return array
     */
    public static function get_forumtype_choices(): array {
        $component = 'block_mylastforummessages';
        return [
            self::FORUMTYPE_ALL => get_string('forumtype:all', $component),
            self::FORUMTYPE_NEWS => get_string('forumtype:news', $component),
            self::FORUMTYPE_GENERAL => get_string('forumtype:general', $component),
        ];
    }

    /**
     * Returns the period choices.
     *
     * @return array
     */
    public static function get_period_choices(): array {
        $component = 'block_mylastforummessages';
        return [
            0 => get_string('period:unlimited', $component),
            1 => get_string('period:days', $component, 1),
            7 => get_string('period:days', $component, 7),
            30 => get_string('period:days', $component, 30),
            90 => get_string('period:days', $component, 90),
            365 => get_string('period:days', $component, 365),
            self::PERIOD_LASTLOGIN => get_string('period:lastlogin', $component),
        ];
    }

    /**
     * Returns the excerpt length choices.
     *
     * @return array
     */
    public static function get_excerpt_choices(): array {
        $component = 'block_mylastforummessages';
        $choices = [0 => get_string('excerpt:none', $component)];
        foreach ([1, 2, 3, 5] as $lines) {
            $choices[$lines] = get_string('excerpt:lines', $component, $lines);
        }
        return $choices;
    }
}
