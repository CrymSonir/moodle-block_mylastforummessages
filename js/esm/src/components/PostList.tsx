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
 * List of posts with its "Show more" button.
 *
 * @module     block_mylastforummessages/components/PostList
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {CSSProperties} from 'react';
import {Button} from '@moodlehq/design-system';
import PostItem from '@moodle/lms/block_mylastforummessages/components/PostItem';
import type {DisplayOptions, ListState, Strings} from '../common/types';

interface PostListProps {
    list: ListState;
    display: DisplayOptions;
    strings: Strings;
    loadingMore: boolean;
    onLoadMore: () => void;
}

/**
 * Renders the posts with the active layout.
 */
export default function PostList({list, display, strings, loadingMore, onLoadMore}: PostListProps) {
    const style = {'--mlfm-lines': display.excerptlines} as CSSProperties;
    return (
        <>
            <ul className={`mlfm-items mlfm-layout-${display.layout}`} data-region="items" style={style}>
                {list.posts.map((post) => <PostItem key={post.id} post={post} display={display} strings={strings} />)}
            </ul>
            {list.hasmore && (
                <div className="mlfm-more" data-region="loadmore">
                    <Button
                        variant="secondary"
                        size="sm"
                        label={loadingMore ? strings.loading : strings.loadmore}
                        disabled={loadingMore}
                        aria-busy={loadingMore}
                        data-action="loadmore"
                        onClick={onLoadMore}
                    />
                </div>
            )}
        </>
    );
}
