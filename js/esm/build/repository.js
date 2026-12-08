import{fetchOne as t}from"@moodle/lms/core/ajax";/**
 * Data-access layer of the block: every AJAX call lives here.
 *
 * @module     block_mylastforummessages/repository
 * @copyright  2026 Pimenko <contact@pimenko.com>
 * @author     Sylvain Revenu - Pimenko 2026
 * @license    https://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const r=e=>t({methodname:"block_mylastforummessages_get_posts",args:{instanceid:e.instanceid,filter:e.filter,page:e.page??0,layout:e.layout??"",search:e.search??""}}),o=e=>t({methodname:"block_mylastforummessages_mark_all_read",args:{instanceid:e}}),m=(e,a)=>{t({methodname:"core_user_set_user_preferences",args:{preferences:[{name:`block_mylastforummessages_layout_${e}`,value:a,userid:0}]}}).catch(()=>{})};export{r as getPosts,o as markAllRead,m as setLayoutPreference};
