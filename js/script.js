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

// Product Line 슬라이드
const productLineSwiper = new Swiper(".product-line-list", {
  slidesPerView: 1,
  loop: true,
  speed: 300,
  effect: "fade",
  fadeEffect: { crossFade: true },
  navigation: {
    prevEl: ".product-line-prev",
    nextEl: ".product-line-next",
  },
  pagination: {
    el: ".product-line-pagination",
    clickable: true,
  },
});

// 반응형 메뉴
const menuToggle = document.querySelector(".menu-toggle");
const menuDialog = document.querySelector(".menu-dialog");
const responsiveMenu = window.matchMedia("(max-width: 64rem)");

function closeMenu() {
  if (menuDialog?.open) menuDialog.close();
}

if (menuToggle && menuDialog) {
  menuToggle.addEventListener("click", () => {
    if (!responsiveMenu.matches || menuDialog.open) return;
    menuDialog.showModal();
    menuToggle.setAttribute("aria-expanded", "true");
    menuDialog.querySelector(".menu-close")?.focus({ preventScroll: true });
  });

  menuDialog.addEventListener("close", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    if (responsiveMenu.matches) menuToggle.focus({ preventScroll: true });
  });

  menuDialog.addEventListener("click", (e) => {
    if (e.target !== menuDialog) return;
    const rect = menuDialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    ) {
      closeMenu();
    }
  });

  responsiveMenu.addEventListener("change", (e) => {
    if (!e.matches) closeMenu();
  });
}

// PC 서브메뉴
const desktopItems = document.querySelectorAll(".desktop-nav .has-submenu");

desktopItems.forEach((item) => {
  const trigger = item.querySelector(":scope > a");
  const submenu = item.querySelector(":scope > .sub-menu");
  if (!trigger || !submenu) return;

  function updateExpanded() {
    trigger.setAttribute(
      "aria-expanded",
      String(!submenu.hidden && item.matches(":hover, :focus-within")),
    );
  }

  trigger.setAttribute("aria-expanded", "false");

  item.addEventListener("pointerenter", () => {
    submenu.hidden = false;
    updateExpanded();
  });

  item.addEventListener("pointerleave", () => {
    submenu.hidden = false;
    requestAnimationFrame(updateExpanded);
  });

  item.addEventListener("focusin", (e) => {
    if (e.target === trigger) submenu.hidden = false;
    updateExpanded();
  });

  item.addEventListener("focusout", () => {
    requestAnimationFrame(updateExpanded);
  });

  item.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      trigger.focus({ preventScroll: true });
      submenu.hidden = true;
      updateExpanded();
    } else if (e.key === "ArrowDown" && e.target === trigger) {
      e.preventDefault();
      submenu.hidden = false;
      submenu.querySelector("a")?.focus();
      updateExpanded();
    }
  });
});

// 장바구니
const cartCount = document.querySelector(".gnb-list .cart span");
const cartToggle = document.querySelector(".gnb-list .cart a");
const cartDialog = document.querySelector(".cart-dialog");
const cartList = document.querySelector(".cart-items");
const cartEmpty = document.querySelector(".cart-empty");
const cartTotal = document.querySelector(".cart-total strong");
const cartTemplate = document.querySelector("#cart-item-template");
const cartItems = [];

function renderCart() {
  cartList.replaceChildren();
  cartCount.textContent = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  cartEmpty.hidden = cartItems.length > 0;

  const total = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  cartTotal.textContent = `${total.toLocaleString("ko-KR")}원`;

  cartItems.forEach((item, index) => {
    const row = cartTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.index = index;
    row.querySelector("img").src = item.image;
    row.querySelector("h3").textContent = item.name;
    row.querySelector(".cart-price").textContent =
      `${item.price.toLocaleString("ko-KR")}원`;
    row.querySelector(".cart-quantity span").textContent = item.quantity;
    row.querySelector('[data-action="minus"]').disabled = item.quantity === 1;
    cartList.append(row);
  });
}

// 상품 담기 (이벤트 위임)
document.addEventListener("click", (e) => {
  const button = e.target.closest(
    ".promtion-list > ul > li > a:last-child, .product-list .cart",
  );
  if (!button) return;
  e.preventDefault();

  const card = button.closest("li");
  const name = card.querySelector("h3").textContent.trim();
  const image = card.querySelector(".img-box img").getAttribute("src");
  const price = Number(
    card
      .querySelector(".price-wrap strong:nth-child(2)")
      .textContent.replaceAll(",", ""),
  );
  const volume = card.querySelector(".text-box p").textContent.trim();
  const id = `${name}-${volume}`;
  const existing = cartItems.find((item) => item.id === id);

  if (existing) existing.quantity += 1;
  else cartItems.push({ id, name, image, price, quantity: 1 });

  renderCart();
});

// 열기
cartToggle.addEventListener("click", (e) => {
  e.preventDefault();
  cartDialog.showModal();
});

// 수량 변경 및 삭제
cartList.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const index = Number(button.closest(".cart-item").dataset.index);
  const item = cartItems[index];

  switch (button.dataset.action) {
    case "plus":
      item.quantity += 1;
      break;
    case "minus":
      item.quantity = Math.max(1, item.quantity - 1);
      break;
    case "remove":
      cartItems.splice(index, 1);
      break;
  }
  renderCart();
});

renderCart();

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

// 프로모션 상품 데이터
const promotionProducts = [
  {
    image: "event-good-blue010.jpg",
    name: "히알루로닉 수분 시트 마스크 데일리 픽",
    volume: "350ml / 30ea",
    discount: 30,
    price: 19600,
    originalPrice: 28000,
    categories: ["event", "new", "mask"],
  },
  {
    image: "event-good-blue02.jpg",
    name: "히알루로닉 붐 크림 워터 튜브",
    volume: "75ml",
    discount: 30,
    price: 24500,
    originalPrice: 35000,
    categories: ["event", "new"],
  },
  {
    image: "event-good-blue03.jpg",
    name: "수분초 히알루론 패드 하이드레이팅 터치",
    volume: "220ml / 80pads",
    discount: 25,
    price: 18000,
    originalPrice: 24000,
    categories: ["event"],
  },
  {
    image: "event-good-blue04.jpg",
    name: "약산성 시트 마스크 아쿠아 핏",
    volume: "30ml / 1ea",
    discount: 30,
    price: 2800,
    originalPrice: 4000,
    categories: ["event", "mask"],
  },
  {
    image: "event-good-blue05.jpg",
    name: "콜라겐 겔 마스크 수분초 젤리",
    volume: "35g / 1ea",
    discount: 30,
    price: 3500,
    originalPrice: 5000,
    categories: ["event", "mask"],
  },
  {
    image: "event-good-blue01.jpg",
    name: "히알루로닉 붐 세럼 워터 드롭",
    volume: "50ml",
    discount: 30,
    price: 22400,
    originalPrice: 32000,
    categories: ["new"],
  },
  {
    image: "event-good-orang40.jpg",
    name: "글루타치온 비타 시트 마스크 데일리 픽",
    volume: "350ml / 30ea",
    discount: 30,
    price: 19600,
    originalPrice: 28000,
    categories: ["new"],
  },
  {
    image: "imageye___-_imgi_56_5af14bd6f714c62c486c47dd3f66dc07.jpg",
    name: "어성초 진정 시트 마스크 데일리 픽",
    volume: "350ml / 30ea",
    discount: 30,
    price: 19600,
    originalPrice: 28000,
    categories: ["new"],
  },
  {
    image: "imageye___-_imgi_52_7e11aaa2f5b5bfb481681f53c58fc79a.jpg",
    name: "껌딱지 시트 마스크 어성초 스티커",
    volume: "27ml / 1ea",
    discount: 30,
    price: 2800,
    originalPrice: 4000,
    categories: ["mask"],
  },
  {
    image: "imageye___-_imgi_54_1234591900085074aedaae433050d1bc.jpg",
    name: "약산성 시트 마스크 어성초 핏",
    volume: "30ml / 1ea",
    discount: 30,
    price: 2800,
    originalPrice: 4000,
    categories: ["mask"],
  },
  {
    image: "product-g-01.jpg",
    name: "글루타치온좀 잡티 크림 비타 튜브",
    volume: "75ml",
    discount: 20,
    price: 28000,
    originalPrice: 35000,
    categories: ["recommend"],
  },
  {
    image: "product-g-02.jpg",
    name: "글루타치온좀 잡티 세럼 비타 드롭",
    volume: "50ml",
    discount: 20,
    price: 25600,
    originalPrice: 32000,
    categories: ["recommend"],
  },
  {
    image: "product-g-03.jpg",
    name: "글루타치온좀 잡티 패드 비타 터치",
    volume: "250ml / 70pads",
    discount: 25,
    price: 18000,
    originalPrice: 24000,
    categories: ["recommend"],
  },
  {
    image: "imageye___-_imgi_48_ce20251cb5ae3df34d946a65cde237d1.jpg",
    name: "어성초 테카 캡슐 세럼 카밍 드롭",
    volume: "50ml",
    discount: 20,
    price: 25600,
    originalPrice: 32000,
    categories: ["recommend"],
  },
  {
    image: "imageye___-_imgi_69_37800ae15045ba2a4b4503e4ef423992.jpg",
    name: "부활초 크림 뉴트리션 튜브",
    volume: "75ml",
    discount: 20,
    price: 28000,
    originalPrice: 35000,
    categories: ["recommend"],
  },
];

const promotionTabs = document.querySelectorAll(".promotion-tabmenu-list li");
const promotionList = document.querySelector(".promtion-list > ul");

// 선택한 상품 출력
function renderPromotion(category) {
  const filteredProducts = promotionProducts.filter((product) =>
    product.categories.includes(category),
  );

  promotionList.innerHTML = filteredProducts
    .map(
      (product) => `
    <li>
      <a href="#">
        <div class="img-box">
          <img src="./images/${product.image}" alt="" />
        </div>
        <div class="text-box">
          <h3>${product.name}</h3>
          <p>${product.volume}</p>
          <div class="price-wrap">
            <strong>${product.discount}%</strong>
            <strong>${product.price.toLocaleString("ko-KR")}</strong>
            <span>${product.originalPrice.toLocaleString("ko-KR")}</span>
          </div>
        </div>
      </a>
      <a href="#">장바구니에 담기</a>
    </li>
  `,
    )
    .join("");

  promotionList.scrollLeft = 0;
}

// 프로모션 탭메뉴
function selectPromotion(category) {
  const tab = [...promotionTabs].find(
    (item) => item.dataset.category === category,
  );
  if (!tab) return;

  promotionTabs.forEach((item) => {
    item.classList.toggle("active", item === tab);
  });

  renderPromotion(category);
}

promotionTabs.forEach((tab) => {
  tab.addEventListener("click", (e) => {
    e.preventDefault();
    selectPromotion(tab.dataset.category);
  });
});

selectPromotion("event");

// 메뉴 이동
document.addEventListener("click", (e) => {
  const link = e.target.closest(".desktop-nav a, .menu-dialog a");
  if (!link) return;

  const href = link.getAttribute("href");
  if (!href?.startsWith("#")) return;
  e.preventDefault();

  if (link.classList.contains("menu-logo")) {
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (href === "#") return;

  const target = document.getElementById(href.slice(1));
  if (!target) return;

  if (link.dataset.promotion) {
    selectPromotion(link.dataset.promotion);
  }

  if (link.hasAttribute("data-product-line")) {
    const index = Number(link.dataset.productLine);
    if (Number.isInteger(index) && index >= 0) {
      productLineSwiper.slideToLoop(index);
    }
  }

  closeMenu();

  const item = link.closest(".has-submenu");
  if (item) {
    const submenu = item.querySelector(":scope > .sub-menu");
    const trigger = item.querySelector(":scope > a");
    link.blur();
    if (submenu) submenu.hidden = true;
    trigger?.setAttribute("aria-expanded", "false");
  }

  requestAnimationFrame(() => {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});
