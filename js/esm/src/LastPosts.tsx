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
 * Root component of the block: latest forum posts with tabs, search, layouts and live updates.
 *
 * Mounted by core/react_autoinit from the markup produced by
 * \block_mylastforummessages\output\main::export_for_react().
 *
 * @module     block_mylastforummessages/LastPosts
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useCallback, useEffect, useId, useRef, useState} from 'react';
import {Button} from '@moodlehq/design-system';
import {requireAsync} from '@moodle/lms/core/amd';
import FilterTabs from '@moodle/lms/block_mylastforummessages/components/FilterTabs';
import Toolbar from '@moodle/lms/block_mylastforummessages/components/Toolbar';
import PostList from '@moodle/lms/block_mylastforummessages/components/PostList';
import Placeholder from '@moodle/lms/block_mylastforummessages/components/Placeholder';
import EmptyState from '@moodle/lms/block_mylastforummessages/components/EmptyState';
import {getPosts, markAllRead, setLayoutPreference} from './repository';
import {appendPage, findNewPosts, listFromPage, listKey, markListRead, mergeFreshPosts, newPostsLabel} from './common/utils';
import type {DisplayOptions, FilterName, LastPostsProps, LayoutName, ListState, Post} from './common/types';

/** New posts found by the periodic check, not displayed yet. */
interface FreshPosts {
    key: string;
    posts: Post[];
    count: number;
}

/** The core/toast AMD module. */
interface ToastModule {
    add: (message: string) => void;
}

/**
 * Displays a toast notification.
 *
 * @param message text of the notification.
 */
const toast = (message: string): void => {
    requireAsync<ToastModule>('core/toast')
        .then((Toast) => Toast.add(message))
        .catch(() => undefined);
};

/**
 * Latest forum posts block.
 */
export default function LastPosts(props: LastPostsProps) {
    const {instanceid, filters, layouts, cantrack, initial, refreshinterval, viewallurl, strings} = props;
    const panelId = `mlfm-panel-${useId().replace(/:/g, '')}`;

    const [filter, setFilter] = useState<FilterName>(props.filter);
    const [search, setSearch] = useState('');
    const [layout, setLayout] = useState<LayoutName>(props.layout);
    const initialLists: Record<string, ListState> = {[listKey(props.filter, '')]: listFromPage(initial)};
    const [lists, setLists] = useState(() => initialLists);
    const [unreadcount, setUnreadcount] = useState(props.unreadcount);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(false);
    const [fresh, setFresh] = useState<FreshPosts | null>(null);
    const [announcement, setAnnouncement] = useState('');
    const [focusFirst, setFocusFirst] = useState(false);

    const key = listKey(filter, search);
    const list = lists[key];
    const request = useRef(0);
    const panel = useRef<HTMLDivElement>(null);

    // Latest state, read by the periodic check without restarting its timer.
    const current = useRef({filter, search, lists});
    current.current = {filter, search, lists};

    const display: DisplayOptions = {
        layout,
        showavatar: initial.showavatar,
        showcourse: initial.showcourse,
        showforum: initial.showforum,
        showreplycount: initial.showreplycount,
        showexcerpt: initial.showexcerpt,
        excerptlines: initial.excerptlines,
    };

    /**
     * Displays the list of a filter and a search, fetching it if it is not known yet.
     */
    const show = useCallback((nextFilter: FilterName, nextSearch: string, force = false) => {
        const nextKey = listKey(nextFilter, nextSearch);
        const id = ++request.current;
        setError(false);
        if (!force && current.current.lists[nextKey]) {
            setLoading(false);
            return;
        }
        setLoading(true);
        getPosts({instanceid, filter: nextFilter, search: nextSearch})
            .then((page) => {
                setLists((previous) => ({...previous, [nextKey]: listFromPage(page)}));
                if (page.unreadcount !== undefined) {
                    setUnreadcount(page.unreadcount);
                }
                return page;
            })
            .catch(() => {
                if (id === request.current) {
                    setError(true);
                }
            })
            .finally(() => {
                if (id === request.current) {
                    setLoading(false);
                }
            });
    }, [instanceid]);

    const handleFilter = useCallback((next: FilterName) => {
        setFilter(next);
        show(next, current.current.search);
    }, [show]);

    const handleSearch = useCallback((next: string) => {
        if (next === current.current.search) {
            return;
        }
        setSearch(next);
        show(current.current.filter, next);
    }, [show]);

    const handleLayout = useCallback((next: LayoutName) => {
        setLayout(next);
        setLayoutPreference(instanceid, next);
    }, [instanceid]);

    const handleLoadMore = useCallback(() => {
        if (!list) {
            return;
        }
        setLoadingMore(true);
        getPosts({instanceid, filter, search, page: list.page + 1})
            .then((page) => setLists((previous) => ({...previous, [key]: appendPage(previous[key], page)})))
            .catch(() => setError(true))
            .finally(() => setLoadingMore(false));
    }, [instanceid, filter, search, key, list]);

    const handleMarkAllRead = useCallback(() => {
        const snapshot = {lists: current.current.lists, unreadcount};
        // Optimistic update, reverted if the request fails.
        setLists((previous) => Object.fromEntries(Object.entries(previous).map(([name, value]) => [
            name,
            name.startsWith('unread|') ? {...value, posts: [], hasmore: false} : markListRead(value),
        ])));
        setUnreadcount(0);
        markAllRead(instanceid)
            .then((result) => {
                setUnreadcount(result.unreadcount);
                toast(strings.markedasread);
                return result;
            })
            .catch(() => {
                setLists(snapshot.lists);
                setUnreadcount(snapshot.unreadcount);
                toast(strings.loaderror);
            });
    }, [instanceid, unreadcount, strings]);

    const handleShowFresh = useCallback(() => {
        if (!fresh) {
            return;
        }
        setLists((previous) => (previous[fresh.key]
            ? {...previous, [fresh.key]: mergeFreshPosts(previous[fresh.key], fresh.posts)}
            : previous));
        setFresh(null);
        setFocusFirst(true);
    }, [fresh]);

    // Moves the focus to the first new post once displayed, the button which had it being removed.
    useEffect(() => {
        if (focusFirst) {
            panel.current?.querySelector<HTMLAnchorElement>('.mlfm-subject')?.focus();
            setFocusFirst(false);
        }
    }, [focusFirst]);

    // Periodic check for new posts, paused while the page is hidden.
    useEffect(() => {
        if (refreshinterval <= 0) {
            return undefined;
        }
        const delay = refreshinterval * 1000;
        let last = Date.now();
        const check = () => {
            if (document.hidden) {
                return;
            }
            last = Date.now();
            const {filter: checkedFilter, search: checkedSearch} = current.current;
            const checkedKey = listKey(checkedFilter, checkedSearch);
            getPosts({instanceid, filter: checkedFilter, search: checkedSearch})
                .then((page) => {
                    if (page.unreadcount !== undefined) {
                        setUnreadcount(page.unreadcount);
                    }
                    const known = current.current.lists[checkedKey];
                    const {filter: nowFilter, search: nowSearch} = current.current;
                    const count = known && listKey(nowFilter, nowSearch) === checkedKey
                        ? findNewPosts(known, page.posts).length
                        : 0;
                    if (count > 0) {
                        setFresh({key: checkedKey, posts: page.posts, count});
                        setAnnouncement(newPostsLabel(count, strings.newpostsone, strings.newposts));
                    }
                    return count;
                })
                .catch(() => undefined);
        };
        const timer = setInterval(check, delay);
        const handleVisibility = () => {
            if (!document.hidden && Date.now() - last >= delay) {
                check();
            }
        };
        document.addEventListener('visibilitychange', handleVisibility);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', handleVisibility);
        };
    }, [instanceid, refreshinterval, strings]);

    const hastabs = filters.length > 1;
    let content;
    if (error) {
        content = (
            <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2" role="alert">
                <span>{strings.loaderror}</span>
                <Button variant="outline-danger" size="sm" label={strings.retry} onClick={() => show(filter, search, true)} />
            </div>
        );
    } else if (loading || !list) {
        content = <Placeholder rows={Math.max(1, Math.min(initial.posts.length, 3))} label={strings.loading} />;
    } else if (list.posts.length === 0) {
        content = <EmptyState title={list.emptytitle} message={list.emptymessage} />;
    } else {
        content = (
            <PostList list={list} display={display} strings={strings} loadingMore={loadingMore}
                onLoadMore={handleLoadMore} />
        );
    }

    return (
        <div className="block-mylastforummessages" data-region="mylastforummessages" data-instanceid={instanceid}
            data-filter={filter} data-layout={layout}>
            {hastabs && (
                <FilterTabs filters={filters} active={filter} unreadcount={unreadcount} panelId={panelId}
                    label={strings.filters} onChange={handleFilter} />
            )}
            <Toolbar layout={layout} layouts={layouts} strings={strings} onLayoutChange={handleLayout}
                onSearch={handleSearch} />
            {fresh && fresh.key === key && (
                <div className="mlfm-fresh">
                    <Button
                        variant="primary"
                        size="sm"
                        label={newPostsLabel(fresh.count, strings.newpostsone, strings.newposts)}
                        startIcon={<i className="icon fa fa-arrow-up fa-fw" aria-hidden="true"></i>}
                        data-action="showfresh"
                        onClick={handleShowFresh}
                    />
                </div>
            )}
            <div
                ref={panel}
                id={panelId}
                className="mlfm-panel"
                role={hastabs ? 'tabpanel' : undefined}
                aria-busy={loading}
                data-region="posts"
            >
                {content}
            </div>
            <div className="visually-hidden" aria-live="polite" aria-atomic="true">{announcement}</div>
            <div className="mlfm-footer">
                <a href={viewallurl}>{strings.viewall}</a>
                {cantrack && unreadcount > 0 && (
                    <button type="button" className="btn btn-link btn-sm p-0" data-action="markallread"
                        onClick={handleMarkAllRead}>
                        {strings.markallread}
                    </button>
                )}
            </div>
        </div>
    );
}
