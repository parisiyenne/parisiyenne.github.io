(() => {
  "use strict";

  const gamesLink = document.querySelector('a[href="#games"]');
  const gamesSection = document.querySelector("#games");
  const menuToggle = document.querySelector("#menu-toggle");
  const siteNav = document.querySelector("#site-nav");

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  if (gamesLink && gamesSection) {
    gamesLink.addEventListener("click", () => {
      gamesSection.setAttribute("data-visited", "true");
    });
  }
})();
