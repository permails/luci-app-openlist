// SPDX-License-Identifier: Apache-2.0

'use strict';
'require dom';
'require form';
'require poll';
'require uci';
'require validation';
'require view';
'require view.openlist.common as ol';

const stubValidator = {
	factory: validation,
	apply(type, value, args) {
		if (value != null)
			this.value = value;

		return validation.types[type].apply(this, args);
	},
	assert(condition) {
		return !!condition;
	}
};

function getConfigSnapshot(section) {
	const cfg = section || {};
	const addr = cfg.listen_addr || '0.0.0.0';
	const port = cfg.listen_http_port || '5244';
	const expire = cfg.site_login_expire || '48';
	const maxConn = cfg.site_max_connections || '0';
	const enabled = cfg.enabled === '1';
	const tlsInsecure = cfg.site_tls_insecure === '1';
	const logEnable = cfg.log_enable !== '0';
	const logMaxSize = cfg.log_max_size || '5';
	const logMaxBackups = cfg.log_max_backups || '1';
	const logMaxAge = cfg.log_max_age || '15';

	return {
		addr,
		port,
		expire,
		maxConn,
		enabled,
		tlsInsecure,
		logEnable,
		logMaxSize,
		logMaxBackups,
		logMaxAge
	};
}

function makeCard(idPrefix, title, subtitle) {
	const headBadge = E('span', { 'class': 'ol-dot ol-dot-neutral', 'id': idPrefix + '_badge' }, '-');
	const mainEl = E('div', { 'class': 'ol-card-main', 'id': idPrefix + '_main' }, '-');
	const subEl = E('div', { 'class': 'ol-card-sub', 'id': idPrefix + '_sub' }, subtitle || '');

	return {
		root: E('div', { 'class': 'ol-card', 'id': idPrefix + '_card' }, [
			E('div', { 'class': 'ol-card-head' }, [
				E('span', { 'class': 'ol-card-title' }, title),
				headBadge
			]),
			E('div', { 'class': 'ol-card-body' }, [
				mainEl,
				subEl
			])
		]),
		badge: headBadge,
		main: mainEl,
		sub: subEl
	};
}

function makeFormCard(title, desc, rows) {
	const validRows = rows.filter(Boolean);
	if (!validRows.length)
		return null;

	return E('div', { 'class': 'ol-form-card' }, [
		E('div', { 'class': 'ol-form-card-head' }, [
			E('div', { 'class': 'ol-form-card-title' }, title),
			desc ? E('div', { 'class': 'ol-form-card-desc' }, desc) : ''
		]),
		E('div', { 'class': 'ol-form-card-body' }, validRows)
	]);
}

function findRow(container, optName) {
	return container.querySelector('[data-name="' + optName + '"]') ||
		container.querySelector('#cbi-openlist-config-' + optName);
}

return view.extend({
	load() {
		ol.bindTabReset();
		return Promise.all([
			uci.load('openlist'),
			ol.getServiceState().catch(function (err) {
				return { running: false, autostart: false, error: true, errMsg: String(err) };
			})
		]);
	},

	render(data) {
		ol.ensureStyle();

		const self = this;
		let currentState = data[1] || { running: false, autostart: false };
		const gate = ol.createRequestGate();
		let pollInFlight = false;
		let actionBusy = false;
		let bannerLockUntil = 0;
		let pollFn = null;
		let refs = null;

		const m = new form.Map('openlist', _('OpenList'));

		const s = m.section(form.NamedSection, 'config', 'openlist');
		s.anonymous = true;

		let o;

		o = s.option(form.Value, 'listen_addr', _('Listen address'));
		o.placeholder = '0.0.0.0';
		o.validate = function (section_id, value) {
			if (section_id && value) {
				const m4 = value.match(/^([^[\]:]+)$/);
				const m6 = value.match(/^\[(.+)\]$/);

				if ((!m4 && !m6) || !stubValidator.apply('ipaddr', m4 ? m4[1] : m6[1]))
					return _('Expecting: %s').format(_('valid IP address'));
			}
			return true;
		};

		o = s.option(form.Value, 'listen_http_port', _('Listen port'));
		o.datatype = 'port';
		o.placeholder = '5244';

		o = s.option(form.Value, 'site_login_expire', _('Login expiration time'),
			_('Hours before login session expires.'));
		o.datatype = 'uinteger';
		o.placeholder = '48';

		o = s.option(form.Value, 'site_max_connections', _('Max connections'),
			_('Maximum concurrent connections (0 for unlimited).'));
		o.datatype = 'uinteger';
		o.placeholder = '0';

		o = s.option(form.Flag, 'site_tls_insecure', _('Allow insecure connection'),
			_('Skip remote TLS certificate verification (not recommended).'));

		o = s.option(form.Flag, 'log_enable', _('Enable logging'));
		o.default = o.enabled;

		o = s.option(form.Value, 'log_max_size', _('Max log size'),
			_('Maximum size in MB before rotation.'));
		o.datatype = 'uinteger';
		o.placeholder = '5';
		o.depends('log_enable', '1');

		o = s.option(form.Value, 'log_max_backups', _('Max log backups'),
			_('Number of rotated log files to keep.'));
		o.datatype = 'uinteger';
		o.placeholder = '1';
		o.depends('log_enable', '1');

		o = s.option(form.Value, 'log_max_age', _('Max log age'),
			_('Days to retain rotated log files.'));
		o.datatype = 'uinteger';
		o.placeholder = '15';
		o.depends('log_enable', '1');

		function setBanner(level, text, lockMs) {
			if (!refs || !refs.banner || !refs.bannerText)
				return;
			refs.banner.className = 'ol-status-banner ' + level;
			refs.bannerText.textContent = text;
			if (lockMs)
				bannerLockUntil = Date.now() + lockMs;
		}

		function setButtonsDisabled(disabled) {
			if (!refs)
				return;
			[refs.btnStart, refs.btnStop, refs.btnRestart].forEach(function (btn) {
				if (btn)
					btn.disabled = disabled;
			});
		}

		function applyState(state, force) {
			if (!refs || !refs.panel || (!force && !refs.panel.isConnected))
				return;

			currentState = state || { running: false, autostart: false };
			const cfg = getConfigSnapshot(uci.get('openlist', 'config'));

			ol.updateServiceBadge(refs.titleBadge, currentState);

			if (currentState.running) {
				refs.btnStart.style.display = 'none';
				refs.btnStop.style.display = '';
				refs.btnRestart.style.display = '';
				refs.btnOpenWeb.style.display = '';
				refs.btnOpenWeb.setAttribute('href', 'http://' + window.location.hostname + ':' + cfg.port);
			} else {
				refs.btnStart.style.display = '';
				refs.btnStop.style.display = 'none';
				refs.btnRestart.style.display = 'none';
				refs.btnOpenWeb.style.display = 'none';
			}

			if (currentState.error) {
				refs.cardSvc.root.className = 'ol-card ol-card-warn';
				refs.cardSvc.badge.className = 'ol-dot ol-dot-warn';
				refs.cardSvc.badge.textContent = _('Unknown');
				refs.cardSvc.main.textContent = _('Status unavailable');
				refs.cardSvc.sub.textContent = _('Retrying in background');
			} else if (currentState.running) {
				refs.cardSvc.root.className = 'ol-card ol-card-ok';
				refs.cardSvc.badge.className = 'ol-dot ol-dot-ok';
				refs.cardSvc.badge.textContent = _('Running');
				refs.cardSvc.main.textContent = _('Running');
				refs.cardSvc.sub.textContent = cfg.addr + ':' + cfg.port;
			} else {
				refs.cardSvc.root.className = 'ol-card ol-card-err';
				refs.cardSvc.badge.className = 'ol-dot ol-dot-err';
				refs.cardSvc.badge.textContent = _('Stopped');
				refs.cardSvc.main.textContent = _('Stopped');
				refs.cardSvc.sub.textContent = cfg.enabled
					? _('Enabled in config')
					: _('Service disabled');
			}

			refs.cardPort.root.className = 'ol-card ol-card-info';
			refs.cardPort.badge.className = 'ol-dot ol-dot-info';
			refs.cardPort.badge.textContent = _('HTTP');
			refs.cardPort.main.textContent = String(cfg.port);
			refs.cardPort.sub.textContent = _('Session timeout: %s h').format(cfg.expire);

			if (cfg.logEnable) {
				refs.cardLog.root.className = 'ol-card ol-card-ok';
				refs.cardLog.badge.className = 'ol-dot ol-dot-ok';
				refs.cardLog.badge.textContent = _('On');
				refs.cardLog.main.textContent = _('Logging enabled');
				refs.cardLog.sub.textContent = _('%s MB / %s days').format(cfg.logMaxSize, cfg.logMaxAge);
			} else {
				refs.cardLog.root.className = 'ol-card';
				refs.cardLog.badge.className = 'ol-dot ol-dot-neutral';
				refs.cardLog.badge.textContent = _('Off');
				refs.cardLog.main.textContent = _('Logging disabled');
				refs.cardLog.sub.textContent = _('No file logs written');
			}

			if (Date.now() < bannerLockUntil)
				return;

			if (currentState.error) {
				setBanner('err', _('Failed to query service status. Retrying automatically.'));
			} else if (currentState.running && cfg.tlsInsecure) {
				setBanner('warn', _('Service is running, but insecure TLS verification bypass is enabled.'));
			} else if (currentState.running) {
				setBanner('ok', _('OpenList is running normally on %s:%s.').format(cfg.addr, cfg.port));
			} else if (cfg.enabled) {
				setBanner('err', _('Service is enabled but currently stopped. Check settings or logs.'));
			} else {
				setBanner('warn', _('Service is stopped. Click Start Service to run.'));
			}
		}

		function refreshState() {
			if (pollInFlight || actionBusy || !refs || !refs.panel || !refs.panel.isConnected)
				return Promise.resolve();

			pollInFlight = true;
			const ticket = gate.next();

			return ol.getServiceState()
				.then(function (state) {
					if (!gate.isLatest(ticket) || actionBusy)
						return;
					applyState(state);
				})
				.catch(function () {
					if (!gate.isLatest(ticket) || actionBusy)
						return;
					applyState({ running: false, autostart: false, error: true });
				})
				.finally(function () {
					pollInFlight = false;
				});
		}

		function runServiceControl(kind) {
			if (actionBusy)
				return;

			const label = kind === 'start' ? _('Starting service')
				: kind === 'stop' ? _('Stopping service')
				: _('Restarting service');

			actionBusy = true;
			gate.invalidate();
			setButtonsDisabled(true);
			setBanner('info', _('%s...').format(label), 15000);

			let work;
			if (kind === 'restart') {
				work = ol.initAction('restart');
			} else if (kind === 'start') {
				const isEnabled = uci.get('openlist', 'config', 'enabled') === '1';
				if (isEnabled) {
					work = ol.initAction('start');
				} else {
					uci.set('openlist', 'config', 'enabled', '1');
					work = uci.save()
						.then(function () { return uci.apply(); })
						.then(function () { return uci.load('openlist'); });
				}
			} else {
				uci.set('openlist', 'config', 'enabled', '0');
				work = uci.save()
					.then(function () { return uci.apply(); })
					.then(function () { return uci.load('openlist'); });
			}

			work
				.then(function () {
					return new Promise(function (resolve) { window.setTimeout(resolve, 600); });
				})
				.then(function () {
					return ol.getServiceState();
				})
				.then(function (state) {
					actionBusy = false;
					setButtonsDisabled(false);
					applyState(state, true);
					if (kind === 'start' && !state.running)
						setBanner('warn', _('Start requested, but service is not running. Check settings or logs.'), 5000);
					else
						setBanner('ok', _('%s succeeded.').format(label), 4000);
				})
				.catch(function (err) {
					actionBusy = false;
					setButtonsDisabled(false);
					setBanner('err', _('%s failed: %s').format(label, err && err.message ? err.message : String(err)), 6000);
				});
		}

		function enhanceMap(mapNode) {
			if (!mapNode)
				return mapNode;

			ol.ensureStyle();

			const oldTitle = mapNode.querySelector('h2');
			if (oldTitle && oldTitle.parentNode === mapNode)
				oldTitle.remove();

			const oldDescr = mapNode.querySelector('.cbi-map-descr');
			if (oldDescr && oldDescr.parentNode === mapNode)
				oldDescr.remove();

			const cfg = getConfigSnapshot(uci.get('openlist', 'config'));

			const metaNode = E('div', { 'class': 'ol-title-meta' }, [
				_('Default credentials:'),
				' ',
				E('code', {}, 'admin'),
				' / ',
				E('code', {}, 'password')
			]);

			const titleBox = ol.createTitleBox(
				_('OpenList'),
				_('Multi-storage file list and WebDAV server.'),
				metaNode,
				currentState
			);

			const btnStart = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-apply',
				'click': function () { runServiceControl('start'); }
			}, _('Start Service'));

			const btnStop = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-negative',
				'click': function () { runServiceControl('stop'); }
			}, _('Stop Service'));

			const btnRestart = E('button', {
				'type': 'button',
				'class': 'btn cbi-button cbi-button-neutral',
				'click': function () { runServiceControl('restart'); }
			}, _('Restart'));

			const btnOpenWeb = E('a', {
				'class': 'btn cbi-button cbi-button-action btn-full',
				'href': 'http://' + window.location.hostname + ':' + cfg.port,
				'target': '_blank',
				'rel': 'noreferrer noopener'
			}, _('Open Web Interface'));

			const cardSvc = makeCard('ol_svc', _('Service'), '');
			const cardPort = makeCard('ol_port', _('Listen Port'), '');
			const cardLog = makeCard('ol_log', _('Logging'), '');

			const bannerText = E('span', {}, '');
			const banner = E('div', { 'class': 'ol-status-banner info' }, [ bannerText ]);

			const panel = E('div', { 'class': 'ol-panel' }, [
				E('div', { 'class': 'ol-header-bar' }, [
					E('div', { 'class': 'ol-header-left' }, [
						E('h3', {}, _('Service Status'))
					]),
					E('div', { 'class': 'ol-toolbar' }, [
						btnStart,
						btnStop,
						btnRestart,
						btnOpenWeb
					])
				]),
				E('div', { 'class': 'ol-summary-grid ol-grid-3' }, [
					cardSvc.root,
					cardPort.root,
					cardLog.root
				]),
				banner
			]);

			const sectionNode = mapNode.querySelector('#cbi-openlist-config') || mapNode.querySelector('.cbi-section');
			if (sectionNode && !sectionNode.querySelector('.ol-outer-box')) {
				const networkRows = [
					findRow(sectionNode, 'listen_addr'),
					findRow(sectionNode, 'listen_http_port'),
					findRow(sectionNode, 'site_login_expire'),
					findRow(sectionNode, 'site_max_connections'),
					findRow(sectionNode, 'site_tls_insecure')
				];
				const logRows = [
					findRow(sectionNode, 'log_enable'),
					findRow(sectionNode, 'log_max_size'),
					findRow(sectionNode, 'log_max_backups'),
					findRow(sectionNode, 'log_max_age')
				];

				const grouped = E('div', { 'class': 'ol-tab-grouped' });

				const netCard = makeFormCard(
					_('Network & Access'),
					_('Configure listening address, port, session timeout, and TLS policy.'),
					networkRows
				);
				if (netCard)
					grouped.appendChild(netCard);

				const logCard = makeFormCard(
					_('Logging'),
					_('Control file logging and automatic log rotation.'),
					logRows
				);
				if (logCard)
					grouped.appendChild(logCard);

				const outerBox = E('div', { 'class': 'ol-outer-box' }, [ grouped ]);
				const firstContainer = sectionNode.querySelector('.cbi-section-node') || sectionNode;
				firstContainer.appendChild(outerBox);
			}

			const existingTitle = mapNode.querySelector('.ol-title-box');
			if (existingTitle)
				existingTitle.remove();
			const existingPanel = mapNode.querySelector('.ol-panel');
			if (existingPanel)
				existingPanel.remove();

			mapNode.insertBefore(panel, mapNode.firstChild);
			mapNode.insertBefore(titleBox.node, mapNode.firstChild);

			refs = {
				panel,
				titleBadge: titleBox.badge,
				btnStart,
				btnStop,
				btnRestart,
				btnOpenWeb,
				cardSvc,
				cardPort,
				cardLog,
				banner,
				bannerText
			};

			applyState(currentState, true);

			if (!pollFn) {
				pollFn = refreshState;
				poll.add(pollFn);
			}

			return mapNode;
		}

		const origRenderContents = m.renderContents.bind(m);
		m.renderContents = function () {
			return origRenderContents().then(function (node) {
				return enhanceMap(node);
			});
		};

		return m.render();
	}
});
