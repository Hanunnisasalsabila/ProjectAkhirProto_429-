/* =========================================================
   KOMPONEN UI BERSAMA — TIM BASKET SPIRITZ
   Semua halaman wajib memakai komponen di sini:
   Sidebar, Button, Input, Card, Chip, Table, Modal, Toast, Banner.
   ========================================================= */

window.Spiritz = window.Spiritz || {};

(function () {
  function escapeAttr(val) {
    return String(val === undefined || val === null ? '' : val).replace(/"/g, '&quot;');
  }

  function buildAttrs(attrs) {
    if (!attrs) return '';
    return Object.keys(attrs).map(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return '';
      if (v === true) return ' ' + k;
      return ' ' + k + '="' + escapeAttr(v) + '"';
    }).join('');
  }

  // Ikon SVG 20x20 sesuai aturan Sidebar & Pesan
  var ICONS = {
    logo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    doc: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    'user-plus': '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    clipboard: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14l2 2 4-4"/></svg>',
    list: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg>',
    compare: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/></svg>',
    star: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>',
    warning: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    cloudCheck: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/><polyline points="9 15 11 17 15 13"/></svg>',
    clock: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>',
    calendar: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    chevronDown: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>',
    chevronUp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="18 15 12 9 6 15"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    inbox: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>'
  };

  // =========================================================
  // 1. SIDEBAR (3 Peran: Pelatih, Staff Data, Scout)
  // =========================================================
  var PERAN_CONFIG = {
    pelatih: {
      nama: 'Pelatih',
      pengguna: 'Coach Hendra Wijaya',
      defaultRoute: 'pl01-daftar',
      menu: [
        { id: 'pl01-daftar', label: 'Pemain', grup: ['pl01-daftar', 'pl01-profil', 'pl02', 'pl03', 'pl04-pilih', 'pl04-hasil'], ikon: 'users' },
        { id: 'pl05-daftar', label: 'Laporan Scout', grup: ['pl05-daftar', 'pl05-detail', 'pl06-pilih', 'pl06-hasil'], ikon: 'doc' },
        { id: 'pl07-daftar', label: 'Calon Pemain', grup: ['pl07-daftar', 'pl07-tambah', 'pl07-scout', 'pl07-sukses'], ikon: 'user-plus' }
      ]
    },
    staff: {
      nama: 'Staff Data',
      pengguna: 'Rizal Hakim',
      defaultRoute: 'st01-daftar',
      menu: [
        { id: 'st01-daftar', label: 'Pencatatan Pertandingan', grup: ['st01-daftar', 'st01-hasil', 'st01-wizard', 'st01-live', 'st01-selesai'], ikon: 'clipboard' }
      ]
    },
    scout: {
      nama: 'Scout',
      pengguna: 'Nadia Safitri',
      defaultRoute: 'sc02-daftar',
      menu: [
        { id: 'sc02-daftar', label: 'Daftar Tugas Pantauan', grup: ['sc02-daftar', 'sc02-profil', 'sc01-laporan', 'sc01-periksa', 'sc01-terkirim'], ikon: 'list' },
        { id: 'sc03-pilih-calon', label: 'Bandingkan Calon Pemain', grup: ['sc03-pilih-calon', 'sc03-pilih-tim', 'sc03-hasil'], ikon: 'compare' },
        { id: 'sc04-pilih-calon', label: 'Rekomendasi', grup: ['sc04-pilih-calon', 'sc04-form', 'sc04-periksa', 'sc04-terkirim'], ikon: 'star' }
      ]
    }
  };

  var Sidebar = {
    PERAN_CONFIG: PERAN_CONFIG,
    render: function (container, state, handlers) {
      if (!container) return;
      var cfg = PERAN_CONFIG[state.peran] || PERAN_CONFIG.pelatih;

      var opsiPeranHtml = Object.keys(PERAN_CONFIG).map(function (key) {
        var p = PERAN_CONFIG[key];
        var aktif = key === state.peran;
        return (
          '<button type="button" class="role-option text-body-small-semibold ' + (aktif ? 'active' : '') + '" data-role="' + key + '" data-testid="role-option-' + key + '" data-track="Ganti Peran ' + p.nama + '">' +
            '<span>' + p.nama + '</span>' +
            (aktif ? '<span>✓</span>' : '') +
          '</button>'
        );
      }).join('');

      var menuHtml = cfg.menu.map(function (m) {
        var aktif = m.grup.indexOf(state.route) !== -1;
        return (
          '<button type="button" class="nav-item text-body-small-semibold ' + (aktif ? 'active' : '') + '" data-nav="' + m.id + '" data-testid="nav-' + m.id + '" data-track="Menu ' + m.label + '">' +
            '<span class="nav-icon">' + (ICONS[m.ikon] || '') + '</span>' +
            '<span>' + m.label + '</span>' +
          '</button>'
        );
      }).join('');

      container.innerHTML =
        '<div class="sidebar-brand">' +
          '<div class="brand-mark">' + ICONS.logo + '</div>' +
          '<div class="sidebar-brand-text">' +
            '<div class="text-body-small-semibold text-on-dark">Tim Basket Spiritz</div>' +
            '<div class="text-caption text-on-dark-muted">Sistem Informasi</div>' +
          '</div>' +
        '</div>' +

        '<div class="sidebar-section">' +
          '<div class="sidebar-section-label text-overline">PERAN SAAT INI</div>' +
          '<div class="role-switcher">' +
            '<button type="button" class="role-trigger text-body-small-semibold" id="role-trigger" data-testid="role-trigger" data-track="Buka Pengganti Peran">' +
              '<span class="role-trigger-left"><span class="role-dot"></span><span>' + cfg.nama + '</span></span>' +
              '<span class="text-caption">' + (state.dropdownBuka ? '▲' : '▼') + '</span>' +
            '</button>' +
            '<div class="role-dropdown ' + (state.dropdownBuka ? 'open' : '') + '" id="role-dropdown">' +
              opsiPeranHtml +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="sidebar-section">' +
          '<div class="sidebar-section-label text-overline">MENU</div>' +
          '<nav class="nav-list">' + menuHtml + '</nav>' +
        '</div>';

      var trigger = container.querySelector('#role-trigger');
      if (trigger && handlers && handlers.onToggleDropdown) {
        trigger.addEventListener('click', function (e) {
          e.stopPropagation();
          handlers.onToggleDropdown();
        });
      }

      container.querySelectorAll('[data-role]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (handlers && handlers.onSelectRole) {
            handlers.onSelectRole(btn.getAttribute('data-role'));
          }
        });
      });

      container.querySelectorAll('[data-nav]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (handlers && handlers.onNavigate) {
            handlers.onNavigate(btn.getAttribute('data-nav'));
          }
        });
      });
    }
  };

  // =========================================================
  // 2. BUTTON (L / M / S, Primary / Secondary / Danger / Danger-Outline / Link / Disabled)
  // =========================================================
  function Button(opts) {
    var o = opts || {};
    var isLink = o.variant === 'link';
    var variant = isLink ? 'btn-link'
      : (o.variant === 'primary' ? 'btn-primary'
      : (o.variant === 'danger' ? 'btn-danger'
      : (o.variant === 'danger-outline' ? 'btn-danger-outline' : 'btn-secondary')));
    var sizeKey = (o.size || 'M').toUpperCase();
    var sizeCls = isLink
      ? 'text-body-small-semibold'
      : (sizeKey === 'L' ? 'btn-l text-body-semibold'
          : (sizeKey === 'S' ? 'btn-s text-caption-semibold' : 'btn-m text-body-small-semibold'));

    var classes = ['btn', variant, sizeCls];
    if (o.fullWidth) classes.push('btn-full');
    if (o.alignStart) classes.push('btn-align-start');
    if (o.disabled) classes.push('is-disabled');
    if (o.className) classes.push(o.className);

    var attrsObj = Object.assign({}, o.attrs || {});
    if (o.id) attrsObj.id = o.id;
    if (o.testId) attrsObj['data-testid'] = o.testId;
    else if (o.id && !attrsObj['data-testid']) attrsObj['data-testid'] = o.id;
    if (o.track) attrsObj['data-track'] = o.track;

    if (o.as === 'label') {
      return '<label class="' + classes.join(' ') + '"' + buildAttrs(attrsObj) + '>' + (o.html || o.label || '') + '</label>';
    }

    attrsObj.type = o.type || 'button';
    if (o.disabled) attrsObj.disabled = true;

    return '<button class="' + classes.join(' ') + '"' + buildAttrs(attrsObj) + '>' + (o.html || o.label || '') + '</button>';
  }

  // =========================================================
  // 3. INPUT (Default / Fokus / Salah — input, select, textarea, unit)
  // =========================================================
  function Input(opts) {
    var o = opts || {};
    var groupClasses = [o.inline ? 'form-group-inline' : 'form-group'];
    if (o.grow) groupClasses.push('grow');
    if (o.fixedWidth) groupClasses.push('form-group-fixed');
    if (o.narrowWidth) groupClasses.push('form-group-narrow');
    if (o.className) groupClasses.push(o.className);

    var labelHtml = o.label
      ? '<label class="form-label ' + (o.inline ? 'text-body-small text-muted' : 'text-body-small-semibold') + '"' + (o.id ? ' for="' + escapeAttr(o.id) + '"' : '') + '>' +
          o.label + (o.required ? '<span class="req-star">*</span>' : '') +
        '</label>'
      : '';

    var errCls = o.error ? ' is-error' : '';
    var attrsObj = Object.assign({}, o.attrs || {});
    if (o.id) attrsObj.id = o.id;
    if (o.placeholder !== undefined) attrsObj.placeholder = o.placeholder;
    if (o.disabled) attrsObj.disabled = true;
    if (o.step !== undefined) attrsObj.step = o.step;
    if (o.track) attrsObj['data-track'] = o.track;
    if (o.autocomplete !== undefined) attrsObj.autocomplete = o.autocomplete;

    var fieldHtml = '';
    var kind = o.as || 'input';

    if (kind === 'select') {
      var optsHtml = o.optionsHtml || (o.options || []).map(function (opt) {
        var val = typeof opt === 'object' ? opt.value : opt;
        var lbl = typeof opt === 'object' ? opt.label : opt;
        var sel = String(o.value) === String(val) ? ' selected' : '';
        return '<option value="' + escapeAttr(val) + '"' + sel + '>' + lbl + '</option>';
      }).join('');
      fieldHtml = '<select class="select text-body' + errCls + (o.inputClassName ? ' ' + o.inputClassName : '') + '"' + buildAttrs(attrsObj) + '>' + optsHtml + '</select>';
    } else if (kind === 'textarea') {
      fieldHtml = '<textarea class="textarea text-body' + errCls + (o.inputClassName ? ' ' + o.inputClassName : '') + '"' + buildAttrs(attrsObj) + '>' + (o.value || '') + '</textarea>';
    } else if (kind === 'unit') {
      attrsObj.type = o.type || 'number';
      if (o.value !== undefined && o.value !== null) attrsObj.value = o.value;
      fieldHtml =
        '<div class="input-unit' + errCls + '">' +
          '<input class="text-body"' + buildAttrs(attrsObj) + ' />' +
          '<span class="input-unit-suffix text-body-small">' + (o.unit || '') + '</span>' +
        '</div>';
    } else if (o.icon && ICONS[o.icon]) {
      attrsObj.type = o.type || 'text';
      if (o.value !== undefined && o.value !== null) attrsObj.value = o.value;
      fieldHtml =
        '<div class="input-icon-wrap' + errCls + '">' +
          '<span class="input-icon-lead">' + ICONS[o.icon] + '</span>' +
          '<input class="text-body"' + buildAttrs(attrsObj) + ' />' +
        '</div>';
    } else {
      attrsObj.type = o.type || 'text';
      if (o.value !== undefined && o.value !== null) attrsObj.value = o.value;
      fieldHtml = '<input class="input text-body' + errCls + (o.inputClassName ? ' ' + o.inputClassName : '') + '"' + buildAttrs(attrsObj) + ' />';
    }

    var errorHtml = o.error
      ? '<span class="error-text text-caption">' + o.error + '</span>'
      : '';
    var helperHtml = (!o.error && o.helper)
      ? '<span class="helper-text text-caption">' + o.helper + '</span>'
      : '';

    return (
      '<div class="' + groupClasses.join(' ') + '">' +
        labelHtml +
        fieldHtml +
        errorHtml +
        helperHtml +
      '</div>'
    );
  }

  // =========================================================
  // 4. CARD (White 50, border White 400, radius-lg, pad 24, gap 16)
  // =========================================================
  function Card(opts) {
    var o = opts || {};
    var tag = o.tag || 'div';
    var classes = ['card'];
    if (o.clickable) classes.push('card-clickable');
    if (o.accent) classes.push('card-accent');
    if (o.muted) classes.push('card-muted');
    if (o.dark) classes.push('card-dark');
    if (o.className) classes.push(o.className);

    var attrsObj = Object.assign({}, o.attrs || {});
    if (o.id) attrsObj.id = o.id;

    var headerHtml = '';
    if (o.title || o.subtitle) {
      headerHtml =
        '<div class="card-header-block">' +
          (o.title ? '<h2 class="card-title text-h4">' + o.title + '</h2>' : '') +
          (o.subtitle ? '<p class="card-subtitle text-body-small">' + o.subtitle + '</p>' : '') +
        '</div>';
    }

    return '<' + tag + ' class="' + classes.join(' ') + '"' + buildAttrs(attrsObj) + '>' + headerHtml + (o.content || '') + '</' + tag + '>';
  }

  // =========================================================
  // 5. CHIP (Biasa / Aksen / Primary / Berhasil / Gagal — tinggi 24, pad 0 8, radius-xs)
  // =========================================================
  function Chip(opts) {
    var o = opts || {};
    var v = o.variant === 'accent' ? 'chip-accent'
      : (o.variant === 'primary' ? 'chip-primary'
      : (o.variant === 'success' ? 'chip-success'
      : (o.variant === 'error' ? 'chip-error' : 'chip-default')));
    var classes = ['chip', v, 'text-caption-semibold'];
    if (o.className) classes.push(o.className);
    return '<span class="' + classes.join(' ') + '"' + buildAttrs(o.attrs) + '>' + (o.label || '') + '</span>';
  }

  // =========================================================
  // 6. TABLE (Head 40px White 200, Body 48px border-top White 400)
  // =========================================================
  function Table(opts) {
    var o = opts || {};
    var classes = ['table-wrap'];
    if (o.className) classes.push(o.className);
    return (
      '<div class="' + classes.join(' ') + '">' +
        '<table class="data-table">' +
          (o.headHtml ? '<thead class="text-caption-semibold">' + o.headHtml + '</thead>' : '') +
          '<tbody class="text-body-small">' + (o.bodyHtml || '') + '</tbody>' +
        '</table>' +
      '</div>'
    );
  }

  // =========================================================
  // 7. MODAL (480-800, pad 32, radius-lg, White 50, shadow-lg, backdrop 60%)
  // =========================================================
  var Modal = {
    open: function (optsOrHtml, onMount) {
      var root = document.getElementById('modal-root');
      if (!root) return;

      var innerHtml = '';
      var callback = onMount;
      var modalCls = 'modal-box';
      var closable = true;

      if (typeof optsOrHtml === 'string') {
        innerHtml = optsOrHtml;
      } else {
        var o = optsOrHtml || {};
        callback = o.onMount || onMount;
        if (o.wide) modalCls += ' modal-wide';
        if (o.closable === false) closable = false;
        var actions = o.actionsHtml || o.footerHtml || '';
        innerHtml =
          (o.title ? '<h3 class="card-title text-h4">' + o.title + '</h3>' : '') +
          (o.subtitle ? '<p class="card-subtitle text-body-small">' + o.subtitle + '</p>' : '') +
          (o.bodyHtml || '') +
          (actions ? '<div class="modal-actions">' + actions + '</div>' : '');
      }

      root.innerHTML =
        '<div class="modal-backdrop" id="modal-backdrop">' +
          '<div class="' + modalCls + '" role="dialog" aria-modal="true">' + innerHtml + '</div>' +
        '</div>';

      var backdrop = document.getElementById('modal-backdrop');
      if (backdrop && closable) {
        backdrop.addEventListener('click', function (e) {
          if (e.target.id === 'modal-backdrop') Modal.close();
        });
      }

      if (typeof callback === 'function') {
        callback(root.querySelector('.modal-box'), Modal.close);
      }
    },
    close: function () {
      var root = document.getElementById('modal-root');
      if (root) root.innerHTML = '';
    }
  };

  // =========================================================
  // 8. TOAST (Berhasil: Green 700 / White 50; Hapus/Netral: Neutral 950 / White 50)
  // =========================================================
  var toastTimer = null;
  var Toast = {
    render: function (message, opts) {
      var o = opts || {};
      var classes = ['toast', 'text-body-small-semibold'];
      if (o.variant === 'neutral') classes.push('toast-neutral');
      if (o.variant === 'orange') classes.push('toast-orange');
      if (o.block !== false) classes.push('toast-block');
      if (o.floating) classes.push('toast-floating');
      var iconHtml = o.hideIcon ? '' : '<span class="msg-icon">' + ICONS.check + '</span>';
      var actionHtml = o.actionLabel
        ? '<button type="button" class="toast-action-btn text-body-small-semibold" id="toast-action-btn" data-testid="btn-toast-action">' + o.actionLabel + '</button>'
        : '';
      return (
        '<div class="' + classes.join(' ') + '" role="status">' +
          iconHtml +
          '<span>' + message + '</span>' +
          actionHtml +
        '</div>'
      );
    },
    show: function (message, durationOrOpts) {
      var root = document.getElementById('toast-root');
      if (!root) return;
      var o = typeof durationOrOpts === 'object' && durationOrOpts !== null
        ? durationOrOpts
        : { durationMs: durationOrOpts };
      if (o.centered) {
        root.classList.add('toast-root-center');
      } else {
        root.classList.remove('toast-root-center');
      }
      root.innerHTML = Toast.render(message, {
        variant: o.variant || 'success',
        block: false,
        floating: true,
        hideIcon: Boolean(o.hideIcon),
        actionLabel: o.actionLabel || ''
      });
      if (o.actionLabel && typeof o.onAction === 'function') {
        var actBtn = document.getElementById('toast-action-btn');
        if (actBtn) {
          actBtn.addEventListener('click', function () {
            clearTimeout(toastTimer);
            root.innerHTML = '';
            root.classList.remove('toast-root-center');
            o.onAction();
          });
        }
      }
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        if (root) {
          root.innerHTML = '';
          root.classList.remove('toast-root-center');
        }
      }, o.durationMs || 4000);
    },
    clear: function () {
      var root = document.getElementById('toast-root');
      clearTimeout(toastTimer);
      if (root) {
        root.innerHTML = '';
        root.classList.remove('toast-root-center');
      }
    }
  };

  // =========================================================
  // 9. BANNER (Gagal: Red 50/Red 600; Berhasil: Green 50/Green 800; Info: White 300/Neutral 950; Accent: Orange 50/Orange 800; Notice: White 50/border White 900/ikon Orange 700)
  // =========================================================
  function Banner(opts) {
    var o = typeof opts === 'string' ? { message: opts } : (opts || {});
    var isInfo = o.variant === 'info';
    var isSuccess = o.variant === 'success';
    var isNotice = o.variant === 'notice';
    var variantCls = isInfo ? 'banner-info'
      : (isSuccess ? 'banner-success'
      : (isNotice ? 'banner-notice'
      : (o.variant === 'accent' ? 'banner-accent' : 'banner-error')));
    var textCls = isNotice ? 'text-body-small' : 'text-body-small-semibold';
    var iconHtml = isInfo
      ? ''
      : '<span class="msg-icon">' + (isSuccess ? ICONS.check : ICONS.warning) + '</span>';
    var actionHtml = o.actionHtml ? '<div class="banner-action">' + o.actionHtml + '</div>' : '';
    return (
      '<div class="banner ' + variantCls + ' ' + textCls + '" role="alert">' +
        iconHtml +
        '<span class="flex-1">' + (o.message || '') + '</span>' +
        actionHtml +
      '</div>'
    );
  }

  // =========================================================
  // 10. TAB (Navigasi Tab bersama)
  // =========================================================
  function Tab(opts) {
    var o = opts || {};
    var items = o.items || [];
    var attrName = o.attrName || 'data-tab';
    return (
      '<div class="tabs" role="tablist">' +
        items.map(function (it) {
          var active = it.id === o.activeId;
          var attrs = {};
          attrs[attrName] = it.id;
          attrs['data-testid'] = it.testId || ('tab-' + it.id);
          attrs.role = 'tab';
          attrs['aria-selected'] = active ? 'true' : 'false';
          if (it.track) attrs['data-track'] = it.track;
          return (
            '<button type="button" class="tab-btn text-body-small-semibold ' + (active ? 'active' : '') + '"' + buildAttrs(attrs) + '>' +
              (it.html || it.label || '') +
            '</button>'
          );
        }).join('') +
      '</div>'
    );
  }

  // =========================================================
  // 11. CHECKBOX
  // =========================================================
  function Checkbox(opts) {
    var o = opts || {};
    var attrsObj = Object.assign({}, o.attrs || {});
    attrsObj.type = 'checkbox';
    if (o.id) attrsObj.id = o.id;
    if (o.name) attrsObj.name = o.name;
    if (o.checked) attrsObj.checked = true;
    if (o.disabled) attrsObj.disabled = true;
    attrsObj['data-testid'] = o.testId || (o.id ? 'checkbox-' + o.id : '');
    return (
      '<label class="choice-control text-body-small' + (o.disabled ? ' is-disabled' : '') + '">' +
        '<input class="choice-input"' + buildAttrs(attrsObj) + ' />' +
        '<span>' + (o.label || '') + '</span>' +
      '</label>'
    );
  }

  // =========================================================
  // 12. RADIO
  // =========================================================
  function Radio(opts) {
    var o = opts || {};
    var attrsObj = Object.assign({}, o.attrs || {});
    attrsObj.type = 'radio';
    if (o.id) attrsObj.id = o.id;
    if (o.name) attrsObj.name = o.name;
    if (o.value !== undefined) attrsObj.value = o.value;
    if (o.checked) attrsObj.checked = true;
    if (o.disabled) attrsObj.disabled = true;
    attrsObj['data-testid'] = o.testId || (o.id ? 'radio-' + o.id : '');
    return (
      '<label class="choice-control text-body-small' + (o.disabled ? ' is-disabled' : '') + '">' +
        '<input class="choice-input"' + buildAttrs(attrsObj) + ' />' +
        '<span>' + (o.label || '') + '</span>' +
      '</label>'
    );
  }

  // =========================================================
  // 13. DROPDOWN (Select / Menu Dropdown bersama)
  // =========================================================
  function Dropdown(opts) {
    return Input(Object.assign({}, opts || {}, { as: 'select' }));
  }

  // Helper ikon dengan ukuran 20px (default) atau 16px (tombol kecil)
  function icon(name, size) {
    var svg = ICONS[name] || '';
    if (!svg || !size || size === 20) return svg;
    return svg.replace(/width="20" height="20"/g, 'width="' + size + '" height="' + size + '"');
  }

  // Avatar pemain tunggal untuk semua halaman (siap foto + fallback avatar SVG saat foto kosong)
  function PlayerAvatar(pemainAtauNama, opts) {
    var o = opts || {};
    var isObj = pemainAtauNama && typeof pemainAtauNama === 'object';
    var nama = isObj ? (pemainAtauNama.nama || '') : String(pemainAtauNama || '');
    var foto = (o.foto !== undefined ? o.foto : (isObj ? pemainAtauNama.foto : '')) || '';
    var size = o.size || 'md'; // 'sm' (40px) | 'md' (48px) | 'lg' (80px) | 'banner' (kartu daftar PL01)

    var innerHtml = '';
    if (foto.trim()) {
      innerHtml = '<img class="player-avatar-img" src="' + escapeAttr(foto.trim()) + '" alt="' + escapeAttr(nama) + '" />';
    } else {
      var hash = 0;
      for (var i = 0; i < nama.length; i++) {
        hash = ((hash << 5) - hash) + nama.charCodeAt(i);
        hash |= 0;
      }
      var idx = Math.abs(hash);
      var skins = ['var(--warna-orange-100)', 'var(--warna-orange-200)', 'var(--warna-orange-800)', 'var(--warna-orange-900)'];
      var hairs = ['var(--warna-tambahan-neutral-950)', 'var(--warna-orange-900)'];
      var jerseys = ['var(--warna-white-900)', 'var(--warna-tambahan-neutral-950)'];

      var skin = skins[idx % skins.length];
      var hair = hairs[(idx >> 1) % hairs.length];
      var jersey = jerseys[(idx >> 2) % jerseys.length];
      var styleIdx = idx % 3;

      var hairSvg = '';
      if (styleIdx === 0) {
        hairSvg =
          '<circle cx="25" cy="18" r="6" fill="' + hair + '"/>' +
          '<circle cx="32" cy="15" r="7" fill="' + hair + '"/>' +
          '<circle cx="39" cy="18" r="6" fill="' + hair + '"/>';
      } else if (styleIdx === 1) {
        hairSvg =
          '<path d="M21 24 C21 15 43 15 43 24 Z" fill="' + hair + '"/>' +
          '<rect x="21" y="21" width="22" height="3.5" rx="1.5" fill="var(--warna-white-300)"/>';
      } else {
        hairSvg = '<path d="M22 25 C22 14 42 14 42 25 C38 20 26 20 22 25 Z" fill="' + hair + '"/>';
      }

      var sz = size === 'lg' ? 64 : (size === 'banner' || size === 'square' ? 56 : (size === 'sm' ? 34 : 42));
      innerHtml =
        '<svg class="player-portrait-svg" width="' + sz + '" height="' + sz + '" viewBox="0 0 64 64" aria-hidden="true">' +
          '<path d="M12 64 C12 49 21 44 32 44 C43 44 52 49 52 64 Z" fill="' + jersey + '"/>' +
          '<path d="M26 44 L32 50 L38 44" fill="none" stroke="var(--warna-orange-600)" stroke-width="2.5"/>' +
          '<rect x="28" y="38" width="8" height="8" rx="3" fill="' + skin + '"/>' +
          '<circle cx="32" cy="29" r="11" fill="' + skin + '"/>' +
          hairSvg +
        '</svg>';
    }

    if (size === 'banner') {
      return '<div class="player-card-banner">' + innerHtml + '</div>';
    }
    if (size === 'square') {
      return '<div class="player-avatar-square">' + innerHtml + '</div>';
    }
    var wrapCls = size === 'lg' ? 'player-avatar-wrap player-avatar-lg'
      : (size === 'sm' ? 'player-avatar-wrap player-avatar-sm' : 'player-avatar-wrap player-avatar-md');
    return '<div class="' + wrapCls + '">' + innerHtml + '</div>';
  }

  // Helper paginasi bersama memakai komponen Button ukuran M (tinggi 40px sesuai Figma)
  function Pagination(opts) {
    var o = opts || {};
    var page = o.page || 1;
    var totalPages = o.totalPages || 1;
    var items = [];
    if (totalPages <= 5) {
      for (var i = 1; i <= totalPages; i++) items.push(i);
    } else if (page <= 3) {
      items = [1, 2, 3, '...', totalPages];
    } else if (page >= totalPages - 2) {
      items = [1, '...', totalPages - 2, totalPages - 1, totalPages];
    } else {
      items = [1, '...', page - 1, page, page + 1, '...', totalPages];
    }

    var pageButtons = items.map(function (it) {
      if (it === '...') {
        return '<span class="pagination-ellipsis text-body-small text-muted" aria-hidden="true">…</span>';
      }
      return Button({
        label: String(it),
        variant: it === page ? 'primary' : 'secondary',
        size: 'M',
        className: 'pagination-page-btn',
        testId: 'page-' + it,
        attrs: o.pageAttr ? (function () { var a = {}; a[o.pageAttr] = it; return a; })() : { 'data-page': it }
      });
    }).join('');
    return (
      '<div class="pagination-bar">' +
        '<div class="text-body-small text-muted">' + (o.infoText || '') + '</div>' +
        '<div class="pagination-controls">' +
          Button({ label: '‹ Sebelumnya', variant: 'secondary', size: 'M', id: o.prevId, disabled: page <= 1 }) +
          pageButtons +
          Button({ label: 'Berikutnya ›', variant: 'secondary', size: 'M', id: o.nextId, disabled: page >= totalPages }) +
        '</div>' +
      '</div>'
    );
  }

  window.Spiritz.ui = {
    ICONS: ICONS,
    icon: icon,
    PlayerAvatar: PlayerAvatar,
    Sidebar: Sidebar,
    Button: Button,
    Input: Input,
    Card: Card,
    Chip: Chip,
    Table: Table,
    Modal: Modal,
    Toast: Toast,
    Banner: Banner,
    Tab: Tab,
    Checkbox: Checkbox,
    Radio: Radio,
    Dropdown: Dropdown,
    Pagination: Pagination
  };
})();
