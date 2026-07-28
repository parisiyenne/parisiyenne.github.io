(() => {
  "use strict";

  const gamesLink = document.querySelector('a[href="#games"]');
  const gamesSection = document.querySelector("#games");

  if (gamesLink && gamesSection) {
    gamesLink.addEventListener("click", () => {
      gamesSection.setAttribute("data-visited", "true");
    });
  }
})();
