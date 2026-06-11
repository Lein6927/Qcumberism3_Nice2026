let allProducts = {};

// 讀取 JSON 資料
async function loadProducts() {
  try {
    // 請確保 products.json 與 index.html 在同一個資料夾
    const response = await fetch("products.json");
    allProducts = await response.json();
    renderProducts("all"); // 預設顯示全部商品
  } catch (error) {
    console.error("商品資料載入失敗:", error);
  }
}

// 渲染商品 HTML 到網格中
function renderProducts(memberId) {
  const grid = document.querySelector(".product-grid");
  grid.innerHTML = ""; // 先清空舊商品

  let displayList = [];

  if (memberId === "all") {
    // 合併所有成員的商品陣列
    Object.values(allProducts).forEach((list) => {
      displayList = displayList.concat(list);
    });
  } else {
    displayList = allProducts[memberId] || [];
  }

  // 動態產生商品卡片 HTML
  displayList.forEach((item) => {
    const card = `
                    <div class="product-card">
                        <div class="product-image-wrapper">
                            <img src="${item.img}" alt="${item.name}" loading="lazy">
                        </div>
                        <div class="product-info">
                            <h4>${item.name}</h4>
                            <p>$ ${item.price}</p>
                        </div>
                    </div>
                `;
    grid.innerHTML += card;
  });
}

// 切換成員點擊事件
function switchMember(memberId) {
  const items = document.querySelectorAll(".avatar-item");
  const clickedItem = window.event.currentTarget;

  if (clickedItem.classList.contains("active")) {
    // 如果點擊同一個人，取消選取，顯示全部
    items.forEach((i) => i.classList.remove("active"));
    renderProducts("all");
  } else {
    // 切換到該成員
    items.forEach((i) => i.classList.remove("active"));
    clickedItem.classList.add("active");
    renderProducts(memberId);
  }
}

// 網頁初始化執行
loadProducts();
