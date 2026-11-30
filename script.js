document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const year = document.getElementById("year");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation: keep the button state and menu state in sync.
  const closeMenu = () => {
    if (!nav || !menuToggle) return;
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.innerHTML = '<i class="bx bx-menu" aria-hidden="true"></i>';
  };

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
      menuToggle.innerHTML = isOpen
        ? '<i class="bx bx-x" aria-hidden="true"></i>'
        : '<i class="bx bx-menu" aria-hidden="true"></i>';
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
  }

  navLinks.forEach(link => link.addEventListener("click", closeMenu));

  // Highlight the section currently occupying the main viewing area.
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Type the rotating role labels. Reduced-motion users receive a static label.
  const roleElement = document.getElementById("typed-role");
  const roles = [
    "Cybersecurity Professional",
    "Ethical Hacking Practitioner",
    "Network Security Specialist",
    "Cybersecurity Tutor"
  ];
  let roleIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const typeRole = () => {
    if (!roleElement || document.hidden) {
      window.setTimeout(typeRole, 500);
      return;
    }

    const currentRole = roles[roleIndex];
    roleElement.textContent = currentRole.substring(0, charIndex);

    if (!deleting && charIndex < currentRole.length) {
      charIndex += 1;
      window.setTimeout(typeRole, 75);
    } else if (deleting && charIndex > 0) {
      charIndex -= 1;
      window.setTimeout(typeRole, 38);
    } else {
      deleting = !deleting;
      if (!deleting) roleIndex = (roleIndex + 1) % roles.length;
      window.setTimeout(typeRole, deleting ? 1500 : 350);
    }
  };

  if (roleElement) {
    if (reduceMotion) {
      roleElement.textContent = roles[0];
    } else {
      typeRole();
    }
  }

  // Resume tabs, including keyboard navigation for accessible tab interaction.
  const tabs = Array.from(document.querySelectorAll(".resume-tab"));
  const panels = Array.from(document.querySelectorAll(".resume-panel"));

  const activateTab = tab => {
    const targetId = tab.dataset.panel;
    if (!targetId) return;

    tabs.forEach(item => {
      const active = item === tab;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });

    panels.forEach(panel => {
      const active = panel.id === targetId;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", event => {
      let nextIndex = index;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;

      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });

  // Reveal content as it enters the viewport; show everything if unsupported/reduced motion.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // The contact form intentionally uses its native POST to the configured Formspree endpoint.
});
