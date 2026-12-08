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
 * Tests of the root component.
 *
 * @module     block_mylastforummessages/tests/LastPosts
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {ButtonHTMLAttributes, ReactNode} from 'react';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import LastPosts from '../src/LastPosts';
import {getPosts, markAllRead, setLayoutPreference} from '../src/repository';
import {SEARCH_DEBOUNCE_MS} from '../src/components/Toolbar';
import {makePage, makePost, makeProps} from './fixtures';

jest.mock('@moodlehq/design-system', () => ({
    Button: ({label, startIcon, ...props}: ButtonHTMLAttributes<HTMLButtonElement> & {label: string; startIcon?: ReactNode}) => (
        <button type="button" {...props}>{startIcon}{label}</button>
    ),
    Badge: ({label, pill, ...props}: {label: string; pill?: boolean}) => <span data-pill={pill} {...props}>{label}</span>,
}), {virtual: true});
jest.mock('../src/repository', () => ({
    getPosts: jest.fn(),
    markAllRead: jest.fn(),
    setLayoutPreference: jest.fn(),
}));
const toastAdd = jest.fn();

const mockedGetPosts = getPosts as jest.MockedFunction<typeof getPosts>;
const mockedMarkAllRead = markAllRead as jest.MockedFunction<typeof markAllRead>;

const subjects = () => screen.queryAllByRole('link', {name: /^(Unread )?Post \d+$/}).map((link) => link.textContent);

describe('LastPosts', () => {
    beforeEach(() => {
        mockAmdModule('core/toast', {add: toastAdd});
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders the initial posts without any request', () => {
        render(<LastPosts {...makeProps()} />);
        expect(subjects()).toEqual(['Unread Post 3', 'Unread Post 2', 'Post 1']);
        expect(screen.getByRole('tab', {name: /Unread/})).toHaveTextContent('2');
        expect(mockedGetPosts).not.toHaveBeenCalled();
    });

    it('loads a tab once and then uses the cached list', async() => {
        mockedGetPosts.mockResolvedValue(makePage([makePost(9, {isnews: true})], {filter: 'news', unreadcount: 2}));
        render(<LastPosts {...makeProps()} />);

        fireEvent.click(screen.getByRole('tab', {name: 'Announcements'}));
        expect(await screen.findByRole('link', {name: 'Post 9'})).toBeInTheDocument();
        expect(mockedGetPosts).toHaveBeenCalledWith({instanceid: 7, filter: 'news', search: ''});
        expect(screen.getByRole('tab', {name: 'Announcements'})).toHaveAttribute('aria-selected', 'true');

        fireEvent.click(screen.getByRole('tab', {name: 'All'}));
        expect(subjects()).toEqual(['Unread Post 3', 'Unread Post 2', 'Post 1']);
        fireEvent.click(screen.getByRole('tab', {name: 'Announcements'}));
        expect(screen.getByRole('link', {name: 'Post 9'})).toBeInTheDocument();
        expect(mockedGetPosts).toHaveBeenCalledTimes(1);
    });

    it('moves between tabs with the arrow keys', async() => {
        mockedGetPosts.mockResolvedValue(makePage([], {filter: 'unread'}));
        render(<LastPosts {...makeProps()} />);
        fireEvent.keyDown(screen.getByRole('tab', {name: 'All'}), {key: 'ArrowRight'});
        await waitFor(() => expect(screen.getByRole('tab', {name: /Unread/})).toHaveFocus());
        expect(screen.getByRole('tab', {name: /Unread/})).toHaveAttribute('aria-selected', 'true');
    });

    it('searches after a delay and shows the empty state', async() => {
        jest.useFakeTimers();
        mockedGetPosts.mockResolvedValue(makePage([], {emptytitle: 'No result', emptymessage: 'No message matches “xyz”.'}));
        render(<LastPosts {...makeProps()} />);

        fireEvent.change(screen.getByRole('searchbox'), {target: {value: 'xyz'}});
        expect(mockedGetPosts).not.toHaveBeenCalled();
        await act(async() => {
            jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
        });
        expect(mockedGetPosts).toHaveBeenCalledWith({instanceid: 7, filter: 'all', search: 'xyz'});
        expect(await screen.findByText('No result')).toBeInTheDocument();
    });

    it('appends the next page', async() => {
        mockedGetPosts.mockResolvedValue(makePage([makePost(0, {timecreated: 900})], {page: 1}));
        render(<LastPosts {...makeProps()} />);
        fireEvent.click(screen.getByRole('button', {name: 'Show more'}));
        expect(await screen.findByRole('link', {name: 'Post 0'})).toBeInTheDocument();
        expect(mockedGetPosts).toHaveBeenCalledWith({instanceid: 7, filter: 'all', search: '', page: 1});
        expect(screen.queryByRole('button', {name: 'Show more'})).not.toBeInTheDocument();
    });

    it('switches the layout and saves the preference', () => {
        const {container} = render(<LastPosts {...makeProps()} />);
        fireEvent.click(screen.getByRole('button', {name: 'Timeline'}));
        expect(container.querySelector('.mlfm-layout-timeline')).not.toBeNull();
        expect(screen.getByRole('button', {name: 'Timeline'})).toHaveAttribute('aria-pressed', 'true');
        expect(setLayoutPreference).toHaveBeenCalledWith(7, 'timeline');
    });

    it('marks every post as read immediately', async() => {
        mockedMarkAllRead.mockResolvedValue({count: 2, unreadcount: 0});
        render(<LastPosts {...makeProps()} />);
        fireEvent.click(screen.getByRole('button', {name: 'Mark all as read'}));

        expect(subjects()).toEqual(['Post 3', 'Post 2', 'Post 1']);
        expect(screen.queryByRole('button', {name: 'Mark all as read'})).not.toBeInTheDocument();
        await waitFor(() => expect(toastAdd).toHaveBeenCalledWith('Messages marked as read'));
    });

    it('restores the unread posts when marking them as read fails', async() => {
        mockedMarkAllRead.mockRejectedValue(new Error('failure'));
        render(<LastPosts {...makeProps()} />);
        fireEvent.click(screen.getByRole('button', {name: 'Mark all as read'}));
        await waitFor(() => expect(subjects()).toEqual(['Unread Post 3', 'Unread Post 2', 'Post 1']));
        expect(screen.getByRole('button', {name: 'Mark all as read'})).toBeInTheDocument();
    });

    it('announces the new posts and displays them on demand', async() => {
        jest.useFakeTimers();
        mockedGetPosts.mockResolvedValue(makePage([makePost(5), makePost(4), makePost(3, {unread: true})],
            {unreadcount: 3}));
        render(<LastPosts {...makeProps({refreshinterval: 60})} />);

        await act(async() => {
            jest.advanceTimersByTime(60000);
        });
        const button = await screen.findByRole('button', {name: '2 new messages'});
        expect(screen.getByText('2 new messages', {selector: '[aria-live] *, [aria-live]'})).toBeInTheDocument();
        expect(subjects()).toEqual(['Unread Post 3', 'Unread Post 2', 'Post 1']);
        expect(screen.getByRole('tab', {name: /Unread/})).toHaveTextContent('3');

        fireEvent.click(button);
        expect(subjects()).toEqual(['Post 5', 'Post 4', 'Unread Post 3', 'Unread Post 2', 'Post 1']);
        expect(within(screen.getByRole('tabpanel')).getByRole('link', {name: 'Post 5'})).toHaveFocus();
    });

    it('displays an error with a retry button', async() => {
        mockedGetPosts.mockRejectedValueOnce(new Error('failure'));
        render(<LastPosts {...makeProps()} />);
        fireEvent.click(screen.getByRole('tab', {name: 'Announcements'}));
        expect(await screen.findByRole('alert')).toHaveTextContent('The messages could not be loaded.');

        mockedGetPosts.mockResolvedValueOnce(makePage([makePost(9)]));
        fireEvent.click(screen.getByRole('button', {name: 'Retry'}));
        expect(await screen.findByRole('link', {name: 'Post 9'})).toBeInTheDocument();
    });
});
