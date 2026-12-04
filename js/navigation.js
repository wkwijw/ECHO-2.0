
function initializeNavigation() {
  const navButtons = document.querySelectorAll(".nav-link");
  const pages = document.querySelectorAll(".page");

  const sidebar = document.getElementById("sidebar");
  const pageName = document.getElementById("pageName");
  const menuToggle = document.getElementById("menuToggle");

  function navigate(pageId) {
    const target = document.getElementById(pageId);

    if (!target || !target.classList.contains("page")) {
      return false;
    }

    pages.forEach(page => {
      page.classList.remove("active");
    });

    target.classList.add("active");

    navButtons.forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.page === pageId
      );
    });

    const activeButton = [...navButtons].find(
      button => button.dataset.page === pageId
    );

    pageName.textContent = activeButton
      ? activeButton.querySelector("span").textContent
      : "Dashboard";

    sidebar.classList.remove("open");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    window.dispatchEvent(
      new CustomEvent("echo:pagechange", {
        detail: { page: pageId }
      })
    );

    return true;
  }

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.page);
    });
  });

  document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", () => {
      navigate(button.dataset.goto);
    });
  });

  menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", event => {
    if (
      window.innerWidth <= 760 &&
      sidebar.classList.contains("open") &&
      !sidebar.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      sidebar.classList.remove("open");
    }
  });

  return { navigate };
}

export { initializeNavigation };
