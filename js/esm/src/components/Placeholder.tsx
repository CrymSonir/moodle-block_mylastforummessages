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
 * Loading skeleton displayed while posts are fetched.
 *
 * @module     block_mylastforummessages/components/Placeholder
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

/**
 * Renders skeleton rows.
 */
export default function Placeholder({rows, label}: {rows: number; label: string}) {
    return (
        <div className="mlfm-placeholder" data-region="placeholder">
            <span className="visually-hidden">{label}</span>
            {Array.from({length: rows}, (_, index) => (
                <div className="mlfm-skeleton" aria-hidden="true" key={index}>
                    <div className="mlfm-sk mlfm-sk-avatar"></div>
                    <div className="mlfm-sk-lines">
                        <div className="mlfm-sk" style={{width: '35%'}}></div>
                        <div className="mlfm-sk" style={{width: '85%'}}></div>
                        <div className="mlfm-sk" style={{width: '65%'}}></div>
                    </div>
                </div>
            ))}
        </div>
    );
}
