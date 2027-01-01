(function () {
  const melodiaKindle = typeof LA_MELODIA_KINDLE_URL === "string" ? LA_MELODIA_KINDLE_URL.trim() : "";

  const books = {
    "almas-perdidas": {
      title: "Almas Perdidas",
      kicker: "Novela espiritual",
      quote: "Cuando la oscuridad de la noche oscurece nuestros ojos, y los caminos cierran sus puertas. Solo Dios puede llevarnos hacia un nuevo amanecer.",
      cover: "assets/covers/almas-perdidas-560.webp",
      coverAlt: "Portada de Almas Perdidas: un caminante en un sendero, de frente a una luz dorada",
      poster: "assets/posters/almas-perdidas.webp",
      trailer: "assets/video/trailer-almas-perdidas.mp4",
      sample: "assets/samples/almas-perdidas-muestra.pdf",
      paper: "https://www.amazon.com/dp/1974106268",
      kindle: "https://www.amazon.com/dp/B07VVSXDRS",
      template: "tpl-almas-perdidas"
    },
    "la-melodia-de-dios": {
      title: "La Melodía de Dios",
      kicker: "Relatos y reflexiones",
      quote: "¿Estarías dispuesto a escuchar la melodía que Dios tiene para tu vida, o simplemente quieres escuchar tu propia melodía?",
      cover: "assets/covers/la-melodia-de-dios-560.webp",
      coverAlt: "Portada de La Melodía de Dios: un caminante al borde de un acantilado, frente al mar y una luz dorada",
      poster: "assets/posters/la-melodia-de-dios.webp",
      trailer: "assets/video/trailer-la-melodia-de-dios.mp4",
      sample: "assets/samples/la-melodia-de-dios-muestra.pdf",
      paper: "https://www.amazon.com/dp/B0C9K73G69",
      kindle: melodiaKindle,
      template: "tpl-la-melodia-de-dios"
    }
  };

  const dialog = document.getElementById("detalle-libro");
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("menu-principal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lastFocus = null;

  // El enlace Kindle de «La Melodía de Dios» en la página sale de js/config.js.
  document.querySelectorAll("[data-kindle-melodia]").forEach(function (link) {
    if (melodiaKindle) {
      link.href = melodiaKindle;
    } else {
      const soon = document.createElement("span");
      soon.className = "btn is-soon";
      soon.setAttribute("aria-disabled", "true");
      soon.textContent = "Kindle: muy pronto";
      link.replaceWith(soon);
    }
  });

  /* ---------- Menú móvil ---------- */
  function closeNav(returnFocus) {
    if (!navToggle || !nav) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menú");
    if (returnFocus) navToggle.focus();
  }

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { closeNav(false); });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) closeNav(true);
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(event.target) || navToggle.contains(event.target)) return;
      closeNav(false);
    });

    window.matchMedia("(min-width: 961px)").addEventListener("change", function (e) {
      if (e.matches) closeNav(false);
    });
  }

  /* ---------- Libro interactivo ---------- */
  function setKindleControl(kindleUrl) {
    const actions = dialog.querySelector("[data-detail-actions]");
    const current = actions.querySelector("[data-kindle]");
    if (current) current.remove();

    if (kindleUrl) {
      const link = document.createElement("a");
      link.className = "btn btn-outline";
      link.dataset.kindle = "";
      link.href = kindleUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Comprar Kindle";
      actions.appendChild(link);
      return;
    }

    const soon = document.createElement("span");
    soon.className = "btn is-soon";
    soon.dataset.kindle = "";
    soon.setAttribute("aria-disabled", "true");
    soon.textContent = "Kindle: muy pronto";
    actions.appendChild(soon);
  }

  function fillDialog(id) {
    const book = books[id];
    if (!book) return;

    dialog.querySelector("[data-detail-kicker]").textContent = book.kicker;
    dialog.querySelector("[data-detail-title]").textContent = book.title;
    dialog.querySelector("[data-detail-quote]").textContent = "«" + book.quote + "»";

    const cover = dialog.querySelector("[data-detail-cover]");
    cover.src = book.cover;
    cover.alt = book.coverAlt;

    const synopsis = dialog.querySelector("[data-detail-synopsis]");
    const template = document.getElementById(book.template);
    synopsis.replaceChildren(template.content.cloneNode(true));

    const video = dialog.querySelector("[data-detail-video]");
    video.pause();
    video.poster = book.poster;
    video.setAttribute("aria-label", "Tráiler de " + book.title);
    video.src = book.trailer;
    video.load();

    dialog.querySelector("[data-sample]").href = book.sample;
    dialog.querySelector("[data-paper]").href = book.paper;
    setKindleControl(book.kindle);
  }

  function openBook(id, updateHash) {
    if (!books[id] || !dialog) return;
    lastFocus = document.activeElement;
    fillDialog(id);
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    const opened = dialog.querySelector(".opened-book");
    if (opened) opened.scrollTop = 0;
    const closeBtn = dialog.querySelector("[data-close-book]");
    if (closeBtn) closeBtn.focus();
    if (updateHash !== false) {
      history.replaceState(null, "", "#" + id);
    }
  }

  function stopTrailer() {
    const video = dialog.querySelector("[data-detail-video]");
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  function closeBook() {
    if (!dialog.open) return;
    stopTrailer();
    dialog.close();
  }

  if (dialog) {
    dialog.addEventListener("close", function () {
      document.body.style.overflow = "";
      stopTrailer();
      if (location.hash === "#almas-perdidas" || location.hash === "#la-melodia-de-dios") {
        history.replaceState(null, "", location.pathname + location.search + "#libros");
      }
      if (lastFocus && typeof lastFocus.focus === "function") {
        lastFocus.focus();
      }
    });

    dialog.querySelector("[data-close-book]").addEventListener("click", closeBook);

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closeBook();
    });
  }

  document.querySelectorAll("[data-open-book]").forEach(function (button) {
    button.addEventListener("click", function () {
      openBook(button.getAttribute("data-open-book"));
    });
  });

  function bookFromHash() {
    const id = location.hash.replace("#", "");
    return books[id] ? id : null;
  }

  window.addEventListener("hashchange", function () {
    const id = bookFromHash();
    if (id) openBook(id, false);
    else if (dialog && dialog.open) closeBook();
  });

  if (bookFromHash()) {
    openBook(bookFromHash(), false);
  }

  /* ---------- Aparición suave ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Videos de YouTube (carga al pulsar) ---------- */
  document.querySelectorAll(".yt-facade").forEach(function (facade) {
    facade.addEventListener("click", function () {
      const id = facade.getAttribute("data-yt");
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      iframe.title = facade.getAttribute("data-yt-title") || "Video de YouTube";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      facade.replaceWith(iframe);
      iframe.focus();
    });
  });
})();
