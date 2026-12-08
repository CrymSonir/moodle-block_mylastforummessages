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
 * Filter tabs (All, Unread, Announcements, My discussions) with keyboard navigation.
 *
 * @module     block_mylastforummessages/components/FilterTabs
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useRef} from 'react';
import {Badge} from '@moodlehq/design-system';
import type {FilterName} from '../common/types';

interface FilterTabsProps {
    filters: Array<{filter: FilterName; label: string}>;
    active: FilterName;
    unreadcount: number;
    panelId: string;
    label: string;
    onChange: (filter: FilterName) => void;
}

/**
 * Renders the filter tabs following the WAI-ARIA tabs pattern (roving tabindex, arrow keys, Home/End).
 */
export default function FilterTabs({filters, active, unreadcount, panelId, label, onChange}: FilterTabsProps) {
    const tabs = useRef<Array<HTMLButtonElement | null>>([]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
        const last = filters.length - 1;
        const targets: Record<string, number> = {
            ArrowRight: index === last ? 0 : index + 1,
            ArrowLeft: index === 0 ? last : index - 1,
            Home: 0,
            End: last,
        };
        if (!(event.key in targets)) {
            return;
        }
        event.preventDefault();
        const target = targets[event.key];
        tabs.current[target]?.focus();
        onChange(filters[target].filter);
    };

    return (
        <ul className="nav nav-tabs mlfm-tabs" role="tablist" aria-label={label}>
            {filters.map(({filter, label: tablabel}, index) => {
                const selected = filter === active;
                return (
                    <li className="nav-item" role="presentation" key={filter}>
                        <button
                            ref={(element) => {
                                tabs.current[index] = element;
                            }}
                            type="button"
                            role="tab"
                            className={`nav-link${selected ? ' active' : ''}`}
                            aria-selected={selected}
                            aria-controls={panelId}
                            tabIndex={selected ? 0 : -1}
                            data-filter={filter}
                            onClick={() => onChange(filter)}
                            onKeyDown={(event) => handleKeyDown(event, index)}
                        >
                            {tablabel}
                            {filter === 'unread' && unreadcount > 0 && (
                                <Badge label={String(unreadcount)} variant="primary" pill className="mlfm-count ms-1"
                                    data-region="unreadcount" />
                            )}
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
