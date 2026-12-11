"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = matchMedia("(hover: hover)").matches;

/* ---------- Уведомления (вместо alert) ---------- */
function toast(text, type = "ok") {
    const t = document.createElement("div");
    t.className = "toast" + (type === "err" ? " err" : "");
    t.setAttribute("role", "status");
    t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
}

/* ---------- Окна ---------- */
const openModal = el => el && el.classList.add("active");
const closeModal = el => el && el.classList.remove("active");
document.addEventListener("click", e => {
    if (e.target.classList.contains("modal-overlay")) closeModal(e.target);
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
        $$(".modal-overlay.active").forEach(closeModal);
        $$(".pref-panel.open").forEach(p => p.classList.remove("open"));
    }
});

/* ---------- Интерактив 1: персонализация (тема + цвет) ---------- */
let prefs = { theme: "light", accent: "lime" };
try { Object.assign(prefs, JSON.parse(localStorage.getItem("tm-prefs2") || "{}")); } catch (e) {}

function applyPrefs() {
    root.dataset.theme = prefs.theme;
    root.dataset.accent = prefs.accent;
    try { localStorage.setItem("tm-prefs2", JSON.stringify(prefs)); } catch (e) {}
    $$("[data-theme-btn]").forEach(b => b.classList.toggle("on", b.dataset.themeBtn === prefs.theme));
    $$("[data-accent-btn]").forEach(b => b.classList.toggle("on", b.dataset.accentBtn === prefs.accent));
}

function buildHeader() {
    const nav = $(".navbar");
    if (!nav) return;
    const logo = $(".logo", nav);
    logo.innerHTML = `<a href="index.html" class="logo-link" aria-label="ТехноМаг — на главную">
        <svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8"/><circle cx="16" cy="16" r="7"/></svg>
        <span class="logo-text">Техно<b>Маг</b></span></a>`;
    const right = document.createElement("div");
    right.className = "nav-right";
    const pref = document.createElement("div");
    pref.className = "pref-wrap";
    pref.innerHTML = `<button class="pref-btn" aria-label="Настройки оформления" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/></svg></button>
        <div class="pref-panel" role="dialog" aria-label="Оформление сайта">
            <p class="pref-title">Тема</p>
            <div class="seg"><button data-theme-btn="dark">Тёмная</button><button data-theme-btn="light">Светлая</button></div>
            <p class="pref-title">Цвет акцента</p>
            <div class="swatches">
                <button data-accent-btn="lime" style="--sw:#c6f432" aria-label="Лайм"></button>
                <button data-accent-btn="coral" style="--sw:#ff6a3d" aria-label="Коралловый"></button>
                <button data-accent-btn="blue" style="--sw:#4a5cff" aria-label="Синий"></button>
                <button data-accent-btn="yellow" style="--sw:#ffcf33" aria-label="Жёлтый"></button>
            </div></div>`;
    right.append(pref, $(".cart-btn", nav));
    nav.appendChild(right);

    const btn = $(".pref-btn", pref), panel = $(".pref-panel", pref);
    btn.onclick = e => {
        e.stopPropagation();
        const open = panel.classList.toggle("open");
        btn.setAttribute("aria-expanded", open);
    };
    panel.onclick = e => {
        e.stopPropagation();
        const t = e.target.closest("button");
        if (!t) return;
        if (t.dataset.themeBtn) prefs.theme = t.dataset.themeBtn;
        if (t.dataset.accentBtn) prefs.accent = t.dataset.accentBtn;
        applyPrefs();
    };
    document.addEventListener("click", () => panel.classList.remove("open"));
}

/* ---------- Анимация 2: параллакс-шары в баннере (мышь + прокрутка) ---------- */
function buildHero() {
    const hero = $(".hero-section");
    if (!hero) return;
    const cfg = [
        { c: "o1", s: 210, x: "64%", y: "10%", d: 0.06 },
        { c: "o2", s: 120, x: "84%", y: "60%", d: 0.1 },
        { c: "o3", s: 44, x: "58%", y: "66%", d: 0.16 }
    ];
    const orbs = cfg.map(o => {
        const el = document.createElement("span");
        el.className = "hero-orb " + o.c;
        el.style.cssText = `width:${o.s}px;height:${o.s}px;left:${o.x};top:${o.y}`;
        if (o.c === "o1") el.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98"/><path id="ring" fill="none" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0"/><text><textPath href="#ring" textLength="446" lengthAdjust="spacing">ТЕХНОМАГ ✦ ЭЛЕКТРОНИКА ✦ ТЕХНОМАГ ✦</textPath></text></svg>`;
        hero.appendChild(el);
        return { el, d: o.d };
    });
    if (reduce) return;
    let mx = 0, my = 0, busy = false;
    const draw = () => {
        busy = false;
        const sy = window.scrollY;
        orbs.forEach(o => {
            o.el.style.transform = `translate3d(${-mx * o.d * 600}px, ${-my * o.d * 600 - sy * o.d}px, 0)`;
        });
    };
    const ask = () => { if (!busy) { busy = true; requestAnimationFrame(draw); } };
    hero.addEventListener("pointermove", e => {
        const r = hero.getBoundingClientRect();
        mx = (e.clientX - r.left) / r.width - 0.5;
        my = (e.clientY - r.top) / r.height - 0.5;
        ask();
    });
    window.addEventListener("scroll", ask, { passive: true });
}

/* ---------- Бегущая строка ---------- */
function buildTicker() {
    const hero = $(".hero-section");
    if (!hero) return;
    const words = ["Смартфоны", "Ноутбуки", "Умные часы", "Наушники", "Гарантия", "Доставка по Казахстану"];
    const row = words.map(w => `<span>${w}</span>`).join("");
    const t = document.createElement("div");
    t.className = "ticker";
    t.setAttribute("aria-hidden", "true");
    t.innerHTML = `<div class="ticker-track">${row}${row}${row}${row}</div>`;
    hero.insertAdjacentElement("afterend", t);
}

/* ---------- Анимация 3: 3D-наклон карточек ---------- */
function buildTilt() {
    if (!canHover || reduce) return;
    $$(".product-card, .feature-box, .about-card").forEach(c => {
        c.addEventListener("pointermove", e => {
            const r = c.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            c.style.transform = `perspective(800px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg)`;
        });
        c.addEventListener("pointerleave", () => { c.style.transform = ""; });
    });
}

/* ---------- Анимация 4: появление при прокрутке ---------- */
function buildReveal() {
    if (reduce || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(list => list.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    $$(".section-title, .features-container h2, .page-title, .content-page h1, .lead, .feature-box, .product-card, .about-card, .info-section, .promo-banner, .contact-info, .contact-form-container, .filter-buttons")
        .forEach((el, i) => {
            el.classList.add("reveal");
            el.style.setProperty("--d", (i % 4) * 0.08 + "s");
            io.observe(el);
        });
}

/* ---------- Интерактив 2: проверка форм ---------- */
const rules = {
    name: [v => /^[\p{L}\s'-]{2,}$/u.test(v), "Введите имя: минимум 2 буквы, без цифр"],
    email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Введите email в формате name@mail.kz"],
    phone: [v => { const d = v.replace(/\D/g, ""); return /^[+\d()\s-]+$/.test(v) && d.length >= 10 && d.length <= 12; }, "Введите телефон, например +7 701 123 45 67"],
    address: [v => v.length >= 5, "Укажите адрес: город, улица, дом"],
    message: [v => v.length >= 10, "Сообщение должно быть не короче 10 символов"]
};

function checkField(f) {
    let err = f.nextElementSibling;
    if (!err || !err.classList.contains("error")) {
        err = document.createElement("span");
        err.className = "error";
        err.setAttribute("role", "alert");
        f.insertAdjacentElement("afterend", err);
    }
    const [test, msg] = rules[f.dataset.rule];
    const ok = test(f.value.trim());
    f.setAttribute("aria-invalid", !ok);
    err.textContent = ok ? "" : msg;
    return ok;
}

function buildForms() {
    $$("form[data-validate]").forEach(form => {
        const fields = $$("[data-rule]", form);
        fields.forEach(f => f.addEventListener("input", () => { if (f.getAttribute("aria-invalid") === "true") checkField(f); }));
        fields.forEach(f => f.addEventListener("blur", () => { if (f.value) checkField(f); }));
        form.addEventListener("submit", e => {
            e.preventDefault();
            const bad = fields.filter(f => !checkField(f));
            if (bad.length) { bad[0].focus(); toast("Проверьте поля формы", "err"); return; }
            toast(form.dataset.success || "Готово!");
            form.reset();
            fields.forEach(f => { f.removeAttribute("aria-invalid"); const er = f.nextElementSibling; if (er && er.classList.contains("error")) er.textContent = ""; });
            if (form.id === "orderForm") { cart = []; updateCartUI(); closeModal(orderModal); }
        });
    });
}

/* ---------- Каталог: корзина, фильтр ---------- */
let cart = [];
const cartModal = $("#cartModal"), orderModal = $("#orderModal");
const cartItemsList = $("#cartItemsList"), cartTotalPrice = $("#cartTotalPrice"), cartCount = $("#cartCount");
const filterButtons = $$(".filter-btn"), productCards = $$(".product-card");

function setFilter(cat) {
    filterButtons.forEach(b => b.classList.toggle("active", b.dataset.category === cat));
    productCards.forEach(c => { c.style.display = (cat === "all" || c.dataset.category === cat) ? "flex" : "none"; });
}

function addToCart(title, price) {
    cart.push({ title, price, id: Date.now() + Math.random() });
    updateCartUI();
    cartCount.classList.remove("bump");
    void cartCount.offsetWidth;
    cartCount.classList.add("bump");
    toast(`«${title}» добавлен в корзину`);
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    updateCartUI();
}

function updateCartUI() {
    cartCount.textContent = cart.length;
    if (!cart.length) {
        cartItemsList.innerHTML = `<p class="empty-cart-text">Корзина пока пуста. Выберите товар в каталоге.</p>`;
        cartTotalPrice.textContent = "0";
        return;
    }
    cartItemsList.innerHTML = "";
    let total = 0;
    cart.forEach(item => {
        total += item.price;
        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML = `<div><strong></strong><div>${item.price.toLocaleString("ru-RU")} ₸</div></div>
            <button class="remove-item-btn" aria-label="Удалить">×</button>`;
        $("strong", row).textContent = item.title;
        $("button", row).onclick = () => removeFromCart(item.id);
        cartItemsList.appendChild(row);
    });
    cartTotalPrice.textContent = total.toLocaleString("ru-RU");
}

function openOrderForm() {
    if (!cart.length) { toast("Добавьте хотя бы один товар в корзину", "err"); return; }
    closeModal(cartModal);
    openModal(orderModal);
}

function buildCatalog() {
    if (!$("#productsGrid")) return;
    filterButtons.forEach(b => b.addEventListener("click", () => setFilter(b.dataset.category)));
    $("#openCartBtn").onclick = () => openModal(cartModal);
    $("#closeCartBtn").onclick = () => closeModal(cartModal);
    $("#closeOrderBtn").onclick = () => closeModal(orderModal);
    buildAssistant();
}

/* ---------- Авторская фишка: помощник подбора гаджета ---------- */
function buildAssistant() {
    const bar = $(".filter-buttons");
    const open = document.createElement("button");
    open.className = "assist-btn";
    open.textContent = "Помощник подбора";
    bar.appendChild(open);

    const ov = document.createElement("div");
    ov.className = "modal-overlay";
    ov.innerHTML = `<div class="modal-content" role="dialog" aria-label="Помощник подбора"><button class="close-modal" aria-label="Закрыть">&times;</button><div id="assistBody"></div></div>`;
    document.body.appendChild(ov);
    const body = $("#assistBody", ov);
    const ans = { cat: null, budget: null };

    const steps = [
        { key: "cat", q: "Что вы ищете?", opts: [["phones", "Смартфон"], ["laptops", "Ноутбук"], ["gadgets", "Гаджет: часы, наушники"], ["any", "Пока не знаю"]] },
        { key: "budget", q: "Какой у вас бюджет?", opts: [["150000", "До 150 000 ₸"], ["500000", "До 500 000 ₸"], ["0", "Без ограничений"]] }
    ];
    const items = () => productCards.map(el => ({
        el, cat: el.dataset.category, title: $("h3", el).textContent,
        price: parseInt($(".price", el).textContent.replace(/\D/g, ""), 10)
    }));

    function step(n) {
        const s = steps[n];
        body.innerHTML = `<p class="assist-step">Вопрос ${n + 1} из ${steps.length}</p><h3>${s.q}</h3>
            <div class="opts">${s.opts.map(o => `<button class="opt" data-v="${o[0]}">${o[1]}</button>`).join("")}</div>`;
        $$(".opt", body).forEach(b => b.onclick = () => {
            ans[s.key] = b.dataset.v;
            n + 1 < steps.length ? step(n + 1) : result();
        });
    }

    function result() {
        const max = +ans.budget;
        const found = items().filter(i => (ans.cat === "any" || i.cat === ans.cat) && (!max || i.price <= max)).sort((a, b) => a.price - b.price);
        if (!found.length) {
            body.innerHTML = `<h3>Подходящих товаров нет</h3><p class="assist-step">Попробуйте увеличить бюджет или выбрать другую категорию.</p>
                <div class="assist-actions"><button class="button" data-act="again">Подобрать заново</button></div>`;
        } else {
            body.innerHTML = `<h3>Вам подойдёт</h3>` + found.map((f, i) => `<div class="result-item"><div><strong></strong><span>${f.price.toLocaleString("ru-RU")} ₸</span></div><button class="add-to-cart-btn" data-add="${i}">В корзину</button></div>`).join("") +
                `<div class="assist-actions"><button class="button" data-act="show">Показать в каталоге</button><button class="button ghost" data-act="again">Заново</button></div>`;
            $$(".result-item strong", body).forEach((s, i) => s.textContent = found[i].title);
            $$("[data-add]", body).forEach(b => b.onclick = () => { const f = found[+b.dataset.add]; addToCart(f.title, f.price); });
            $("[data-act=show]", body).onclick = () => {
                setFilter(ans.cat === "any" ? "all" : ans.cat);
                productCards.forEach(c => c.classList.toggle("pick", found.some(f => f.el === c)));
                setTimeout(() => productCards.forEach(c => c.classList.remove("pick")), 6000);
                closeModal(ov);
                $("#productsGrid").scrollIntoView({ behavior: "smooth", block: "start" });
            };
        }
        const again = $("[data-act=again]", body);
        if (again) again.onclick = () => step(0);
    }

    open.onclick = () => { step(0); openModal(ov); };
    $(".close-modal", ov).onclick = () => closeModal(ov);
}

/* ---------- Запуск ---------- */
buildHeader();
applyPrefs();
buildHero();
buildTicker();
buildCatalog();
buildForms();
buildTilt();
buildReveal();
