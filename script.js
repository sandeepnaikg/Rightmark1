// ========== NAV SCROLL + PROGRESS BAR + BACK TO TOP ==========
const navbar = document.getElementById('navbar');
const progressBar = document.getElementById('scroll-progress');
const backToTop = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Nav shadow
    navbar.classList.toggle('scrolled', scrollY > 30);

    // Scroll progress bar
    if (progressBar) progressBar.style.width = (scrollY / docHeight * 100) + '%';

    // Back-to-top visibility
    if (backToTop) backToTop.classList.toggle('visible', scrollY > 420);
});

// Back to top click
if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// ========== HAMBURGER ==========
document.getElementById('hamburger').addEventListener('click', () => navbar.classList.toggle('menu-open'));

// ========== SCROLL REVEAL ==========
const allReveal = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const ro = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            e.target.classList.add('visible');
            ro.unobserve(e.target);
        }
    });
}, { threshold: 0.1 });
allReveal.forEach(el => ro.observe(el));

// ========== NAV SCROLL SPY ==========
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
const spyObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) {
            navLinks.forEach(a => a.classList.remove('active'));
            const link = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
            if (link) link.classList.add('active');
        }
    });
}, { threshold: 0.35, rootMargin: '-60px 0px -40% 0px' });
document.querySelectorAll('section[id]').forEach(s => spyObs.observe(s));

// ========== FAQ TOGGLE ==========
function toggleFaq(el) {
    const item = el.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
}

// ========== COUNT-UP STATS ==========
// Watches the .about-stats-row container; starts counting after the reveal fade-in
function runCounter(el) {
    const target = +el.dataset.target;
    const dur = 1800;
    const start = performance.now();
    el.textContent = '0';
    function anim(now) {
        const p = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(ease * target);
        if (p < 1) requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);
}

const statsRow = document.querySelector('.about-stats-row');
if (statsRow) {
    const statObs = new IntersectionObserver(entries => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                statObs.unobserve(e.target);
                // Small delay so the reveal opacity transition is visible first
                const els = e.target.querySelectorAll('.count-up');
                els.forEach((el, i) => setTimeout(() => runCounter(el), 300 + i * 120));
            }
        });
    }, { threshold: 0.15 });
    statObs.observe(statsRow);
}

// ========== TYPEWRITER HERO HEADING — INFINITE LOOP ==========
(function () {
    const line1 = [
        { text: 'Build it ', blue: false },
        { text: 'Right.', blue: true }
    ];
    const line2 = [
        { text: 'Mark it ', blue: false },
        { text: 'Big.', blue: true }
    ];

    const el1 = document.getElementById('type-line1');
    const el2 = document.getElementById('type-line2');
    const cur1 = document.getElementById('cursor1');
    const cur2 = document.getElementById('cursor2');

    const CHAR_DELAY = 75;   // ms per character typed
    const ERASE_DELAY = 40;   // ms per character erased (faster)
    const LINE_PAUSE = 900;  // pause after finishing a line
    const LOOP_PAUSE = 1600; // pause before erasing starts
    const START_DELAY = 600;  // initial delay before typing begins

    function buildChars(segs) {
        const out = [];
        segs.forEach(s => s.text.split('').forEach(ch => out.push({ ch, blue: s.blue })));
        return out;
    }

    const chars1 = buildChars(line1);
    const chars2 = buildChars(line2);

    function typeLine(targetEl, chars, delay, onDone) {
        let i = 0, currentSpan = null, lastBlue = null;
        function step() {
            if (i >= chars.length) { onDone && onDone(); return; }
            const { ch, blue } = chars[i];
            if (blue !== lastBlue) {
                currentSpan = document.createElement('span');
                if (blue) currentSpan.classList.add('blue');
                targetEl.appendChild(currentSpan);
                lastBlue = blue;
            }
            currentSpan.textContent += ch;
            i++;
            setTimeout(step, delay);
        }
        step();
    }

    function eraseLine(targetEl, delay, onDone) {
        function step() {
            const spans = targetEl.querySelectorAll('span');
            if (!spans.length) { onDone && onDone(); return; }
            const last = spans[spans.length - 1];
            const t = last.textContent;
            if (t.length <= 1) {
                last.remove();
            } else {
                last.textContent = t.slice(0, -1);
            }
            setTimeout(step, delay);
        }
        step();
    }

    function showCursor(cur, show) {
        cur.classList.remove('done');
        cur.style.display = show ? 'inline-block' : 'none';
    }

    function hideCursor(cur) {
        cur.classList.add('done');
        setTimeout(() => { cur.style.display = 'none'; }, 300);
    }

    function runCycle() {
        el1.innerHTML = '';
        el2.innerHTML = '';
        el2.style.visibility = 'visible';

        showCursor(cur1, true);
        cur2.style.display = 'none';
        cur2.classList.remove('done');

        typeLine(el1, chars1, CHAR_DELAY, () => {
            setTimeout(() => {
                hideCursor(cur1);
                setTimeout(() => {
                    showCursor(cur2, true);
                    typeLine(el2, chars2, CHAR_DELAY, () => {
                        setTimeout(() => {
                            eraseLine(el2, ERASE_DELAY, () => {
                                hideCursor(cur2);
                                setTimeout(() => {
                                    showCursor(cur1, true);
                                    eraseLine(el1, ERASE_DELAY, () => {
                                        setTimeout(runCycle, 400);
                                    });
                                }, 200);
                            });
                        }, LOOP_PAUSE);
                    });
                }, 200);
            }, LINE_PAUSE);
        });
    }

    setTimeout(runCycle, START_DELAY);
})();

// ========== 3D TILT CARDS ==========
document.querySelectorAll('.service-card, .belief-card, .why-item').forEach(card => {
    card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-8px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
});

// ========== CURSOR GLOW ==========
const glow = document.createElement('div');
glow.style.cssText = 'position:fixed;width:300px;height:300px;background:radial-gradient(circle,rgba(77,121,202,0.06) 0%,transparent 70%);border-radius:50%;pointer-events:none;z-index:0;transform:translate(-50%,-50%);transition:left 0.1s,top 0.1s;';
document.body.appendChild(glow);
document.addEventListener('mousemove', e => {
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
});
