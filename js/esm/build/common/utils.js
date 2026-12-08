/**
 * Pure helpers of the block, kept free of React to be easily tested.
 *
 * @module     block_mylastforummessages/common/utils
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=(t,e)=>`${t}|${e}`,n=t=>{let e=null;return t.map(s=>{const o=s.groupkey!==e;return e=s.groupkey,s.showgroupheader===o?s:{...s,showgroupheader:o}})},m=t=>({posts:n(t.posts),hasmore:t.hasmore,page:t.page,emptytitle:t.emptytitle,emptymessage:t.emptymessage}),d=(t,e)=>{const s=new Set(t.posts.map(o=>o.id));return{...t,posts:n([...t.posts,...e.posts.filter(o=>!s.has(o.id))]),hasmore:e.hasmore,page:e.page}},p=(t,e)=>{const s=new Set(t.posts.map(r=>r.id)),o=t.posts.reduce((r,a)=>Math.max(r,a.timecreated),0);return e.filter(r=>!s.has(r.id)&&r.timecreated>=o)},c=(t,e)=>{const s=new Map(e.map(a=>[a.id,a])),o=p(t,e),r=t.posts.map(a=>s.get(a.id)??a);return{...t,posts:n([...o,...r])}},g=t=>t.posts.some(e=>e.unread)?{...t,posts:t.posts.map(e=>e.unread?{...e,unread:!1}:e)}:t,u=(t,e,s)=>t===1?e:s.replace("{$a}",String(t));export{d as appendPage,p as findNewPosts,m as listFromPage,i as listKey,g as markListRead,c as mergeFreshPosts,u as newPostsLabel,n as withGroupHeaders};
