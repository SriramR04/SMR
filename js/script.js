
/* S.M.R Engineering Industries */
document.addEventListener('DOMContentLoaded', function () {
    var nav = document.querySelector('.nav'), btn = document.querySelector('.nav-toggle');

    function setMenu(open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
    }

    btn.addEventListener('click', function () {
        setMenu(!nav.classList.contains('open'));
    });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
            setMenu(false);
            btn.focus();
        }
    });

    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target)) setMenu(false);
    });

    nav.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
            setMenu(false);
        });
    });

    var y = document.getElementById('currentYear');
    if (y) y.textContent = new Date().getFullYear();

    function fail(f, el, msg) {
        el.setAttribute('aria-invalid', 'true');
        var e = f.querySelector('#' + el.id + '-err');
        if (e) e.textContent = msg;
    }

    function validate(f) {
        var ok = true, first = null;

        f.querySelectorAll('[required]').forEach(function (el) {
            var e = f.querySelector('#' + el.id + '-err');
            if (e) e.textContent = '';
            el.removeAttribute('aria-invalid');

            var bad = el.type === 'checkbox' ? !el.checked : !el.value.trim() || !el.checkValidity();

            if (bad) {
                ok = false;
                first = first || el;

                fail(
                    f,
                    el,
                    el.type === 'checkbox'
                        ? 'Please tick this box to continue.'
                        : el.type === 'email'
                            ? 'Enter a valid email address.'
                            : 'This field is required.'
                );
            }
        });

        if (first) first.focus();
        return ok;
    }

    var st = function (f) {
        return f.querySelector('.status');
    };

    document.querySelectorAll('form[data-validate]').forEach(function (f) {
        f.setAttribute('novalidate', '');

        f.addEventListener('submit', function (e) {
            if (!validate(f)) {
                e.preventDefault();
                return;
            }

            var s = st(f), b = f.querySelector('button[type=submit]');

            if (f.dataset.ajax === undefined) {
                b.disabled = true;
                b.textContent = 'Sending...';
                return;
            }

            e.preventDefault();
            b.disabled = true;
            s.className = 'status';
            s.textContent = '';

            fetch(f.action, {
                method: 'POST',
                headers: { Accept: 'application/json' },
                body: new FormData(f)
            })
                .then(function (r) {
                    return r.json().then(function (d) {
                        if (!r.ok || d.success === 'false') throw 0;
                    });
                })
                .then(function () {
                    f.reset();
                    s.className = 'status ok';
                    s.textContent = 'Thank you. Your enquiry has been sent.';
                })
                .catch(function () {
                    s.className = 'status bad';
                    s.textContent = 'Your enquiry could not be sent. Please email hariharanr.smr@gmail.com or call +91 63835 69840.';
                })
                .then(function () {
                    b.disabled = false;
                });
        });
    });
});
