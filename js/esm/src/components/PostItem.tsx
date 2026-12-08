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
 * A post, displayed in the list, cards or timeline layout.
 *
 * Mirrors the item_*.mustache templates so that both renderings share the same styles.
 *
 * @module     block_mylastforummessages/components/PostItem
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import type {DisplayOptions, Post, Strings} from '../common/types';

interface PostItemProps {
    post: Post;
    display: DisplayOptions;
    strings: Strings;
}

/** Link to the post, with an accessible unread marker. */
function Subject({post, strings, text}: {post: Post; strings: Strings; text: string}) {
    return (
        <a className="mlfm-subject" href={post.url}>
            {post.unread && <span className="visually-hidden">{strings.unread} </span>}
            {text}
        </a>
    );
}

/** Announcement, course and forum badges. */
function Meta({post, display, strings}: PostItemProps) {
    return (
        <div className="mlfm-meta-top">
            {post.isnews && (
                <span className="mlfm-badge mlfm-badge-news">
                    <i className="icon fa fa-newspaper fa-fw" aria-hidden="true"></i>{strings.announcement}
                </span>
            )}
            {display.showcourse && (
                <a className="mlfm-badge mlfm-badge-course" href={post.courseurl} title={post.coursefullname}>
                    {post.coursename}
                </a>
            )}
            {display.showforum && <a className="mlfm-forum" href={post.forumurl}>{post.forumname}</a>}
        </div>
    );
}

/** Creation time, relative with the full date as tooltip. */
function Time({post}: {post: Post}) {
    return <time dateTime={post.timeiso} title={post.timefull}>{post.timerelative}</time>;
}

/** Number of replies of the discussion. */
function Replies({post, strings}: {post: Post; strings: Strings}) {
    return (
        <span className="mlfm-replies">
            <i className="icon fa fa-comments fa-fw" title={strings.replies} role="img" aria-label={strings.replies}></i>
            {post.replycount}
        </span>
    );
}

/** Excerpt of the post. */
function Excerpt({post, display}: {post: Post; display: DisplayOptions}) {
    return display.showexcerpt && post.excerpt ? <p className="mlfm-excerpt">{post.excerpt}</p> : null;
}

/**
 * Renders a post with the active layout.
 */
export default function PostItem({post, display, strings}: PostItemProps) {
    const unread = post.unread ? ' mlfm-unread' : '';
    const common = {'data-region': 'post', 'data-postid': post.id, 'data-group': post.groupkey};

    if (display.layout === 'cards') {
        return (
            <li className={`mlfm-item mlfm-card${unread}`} {...common}>
                <div className={`mlfm-strip mlfm-colour-${post.coursecolour}`}></div>
                <div className="mlfm-card-body">
                    <Meta post={post} display={display} strings={strings} />
                    <h3 className="mlfm-card-title"><Subject post={post} strings={strings} text={post.subject} /></h3>
                    <Excerpt post={post} display={display} />
                </div>
                <div className="mlfm-card-foot">
                    {display.showavatar && (
                        <img src={post.authorpictureurl} className="userpicture mlfm-avatar mlfm-avatar-sm" alt=""
                            width="28" height="28" loading="lazy" />
                    )}
                    <span className="mlfm-card-author">
                        <a href={post.authorurl}>{post.authorname}</a> <span aria-hidden="true">·</span> <Time post={post} />
                    </span>
                    {display.showreplycount && <Replies post={post} strings={strings} />}
                </div>
            </li>
        );
    }

    if (display.layout === 'timeline') {
        return (
            <li className={`mlfm-item mlfm-tl-item${post.isreply ? ' mlfm-tl-reply' : ''}${unread}`} {...common}>
                {post.showgroupheader && <div className="mlfm-tl-group" data-region="groupheader">{post.grouplabel}</div>}
                <div className="mlfm-tl-line1">
                    <a href={post.authorurl} className="mlfm-tl-author">{post.authorname}</a>
                    {' '}{post.isreply ? strings['timeline:replied'] : strings['timeline:posted']}{' '}
                    <Subject post={post} strings={strings} text={post.discussionname} />
                </div>
                <div className="mlfm-tl-line2">
                    {display.showcourse && (
                        <><a href={post.courseurl}>{post.coursename}</a> <span aria-hidden="true">·</span> </>
                    )}
                    {display.showforum && (
                        <><a href={post.forumurl}>{post.forumname}</a> <span aria-hidden="true">·</span> </>
                    )}
                    <Time post={post} />
                </div>
            </li>
        );
    }

    return (
        <li className={`mlfm-item${unread}`} {...common}>
            {display.showavatar && (
                <img src={post.authorpictureurl} className="userpicture mlfm-avatar" alt="" width="40" height="40"
                    loading="lazy" />
            )}
            <div className="mlfm-content">
                <Meta post={post} display={display} strings={strings} />
                <Subject post={post} strings={strings} text={post.subject} />
                <Excerpt post={post} display={display} />
                <div className="mlfm-meta-bottom">
                    <a href={post.authorurl}>{post.authorname}</a> <span aria-hidden="true">·</span> <Time post={post} />
                    {display.showreplycount && post.replycount > 0 && <> <Replies post={post} strings={strings} /></>}
                </div>
            </div>
        </li>
    );
}
