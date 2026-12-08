/* ============================================================
   Gilberto Oliveira — Portfolio interactions
   ============================================================ */
(function () {
  "use strict";

  const doc = document;
  const body = doc.body;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile menu ---------- */
  const menuBtn = doc.getElementById("menuBtn");
  const scrim = doc.getElementById("scrim");
  const sidebar = doc.getElementById("sidebar");
  const navLinks = Array.from(doc.querySelectorAll(".nav-link"));

  function openMenu() {
    body.classList.add("menu-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    if (scrim) {
      scrim.hidden = false;
      requestAnimationFrame(function () { scrim.classList.add("active"); });
    }
  }

  function closeMenu() {
    if (!body.classList.contains("menu-open")) return;
    body.classList.remove("menu-open");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");
    if (scrim) {
      scrim.classList.remove("active");
      window.setTimeout(function () {
        if (!body.classList.contains("menu-open")) scrim.hidden = true;
      }, 300);
    }
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      if (body.classList.contains("menu-open")) closeMenu();
      else openMenu();
    });
  }
  if (scrim) scrim.addEventListener("click", closeMenu);
  if (sidebar) {
    sidebar.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
  }
  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  /* ---------- active section in sidebar ---------- */
  const sections = Array.from(doc.querySelectorAll("main section[id]"));

  function updateActiveSection() {
    if (!sections.length) return;
    const marker = window.scrollY + (window.innerWidth >= 1024 ? 170 : 130);
    let current = sections[0].id;

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) current = section.id;
    });

    const atBottom = window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4;
    if (atBottom) current = sections[sections.length - 1].id;

    navLinks.forEach(function (link) {
      const active = link.dataset.section === current;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  /* ---------- reveal on scroll ---------- */
  const revealItems = Array.from(doc.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach(function (item, index) {
      item.style.setProperty("--delay", (index % 4) * 70 + "ms");
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
  }

  /* ---------- typewriter ---------- */
  const typewriter = doc.getElementById("typewriter");
  if (typewriter) {
    const phrases = [
      "Analista de Sistemas",
      "Desenvolvedor Full Stack",
      "Backend & Dados",
      "Consultor de TI"
    ];

    if (!reducedMotion) {
      typewriter.setAttribute("aria-hidden", "true");
      let phraseIndex = 0;
      let charIndex = phrases[0].length;
      let deleting = true;
      let delay = 2200;

      const tick = function () {
        const word = phrases[phraseIndex];

        if (deleting) {
          charIndex -= 1;
          typewriter.textContent = word.slice(0, Math.max(charIndex, 0));
          if (charIndex <= 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 420;
          } else {
            delay = 38;
          }
        } else {
          charIndex += 1;
          typewriter.textContent = phrases[phraseIndex].slice(0, charIndex);
          if (charIndex >= phrases[phraseIndex].length) {
            deleting = true;
            delay = 2200;
          } else {
            delay = 72;
          }
        }
        window.setTimeout(tick, delay);
      };

      window.setTimeout(tick, delay);
    }
  }

  /* ---------- scroll progress + back to top ---------- */
  const progress = doc.getElementById("progress");
  const toTop = doc.getElementById("toTop");
  let scrollQueued = false;

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(function () {
      scrollQueued = false;
      const height = doc.documentElement.scrollHeight - window.innerHeight;
      const ratio = height > 0 ? (window.scrollY / height) * 100 : 0;
      if (progress) progress.style.width = ratio + "%";
      if (toTop) toTop.classList.toggle("visible", window.scrollY > 650);
      updateActiveSection();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- year ---------- */
  const year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- anos de experiência (desde 2005) ---------- */
  const EXPERIENCE_START = 2005;
  const experienceYears = Math.max(0, new Date().getFullYear() - EXPERIENCE_START);
  Array.from(doc.querySelectorAll("[data-exp-years]")).forEach(function (el) {
    el.textContent = String(experienceYears) + (el.dataset.expSuffix || "");
  });

  /* ---------- quick WhatsApp ---------- */
  const zapForm = doc.getElementById("zapForm");
  const zapPhone = doc.getElementById("zapPhone");
  const zapMsg = doc.getElementById("zapMsg");

  if (zapPhone) {
    zapPhone.addEventListener("input", function () {
      zapPhone.value = zapPhone.value.replace(/\D/g, "").slice(0, 11);
    });
  }

  if (zapForm) {
    zapForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const digits = zapPhone ? zapPhone.value.replace(/\D/g, "") : "";

      if (digits.length < 10 || digits.length > 11) {
        if (zapMsg) {
          zapMsg.textContent = "Digite DDD + número, com 10 ou 11 dígitos.";
          zapMsg.classList.remove("ok");
        }
        if (zapPhone) zapPhone.focus();
        return;
      }

      const url = "https://wa.me/55" + digits;
      if (zapMsg) {
        zapMsg.textContent = "Abrindo o WhatsApp…";
        zapMsg.classList.add("ok");
      }
      window.open(url, "_blank", "noopener,noreferrer");
      window.setTimeout(function () {
        if (!zapMsg) return;
        zapMsg.textContent = "";
        zapMsg.classList.remove("ok");
      }, 4000);
    });
  }

  /* ---------- portfolio modal ---------- */
  const projects = {
    ged: {
      title: "GED",
      kicker: "Sistema web · 2014",
      description:
        "Gerenciador Eletrônico de Documentos integrado ao ERP Sênior Sistemas. Centraliza toda a documentação do colaborador — arquivos admissionais, atestados, registro de ponto/falta e ocorrências — com geração de relatórios unificados ou individuais.",
      tags: ["PHP", "Bootstrap", "AJAX", "jQuery"],
      images: [
        { src: "img/site/ged-1.webp", alt: "Tela de login do GED" },
        { src: "img/site/ged-2.webp", alt: "Painel principal do GED" },
        { src: "img/site/ged-3.webp", alt: "Tela de documentos do GED" },
        { src: "img/site/ged-4.webp", alt: "Relatório do GED" }
      ]
    },
    chatbot: {
      title: "ChatBot",
      kicker: "Atendimento com IA · 2016",
      description:
        "Central de conhecimento sobre a empresa com atendimento interativo. Desenvolvido com a API Pandorabots para responder dúvidas dos usuários de forma automatizada, unindo base de conhecimento e conversa.",
      tags: ["Python", "API Pandorabots", "Bootstrap", "jQuery"],
      images: [
        { src: "img/site/chatbot-1.webp", alt: "Interface do chatbot de atendimento" },
        { src: "img/site/chatbot-2.webp", alt: "Conversa no chatbot" }
      ]
    },
    bomdeservico: {
      title: "Bom de Serviço",
      kicker: "Marketplace · 2015",
      description:
        "Sistema web de divulgação e avaliação de prestadores de serviços, baseado em proximidade. Destacava anúncios com as melhores médias de avaliação, conectando profissionais e clientes.",
      tags: ["PHP", "Bootstrap", "AJAX", "Google Maps"],
      images: [
        { src: "img/site/bomdeservico-1.webp", alt: "Página inicial do Bom de Serviço" },
        { src: "img/site/bomdeservico-2.webp", alt: "Busca de prestadores de serviço" },
        { src: "img/site/bomdeservico-3.webp", alt: "Perfil de prestador de serviço" },
        { src: "img/site/bomdeservico-4.webp", alt: "Avaliações de prestadores" }
      ]
    },
    foodfinder: {
      title: "Food Finder",
      kicker: "Web app · 2014",
      description:
        "Plataforma onde restaurantes e clientes se conectam para busca e reserva de mesas de forma rápida e intuitiva. Foi o projeto de conclusão do curso técnico.",
      tags: ["PHP", "Bootstrap"],
      images: [
        { src: "img/site/foodfinder-1.webp", alt: "Tela inicial do Food Finder" },
        { src: "img/site/foodfinder-2.webp", alt: "Tela de busca do Food Finder" },
        { src: "img/site/foodfinder-3.webp", alt: "Tela de restaurante do Food Finder" },
        { src: "img/site/foodfinder-4.webp", alt: "Tela de reserva do Food Finder" },
        { src: "img/site/foodfinder-5.webp", alt: "Tela de confirmação do Food Finder" }
      ]
    },
    ecommerce: {
      title: "E-commerce Akmos",
      kicker: "E-commerce",
      description:
        "Loja virtual com catálogo de produtos, carrinho e fluxo de compra, integrada à operação da Akmos Life.",
      tags: ["PHP", "Zend / Laravel", "MySQL", "Aurora"],
      images: [
        { src: "img/site/ecommerce-1.webp", alt: "Página inicial do e-commerce" },
        { src: "img/site/ecommerce-2.webp", alt: "Listagem de produtos" },
        { src: "img/site/ecommerce-3.webp", alt: "Carrinho de compras" }
      ]
    },
    franquias: {
      title: "Franquias Akmos",
      kicker: "Gestão",
      description:
        "Painel para gestão de franquias com autenticação, dashboard e área administrativa, apoiando o controle operacional da rede.",
      tags: ["PHP", "Zend", "MySQL", "Aurora"],
      images: [
        { src: "img/site/franquias-1.webp", alt: "Dashboard do sistema de franquias" },
        { src: "img/site/franquias-2.webp", alt: "Tela de login do sistema de franquias" },
        { src: "img/site/franquias-3.webp", alt: "Administração de franquias" }
      ]
    },
    mmn: {
      title: "MMN Akmos",
      kicker: "BackOffice",
      description:
        "BackOffice para investidores vinculados ao marketing de relacionamento, com login, dashboard e administração.",
      tags: ["PHP", "Zend", "Aurora"],
      images: [
        { src: "img/site/mmn-1.webp", alt: "Dashboard do BackOffice MMN" },
        { src: "img/site/mmn-2.webp", alt: "Tela de login do MMN" },
        { src: "img/site/mmn-3.webp", alt: "Administração do MMN" }
      ]
    }
  };

  const modal = doc.getElementById("projectModal");
  const modalImage = doc.getElementById("modalImage");
  const modalThumbs = doc.getElementById("modalThumbs");
  const modalTitle = doc.getElementById("modalTitle");
  const modalKicker = doc.getElementById("modalKicker");
  const modalDesc = doc.getElementById("modalDesc");
  const modalTags = doc.getElementById("modalTags");
  const modalClose = doc.getElementById("modalClose");
  const galleryPrev = doc.getElementById("galleryPrev");
  const galleryNext = doc.getElementById("galleryNext");
  const galleryCount = doc.getElementById("galleryCount");

  let activeProject = null;
  let activeIndex = 0;

  function renderGallery(index) {
    if (!activeProject) return;
    const images = activeProject.images;
    const total = images.length;
    activeIndex = (index + total) % total;

    const image = images[activeIndex];
    if (modalImage) {
      modalImage.src = image.src;
      modalImage.alt = image.alt;
    }
    if (galleryCount) galleryCount.textContent = activeIndex + 1 + " / " + total;
    if (modalThumbs) {
      Array.from(modalThumbs.children).forEach(function (thumb, thumbIndex) {
        thumb.classList.toggle("active", thumbIndex === activeIndex);
        thumb.setAttribute("aria-current", thumbIndex === activeIndex ? "true" : "false");
      });
    }
  }

  function openProject(key) {
    const project = projects[key];
    if (!project || !modal) return;

    activeProject = project;
    if (modalTitle) modalTitle.textContent = project.title;
    if (modalKicker) modalKicker.textContent = project.kicker;
    if (modalDesc) modalDesc.textContent = project.description;

    if (modalTags) {
      modalTags.textContent = "";
      project.tags.forEach(function (tag) {
        const li = doc.createElement("li");
        li.textContent = tag;
        modalTags.appendChild(li);
      });
    }

    if (modalThumbs) {
      modalThumbs.textContent = "";
      project.images.forEach(function (image, imageIndex) {
        const thumb = doc.createElement("button");
        thumb.type = "button";
        thumb.className = "modal-thumb";
        thumb.setAttribute("aria-label", "Ver imagem " + (imageIndex + 1) + ": " + image.alt);
        const thumbImage = doc.createElement("img");
        thumbImage.src = image.src;
        thumbImage.alt = "";
        thumbImage.loading = "lazy";
        thumb.appendChild(thumbImage);
        thumb.addEventListener("click", function () { renderGallery(imageIndex); });
        modalThumbs.appendChild(thumb);
      });
    }

    renderGallery(0);

    const nav = Array.from(doc.querySelectorAll(".gallery-nav"));
    const multiple = project.images.length > 1;
    nav.forEach(function (button) { button.hidden = !multiple; });
    if (galleryCount) galleryCount.hidden = !multiple;

    if (typeof modal.showModal === "function") modal.showModal();
    else modal.setAttribute("open", "");

    body.style.overflow = "hidden";
  }

  function closeProject() {
    if (!modal) return;
    if (typeof modal.close === "function") modal.close();
    else modal.removeAttribute("open");
  }

  Array.from(doc.querySelectorAll("[data-project]")).forEach(function (card) {
    card.addEventListener("click", function () { openProject(card.dataset.project); });
  });

  if (modalClose) modalClose.addEventListener("click", closeProject);
  if (galleryPrev) galleryPrev.addEventListener("click", function () { renderGallery(activeIndex - 1); });
  if (galleryNext) galleryNext.addEventListener("click", function () { renderGallery(activeIndex + 1); });

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target === modal) closeProject();
    });
    modal.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") renderGallery(activeIndex - 1);
      if (event.key === "ArrowRight") renderGallery(activeIndex + 1);
    });
    modal.addEventListener("close", function () {
      body.style.overflow = "";
      activeProject = null;
    });
  }

  /* ---------- initial state ---------- */
  updateActiveSection();
  onScroll();
})();
