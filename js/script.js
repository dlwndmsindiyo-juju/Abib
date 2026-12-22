// 메인 슬라이드
const heroSwiper = new Swiper(".main-slider", {
  loop: true,
  speed: 500,
  autoplay: {
    delay: 4000,
    disableOnInteraction: false,
    pauseOnMouseEnter: true,
  },
  pagination: {
    el: ".main-slider .swiper-pagination",
    clickable: true,
  },
  keyboard: { enabled: true },
});

// 언어 선택
const langMenu = document.querySelector(".lang-menu");
const langToggle = document.querySelector(".lang-toggle");

function setLangOpen(isOpen) {
  langMenu.classList.toggle("is-open", isOpen);
  langToggle.setAttribute("aria-expanded", isOpen);
}

setLangOpen(false);

langToggle.addEventListener("click", () => {
  setLangOpen(!langMenu.classList.contains("is-open"));
});

document.addEventListener("click", (e) => {
  if (!langMenu.contains(e.target)) setLangOpen(false);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && langMenu.classList.contains("is-open")) {
    setLangOpen(false);
    langToggle.focus();
  }
});

// 장바구니 수량
const cartCount = document.querySelector(".gnb-list .cart span");
const cartButtons = document.querySelectorAll(
  ".promtion-list li > a:last-child, .product-list .cart",
);

let count = 0;

cartButtons.forEach((button) => {
  button.addEventListener("click", (e) => {
    e.preventDefault();
    count += 1;
    cartCount.textContent = count;
  });
});

// 가로 스크롤 드래그
const scrollLists = document.querySelectorAll(
  ".category-list, .promotion-tabmenu-list, .promtion-list > ul",
);

scrollLists.forEach((list) => {
  let isDown = false;
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  list.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    if (list.scrollWidth <= list.clientWidth) return;

    isDown = true;
    isDragging = false;
    startX = e.clientX;
    scrollLeft = list.scrollLeft;
  });

  list.addEventListener("pointermove", (e) => {
    if (!isDown) return;

    const distance = e.clientX - startX;
    if (Math.abs(distance) > 5) {
      isDragging = true;
      list.setPointerCapture(e.pointerId);
    }

    if (isDragging) {
      list.scrollLeft = scrollLeft - distance;
    }
  });

  list.addEventListener("pointerup", () => {
    isDown = false;
  });

  list.addEventListener("pointercancel", () => {
    isDown = false;
  });

  list.addEventListener("pointerleave", () => {
    isDown = false;
  });

  list.addEventListener("dragstart", (e) => {
    e.preventDefault();
  });

  list.addEventListener(
    "click",
    (e) => {
      if (isDragging) {
        e.preventDefault();
        e.stopPropagation();
        isDragging = false;
      }
    },
    true,
  );
});

// 프로모션 탭메뉴
const promotionTabs = document.querySelectorAll(".promotion-tabmenu-list li");

promotionTabs.forEach((tab) => {
  tab.addEventListener("click", (e) => {
    e.preventDefault();
    promotionTabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
  });
});
