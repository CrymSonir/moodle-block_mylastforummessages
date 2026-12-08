import{useRef as f}from"react";import{Badge as y}from"@moodlehq/design-system";import{jsx as o,jsxs as g}from"react/jsx-runtime";/**
 * Filter tabs (All, Unread, Announcements, My discussions) with keyboard navigation.
 *
 * @module     block_mylastforummessages/components/FilterTabs
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function d({filters:l,active:c,unreadcount:s,panelId:u,label:b,onChange:i}){const m=f([]),p=(t,e)=>{const a=l.length-1,r={ArrowRight:e===a?0:e+1,ArrowLeft:e===0?a:e-1,Home:0,End:a};if(!(t.key in r))return;t.preventDefault();const n=r[t.key];m.current[n]?.focus(),i(l[n].filter)};return o("ul",{className:"nav nav-tabs mlfm-tabs",role:"tablist","aria-label":b,children:l.map(({filter:t,label:e},a)=>{const r=t===c;return o("li",{className:"nav-item",role:"presentation",children:g("button",{ref:n=>{m.current[a]=n},type:"button",role:"tab",className:`nav-link${r?" active":""}`,"aria-selected":r,"aria-controls":u,tabIndex:r?0:-1,"data-filter":t,onClick:()=>i(t),onKeyDown:n=>p(n,a),children:[e,t==="unread"&&s>0&&o(y,{label:String(s),variant:"primary",pill:!0,className:"mlfm-count ms-1","data-region":"unreadcount"})]})},t)})})}export{d as default};
