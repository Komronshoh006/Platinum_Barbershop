/* ===== ORIGINAL SITE LOGIC ===== */
window.addEventListener('load', () => { setTimeout(() => { document.getElementById('preloader').classList.add('hidden'); document.querySelector('.hero').classList.add('loaded') }, 1200) });

const nav = document.getElementById('nav');
window.addEventListener('scroll', () => { nav.classList.toggle('scrolled', window.scrollY > 80) }, { passive: true });

const burger = document.getElementById('burger'), mm = document.getElementById('mobileMenu');
burger.addEventListener('click', () => { burger.classList.toggle('active'); mm.classList.toggle('active'); document.body.style.overflow = mm.classList.contains('active') ? 'hidden' : '' });
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', () => { burger.classList.remove('active'); mm.classList.remove('active'); document.body.style.overflow = '' }));
document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const t = document.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }) }));

const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('active'); ro.unobserve(e.target) } }), { threshold: .1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

const hbg = document.getElementById('heroBg');
window.addEventListener('scroll', () => { if (window.scrollY < window.innerHeight) hbg.style.transform = `scale(1.1) translateY(${window.scrollY * .3}px)` }, { passive: true });

const animC = () => { document.querySelectorAll('.about-stat h3').forEach(el => { const t = el.textContent, n = parseInt(t); if (isNaN(n)) return; const s = t.replace(String(n), ''); let c = 0; const st = Math.max(1, Math.floor(n / 40)), tm = setInterval(() => { c += st; if (c >= n) { c = n; clearInterval(tm) } el.textContent = c + s }, 30) }) };
const ss = document.querySelector('.about-stat-bar');
if (ss) { const so = new IntersectionObserver(es => { if (es[0].isIntersecting) { animC(); so.disconnect() } }, { threshold: .5 }); so.observe(ss) }


/* ===== FIREBASE DATA LOADING ===== */
const serviceIcons = [
    '<svg viewBox="0 0 24 24"><path d="M14.5 2a5.5 5.5 0 00-3.37 9.85L7 16l-1.5 1.5L7 19l1.5-1.5 1 1L11 17l1.5-1.5L14 17l1.5-1.5-4.13-4.15A5.5 5.5 0 0014.5 2zm0 2a3.5 3.5 0 110 7 3.5 3.5 0 010-7z"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M7 21h10M12 3v18M3 7l4 4-4 4M21 7l-4 4 4 4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>'
];

function loadFirebaseData() {
    let db;
    try {
        if (typeof firebase !== 'undefined' && typeof firebaseConfig !== 'undefined' && firebaseConfig.apiKey && !firebaseConfig.apiKey.includes('ВСТАВЬ')) {
            firebase.initializeApp(firebaseConfig);
            db = firebase.database();
        } else {
            return; // Firebase not configured, keep static HTML
        }
    } catch (e) {
        console.warn('Firebase not available, using static content');
        return;
    }

    // Load services
    db.ref('services').on('value', snap => {
        const data = snap.val();
        if (!data || !data.length) return;
        const grid = document.querySelector('.services-grid');
        if (!grid) return;

        grid.innerHTML = '';
        data.forEach((s, i) => {
            const card = document.createElement('div');
            card.className = 'service-card reveal' + (i > 0 ? ' reveal-delay-' + i : '');
            const icon = serviceIcons[i % serviceIcons.length];
            card.innerHTML = `
                <span class="service-num">${String(i + 1).padStart(2, '0')}</span>
                <div class="service-icon">${icon}</div>
                <h3>${escText(s.name)}</h3>
                <p>${escText(s.desc)}</p>
                ${s.price ? '<div class="service-price" style="margin-top:10px;color:#d4af37;font-weight:600;font-size:1.1rem">' + escText(s.price) + '</div>' : ''}
            `;
            grid.appendChild(card);
        });
        // Re-observe new elements for reveal animation
        grid.querySelectorAll('.reveal').forEach(el => ro.observe(el));
    });

    // Load gallery
    db.ref('gallery').on('value', snap => {
        const data = snap.val();
        if (!data || !data.length) return;
        const grid = document.querySelector('.gallery-grid');
        if (!grid) return;

        grid.innerHTML = '';
        data.forEach((g, i) => {
            const item = document.createElement('div');
            item.className = 'gallery-item reveal' + (i > 0 ? ' reveal-delay-' + i : '');
            item.innerHTML = `<img src="${escAttr(g.url)}" alt="${escAttr(g.alt || 'Фото')}" loading="lazy">`;
            grid.appendChild(item);
        });
        grid.querySelectorAll('.reveal').forEach(el => ro.observe(el));
    });

    // Load barbers
    db.ref('barbers').on('value', snap => {
        const data = snap.val();
        if (!data || !data.length) return;
        const grid = document.querySelector('.barbers-grid');
        if (!grid) return;
        grid.innerHTML = '';
        data.forEach((b, i) => {
            const card = document.createElement('div');
            card.className = 'barber-card reveal' + (i > 0 ? ' reveal-delay-' + i : '');
            const phone = (b.phone || '').replace(/\s/g, '');
            card.innerHTML = `
                <div class="barber-img-wrap">
                    <img src="${escAttr(b.photo)}" alt="${escAttr(b.name)}" loading="lazy">
                    <div class="barber-overlay"><a href="tel:${phone}" class="barber-book">Записаться</a></div>
                </div>
                <div class="barber-info">
                    <h3>${escText(b.name)}</h3>
                    <span class="barber-role">${escText(b.role)}</span>
                    <p>${escText(b.desc)}</p>
                </div>`;
            grid.appendChild(card);
        });
        grid.querySelectorAll('.reveal').forEach(el => ro.observe(el));
    });

    // Load shop
    db.ref('shop').on('value', snap => {
        const data = snap.val();
        if (!data || !data.length) return;
        const grid = document.querySelector('.shop-grid');
        if (!grid) return;
        grid.innerHTML = '';
        data.forEach((s, i) => {
            const item = document.createElement('div');
            item.className = 'shop-item reveal' + (i % 3 > 0 ? ' reveal-delay-' + (i % 3) : '');
            item.dataset.cat = s.cat || 'cosm';
            const tag = s.tag ? `<span class="shop-tag">${escText(s.tag)}</span>` : '';
            const waText = encodeURIComponent(s.name || '');
            item.innerHTML = `
                <div class="shop-img"><img src="${escAttr(s.photo)}" alt="${escAttr(s.name)}" loading="lazy">${tag}</div>
                <div class="shop-info">
                    <h3>${escText(s.name)}</h3>
                    <p>${escText(s.desc)}</p>
                    <a href="https://wa.me/992907060650?text=${waText}" target="_blank" class="shop-wa">Узнать цену</a>
                </div>`;
            grid.appendChild(item);
        });
        grid.querySelectorAll('.reveal').forEach(el => ro.observe(el));
        initShop(); // re-init filters
    });

    // Load reviews
    db.ref('reviews').on('value', snap => {
        const data = snap.val();
        if (!data || !data.length) return;
        const grid = document.querySelector('.reviews-grid');
        if (!grid) return;
        grid.innerHTML = '';
        data.forEach((r, i) => {
            const card = document.createElement('div');
            card.className = 'review-card reveal' + (i > 0 ? ' reveal-delay-' + i : '');
            const stars = Array(r.stars || 5).fill('<svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>').join('');
            const initials = (r.name || '').split(' ').map(w => w[0] || '').join('').substring(0, 2).toUpperCase();
            card.innerHTML = `
                <div class="review-stars">${stars}</div>
                <p class="review-text">${escText(r.text)}</p>
                <div class="review-author">
                    <div class="review-avatar">${initials}</div>
                    <div class="review-author-info"><h4>${escText(r.name)}</h4><span>Клиент</span></div>
                </div>`;
            grid.appendChild(card);
        });
        grid.querySelectorAll('.reveal').forEach(el => ro.observe(el));
    });

    // Load contacts
    db.ref('contacts').on('value', snap => {
        const c = snap.val();
        if (!c) return;

        // Update address
        const addrP = document.querySelector('.contact-item.reveal.reveal-delay-3 p, .contact-item:nth-child(1) p');
        // More reliable: find by content structure
        const contactItems = document.querySelectorAll('.contact-item');
        contactItems.forEach(item => {
            const h4 = item.querySelector('h4');
            if (!h4) return;

            if (h4.textContent === 'Адрес' && c.address) {
                item.querySelector('p').innerHTML = escText(c.address);
            }
            if (h4.textContent === 'Телефон' && c.phone) {
                const cleanPhone = c.phone.replace(/\s/g, '');
                item.querySelector('p').innerHTML = `<a href="tel:${cleanPhone}">${escText(c.phone)}</a>`;
            }
            if (h4.textContent === 'Часы работы' && c.hours) {
                item.querySelector('p').textContent = c.hours;
            }
        });

        // Update map
        if (c.mapSrc) {
            const iframe = document.querySelector('.map-container iframe');
            if (iframe) iframe.src = c.mapSrc;
        }

        // Update Telegram links
        if (c.telegram) {
            document.querySelectorAll('a[href*="t.me"]').forEach(a => { a.href = c.telegram; });
        }

        // Update Instagram links
        if (c.instagram) {
            document.querySelectorAll('a[href*="instagram.com"]').forEach(a => { a.href = c.instagram; });
        }

        // Update nav CTA and hero buttons to use Telegram instead of WhatsApp
        if (c.telegram) {
            const navCta = document.querySelector('.nav-cta');
            if (navCta) navCta.href = c.telegram;

            const mobileCta = document.querySelector('.mobile-link[style*="gold"]');
            if (mobileCta) mobileCta.href = c.telegram;
        }
    });
}

function escText(s) {
    const d = document.createElement('div');
    d.textContent = s || '';
    return d.innerHTML;
}

function escAttr(s) {
    return (s || '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Init Firebase loading after DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { loadFirebaseData(); initShop(); });
} else {
    loadFirebaseData();
    initShop();
}

function initShop() {
    const tabs = document.querySelectorAll('.shop-tab');
    const items = document.querySelectorAll('.shop-item');
    if (!tabs.length) return;
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const cat = tab.dataset.cat;
            items.forEach(item => {
                if (cat === 'all' || item.dataset.cat === cat) {
                    item.classList.remove('hidden');
                    item.style.animation = 'shopFadeIn .4s ease forwards';
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });
}