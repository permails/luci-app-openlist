// SPDX-License-Identifier: Apache-2.0

'use strict';
'require fs';
'require poll';
'require view';
'require view.openlist.common as ol';

const LOG_PATH = '/var/run/openlist/log/openlist.log';

function stripAnsi(str) {
	return String(str || '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
}

function extractLogLevel(line) {
	const cleaned = stripAnsi(line).replace(/^[a-z]+\.[a-z]+\s+/i, '').trimStart();
	const m = cleaned.match(/^(ERRO|ERROR|WARN|WARNING|INFO|DEBU|DEBUG|TRAC|TRACE|FATA|FATAL|PANI|PANIC)\b/i);
	if (!m)
		return 'OTHER';

	const tag = m[1].toUpperCase();
	if (tag === 'ERRO' || tag === 'ERROR' || tag === 'FATA' || tag === 'FATAL' || tag === 'PANI' || tag === 'PANIC')
		return 'ERROR';
	if (tag === 'WARN' || tag === 'WARNING')
		return 'WARN';
	if (tag === 'INFO')
		return 'INFO';
	if (tag === 'DEBU' || tag === 'DEBUG')
		return 'DEBUG';
	if (tag === 'TRAC' || tag === 'TRACE')
		return 'TRACE';
	return 'OTHER';
}

function readLogFile() {
	return fs.read(LOG_PATH).then(function (res) {
		return typeof res === 'string' ? res : '';
	}).catch(function (err) {
		const msg = err ? String(err) : '';
		if (msg.indexOf('NotFound') !== -1 || msg.indexOf('ENOENT') !== -1 || msg.indexOf('Not found') !== -1)
			return { missing: true };
		return Promise.reject(err);
	});
}

return view.extend({
	load() {
		ol.bindTabReset();
		return Promise.all([
			ol.getServiceState().catch(function () {
				return { running: false, autostart: false, error: true };
			}),
			readLogFile().catch(function (err) {
				return { error: true, errMsg: String(err) };
			})
		]);
	},

	render(data) {
		ol.ensureStyle();

		const initialState = data[0] || { running: false, autostart: false };
		const initialLog = data[1];

		const gate = ol.createRequestGate();
		let inFlight = false;
		let debounceTimer = null;
		let rawText = '';
		let logStatus = '';

		const titleBox = ol.createTitleBox(
			_('OpenList'),
			_('View runtime logs and filter messages by severity or keyword.'),
			null,
			initialState
		);

		const linePill = E('span', { 'class': 'ol-count-pill' }, _('0 lines'));

		const levelSelect = E('select', {
			'aria-label': _('Log level filter'),
			'change': function () { applyFilter(false); }
		}, [
			E('option', { 'value': 'ALL' }, _('All Levels')),
			E('option', { 'value': 'ERROR' }, _('Error')),
			E('option', { 'value': 'WARN' }, _('Warning')),
			E('option', { 'value': 'INFO' }, _('Info')),
			E('option', { 'value': 'DEBUG' }, _('Debug')),
			E('option', { 'value': 'TRACE' }, _('Trace'))
		]);

		const searchInput = E('input', {
			'type': 'search',
			'placeholder': _('Search keyword...'),
			'input': function () {
				if (debounceTimer)
					window.clearTimeout(debounceTimer);
				debounceTimer = window.setTimeout(function () {
					debounceTimer = null;
					applyFilter(false);
				}, 220);
			}
		});

		const textarea = E('textarea', {
			'class': 'ol-log-textarea',
			'readonly': 'readonly',
			'wrap': 'off',
			'spellcheck': 'false'
		});

		const footerStatus = E('span', {}, '');
		const footerPoll = E('span', {}, _('Refresh every %s seconds.').format(L.env.pollinterval || 5));

		const btnRefresh = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-action',
			'click': function () {
				if (debounceTimer) {
					window.clearTimeout(debounceTimer);
					debounceTimer = null;
				}
				refreshAll(true);
			}
		}, _('Refresh'));

		const btnBottom = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'click': function () {
				textarea.scrollTop = textarea.scrollHeight;
			}
		}, _('Bottom'));

		const btnTop = E('button', {
			'type': 'button',
			'class': 'btn cbi-button cbi-button-neutral',
			'click': function () {
				textarea.scrollTop = 0;
			}
		}, _('Top'));

		function isNearBottom() {
			return (textarea.scrollHeight - textarea.scrollTop - textarea.clientHeight) < 24;
		}

		function applyFilter(preserveAutoScroll) {
			const shouldStick = preserveAutoScroll && isNearBottom();
			const level = levelSelect.value || 'ALL';
			const kw = (searchInput.value || '').trim().toLowerCase();

			if (logStatus === 'missing') {
				textarea.value = _('Log file does not exist.');
				linePill.textContent = _('0 lines');
				footerStatus.textContent = _('Log file not created yet.');
				return;
			}

			if (logStatus === 'error') {
				textarea.value = rawText;
				linePill.textContent = _('0 lines');
				footerStatus.textContent = _('Failed to read log file.');
				return;
			}

			const trimmed = rawText.trim();
			if (!trimmed) {
				textarea.value = _('Log is empty.');
				linePill.textContent = _('0 lines');
				footerStatus.textContent = _('No log entries.');
				return;
			}

			const lines = trimmed.split(/\r?\n/);
			const filtered = lines.filter(function (line) {
				if (level !== 'ALL' && extractLogLevel(line) !== level)
					return false;
				if (kw && line.toLowerCase().indexOf(kw) === -1)
					return false;
				return true;
			});

			textarea.value = filtered.length ? filtered.join('\n') : _('No matching log entries.');
			linePill.textContent = _('%d lines').format(filtered.length);
			footerStatus.textContent = filtered.length === lines.length
				? _('Showing all entries.')
				: _('Filtered from %d total lines.').format(lines.length);

			if (shouldStick)
				textarea.scrollTop = textarea.scrollHeight;
		}

		function applyLogPayload(payload, autoScroll) {
			if (payload && payload.missing) {
				logStatus = 'missing';
				rawText = '';
			} else if (payload && payload.error) {
				logStatus = 'error';
				rawText = _('Failed to read log: %s').format(payload.errMsg || _('Unknown error'));
			} else {
				logStatus = 'ok';
				rawText = typeof payload === 'string' ? stripAnsi(payload) : '';
			}
			applyFilter(autoScroll);
		}

		function refreshAll(manual) {
			if (inFlight || !textarea.isConnected)
				return Promise.resolve();

			inFlight = true;
			const ticket = gate.next();
			if (manual)
				btnRefresh.disabled = true;

			return Promise.all([
				ol.getServiceState().catch(function () {
					return { running: false, autostart: false, error: true };
				}),
				readLogFile()
			])
				.then(function (results) {
					if (!gate.isLatest(ticket) || !textarea.isConnected)
						return;
					ol.updateServiceBadge(titleBox.badge, results[0]);
					applyLogPayload(results[1], true);
					if (manual)
						ol.showToast(_('Log refreshed.'), 'ok');
				})
				.catch(function (err) {
					if (!gate.isLatest(ticket) || !textarea.isConnected)
						return;
					applyLogPayload({ error: true, errMsg: String(err) }, false);
					if (manual)
						ol.showToast(_('Failed to refresh log.'), 'warn');
				})
				.finally(function () {
					inFlight = false;
					if (manual)
						btnRefresh.disabled = false;
				});
		}

		const root = E('div', { 'class': 'ol-root' }, [
			titleBox.node,
			E('div', { 'class': 'ol-outer-box' }, [
				E('div', { 'class': 'ol-log-card' }, [
					E('div', { 'class': 'ol-log-head' }, [
						E('div', { 'class': 'ol-log-title-wrap' }, [
							E('span', { 'class': 'ol-log-title' }, _('Service Log')),
							linePill
						]),
						E('div', { 'class': 'ol-log-toolbar' }, [
							levelSelect,
							searchInput,
							btnRefresh,
							btnBottom,
							btnTop
						])
					]),
					E('div', { 'class': 'ol-log-body' }, [
						textarea,
						E('div', { 'class': 'ol-log-footer' }, [
							footerStatus,
							footerPoll
						])
					])
				])
			])
		]);

		applyLogPayload(initialLog, false);
		window.requestAnimationFrame(function () {
			if (logStatus === 'ok')
				textarea.scrollTop = textarea.scrollHeight;
		});

		poll.add(function () {
			return refreshAll(false);
		});

		return root;
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
