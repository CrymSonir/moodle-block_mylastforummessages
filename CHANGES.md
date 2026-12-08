# Changelog

All notable changes to the `block_mylastforummessages` plugin are documented in this file.

## 2.0.0 (2026120802) - 2026-12-08

Complete rewrite of the block. Requires Moodle 5.0 or later.

### Added
- Three layouts: compact list, cards and timeline (grouped by day), plus an "automatic" mode
  choosing cards in the main dashboard region and the list in side regions.
- Filter tabs (All, Unread, Announcements, My discussions) loaded with AJAX, with an unread counter.
- "Show more" button and "Mark all as read" action.
- "View all messages" page with course, filter, period and layout selectors, full text search and paging.
- Per-instance settings: title, layout, number of posts, excerpt length, displayed metadata
  (avatar, course, forum, reply count), forum type, course scope, period, replies and own posts.
- New site-wide defaults for all the instance settings.
- Web services `block_mylastforummessages_get_posts` and `block_mylastforummessages_mark_all_read`.
- The block can be added to course pages and the site home page.
- Loading skeleton, empty states, keyboard accessible tabs and dark mode compatible styles.
- React front-end on Moodle 5.3+ (`js/esm`), with automatic fallback to the Mustache/AMD rendering
  on Moodle 5.0-5.2. Components can be overridden by themes (`swizzle.json`).
- Search field in the block (debounced) and layout switcher (list, cards, timeline) remembered
  per block instance in a user preference.
- Detection of new posts: the block checks for new posts periodically (paused when the browser tab
  is hidden) and offers a "N new posts" button instead of moving the content.
- New site setting "Refresh interval" (disabled, 1, 2, 5 or 10 minutes).
- `search` parameter for the `block_mylastforummessages_get_posts` web service.
- Privacy provider exporting the layout user preferences.
- PHPUnit, Behat and Jest tests.

### Changed
- Posts are fetched with a single SQL query restricted to the forums the user can access.
- The setting "Only announcements" is migrated to the new "Forum type" setting.

### Fixed
- Posts modified in the same second overwrote each other.
- Excerpts could break multibyte (UTF-8) characters.
- Group mode, timed discussions, private replies and Q&A forums were not respected.
- Performance issues on sites with many forums (N+1 queries).

### Removed
- The "Read more" link (the whole post is now clickable).

## 1.1.0 (2026120800) - 2026-12-08

### Changed
- Relicensed the plugin under the GNU GPL v3 (replaced the MIT `LICENSE` file).
- Harmonised file headers: copyright set to Pimenko, author Sylvain Revenu - Pimenko.
- Fixed the language code in the French language file header.

## 2024-07-24

### Changed
- Updated README.

## 2022-05-10

### Changed
- Updated the French plugin title.

## 2020-04-17

### Changed
- Improved the handling of the number of posts to display.

## 2019-05-15

### Added
- Behat test for the block display.

## 1.0.0 (2019051014) - 2019-05-10

### Added
- Initial release.
- French language pack.
- Setting to display only announcement posts.
- "Read more" link.

### Fixed
- CSS file issue.
