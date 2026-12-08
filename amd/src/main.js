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
 * Interactions of the block: filter tabs, load more and mark all as read.
 *
 * @module     block_mylastforummessages/main
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {getPosts, markAllRead} from './repository';
import Templates from 'core/templates';
import Notification from 'core/notification';
import {add as addToast} from 'core/toast';
import {getString} from 'core/str';

const SELECTORS = {
    TAB: '[data-action="filter"]',
    LOADMORE: '[data-action="loadmore"]',
    LOADMOREREGION: '[data-region="loadmore"]',
    MARKREAD: '[data-action="markallread"]',
    PANEL: '[data-region="posts"]',
    ITEMS: '[data-region="items"]',
    GROUPHEADER: '[data-region="groupheader"]',
    UNREADCOUNT: '[data-region="unreadcount"]',
    UNREAD: '.mlfm-unread',
    SUBJECT: '.mlfm-subject',
};

/**
 * Calls the web service for the block state.
 *
 * @param {HTMLElement} root
 * @param {String} filter
 * @param {Number} page
 * @returns {Promise}
 */
const fetchPosts = (root, filter, page) => getPosts(
    parseInt(root.dataset.instanceid, 10), filter, page, root.dataset.layout
);

/**
 * Updates the unread counters and the "mark all as read" button.
 *
 * @param {HTMLElement} root
 * @param {Number} count
 */
const updateUnread = (root, count) => {
    root.querySelectorAll(SELECTORS.UNREADCOUNT).forEach((badge) => {
        badge.textContent = count;
        badge.hidden = count <= 0;
    });
    const button = root.querySelector(SELECTORS.MARKREAD);
    if (button) {
        button.hidden = count <= 0;
    }
};

/**
 * Displays the posts of a filter.
 *
 * @param {HTMLElement} root
 * @param {HTMLElement} tab
 */
const selectFilter = async(root, tab) => {
    const filter = tab.dataset.filter;
    root.querySelectorAll(SELECTORS.TAB).forEach((other) => {
        const active = other === tab;
        other.classList.toggle('active', active);
        other.setAttribute('aria-selected', active ? 'true' : 'false');
        other.tabIndex = active ? 0 : -1;
    });
    root.dataset.filter = filter;
    root.dataset.page = '0';

    const panel = root.querySelector(SELECTORS.PANEL);
    panel.setAttribute('aria-busy', 'true');
    try {
        const placeholder = await Templates.renderForPromise('block_mylastforummessages/placeholder', {rows: [1, 2, 3]});
        Templates.replaceNodeContents(panel, placeholder.html, placeholder.js);

        const data = await fetchPosts(root, filter, 0);
        if (root.dataset.filter !== filter) {
            // Another tab has been selected meanwhile.
            return;
        }
        const {html, js} = await Templates.renderForPromise('block_mylastforummessages/posts', data);
        Templates.replaceNodeContents(panel, html, js);
        updateUnread(root, data.unreadcount);
    } catch (error) {
        Notification.exception(error);
    } finally {
        panel.setAttribute('aria-busy', 'false');
    }
};

/**
 * Appends the next page of posts.
 *
 * @param {HTMLElement} root
 * @param {HTMLElement} button
 */
const loadMore = async(root, button) => {
    const filter = root.dataset.filter;
    const page = parseInt(root.dataset.page, 10) + 1;
    button.disabled = true;
    try {
        const data = await fetchPosts(root, filter, page);
        if (root.dataset.filter !== filter) {
            return;
        }
        const {html, js} = await Templates.renderForPromise('block_mylastforummessages/posts', data);
        const container = document.createElement('div');
        container.innerHTML = html;
        const list = root.querySelector(SELECTORS.ITEMS);
        const newitems = container.querySelector(SELECTORS.ITEMS);
        if (list && newitems && newitems.firstElementChild) {
            const first = newitems.firstElementChild;
            const last = list.lastElementChild;
            if (last && last.dataset.group === first.dataset.group) {
                first.querySelector(SELECTORS.GROUPHEADER)?.remove();
            }
            list.append(...newitems.children);
            Templates.runTemplateJS(js);
            first.querySelector(SELECTORS.SUBJECT)?.focus();
        }
        root.dataset.page = String(page);
        const region = root.querySelector(SELECTORS.LOADMOREREGION);
        if (region) {
            region.hidden = !data.hasmore;
        }
        updateUnread(root, data.unreadcount);
    } catch (error) {
        Notification.exception(error);
    } finally {
        button.disabled = false;
    }
};

/**
 * Marks every unread post as read.
 *
 * @param {HTMLElement} root
 * @param {HTMLElement} button
 */
const markRead = async(root, button) => {
    button.disabled = true;
    try {
        const result = await markAllRead(parseInt(root.dataset.instanceid, 10));
        updateUnread(root, result.unreadcount);
        root.querySelectorAll(SELECTORS.UNREAD).forEach((item) => {
            item.classList.remove('mlfm-unread');
            item.querySelectorAll(SELECTORS.SUBJECT + ' .visually-hidden').forEach((marker) => marker.remove());
        });
        addToast(await getString('markedasread', 'block_mylastforummessages', result.count));
        const activetab = root.querySelector(SELECTORS.TAB + '.active');
        if (activetab && root.dataset.filter === 'unread') {
            await selectFilter(root, activetab);
        }
    } catch (error) {
        Notification.exception(error);
    } finally {
        button.disabled = false;
    }
};

/**
 * Keyboard navigation between the tabs (WAI-ARIA tabs pattern).
 *
 * @param {HTMLElement} root
 * @param {KeyboardEvent} event
 */
const handleTabKeys = (root, event) => {
    const tab = event.target.closest(SELECTORS.TAB);
    if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
        return;
    }
    const tabs = Array.from(root.querySelectorAll(SELECTORS.TAB));
    let index = tabs.indexOf(tab);
    if (event.key === 'ArrowLeft') {
        index = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'ArrowRight') {
        index = (index + 1) % tabs.length;
    } else if (event.key === 'Home') {
        index = 0;
    } else {
        index = tabs.length - 1;
    }
    event.preventDefault();
    tabs[index].focus();
    selectFilter(root, tabs[index]);
};

/**
 * Initialises a block instance.
 *
 * @param {String} id Id of the block content element
 */
export const init = (id) => {
    const root = document.getElementById(id);
    if (!root || root.dataset.initialised) {
        return;
    }
    root.dataset.initialised = '1';

    root.querySelectorAll(SELECTORS.TAB).forEach((tab) => {
        tab.tabIndex = tab.classList.contains('active') ? 0 : -1;
    });

    root.addEventListener('click', (event) => {
        const tab = event.target.closest(SELECTORS.TAB);
        if (tab) {
            event.preventDefault();
            if (!tab.classList.contains('active')) {
                selectFilter(root, tab);
            }
            return;
        }
        const more = event.target.closest(SELECTORS.LOADMORE);
        if (more) {
            event.preventDefault();
            loadMore(root, more);
            return;
        }
        const mark = event.target.closest(SELECTORS.MARKREAD);
        if (mark) {
            event.preventDefault();
            markRead(root, mark);
        }
    });
    root.addEventListener('keydown', (event) => handleTabKeys(root, event));
};
