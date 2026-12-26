if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    });
  });
  document.querySelectorAll("main section").forEach((section) => {
    section.classList.add("reveal", "waiting");
    observer.observe(section);
  });
}
