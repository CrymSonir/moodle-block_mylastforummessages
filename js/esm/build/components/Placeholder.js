import{jsx as l,jsxs as a}from"react/jsx-runtime";/**
 * Loading skeleton displayed while posts are fetched.
 *
 * @module     block_mylastforummessages/components/Placeholder
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function m({rows:s,label:e}){return a("div",{className:"mlfm-placeholder","data-region":"placeholder",children:[l("span",{className:"visually-hidden",children:e}),Array.from({length:s},(i,d)=>a("div",{className:"mlfm-skeleton","aria-hidden":"true",children:[l("div",{className:"mlfm-sk mlfm-sk-avatar"}),a("div",{className:"mlfm-sk-lines",children:[l("div",{className:"mlfm-sk",style:{width:"35%"}}),l("div",{className:"mlfm-sk",style:{width:"85%"}}),l("div",{className:"mlfm-sk",style:{width:"65%"}})]})]},d))]})}export{m as default};
