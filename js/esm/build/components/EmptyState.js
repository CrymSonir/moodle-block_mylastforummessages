import{jsx as e,jsxs as s}from"react/jsx-runtime";/**
 * Empty state displayed when no post matches.
 *
 * @module     block_mylastforummessages/components/EmptyState
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function t({title:m,message:a}){return s("div",{className:"mlfm-empty","data-region":"empty",children:[e("div",{className:"mlfm-empty-icon",children:e("i",{className:"icon fa fa-comments fa-fw","aria-hidden":"true"})}),e("p",{className:"mlfm-empty-title",children:m}),e("p",{className:"mlfm-empty-message",children:a})]})}export{t as default};
