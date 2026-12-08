document.querySelectorAll("[data-carousel]").forEach((carousel) => {
  const images = carousel.querySelectorAll(".carousel-image");
  const previous = carousel.querySelector(".prev");
  const next = carousel.querySelector(".next");
  const counter = carousel.querySelector(".current-slide");

  if (!images.length) return;

  let currentIndex = 0;

  function showImage(index) {
    currentIndex = (index + images.length) % images.length;

    images.forEach((image, i) => {
      image.classList.toggle("active", i === currentIndex);
    });

    if (counter) {
      counter.textContent = currentIndex + 1;
    }
  }

  previous?.addEventListener("click", () => {
    showImage(currentIndex - 1);
  });

  next?.addEventListener("click", () => {
    showImage(currentIndex + 1);
  });
});
