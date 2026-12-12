(function () {
  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Dropdowns (click + keyboard; hover on desktop)
  document.querySelectorAll('.dd').forEach(function (dd) {
    var btn = dd.querySelector('button');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !dd.classList.contains('open');
      document.querySelectorAll('.dd.open').forEach(function (o) { o.classList.remove('open'); });
      dd.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (window.matchMedia('(hover:hover) and (min-width:1021px)').matches) {
      var closeTimer;
      dd.addEventListener('mouseenter', function () {
        clearTimeout(closeTimer);
        dd.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      });
      dd.addEventListener('mouseleave', function () {
        closeTimer = setTimeout(function () {
          dd.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
        }, 250);
      });
    }
  });
  document.addEventListener('click', function () {
    document.querySelectorAll('.dd.open').forEach(function (o) { o.classList.remove('open'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.dd.open').forEach(function (o) { o.classList.remove('open'); });
      if (nav) nav.classList.remove('open');
    }
  });

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Certificate lightbox
  var thumbs = document.querySelectorAll('.cert-thumb, a.lb');
  if (thumbs.length && typeof HTMLDialogElement === 'function') {
    var box = document.createElement('dialog');
    box.className = 'lightbox';
    box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button type="button" aria-label="Close">&times;</button>';
    document.body.appendChild(box);
    var big = box.querySelector('img');
    var cap = box.querySelector('figcaption');
    box.querySelector('button').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box || e.target === box.querySelector('figure')) box.close(); });
    thumbs.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        big.src = a.getAttribute('href');
        big.alt = a.querySelector('img').alt;
        var fc = a.closest('figure') && a.closest('figure').querySelector('figcaption');
        cap.textContent = '';
        if (fc) {
          var clone = fc.cloneNode(true);
          var tag = clone.querySelector('.hl-tag');
          if (tag) tag.remove();
          var para = clone.querySelector('p');
          cap.textContent = (para || clone).textContent.trim();
        }
        box.showModal();
      });
    });
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Contact form: sends through FormSubmit; falls back to the visitor's email app
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var to = form.getAttribute('data-email');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form._honey && form._honey.value) return;
      var data = {
        name: form.name.value.trim(),
        email: form.email.value.trim(),
        subject: form.subject.value.trim() || 'Message from portfolio website',
        message: form.message.value.trim()
      };
      if (!data.name || !data.email || !data.message) {
        status.className = 'form-status err';
        status.textContent = 'Please fill in your name, email and message.';
        return;
      }
      var btn = form.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Sending…';
      status.className = 'form-status'; status.textContent = '';
      fetch('https://formsubmit.co/ajax/' + to, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ name: data.name, email: data.email, _subject: data.subject, message: data.message, _template: 'table', _captcha: 'false' })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && (res.success === true || res.success === 'true')) {
          status.className = 'form-status ok';
          status.textContent = 'Thank you! Your message has been sent. I will get back to you soon.';
          form.reset();
        } else { throw new Error('fail'); }
      }).catch(function () {
        status.className = 'form-status err';
        status.innerHTML = 'The form could not send right now. Opening your email app instead…';
        var body = encodeURIComponent(data.message + '\n\n— ' + data.name + ' (' + data.email + ')');
        window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(data.subject) + '&body=' + body;
      }).finally(function () {
        btn.disabled = false; btn.textContent = 'Send Message';
      });
    });
  }
})();
