// SPDX-License-Identifier: Apache-2.0

'use strict';
'require baseclass';
'require rpc';
'require session';

const STYLE_ID = 'openlist-ui-style';

const callServiceList = rpc.declare({
	object: 'service',
	method: 'list',
	params: ['name'],
	expect: { '': {} }
});

const callRCList = rpc.declare({
	object: 'rc',
	method: 'list',
	params: ['name'],
	expect: { '': {} }
});

const callRCInit = rpc.declare({
	object: 'rc',
	method: 'init',
	params: ['name', 'action'],
	expect: { '': {} }
});

const CSS = `
#maincontent ul.tabs,
#cbi-openlist ul.cbi-tabmenu {
	display: flex;
	flex-wrap: wrap;
	gap: 4px;
	padding: 4px;
	margin: 0 0 16px 0;
	border-radius: 8px;
	background: var(--background-color-medium);
	background: color-mix(in srgb, var(--background-color-low) 60%, var(--background-color-high));
	border: 1px solid var(--border-color-low);
	background-image: none;
	background-size: auto;
	list-style: none;
}

#maincontent ul.tabs > li,
#cbi-openlist ul.cbi-tabmenu > li {
	height: auto !important;
	max-width: none;
	margin: 0 !important;
	padding: 0 !important;
	border-radius: 6px;
	border: 1px solid transparent !important;
	background: transparent !important;
	background-image: none !important;
	color: var(--text-color-medium);
	transition: background 0.15s ease, color 0.15s ease;
}

#maincontent ul.tabs > li > a,
#cbi-openlist ul.cbi-tabmenu > li > a {
	display: block;
	padding: 6px 14px;
	line-height: 1.4;
	font-size: 13.5px;
	font-weight: 500;
	border-radius: 6px;
	background: transparent;
	border: none !important;
	color: inherit;
	text-decoration: none;
}

#maincontent ul.tabs > li:not(.active):hover,
#cbi-openlist ul.cbi-tabmenu > li:not(.active):hover {
	background: var(--background-color-high) !important;
	background-image: none !important;
	color: var(--primary-color-high);
}

#maincontent ul.tabs > li.active,
#cbi-openlist ul.cbi-tabmenu > li.active {
	background: var(--background-color-high) !important;
	background-image: none !important;
	border-color: var(--border-color-low) !important;
	color: var(--primary-color-high);
	font-weight: 600;
	box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

#cbi-openlist,
.ol-root {
	background: transparent !important;
	border: none !important;
	box-shadow: none !important;
	padding: 0 !important;
}

#cbi-openlist [data-tab-title]:not([data-tab-active="true"]) {
	height: 0 !important;
	padding: 0 !important;
	margin: 0 !important;
	border: none !important;
	overflow: hidden !important;
}

.ol-title-box {
	background: var(--background-color-high);
	border: 1px solid var(--border-color-medium);
	border-radius: 10px;
	padding: 16px 20px;
	margin: 0 0 16px 0;
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
}

.ol-title-box h2 {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
	margin: 0 !important;
	padding: 0 !important;
	border: none !important;
	font-size: 20px;
	font-weight: 600;
	line-height: 1.3;
	color: var(--text-color-high);
}

.ol-title-box .cbi-map-descr,
.ol-title-descr {
	margin: 6px 0 0 0 !important;
	padding: 0 !important;
	font-size: 13px;
	line-height: 1.5;
	color: var(--text-color-medium);
}

.ol-title-meta {
	margin: 4px 0 0 0;
	font-size: 12.5px;
	line-height: 1.5;
	color: var(--text-color-medium);
}

.ol-title-meta code {
	font-family: var(--font-mono, monospace);
	font-size: 12px;
	padding: 1px 6px;
	border-radius: 4px;
	background: var(--background-color-low);
	border: 1px solid var(--border-color-low);
	color: var(--text-color-high);
}

.ol-panel,
.ol-outer-box {
	background: var(--background-color-medium);
	background: color-mix(in srgb, var(--background-color-low) 60%, var(--background-color-high));
	border: 1px solid var(--border-color-low);
	border-radius: 10px;
	padding: 16px;
	margin: 0 0 16px 0;
}

.ol-header-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	margin-bottom: 12px;
}

.ol-header-left {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 10px;
}

.ol-header-bar h3 {
	margin: 0 !important;
	padding: 0 !important;
	border: none !important;
	font-size: 15px;
	font-weight: 600;
	color: var(--text-color-high);
}

.ol-toolbar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}

.ol-toolbar .btn,
.ol-toolbar a.btn {
	margin: 0 !important;
	min-height: 30px;
	line-height: 1.3;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
}

.ol-dot {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 3px 10px;
	border-radius: 999px;
	font-size: 12px;
	font-weight: 600;
	line-height: 1.4;
	white-space: nowrap;
	background: var(--background-color-low);
	color: var(--text-color-medium);
	border: 1px solid var(--border-color-low);
}

.ol-dot::before {
	content: "";
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: currentColor;
	flex: 0 0 auto;
}

.ol-dot-ok {
	color: var(--success-color-low);
	background: rgba(var(--success-color-high-rgb), 0.12);
	border-color: rgba(var(--success-color-high-rgb), 0.35);
}

.ol-dot-err {
	color: var(--error-color-low);
	background: rgba(var(--error-color-high-rgb), 0.12);
	border-color: rgba(var(--error-color-high-rgb), 0.35);
}

.ol-dot-warn {
	color: var(--text-color-high);
	background: color-mix(in srgb, var(--warn-color-high) 22%, transparent);
	border-color: color-mix(in srgb, var(--warn-color-high) 45%, transparent);
}

.ol-dot-info {
	color: var(--primary-color-low);
	background: color-mix(in srgb, var(--primary-color-high) 12%, transparent);
	border-color: color-mix(in srgb, var(--primary-color-high) 35%, transparent);
}

.ol-dot-neutral {
	color: var(--text-color-medium);
	background: var(--background-color-low);
	border-color: var(--border-color-low);
}

.ol-dot-neutral::before {
	display: none;
}

.ol-dot-pulse::before {
	animation: ol-pulse 1.4s ease-in-out infinite;
}

@keyframes ol-pulse {
	0%, 100% { opacity: 1; transform: scale(1); }
	50% { opacity: 0.4; transform: scale(0.8); }
}

:root[data-darkmode="true"] .ol-dot-ok { color: var(--success-color-high); }
:root[data-darkmode="true"] .ol-dot-err { color: var(--error-color-high); }
:root[data-darkmode="true"] .ol-dot-warn { color: var(--warn-color-low); }
:root[data-darkmode="true"] .ol-dot-info { color: var(--primary-color-high); }

.ol-summary-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: 12px;
	margin-bottom: 12px;
}

.ol-summary-grid.ol-grid-3 {
	grid-template-columns: repeat(3, minmax(0, 1fr));
}

.ol-card {
	min-height: 90px;
	padding: 14px 16px;
	border-radius: 8px;
	border: 1px solid var(--border-color-medium);
	background: var(--background-color-high);
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	gap: 8px;
	box-sizing: border-box;
}

.ol-card-ok {
	background: color-mix(in srgb, var(--success-color-high) 5%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--success-color-high) 28%, var(--border-color-medium));
}

.ol-card-info {
	background: color-mix(in srgb, var(--primary-color-high) 5%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--primary-color-high) 24%, var(--border-color-medium));
}

.ol-card-warn {
	background: color-mix(in srgb, var(--warn-color-high) 7%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--warn-color-high) 35%, var(--border-color-medium));
}

.ol-card-err {
	background: color-mix(in srgb, var(--error-color-high) 5.5%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--error-color-high) 28%, var(--border-color-medium));
}

.ol-card-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
}

.ol-card-title {
	font-size: 12px;
	font-weight: 600;
	color: var(--text-color-medium);
}

.ol-card-body {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.ol-card-main {
	font-size: 15px;
	font-weight: 600;
	line-height: 1.35;
	color: var(--text-color-high);
	text-align: left;
	word-break: break-word;
}

.ol-card-sub {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 8px;
	font-size: 12px;
	color: var(--text-color-medium);
	line-height: 1.4;
}

.ol-status-banner {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 10px 14px;
	border-radius: 6px;
	font-size: 12.5px;
	line-height: 1.5;
	border: 1px solid var(--border-color-medium);
	background: var(--background-color-high);
	color: var(--text-color-high);
}

.ol-status-banner.ok {
	color: var(--success-color-low);
	background: rgba(var(--success-color-high-rgb), 0.12);
	border-color: rgba(var(--success-color-high-rgb), 0.35);
}

.ol-status-banner.warn {
	color: var(--text-color-high);
	background: color-mix(in srgb, var(--warn-color-high) 18%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--warn-color-high) 45%, var(--border-color-medium));
}

.ol-status-banner.err {
	color: var(--error-color-low);
	background: rgba(var(--error-color-high-rgb), 0.12);
	border-color: rgba(var(--error-color-high-rgb), 0.35);
}

.ol-status-banner.info {
	color: var(--primary-color-low);
	background: color-mix(in srgb, var(--primary-color-high) 10%, var(--background-color-high));
	border-color: color-mix(in srgb, var(--primary-color-high) 30%, var(--border-color-medium));
}

:root[data-darkmode="true"] .ol-status-banner.ok { color: var(--success-color-high); }
:root[data-darkmode="true"] .ol-status-banner.warn { color: var(--warn-color-low); }
:root[data-darkmode="true"] .ol-status-banner.err { color: var(--error-color-high); }
:root[data-darkmode="true"] .ol-status-banner.info { color: var(--primary-color-high); }

.ol-tab-grouped {
	display: flex;
	flex-direction: column;
	gap: 14px;
}

.ol-form-card {
	background: var(--background-color-high);
	border-radius: 8px;
	border: 1px solid var(--border-color-medium);
	padding: 0;
	overflow: hidden;
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
}

.ol-form-card-head {
	padding: 12px 18px;
	background: color-mix(in srgb, var(--primary-color-high) 3%, var(--background-color-high));
	border-bottom: 1px solid var(--border-color-low);
}

.ol-form-card-title {
	font-size: 13.5px;
	font-weight: 600;
	color: var(--text-color-high);
	line-height: 1.4;
}

.ol-form-card-desc {
	font-size: 12px;
	color: var(--text-color-medium);
	margin-top: 2px;
	line-height: 1.45;
}

.ol-form-card-body {
	padding: 2px 18px;
}

.ol-form-card-body > .cbi-value {
	display: flex !important;
	align-items: flex-start !important;
	gap: 14px !important;
	padding: 11px 0 !important;
	margin: 0 !important;
	border-bottom: none !important;
}

.ol-form-card-body > .cbi-value:has(~ .cbi-value:not([hidden]):not(.hidden):not([style*="display: none"]):not([style*="display:none"])) {
	border-bottom: 1px solid var(--border-color-low) !important;
}

.ol-form-card-body > .cbi-value > label.cbi-value-title {
	float: none !important;
	flex: 0 0 180px !important;
	width: 180px !important;
	text-align: left !important;
	padding: 6px 0 0 0 !important;
	margin: 0 !important;
	font-weight: 600 !important;
	font-size: 13px !important;
	color: var(--text-color-high) !important;
}

.ol-form-card-body > .cbi-value:has(> .cbi-value-field > .cbi-checkbox) > label.cbi-value-title {
	padding-top: 2px !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field {
	float: none !important;
	flex: 1 1 auto !important;
	min-width: 0 !important;
	width: auto !important;
	margin: 0 !important;
	padding: 0 !important;
	text-align: left !important;
	display: grid !important;
	grid-template-columns: 260px minmax(0, 1fr) !important;
	align-items: center !important;
	justify-items: start !important;
	column-gap: 14px !important;
	row-gap: 6px !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field > input.cbi-input-text,
.ol-form-card-body > .cbi-value > .cbi-value-field > input.cbi-input-password,
.ol-form-card-body > .cbi-value > .cbi-value-field > select.cbi-input-select,
.ol-form-card-body > .cbi-value > .cbi-value-field > .cbi-dropdown,
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist),
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > input.cbi-input-text,
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > input.cbi-input-password,
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > select.cbi-input-select,
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > .cbi-select,
.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > .cbi-dropdown,
.ol-form-card-body > .cbi-value > .cbi-value-field .control-group:not(.add-item),
.ol-form-card-body .cbi-dynlist {
	width: 260px !important;
	min-width: 0 !important;
	max-width: 260px !important;
	box-sizing: border-box !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field .control-group:not(.add-item),
.ol-form-card-body .cbi-dynlist > .add-item {
	display: flex !important;
	align-items: stretch !important;
	gap: 4px !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field .control-group:not(.add-item) > input,
.ol-form-card-body .cbi-dynlist > .add-item > input.cbi-input-text,
.ol-form-card-body .cbi-dynlist > .add-item > .cbi-dropdown {
	flex: 1 1 0% !important;
	width: 0 !important;
	min-width: 0 !important;
	max-width: none !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field .control-group:not(.add-item) > button,
.ol-form-card-body .cbi-dynlist > .add-item > .btn,
.ol-form-card-body .cbi-dynlist > .add-item > button {
	flex: 0 0 auto !important;
	margin: 0 !important;
	min-height: 34px !important;
}

.ol-form-card-body .cbi-value-description {
	grid-column: 2;
	justify-self: stretch;
	min-width: 0 !important;
	margin: 0 !important;
	padding: 0 !important;
	font-size: 12px !important;
	line-height: 1.5 !important;
	color: var(--text-color-medium) !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field:has(textarea) {
	display: block !important;
}

.ol-form-card-body > .cbi-value > .cbi-value-field:has(textarea) > div[id],
.ol-form-card-body > .cbi-value > .cbi-value-field textarea {
	width: 100% !important;
	max-width: 680px !important;
	display: block;
}

.ol-form-card-body > .cbi-value > .cbi-value-field:has(textarea) > .cbi-value-description {
	margin-top: 6px !important;
}

.ol-form-card-body .cbi-value-description::before,
.ol-form-card-body .cbi-value-description::after,
.ol-form-card-body .cbi-value-description > img,
.ol-form-card-body .cbi-value-description > svg,
.ol-form-card-body .cbi-tooltip-icon,
.ol-master-card .cbi-value-description::before,
.ol-master-card .cbi-value-description::after,
.ol-master-card .cbi-value-description > img,
.ol-master-card .cbi-value-description > svg,
.ol-master-card .cbi-tooltip-icon,
#modal_overlay > .modal .cbi-value-description::before,
#modal_overlay > .modal .cbi-value-description::after,
#modal_overlay > .modal .cbi-value-description > img,
#modal_overlay > .modal .cbi-value-description > svg,
#modal_overlay > .modal .cbi-tooltip-icon,
#modal_overlay > .modal.cbi-modal .cbi-value-description::before,
#modal_overlay > .modal.cbi-modal .cbi-value-description::after,
#modal_overlay > .modal.cbi-modal .cbi-value-description > img,
#modal_overlay > .modal.cbi-modal .cbi-value-description > svg,
#modal_overlay > .modal.cbi-modal .cbi-tooltip-icon {
	display: none !important;
	content: none !important;
}

.ol-master-card {
	background: var(--background-color-high);
	border-radius: 8px;
	border: 1px solid color-mix(in srgb, var(--primary-color-high) 26%, var(--border-color-medium));
	padding: 14px 18px;
	box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05);
}

.ol-master-card > .cbi-value {
	display: flex !important;
	align-items: center !important;
	justify-content: space-between !important;
	gap: 16px !important;
	padding: 0 !important;
	margin: 0 !important;
	border: none !important;
}

.ol-master-card > .cbi-value > label.cbi-value-title {
	float: none !important;
	width: auto !important;
	flex: 1 1 auto !important;
	text-align: left !important;
	padding: 0 !important;
	margin: 0 !important;
	font-size: 14px !important;
	font-weight: 600 !important;
	color: var(--text-color-high) !important;
}

.ol-master-card > .cbi-value > .cbi-value-field {
	float: none !important;
	width: auto !important;
	margin: 0 !important;
	padding: 0 !important;
	display: flex !important;
	align-items: center !important;
	gap: 10px !important;
}

.ol-master-card .cbi-value-description {
	margin: 0 !important;
	padding: 0 !important;
	font-size: 12px !important;
	color: var(--text-color-medium) !important;
}

#cbi-openlist-config > h3,
#cbi-openlist > .cbi-section:not(.ol-raw-section) > h3 {
	display: none;
}

#cbi-openlist-config {
	background: transparent !important;
	border: none !important;
	padding: 0 !important;
	margin: 0 !important;
}

.ol-log-card {
	background: var(--background-color-high);
	border: 1px solid var(--border-color-medium);
	border-radius: 8px;
	overflow: hidden;
	box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.ol-log-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	flex-wrap: wrap;
	gap: 10px;
	padding: 12px 16px;
	background: color-mix(in srgb, var(--primary-color-high) 3%, var(--background-color-high));
	border-bottom: 1px solid var(--border-color-low);
}

.ol-log-title-wrap {
	display: flex;
	align-items: center;
	gap: 8px;
}

.ol-log-title {
	font-size: 14px;
	font-weight: 600;
	color: var(--text-color-high);
}

.ol-count-pill {
	display: inline-flex;
	align-items: center;
	padding: 2px 8px;
	border-radius: 999px;
	font-size: 11px;
	font-weight: 600;
	background: color-mix(in srgb, var(--primary-color-high) 12%, transparent);
	color: var(--primary-color-low);
	white-space: nowrap;
}

:root[data-darkmode="true"] .ol-count-pill {
	color: var(--primary-color-high);
}

.ol-log-toolbar {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 8px;
}

.ol-log-toolbar select,
.ol-log-toolbar input[type="text"],
.ol-log-toolbar input[type="search"] {
	height: 30px;
	padding: 0 10px;
	font-size: 12.5px;
	border-radius: 6px;
	border: 1px solid var(--border-color-medium);
	background: var(--background-color-high);
	color: var(--text-color-high);
	box-sizing: border-box;
}

.ol-log-toolbar input[type="text"],
.ol-log-toolbar input[type="search"] {
	width: 200px;
}

.ol-log-toolbar .btn {
	margin: 0 !important;
	min-height: 30px;
	padding: 0 10px;
	font-size: 12.5px;
}

.ol-log-body {
	padding: 12px 16px 14px 16px;
	background: var(--background-color-high);
}

.ol-log-textarea {
	width: 100%;
	height: 500px;
	padding: 12px;
	border-radius: 6px;
	border: 1px solid var(--border-color-low);
	background: color-mix(in srgb, var(--background-color-low) 40%, var(--background-color-high));
	color: var(--text-color-high);
	font-family: var(--font-mono, monospace);
	font-size: 12px;
	line-height: 1.55;
	white-space: pre;
	overflow: auto;
	resize: vertical;
	box-sizing: border-box;
}

.ol-log-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	margin-top: 8px;
	font-size: 12px;
	color: var(--text-color-medium);
}

.ol-toast-container {
	position: fixed;
	top: 18px;
	right: 18px;
	z-index: 9999;
	display: flex;
	flex-direction: column;
	gap: 8px;
	pointer-events: none;
}

.ol-toast {
	pointer-events: auto;
	min-width: 220px;
	max-width: 380px;
	padding: 10px 14px;
	border-radius: 8px;
	border: 1px solid var(--border-color-medium);
	background: var(--background-color-high);
	color: var(--text-color-high);
	font-size: 13px;
	line-height: 1.45;
	box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
	transition: opacity 0.2s ease, transform 0.2s ease;
}

.ol-toast-ok {
	color: var(--success-color-low);
	border-color: rgba(var(--success-color-high-rgb), 0.45);
	background: color-mix(in srgb, var(--success-color-high) 10%, var(--background-color-high));
}

.ol-toast-warn {
	color: var(--text-color-high);
	border-color: color-mix(in srgb, var(--warn-color-high) 50%, var(--border-color-medium));
	background: color-mix(in srgb, var(--warn-color-high) 16%, var(--background-color-high));
}

.ol-toast-err {
	color: var(--error-color-low);
	border-color: rgba(var(--error-color-high-rgb), 0.45);
	background: color-mix(in srgb, var(--error-color-high) 10%, var(--background-color-high));
}

:root[data-darkmode="true"] .ol-toast-ok { color: var(--success-color-high); }
:root[data-darkmode="true"] .ol-toast-warn { color: var(--warn-color-low); }
:root[data-darkmode="true"] .ol-toast-err { color: var(--error-color-high); }

#modal_overlay > .modal,
#modal_overlay > .modal.cbi-modal {
	border-radius: 10px;
	padding: 18px 22px 14px 22px;
	box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
}

#modal_overlay > .modal > h4,
#modal_overlay > .modal.cbi-modal > h4 {
	margin: -18px -22px 16px -22px;
	padding: 14px 22px;
	width: auto !important;
	max-width: none !important;
	box-sizing: border-box;
	border-radius: 10px 10px 0 0;
	background: var(--background-color-medium);
	border-bottom: 1px solid var(--border-color-low);
	font-size: 15px;
	font-weight: 600;
}

#modal_overlay > .modal > .button-row,
#modal_overlay > .modal > .right,
#modal_overlay > .modal.cbi-modal > .button-row,
#modal_overlay > .modal.cbi-modal > .right {
	margin: 14px -22px -14px -22px;
	padding: 12px 22px;
	width: auto !important;
	max-width: none !important;
	box-sizing: border-box;
	border-radius: 0 0 10px 10px;
	background: var(--background-color-medium);
	border-top: 1px solid var(--border-color-low);
}

@media (prefers-reduced-motion: reduce) {
	.ol-dot-pulse::before {
		animation: none !important;
	}
	.ol-toast,
	#maincontent ul.tabs > li,
	#cbi-openlist ul.cbi-tabmenu > li {
		transition: none !important;
	}
}

@media screen and (max-width: 860px) {
	.ol-summary-grid,
	.ol-summary-grid.ol-grid-3 {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
	}
}

@media screen and (max-width: 768px), screen and (max-device-width: 600px) {
	#maincontent ul.tabs > li,
	#cbi-openlist ul.cbi-tabmenu > li {
		flex: 1 1 auto;
		text-align: center;
	}

	.ol-panel,
	.ol-outer-box {
		padding: 12px;
	}

	.ol-toolbar {
		width: 100%;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
	}

	.ol-toolbar .btn-full {
		grid-column: 1 / -1;
	}

	.ol-master-card > .cbi-value {
		flex-direction: column !important;
		align-items: flex-start !important;
		gap: 8px !important;
	}

	.ol-form-card-body > .cbi-value {
		flex-direction: column !important;
		gap: 6px !important;
	}

	.ol-form-card-body > .cbi-value > label.cbi-value-title {
		flex: 0 0 auto !important;
		width: 100% !important;
		padding: 0 !important;
	}

	.ol-form-card-body > .cbi-value > .cbi-value-field {
		display: flex !important;
		flex-direction: column !important;
		align-items: stretch !important;
		width: 100% !important;
	}

	.ol-form-card-body > .cbi-value > .cbi-value-field > input.cbi-input-text,
	.ol-form-card-body > .cbi-value > .cbi-value-field > input.cbi-input-password,
	.ol-form-card-body > .cbi-value > .cbi-value-field > select.cbi-input-select,
	.ol-form-card-body > .cbi-value > .cbi-value-field > .cbi-dropdown,
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist),
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > input.cbi-input-text,
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > input.cbi-input-password,
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > select.cbi-input-select,
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > .cbi-select,
	.ol-form-card-body > .cbi-value > .cbi-value-field > div[id]:not(.cbi-checkbox):not(.cbi-dynlist) > .cbi-dropdown,
	.ol-form-card-body > .cbi-value > .cbi-value-field .control-group:not(.add-item),
	.ol-form-card-body .cbi-dynlist {
		width: 100% !important;
		max-width: 100% !important;
	}

	.ol-form-card-body .cbi-value-description {
		grid-column: auto !important;
		width: 100% !important;
	}

	.ol-log-toolbar {
		width: 100%;
	}

	.ol-log-toolbar select,
	.ol-log-toolbar input[type="text"],
	.ol-log-toolbar input[type="search"] {
		width: 100% !important;
		min-height: 36px;
		font-size: 16px !important;
	}

	#cbi-openlist input[type="text"],
	#cbi-openlist input[type="password"],
	#cbi-openlist input[type="search"],
	#cbi-openlist select,
	.ol-root input[type="text"],
	.ol-root input[type="search"],
	.ol-root select {
		font-size: 16px !important;
		min-height: 36px;
		box-sizing: border-box;
	}

	#cbi-openlist .btn,
	.ol-root .btn {
		min-height: 34px;
		box-sizing: border-box;
	}

	#modal_overlay > .modal,
	#modal_overlay > .modal.cbi-modal {
		width: calc(100vw - 20px) !important;
		margin: 10px auto;
		padding: 14px 14px 12px 14px;
	}

	#modal_overlay > .modal > h4,
	#modal_overlay > .modal.cbi-modal > h4 {
		margin: -14px -14px 12px -14px;
		padding: 12px 14px;
	}

	#modal_overlay > .modal > .button-row,
	#modal_overlay > .modal > .right,
	#modal_overlay > .modal.cbi-modal > .button-row,
	#modal_overlay > .modal.cbi-modal > .right {
		margin: 12px -14px -12px -14px;
		padding: 10px 14px;
	}
}

@media screen and (max-width: 520px) {
	.ol-summary-grid,
	.ol-summary-grid.ol-grid-3 {
		grid-template-columns: 1fr;
	}

	.ol-card-main {
		font-size: 14px;
	}

	#modal_overlay > .modal > .button-row .btn,
	#modal_overlay > .modal > .right .btn,
	#modal_overlay > .modal.cbi-modal > .button-row .btn,
	#modal_overlay > .modal.cbi-modal > .right .btn {
		flex: 1 1 auto;
	}
}
`;

let tabResetBound = false;

function ensureStyle() {
	if (document.getElementById(STYLE_ID))
		return;

	const style = document.createElement('style');
	style.id = STYLE_ID;
	style.textContent = CSS;
	document.head.appendChild(style);
}

function bindTabReset() {
	if (tabResetBound)
		return;
	tabResetBound = true;

	document.addEventListener('click', function (ev) {
		const link = ev.target && ev.target.closest
			? ev.target.closest('#mainmenu a, #maincontent ul.tabs > li > a')
			: null;
		if (!link)
			return;
		try {
			session.setLocalData('tab', null);
		} catch (e) { }
	}, true);
}

function createRequestGate() {
	let seq = 0;
	return {
		next() {
			seq += 1;
			return seq;
		},
		isLatest(ticket) {
			return ticket === seq;
		},
		invalidate() {
			seq += 1;
		}
	};
}

function getServiceState() {
	return Promise.allSettled([
		callServiceList('openlist'),
		callRCList('openlist')
	]).then(function (results) {
		const svcRes = results[0];
		const rcRes = results[1];

		if (svcRes.status === 'rejected' && rcRes.status === 'rejected')
			return Promise.reject(svcRes.reason || rcRes.reason || new Error('Service query failed'));

		let running = false;
		let autostart = false;

		if (svcRes.status === 'fulfilled' && svcRes.value && svcRes.value.openlist) {
			const instances = svcRes.value.openlist.instances || {};
			for (const key in instances) {
				if (instances[key] && instances[key].running) {
					running = true;
					break;
				}
			}
		}

		if (rcRes.status === 'fulfilled' && rcRes.value && rcRes.value.openlist) {
			autostart = !!rcRes.value.openlist.enabled;
			if (!running && typeof rcRes.value.openlist.running === 'boolean')
				running = rcRes.value.openlist.running;
		}

		return {
			running: running,
			autostart: autostart
		};
	});
}

function initAction(action) {
	return callRCInit('openlist', action);
}

function showToast(message, type) {
	let container = document.getElementById('ol-toast-container');
	if (!container) {
		container = document.createElement('div');
		container.id = 'ol-toast-container';
		container.className = 'ol-toast-container';
		document.body.appendChild(container);
	}

	const cls = type === 'ok' ? 'ol-toast ol-toast-ok'
		: type === 'warn' ? 'ol-toast ol-toast-warn'
		: type === 'err' ? 'ol-toast ol-toast-err'
		: 'ol-toast';

	const toast = document.createElement('div');
	toast.className = cls;
	toast.textContent = message;
	container.appendChild(toast);

	window.setTimeout(function () {
		toast.style.opacity = '0';
		toast.style.transform = 'translateY(-6px)';
		window.setTimeout(function () {
			if (toast.parentNode)
				toast.parentNode.removeChild(toast);
		}, 220);
	}, 3200);
}

function updateServiceBadge(badgeEl, state) {
	if (!badgeEl)
		return;

	if (state && state.error) {
		badgeEl.className = 'ol-dot ol-dot-warn';
		badgeEl.textContent = _('Unknown');
	} else if (state && state.running) {
		badgeEl.className = 'ol-dot ol-dot-ok';
		badgeEl.textContent = _('Running');
	} else {
		badgeEl.className = 'ol-dot ol-dot-err';
		badgeEl.textContent = _('Stopped');
	}
}

function createTitleBox(title, description, metaNode, initialState) {
	const badge = E('span', {
		'id': 'openlist_service_badge',
		'class': 'ol-dot ol-dot-neutral'
	}, _('Checking...'));
	updateServiceBadge(badge, initialState);

	const children = [
		E('h2', {}, [
			E('span', {}, title),
			badge
		])
	];

	if (description)
		children.push(E('div', { 'class': 'ol-title-descr' }, description));

	if (metaNode)
		children.push(metaNode);

	return {
		node: E('div', { 'class': 'ol-title-box' }, children),
		badge: badge
	};
}

return baseclass.extend({
	ensureStyle,
	bindTabReset,
	createRequestGate,
	getServiceState,
	initAction,
	showToast,
	updateServiceBadge,
	createTitleBox
});
