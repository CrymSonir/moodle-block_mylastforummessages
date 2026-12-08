# My Last Forum Messages Block for Moodle

## Plugin Overview

The "My Last Forum Messages" block is a Moodle plugin that displays a user's most recent forum messages within their courses. This block aims to provide quick access to recent forum activity, enhancing user engagement and communication within the Moodle platform.

## Plugin Objectives

The main objectives of this plugin are to:

1. Provide users with easy access to their recent forum contributions.
2. Increase awareness of ongoing forum discussions.
3. Encourage more frequent participation in course forums.
4. Improve the overall user experience by centralizing recent forum activity.

## Features Added to Moodle

- Displays the latest forum posts of the user's courses (or of the current course).
- Three layouts: compact list, cards and timeline, plus an automatic mode depending on the block region.
- Filter tabs: All, Unread, Announcements and My discussions, with an unread counter.
- "Show more" and "Mark all as read" actions without page reload.
- Search field and layout switcher in the block; the chosen layout is remembered for each user.
- Periodic detection of new posts, with a "N new posts" button (configurable refresh interval).
- React interface on Moodle 5.3 and later, with an automatic fallback to the classic rendering on Moodle 5.0 to 5.2.
- "View all messages" page with filters, search and paging.
- Respects forum access rules: visibility, group mode, timed discussions, private replies and Q&A forums.
- Works on the dashboard, course pages and the site home page, with dark mode support.

## Configuration and Settings

The plugin can be configured at both site and block instance levels:

1. Site-level defaults (Site administration > Plugins > Blocks > My last forum messages):
   - Layout, number of posts, excerpt length and lines
   - Forum type, period, replies and own posts
   - Filter tabs display
   - Refresh interval for the new posts detection

2. Block instance configuration:
   - Title and layout
   - Number of posts and excerpt lines
   - Displayed metadata: avatar, course, forum, reply count, filter tabs
   - Forum type, course scope (on course pages), period, replies and own posts

## Installation

1. Download the plugin ZIP file.
2. Log in to your Moodle site as an administrator and go to Site Administration > Plugins > Install plugins.
3. Upload the ZIP file.
4. Follow the on-screen installation instructions.

Alternatively, you can install the plugin manually by extracting the contents of the ZIP file into the folder:
`{your/moodle/dirroot}/blocks/mylastforummessages`

Then, visit the admin notifications page to complete the installation.

## Compatibility

This plugin requires Moodle 5.0 or later (version 2.0.0). Use version 1.1.0 for older Moodle versions. It is regularly tested and updated to ensure compatibility with the latest versions of Moodle.

## Development

The React sources are in `js/esm/src` (TypeScript). From the Moodle root:

- Build: `npx grunt esm` (generates `js/esm/build`, which must be committed).
- Unit tests: `npx jest public/blocks/mylastforummessages`.
- Lint: `npx eslint public/blocks/mylastforummessages/js/esm/src`.

The AMD modules (`amd/src`) and Mustache templates are still used by the "View all messages" page
and by the block on Moodle versions without React support.

## Maintenance Responsibility

The "My Last Forum Messages" block is developed and maintained by the Pimenko team. Regular updates are made to ensure compatibility with new versions of Moodle and to add new features.

## Technical Contact

For any questions or suggestions regarding this plugin, you can contact:
- Pimenko: contact@pimenko.com
- Website: https://www.pimenko.com
- GitHub: https://github.com/DigiDago/moodle-block_mylastforummessages


## License

2026 Pimenko <contact@pimenko.com>

This program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program. If not, see <https://www.gnu.org/licenses/>.


About Pimenko
===================


Pimenko is a leading company specializing in Moodle development and e-learning solutions. With a team of experienced developers and e-learning experts, we are committed to creating innovative and high-quality plugins that enhance the Moodle experience for educators and learners alike.

## Our Expertise

- Custom Moodle development
- Moodle plugin creation and maintenance
- E-learning platform optimization
- Moodle theme development
- Learning analytics solutions
- Audit
- Course creation (elearning, Moodle LMS, MOOC)

### Connect with Us

- **Website**: [https://www.pimenko.com](https://www.pimenko.com)
- **Email**: contact@pimenko.com
- **GitHub**: [https://github.com/DigiDago](https://github.com/DigiDago)
- **LinkedIn**: [Pimenko LinkedIn Profile](https://www.linkedin.com/company/pimenko/)

We are passionate about improving e-learning experiences through technology. If you have any questions about our services or need custom Moodle solutions, don't hesitate to reach out!
