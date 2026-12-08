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
 * Toolbar of the block: search field and layout switcher.
 *
 * @module     block_mylastforummessages/components/Toolbar
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useRef, useState} from 'react';
import Pending from '@moodle/lms/core/pending';
import type {LayoutName, Strings} from '../common/types';

/** Delay before a search is sent, in milliseconds. */
export const SEARCH_DEBOUNCE_MS = 400;

const PENDING_KEY = 'block_mylastforummessages/search';

const LAYOUT_ICONS: Record<LayoutName, string> = {
    list: 'fa-list',
    cards: 'fa-border-all',
    timeline: 'fa-timeline',
};

interface ToolbarProps {
    layout: LayoutName;
    layouts: Array<{layout: LayoutName; label: string}>;
    strings: Strings;
    onLayoutChange: (layout: LayoutName) => void;
    onSearch: (search: string) => void;
}

/**
 * Renders the debounced search field and the layout toggle buttons.
 */
export default function Toolbar({layout, layouts, strings, onLayoutChange, onSearch}: ToolbarProps) {
    const inputId = `mlfm-search-${useId().replace(/:/g, '')}`;
    const [value, setValue] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const input = useRef<HTMLInputElement>(null);

    // The debounced search is registered as pending so that Behat waits for it.
    const cancel = () => {
        if (timer.current) {
            clearTimeout(timer.current);
            timer.current = null;
            Pending.complete(PENDING_KEY);
        }
    };

    useEffect(() => cancel, []);

    const submit = (next: string, delay: number) => {
        cancel();
        Pending.pending(PENDING_KEY);
        timer.current = setTimeout(() => {
            timer.current = null;
            onSearch(next.trim());
            Pending.complete(PENDING_KEY);
        }, delay);
    };

    const clear = () => {
        setValue('');
        submit('', 0);
        input.current?.focus();
    };

    return (
        <div className="mlfm-toolbar">
            <div className="mlfm-search" role="search">
                <label htmlFor={inputId} className="visually-hidden">{strings.search}</label>
                <i className="icon fa fa-magnifying-glass fa-fw mlfm-search-icon" aria-hidden="true"></i>
                <input
                    ref={input}
                    id={inputId}
                    type="search"
                    className="form-control form-control-sm"
                    placeholder={strings.searchplaceholder}
                    value={value}
                    maxLength={100}
                    autoComplete="off"
                    data-action="search"
                    onChange={(event) => {
                        setValue(event.target.value);
                        submit(event.target.value, SEARCH_DEBOUNCE_MS);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape' && value !== '') {
                            event.preventDefault();
                            clear();
                        } else if (event.key === 'Enter') {
                            event.preventDefault();
                            submit(value, 0);
                        }
                    }}
                />
                {value !== '' && (
                    <button type="button" className="btn btn-link btn-sm mlfm-search-clear" onClick={clear}
                        title={strings.clearsearch}>
                        <i className="icon fa fa-xmark fa-fw" aria-hidden="true"></i>
                        <span className="visually-hidden">{strings.clearsearch}</span>
                    </button>
                )}
            </div>
            <div className="btn-group btn-group-sm mlfm-layouts" role="group" aria-label={strings.changelayout}>
                {layouts.map(({layout: name, label}) => (
                    <button
                        key={name}
                        type="button"
                        className={`btn btn-outline-secondary${name === layout ? ' active' : ''}`}
                        aria-pressed={name === layout}
                        title={label}
                        data-layout={name}
                        onClick={() => onLayoutChange(name)}
                    >
                        <i className={`icon fa ${LAYOUT_ICONS[name]} fa-fw m-0`} aria-hidden="true"></i>
                        <span className="visually-hidden">{label}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
