import{Button as l}from"@moodlehq/design-system";import n from"@moodle/lms/block_mylastforummessages/components/PostItem";import{Fragment as d,jsx as t,jsxs as y}from"react/jsx-runtime";/**
 * List of posts with its "Show more" button.
 *
 * @module     block_mylastforummessages/components/PostList
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function p({list:a,display:o,strings:s,loadingMore:e,onLoadMore:r}){const m={"--mlfm-lines":o.excerptlines};return y(d,{children:[t("ul",{className:`mlfm-items mlfm-layout-${o.layout}`,"data-region":"items",style:m,children:a.posts.map(i=>t(n,{post:i,display:o,strings:s},i.id))}),a.hasmore&&t("div",{className:"mlfm-more","data-region":"loadmore",children:t(l,{variant:"secondary",size:"sm",label:e?s.loading:s.loadmore,disabled:e,"aria-busy":e,"data-action":"loadmore",onClick:r})})]})}export{p as default};
