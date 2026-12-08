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
 * Empty state displayed when no post matches.
 *
 * @module     block_mylastforummessages/components/EmptyState
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Renders the empty state.
 */
export default function EmptyState({title, message}: {title: string; message: string}) {
    return (
        <div className="mlfm-empty" data-region="empty">
            <div className="mlfm-empty-icon"><i className="icon fa fa-comments fa-fw" aria-hidden="true"></i></div>
            <p className="mlfm-empty-title">{title}</p>
            <p className="mlfm-empty-message">{message}</p>
        </div>
    );
}
