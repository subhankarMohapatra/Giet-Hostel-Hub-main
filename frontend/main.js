const menuBtn = document.getElementById("menu-btn");
const navLinks = document.getElementById("nav-links");
const menuBtnIcon = menuBtn.querySelector("i");

menuBtn.addEventListener("click", (e) => {
  navLinks.classList.toggle("open");

  const isOpen = navLinks.classList.contains("open");
  menuBtnIcon.setAttribute("class", isOpen ? "ri-close-line" : "ri-menu-line");
});

navLinks.addEventListener("click", (e) => {
  navLinks.classList.remove("open");
  menuBtnIcon.setAttribute("class", "ri-menu-line");
});

const scrollRevealOption = {
  distance: "50px",
  origin: "bottom",
  duration: 1000,
};

// Simple client-only analytics stored in localStorage under 'demo_analytics'
const ANALYTICS_KEY = "demo_analytics";

function _getAnalytics() {
  try {
    return JSON.parse(localStorage.getItem(ANALYTICS_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function _saveAnalytics(obj) {
  localStorage.setItem(ANALYTICS_KEY, JSON.stringify(obj || {}));
}

function recordEvent(name, data = {}) {
  const a = _getAnalytics();
  a.totalEvents = (a.totalEvents || 0) + 1;
  a.events = a.events || [];
  const ev = { name, ts: Date.now(), data };
  a.events.unshift(ev);
  // keep last 200 events
  if (a.events.length > 200) a.events.length = 200;
  // counters
  a.counters = a.counters || {};
  a.counters[name] = (a.counters[name] || 0) + 1;
  _saveAnalytics(a);
}

// convenience: increment a named counter
function incrCounter(key, by = 1) {
  const a = _getAnalytics();
  a.counters = a.counters || {};
  a.counters[key] = (a.counters[key] || 0) + by;
  _saveAnalytics(a);
}

// record a page view
function recordPageView(page) {
  const a = _getAnalytics();
  a.pages = a.pages || {};
  a.pages[page] = (a.pages[page] || 0) + 1;
  a.lastPage = page;
  _saveAnalytics(a);
  recordEvent("page_view", { page });
}

// record global clicks (for demo)
document.addEventListener("click", (e) => {
  try {
    const t = e.target;
    const tag = t.tagName;
    const info = { tag, id: t.id || null, classes: t.className || null };
    recordEvent("click", info);
    incrCounter("clicks", 1);
  } catch (err) {}
});

// Demo auth: show user name and logout in navbar if logged in
function renderAuthNav() {
  const authContainer = document.getElementById("nav-auth");
  if (!authContainer) return;
  const user = JSON.parse(localStorage.getItem("demo_current_user") || "null");
  authContainer.innerHTML = "";
  if (user) {
    // show admin dashboard link when roll === 'admin'
    if (user.roll && user.roll.toLowerCase() === "admin") {
      const dash = document.createElement("a");
      dash.href = "dashboard.html";
      dash.textContent = "Dashboard";
      dash.style.marginRight = "8px";
      dash.style.fontWeight = "600";
      authContainer.appendChild(dash);
    }
    const span = document.createElement("span");
    span.textContent = user.name || user.roll || "User";
    span.style.fontWeight = "600";
    span.style.color = "#0f172a";
    const btn = document.createElement("button");
    btn.textContent = "Logout";
    btn.style.background = "transparent";
    btn.style.border = "1px solid #e6e6e6";
    btn.style.padding = "6px 10px";
    btn.style.borderRadius = "6px";
    btn.style.cursor = "pointer";
    btn.addEventListener("click", () => {
      localStorage.removeItem("demo_current_user");
      renderAuthNav();
      // optionally reload to update UI
      window.location.reload();
    });
    authContainer.appendChild(span);
    authContainer.appendChild(btn);
  } else {
    const a = document.createElement("a");
    a.href = "login.html";
    a.textContent = "Login";
    a.style.color = "#0f172a";
    a.style.fontWeight = "600";
    authContainer.appendChild(a);
  }
}

document.addEventListener("DOMContentLoaded", renderAuthNav);

// Seed demo users (admin + guest) for convenience in demos
(function seedDemoUsers() {
  try {
    const key = "demo_users";
    const existing = JSON.parse(localStorage.getItem(key) || "[]");
    if (!existing || !existing.length) {
      const users = [
        {
          name: "Administrator",
          email: "admin@giet.edu",
          roll: "admin",
          password: "admin123",
        },
        {
          name: "Guest User",
          email: "guest@giet.edu",
          roll: "guest",
          password: "guest123",
        },
      ];
      localStorage.setItem(key, JSON.stringify(users));
      console.info("Default users initialized");
    }
  } catch (e) {}
})();

// Trigger hero animation (respect reduced motion)
document.addEventListener("DOMContentLoaded", () => {
  try {
    if (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const headerContainer = document.querySelector(".header__container");
    if (headerContainer)
      setTimeout(() => headerContainer.classList.add("show"), 120);
  } catch (e) {}
});

// Nav highlight on scroll using IntersectionObserver
(() => {
  const sections = document.querySelectorAll("header[id], section[id]");
  if (!sections.length) return;
  const options = { root: null, rootMargin: "0px 0px -40% 0px", threshold: 0 };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const id = entry.target.id;
      const link = document.querySelector('.nav__links a[href="#' + id + '"]');
      if (link) link.classList.toggle("active", entry.isIntersecting);
    });
  }, options);
  sections.forEach((s) => observer.observe(s));
})();

// Map initialization with Leaflet and fallback
(function () {
  const mapEl = document.getElementById("mapid");
  const fallback = document.getElementById("mapFallback");
  if (!mapEl) return;

  try {
    const map = L.map("mapid").setView([19.0821978, 84.3717949], 13); // approximate GIET Gunupur coords (adjust if needed)
    const tile = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: "&copy; OpenStreetMap contributors",
      }
    );
    tile.addTo(map);
    // add marker
    L.marker([19.0821978, 84.3717949]).addTo(map).bindPopup("GIET Hostel");

    // fallback: if tiles error, show static image
    tile.on("tileerror", () => {
      map.remove();
      mapEl.style.display = "none";
      fallback.style.display = "";
    });
  } catch (err) {
    // if leaflet fails, show fallback
    mapEl.style.display = "none";
    if (fallback) fallback.style.display = "";
  }
})();

// Simple hash-based router for SPA feel
const routes = {
  "": "home",
  "#": "home",
  "#home": "home",
  "#about": "about",
  "#room": "room",
  "#feature": "feature",
  "#menu": "menu",
  "#news": "news",
  "#login": "login",
  "#signup": "signup",
};

function hideAllSections() {
  document
    .querySelectorAll(".route-page")
    .forEach((s) => (s.style.display = "none"));
  // existing content sections are top-level; we simply ensure main page visible when showing normal sections
}

function setActiveNav(hash) {
  const links = document.querySelectorAll(".nav__links a");
  links.forEach((a) =>
    a.classList.toggle("active", a.getAttribute("href") === hash)
  );
}

async function loadRoute() {
  const hash = location.hash || "#home";
  const route = routes[hash] || "home";
  setActiveNav(hash);

  // hide or show special route placeholders
  if (route === "login" || route === "signup") {
    // hide the main header/body sections by setting top-level visibility; we add an overlay behavior by hiding body sections visually
    document
      .querySelectorAll("header, section, footer")
      .forEach((el) => (el.style.display = "none"));
    const placeholder = document.getElementById("page-" + route);
    if (!placeholder) return;
    // if already loaded, just show
    if (placeholder.dataset.loaded === "1") {
      placeholder.style.display = "block";
      return;
    }
    // fetch the html file and inject body content (only inner body)
    try {
      const resp = await fetch(route + ".html");
      if (!resp.ok) throw new Error("Fetch failed");
      const text = await resp.text();
      // extract the content inside <body>...</body>
      const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      const content = bodyMatch ? bodyMatch[1] : text;
      placeholder.innerHTML = content;
      placeholder.style.display = "block";
      placeholder.dataset.loaded = "1";

      // execute inline scripts within fetched content
      placeholder.querySelectorAll("script").forEach((oldScript) => {
        const script = document.createElement("script");
        if (oldScript.src) {
          script.src = oldScript.src;
        } else {
          script.textContent = oldScript.textContent;
        }
        document.body.appendChild(script);
        // remove appended script after execution (non-external)
        if (!oldScript.src) script.remove();
      });
    } catch (err) {
      placeholder.innerHTML =
        '<p style="padding:1rem">Unable to load page.</p>';
      placeholder.style.display = "block";
    }
  } else {
    // show main content
    document
      .querySelectorAll("header, section, footer")
      .forEach((el) => (el.style.display = ""));
    // hide any route placeholders
    document
      .querySelectorAll(".route-page")
      .forEach((p) => (p.style.display = "none"));
  }
}

window.addEventListener("hashchange", loadRoute);
// initial load
loadRoute();

// Booking form validation
(function () {
  const arrival = document.getElementById("arrival");
  const departure = document.getElementById("departure");
  const submit = document.getElementById("bookingSubmit");
  const msg = document.getElementById("bookingMessage");
  if (!submit) return;

  function show(type, text) {
    msg.style.display = "block";
    msg.className = type === "ok" ? "success" : "error";
    msg.textContent = text;
  }

  function clear() {
    msg.style.display = "none";
    msg.textContent = "";
  }

  // set min date to today
  const today = new Date().toISOString().split("T")[0];
  if (arrival) arrival.setAttribute("min", today);
  if (departure) departure.setAttribute("min", today);

  submit.addEventListener("click", () => {
    clear();
    // analytics: booking attempt
    try {
      incrCounter("booking_attempts", 1);
      recordEvent("booking_attempt");
    } catch (e) {}
    const a = arrival?.value;
    const d = departure?.value;
    if (!a || !d) {
      show("err", "Please select both dates");
      return;
    }
    if (d <= a) {
      show("err", "Departure must be after arrival");
      return;
    }
    // simulate booking
    submit.disabled = true;
    submit.textContent = "Booking...";
    setTimeout(() => {
      show("ok", "Booking confirmed successfully!");
      try {
        incrCounter("booking_confirmed", 1);
        recordEvent("booking_confirmed", { arrival: a, departure: d });
      } catch (e) {}
      submit.disabled = false;
      submit.textContent = "Book Now";
      arrival.value = "";
      departure.value = "";
    }, 900);
  });
})();

// Image lightbox/gallery
(function () {
  const selector = ".room__card img, .menu__items img, .news__card img";
  const imgs = Array.from(document.querySelectorAll(selector));
  if (!imgs.length) return;

  const lightbox = document.getElementById("lightbox");
  const lbImg = lightbox?.querySelector("img");
  const lbCaption = lightbox?.querySelector(".lightbox-caption");
  const btnClose = lightbox?.querySelector(".lightbox-close");
  const btnNext = lightbox?.querySelector(".lightbox-next");
  const btnPrev = lightbox?.querySelector(".lightbox-prev");
  let current = 0;

  function openAt(i) {
    if (!lightbox) return;
    current = (i + imgs.length) % imgs.length;
    const source =
      imgs[current].getAttribute("data-large") || imgs[current].src;
    // lazy load into lightbox
    lbImg.src = source;
    lbImg.alt = imgs[current].alt || "";
    lbCaption.textContent =
      imgs[current].getAttribute("data-caption") || imgs[current].alt || "";
    lightbox.style.display = "flex";
    lightbox.setAttribute("aria-hidden", "false");
    // focus for keyboard — remember opener to restore focus on close
    lightbox._opener = imgs[current];
    btnClose?.focus();
    // add focus trap
    document.addEventListener("focus", trapFocus, true);
  }

  function close() {
    if (!lightbox) return;
    lightbox.style.display = "none";
    lightbox.setAttribute("aria-hidden", "true");
    lbImg.src = "";
    // restore focus to opener
    try {
      lightbox._opener?.focus();
    } catch (e) {}
    document.removeEventListener("focus", trapFocus, true);
  }

  function trapFocus(e) {
    if (!lightbox) return;
    if (lightbox.style.display !== "flex") return;
    if (!lightbox.contains(e.target)) {
      e.stopPropagation();
      btnClose?.focus();
    }
  }

  function next() {
    openAt(current + 1);
  }
  function prev() {
    openAt(current - 1);
  }

  imgs.forEach((img, i) => {
    img.style.cursor = "zoom-in";
    // ensure keyboard accessibility
    if (!img.hasAttribute("tabindex")) img.setAttribute("tabindex", "0");
    img.addEventListener("click", () => openAt(i));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") openAt(i);
    });
    // warn if alt is missing
    if (!img.alt || img.alt.trim() === "")
      console.warn("Image missing alt text:", img);
  });

  btnClose?.addEventListener("click", close);
  btnNext?.addEventListener("click", next);
  btnPrev?.addEventListener("click", prev);

  document.addEventListener("keydown", (e) => {
    if (lightbox.style.display !== "flex") return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // click outside image closes
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
})();

// Menu search & tag filtering
(function () {
  const search = document.getElementById("menuSearch");
  const tags = document.getElementById("menuTags");
  const items = Array.from(document.querySelectorAll(".menu__items li"));
  const noResults = document.getElementById("menuNoResults");
  if (!search || !items.length) return;

  let activeTag = "all";

  function normalize(s) {
    return s.trim().toLowerCase();
  }

  function matchesTag(item, tag) {
    if (tag === "all") return true;
    const dt = item.getAttribute("data-tags") || "";
    return dt.split(/\s+/).includes(tag);
  }

  function filter() {
    const q = normalize(search.value || "");
    let visible = 0;
    items.forEach((it) => {
      const text = normalize(it.innerText || "");
      const tagOk = matchesTag(it, activeTag);
      const textOk = q === "" || text.includes(q);
      const show = tagOk && textOk;
      it.style.display = show ? "" : "none";
      if (show) visible++;
    });
    noResults.style.display = visible ? "none" : "block";
  }

  search.addEventListener("input", () => filter());
  tags.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tag]");
    if (!b) return;
    activeTag = b.getAttribute("data-tag");
    tags
      .querySelectorAll("button")
      .forEach((btn) => btn.classList.toggle("active", btn === b));
    filter();
  });

  // init
  filter();
})();

// Testimonials carousel
(function () {
  const track = document.querySelector(".testi-track");
  if (!track) return;
  const slides = Array.from(track.querySelectorAll(".testi-slide"));
  const nextBtn = document.querySelector(".testi-next");
  const prevBtn = document.querySelector(".testi-prev");
  let index = 0;
  let timer = null;
  const INTERVAL = 4500;

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => {
      const hidden = idx !== index;
      s.setAttribute("aria-hidden", hidden ? "true" : "false");
      s.style.display = hidden ? "none" : "block";
    });
  }

  function next() {
    show(index + 1);
  }
  function prev() {
    show(index - 1);
  }

  function start() {
    timer = setInterval(next, INTERVAL);
  }
  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  nextBtn?.addEventListener("click", () => {
    next();
    stop();
    start();
  });
  prevBtn?.addEventListener("click", () => {
    prev();
    stop();
    start();
  });

  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);
  track.addEventListener("focusin", stop);
  track.addEventListener("focusout", start);

  // keyboard
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // init
  show(0);
  start();
})();

// header container
ScrollReveal().reveal(".header__container .section__subheader", {
  ...scrollRevealOption,
});

ScrollReveal().reveal(".header__container h1", {
  ...scrollRevealOption,
  delay: 500,
});

ScrollReveal().reveal(".header__container .btn", {
  ...scrollRevealOption,
  delay: 1000,
});

// room container
ScrollReveal().reveal(".room__card", {
  ...scrollRevealOption,
  interval: 500,
});

// feature container
ScrollReveal().reveal(".feature__card", {
  ...scrollRevealOption,
  interval: 500,
});

// news container
ScrollReveal().reveal(".news__card", {
  ...scrollRevealOption,
  interval: 500,
});

// Back-to-top button behavior
(function () {
  const btn = document.getElementById("backToTop");
  if (!btn) return;
  const showAfter = 300; // px
  function check() {
    if (window.scrollY > showAfter) btn.classList.add("show");
    else btn.classList.remove("show");
  }
  // show on scroll
  window.addEventListener("scroll", check, { passive: true });
  // click to scroll to top
  btn.addEventListener("click", () => {
    try {
      recordEvent("back_to_top_click");
    } catch (e) {}
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  // initial
  check();
})();
