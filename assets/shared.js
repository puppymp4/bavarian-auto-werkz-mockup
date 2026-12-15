/* Bavarian Auto Werkz concept build - shared behaviour for all three concepts.
   Markup contract: data-nav-toggle / data-nav, form[data-e85], form[data-codes],
   form[data-book], [data-open-status], [data-year]. */
(function () {
  'use strict';

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    var setOpen = function (open) {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('nav-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  /* ---------- Scroll rows: [data-row-prev] / [data-row-next] move [data-row] ---------- */
  document.querySelectorAll('[data-row]').forEach(function (row) {
    var id = row.id;
    var step = function (dir) {
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollBy({ left: dir * row.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
    };
    document.querySelectorAll('[data-row-prev="' + id + '"]').forEach(function (b) { b.addEventListener('click', function () { step(-1); }); });
    document.querySelectorAll('[data-row-next="' + id + '"]').forEach(function (b) { b.addEventListener('click', function () { step(1); }); });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Open / closed (Fresno time) ----------
     Mon-Fri 8-18, Sat 9-16, Sun closed. Straight from their published hours. */
  var HOURS = { 0: null, 1: [8, 18], 2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], 6: [9, 16] };
  var DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function fmt(h) { var s = h >= 12 ? 'PM' : 'AM'; var hh = h % 12 || 12; return hh + ' ' + s; }
  function fresnoNow() {
    var parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(map.weekday);
    return { day: wd, hour: (parseInt(map.hour, 10) % 24) + parseInt(map.minute, 10) / 60 };
  }
  function openStatus() {
    var n = fresnoNow();
    var today = HOURS[n.day];
    if (today && n.hour >= today[0] && n.hour < today[1]) {
      return { open: true, text: 'Open now, until ' + fmt(today[1]) };
    }
    if (today && n.hour < today[0]) {
      return { open: false, text: 'Closed now, opens ' + fmt(today[0]) + ' today' };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (HOURS[d]) {
        return { open: false, text: 'Closed now, opens ' + (i === 1 ? 'tomorrow' : DAY[d]) + ' ' + fmt(HOURS[d][0]) };
      }
    }
    return { open: false, text: '' };
  }
  var statusEls = document.querySelectorAll('[data-open-status]');
  if (statusEls.length) {
    var st = openStatus();
    statusEls.forEach(function (el) {
      el.textContent = st.text;
      el.setAttribute('data-open', st.open ? 'yes' : 'no');
    });
  }

  /* ---------- E85 mixer ----------
     Fill-to-full model: you have V0 gallons at blend c. Add x gallons of E85 (real
     ethanol a), then top off with pump gas (ethanol p) until the tank is full.
     Final blend = (V0*c + x*a + (space - x)*p) / T. Solve for x.
     The calculator on their current site divides by (a - target) instead and never
     tops off, so asking for E30 from 4 gal of E10 in a 16 gal tank mixes E60. */
  function num(form, name) { var v = parseFloat(form.elements[name].value); return isFinite(v) ? v : NaN; }
  function gal(v) { return (Math.round(v * 10) / 10).toFixed(1); }

  document.querySelectorAll('form[data-e85]').forEach(function (form) {
    var out = function (k) { return form.querySelector('[data-out="' + k + '"]'); };
    var seg = function (k) { return form.querySelector('[data-seg="' + k + '"]'); };

    function calc() {
      var T = num(form, 'tank');
      var L = num(form, 'level') / 100;
      var c = num(form, 'cur') / 100;
      var t = num(form, 'target') / 100;
      var a = num(form, 'e85') / 100;
      var p = num(form, 'pump') / 100;
      var note = '';
      var ok = [T, L, c, t, a, p].every(isFinite) && T > 0 && L >= 0 && L <= 1 && a > p;

      if (!ok) {
        ['e85', 'pump', 'final'].forEach(function (k) { if (out(k)) out(k).textContent = '-'; });
        if (out('note')) out('note').textContent = 'Fill in every box to see your mix.';
        return;
      }

      var V0 = T * L;
      var space = T - V0;
      var x = (T * t - V0 * c - space * p) / (a - p);
      var final;

      if (space <= 0.001) {
        x = 0;
        final = c;
        note = 'The tank is already full. Drive it down before you mix.';
      } else if (x > space) {
        x = space;
        final = (V0 * c + space * a) / T;
        note = 'Even topping off with straight E85 only gets you to E' + Math.round(final * 100) + '. Burn more fuel first, then mix.';
      } else if (x < 0) {
        x = 0;
        final = (V0 * c + space * p) / T;
        note = 'Your tank is already richer than E' + Math.round(t * 100) + '. Filling with pump gas only lands at E' + Math.round(final * 100) + '.';
      } else {
        final = t;
        note = 'Add the E85 first, then fill to full with pump gas.';
      }

      var pump = Math.max(0, space - x);
      out('e85').textContent = gal(x);
      out('pump').textContent = gal(pump);
      out('final').textContent = 'E' + Math.round(final * 100);
      if (out('note')) out('note').textContent = note;

      if (seg('cur')) {
        seg('cur').style.setProperty('--v', (V0 / T).toFixed(4));
        seg('e85').style.setProperty('--v', (x / T).toFixed(4));
        seg('pump').style.setProperty('--v', (pump / T).toFixed(4));
      }
    }

    // Live value readouts for sliders: <output data-show="level">
    function showValues() {
      form.querySelectorAll('[data-show]').forEach(function (o) {
        var f = form.elements[o.getAttribute('data-show')];
        if (f) o.textContent = f.value;
      });
      // Filled part of each slider track, for browsers without a native fill
      form.querySelectorAll('input[type=range]').forEach(function (r) {
        var min = +r.min || 0, max = +r.max || 100;
        r.style.setProperty('--p', ((r.value - min) / (max - min) * 100).toFixed(2) + '%');
      });
    }

    form.addEventListener('input', function () { showValues(); calc(); });
    form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
    showValues();
    calc();
  });

  /* ---------- Sticky action bar ----------
     <nav data-dock> shows (body.dock-on) only while none of the [data-dock-hide]
     sections are on screen, so it never doubles up with the hero or booking buttons.
     body.top-on marks the first of them (the hero) being on screen. */
  var dock = document.querySelector('[data-dock]');
  var dockHide = document.querySelectorAll('[data-dock-hide]');
  if (dock && dockHide.length && 'IntersectionObserver' in window) {
    var seen = [];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[Array.prototype.indexOf.call(dockHide, e.target)] = e.isIntersecting; });
      document.body.classList.toggle('dock-on', seen.indexOf(true) === -1);
      document.body.classList.toggle('top-on', seen[0] === true);
    });
    dockHide.forEach(function (el, i) { seen[i] = true; io.observe(el); });
  }

  /* ---------- Code lookup ----------
     Their own reference list, carried over word for word. Rendered with DOM nodes,
     never innerHTML, so whatever someone types is shown as text. */
  var CODES = {
    P0171: { title: 'System Too Lean (Bank 1)', sev: 'Moderate',
      desc: 'The engine is running too lean on Bank 1, meaning there is too much air or not enough fuel in the air/fuel mixture.',
      causes: ['Vacuum leak in intake manifold', 'Faulty MAF sensor', 'Clogged fuel injectors', 'Weak fuel pump', 'Faulty fuel pressure regulator', 'PCV system leak'],
      symptoms: ['Rough idle', 'Poor acceleration', 'Engine hesitation', 'Check engine light'],
      action: 'Schedule diagnostic service soon. Continued driving may damage catalytic converter.' },
    P0174: { title: 'System Too Lean (Bank 2)', sev: 'Moderate',
      desc: 'Similar to P0171 but affects Bank 2 of the engine. Common in V6 and V8 BMW engines.',
      causes: ['Vacuum leak in intake manifold', 'Faulty MAF sensor', 'Clogged fuel injectors', 'Weak fuel pump', 'Carbon buildup in intake valves'],
      symptoms: ['Rough idle', 'Poor fuel economy', 'Engine hesitation', 'Loss of power'],
      action: 'Schedule diagnostic service. Often occurs with P0171 in V-engines.' },
    P0300: { title: 'Random/Multiple Cylinder Misfire', sev: 'High',
      desc: 'Random misfires detected across multiple cylinders. This indicates a widespread ignition or fuel delivery problem.',
      causes: ['Faulty ignition coils', 'Worn spark plugs', 'Fuel delivery issues', 'Carbon buildup', 'Vacuum leaks', 'Timing chain issues'],
      symptoms: ['Engine shaking', 'Rough idle', 'Poor acceleration', 'Flashing check engine light'],
      action: 'Stop driving immediately if check engine light is flashing. Schedule emergency service.' },
    P0301: { title: 'Cylinder 1 Misfire', sev: 'Moderate',
      desc: 'Misfire detected specifically in cylinder 1.',
      causes: ['Faulty ignition coil #1', 'Bad spark plug #1', 'Fuel injector #1 problem', 'Low compression in cylinder 1'],
      symptoms: ['Engine shaking', 'Rough idle', 'Poor acceleration'],
      action: 'Schedule service soon. Continued misfires can damage catalytic converter.' },
    P0420: { title: 'Catalyst System Efficiency Below Threshold (Bank 1)', sev: 'Moderate',
      desc: 'The catalytic converter is not operating efficiently.',
      causes: ['Worn catalytic converter', 'Faulty oxygen sensors', 'Engine misfires', 'Oil or coolant contamination'],
      symptoms: ['Check engine light', 'Reduced fuel economy', 'Failed emissions test'],
      action: 'Schedule service for emissions compliance. May require catalytic converter replacement.' },
    P1014: { title: 'VANOS System Malfunction (BMW Specific)', sev: 'High',
      desc: "BMW's Variable Valve Timing (VANOS) system is not functioning properly.",
      causes: ['Faulty VANOS solenoid', 'VANOS actuator failure', 'Oil contamination', 'Timing chain stretch'],
      symptoms: ['Rough idle', 'Poor performance', 'Engine noise', 'Reduced power'],
      action: 'Schedule service immediately. VANOS issues can cause serious engine damage if ignored.' },
    P2177: { title: 'System Too Lean Off Idle (Bank 1)', sev: 'Moderate',
      desc: 'Engine running lean specifically during off-idle conditions.',
      causes: ['Carbon buildup in intake valves', 'Faulty fuel injectors', 'PCV system issues', 'Intake manifold leaks'],
      symptoms: ['Poor acceleration', 'Engine hesitation', 'Rough running when accelerating'],
      action: 'Schedule service. Common in direct-injection BMW engines due to carbon buildup.' },
    B1000: { title: 'Electronic Control Unit (ECU) Internal Malfunction', sev: 'Moderate',
      desc: 'Internal fault detected in a body control module.',
      causes: ['Module software corruption', 'Hardware failure', 'Power supply issues', 'Water damage'],
      symptoms: ['Various electrical systems not working', 'Intermittent faults', 'Warning lights'],
      action: 'Schedule diagnostic service to identify specific module and required repair.' },
    U0100: { title: 'Lost Communication with ECM/PCM', sev: 'High',
      desc: 'Communication lost with the Engine Control Module.',
      causes: ['Wiring harness damage', 'Module failure', 'CAN bus issues', 'Power supply problems'],
      symptoms: ["Engine won't start", 'Multiple warning lights', 'Transmission issues'],
      action: 'Schedule emergency service. Vehicle may not be safe to drive.' },
    C1200: { title: 'ABS System Malfunction', sev: 'High',
      desc: 'Anti-lock Braking System has detected a fault.',
      causes: ['ABS sensor failure', 'Wiring issues', 'ABS module fault', 'Hydraulic pump failure'],
      symptoms: ['ABS warning light', 'Brakes lock up', 'Pedal pulsation'],
      action: 'Schedule service immediately. ABS malfunction affects vehicle safety.' }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function list(title, items) {
    var wrap = el('div', 'code-list');
    wrap.appendChild(el('h4', null, title));
    var ul = el('ul');
    items.forEach(function (i) { ul.appendChild(el('li', null, i)); });
    wrap.appendChild(ul);
    return wrap;
  }

  document.querySelectorAll('form[data-codes]').forEach(function (form) {
    var input = form.elements.code;
    var result = form.querySelector('[data-code-result]') || document.querySelector('[data-code-result]');
    var bookHref = form.getAttribute('data-book-href') || '#book';

    function show(raw) {
      var code = String(raw || '').toUpperCase().replace(/\s+/g, '');
      result.textContent = '';
      result.hidden = false;
      if (!code) {
        result.appendChild(el('p', 'code-msg', 'Type the code your scanner shows, like P0171.'));
        return;
      }
      var card = el('article', 'code-card');
      if (!/^[PBCU][0-9A-F]{4}$/.test(code)) {
        card.appendChild(el('h3', 'code-title', 'That does not look like a code'));
        card.appendChild(el('p', null, 'OBD codes are one letter and four characters, like P0171 or U0100.'));
        result.appendChild(card);
        return;
      }
      var d = CODES[code];
      if (!d) {
        card.setAttribute('data-sev', 'unknown');
        card.appendChild(el('p', 'code-id', code));
        card.appendChild(el('h3', 'code-title', 'Not in this quick list'));
        card.appendChild(el('p', null, 'It may be newer, model-specific, or a typo. Our BMW diagnostic equipment reads every module, including codes this reference does not cover.'));
        var a = el('a', 'code-cta', 'Book service');
        a.href = bookHref;
        card.appendChild(a);
        result.appendChild(card);
        return;
      }
      card.setAttribute('data-sev', d.sev.toLowerCase());
      var head = el('div', 'code-head');
      head.appendChild(el('p', 'code-id', code));
      head.appendChild(el('p', 'code-sev', d.sev + ' severity'));
      card.appendChild(head);
      card.appendChild(el('h3', 'code-title', d.title));
      card.appendChild(el('p', 'code-desc', d.desc));
      var cols = el('div', 'code-cols');
      cols.appendChild(list('Common causes', d.causes));
      cols.appendChild(list('Symptoms', d.symptoms));
      card.appendChild(cols);
      card.appendChild(el('p', 'code-action', d.action));
      card.appendChild(el('p', 'code-note', 'Reference only. A proper diagnosis confirms the cause before anything gets replaced.'));
      var b = el('a', 'code-cta', 'Book service');
      b.href = bookHref;
      card.appendChild(b);
      result.appendChild(card);
    }

    form.addEventListener('submit', function (e) { e.preventDefault(); show(input.value); });
    form.querySelectorAll('[data-code]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        input.value = btn.getAttribute('data-code');
        show(input.value);
      });
    });
  });

  /* ---------- Booking form (concept preview: nothing is sent) ---------- */
  document.querySelectorAll('form[data-book]').forEach(function (form) {
    var done = form.querySelector('[data-book-done]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var first = (form.elements.name.value || '').trim().split(/\s+/)[0];
      done.textContent = '';
      done.appendChild(el('strong', null, 'Thanks' + (first ? ', ' + first : '') + '.'));
      done.appendChild(document.createTextNode(' This is a concept preview, so nothing was sent. To book today, call '));
      var tel = el('a', null, '(559) 570-4201');
      tel.href = 'tel:+15595704201';
      done.appendChild(tel);
      done.appendChild(document.createTextNode('.'));
      done.hidden = false;
      done.focus();
    });
  });
})();
