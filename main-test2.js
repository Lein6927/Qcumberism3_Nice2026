// 對應 page2.html 的 main-test2.js，實現根據成員篩選商品的功能
// 1. 全域變數存放「原始陣列資料」
let allProducts = [];

// 2. 讀取 JSON 資料
async function loadProducts() {
  try {
    const response = await fetch("products.json");
    allProducts = await response.json(); // 這時候 allProducts 是一個大陣列

    console.log("JSON 資料載入成功，共讀取到幾件商品:", allProducts.length);

    // 初始狀態：顯示全部商品
    renderProducts("all");
  } catch (error) {
    console.error("商品資料載入失敗:", error);
  }
}

// 3. 根據 author 篩選並渲染商品
function renderProducts(authorId) {
  const grid = document.querySelector(".product-grid");
  grid.innerHTML = ""; // 清空舊畫面，防止重複顯示

  let displayList = [];

  if (authorId === "all") {
    // 如果是 all，代表不要篩選，直接顯示全部
    displayList = allProducts;
  } else {
    // 【核心修改】使用 filter 語法，只留下商品 author 等於我們傳進來 authorId 的商品
    displayList = allProducts.filter((item) => item.author === authorId);
  }

  console.log(`正在渲染【${authorId}】的商品，共 ${displayList.length} 件`);

  // 如果該成員目前沒有商品
  if (displayList.length === 0) {
    grid.innerHTML = '<p class="no-product">該創作者目前暫無周邊商品</p>';
    return;
  }

  // 動態產生商品卡片 HTML（注意：這裡的變數名稱要對應你的 JSON 欄位，如 item.image 和 item.title）
  displayList.forEach((item) => {
    const card = `
            <div class="product-card">
                <div class="product-image-wrapper">
                    <img src="${item.image}" alt="${item.title}" loading="lazy">
                </div>
                <div class="product-info">
                    <h4>${item.title}</h4>
                    <p>$ ${item.price}</p>
                </div>
            </div>
        `;
    grid.innerHTML += card;
  });
}

// 4. 切換成員點擊事件 (維持不變，僅調整變數名稱識別)
function switchMember(authorId) {
  const items = document.querySelectorAll(".avatar-item");
  const clickedItem = window.event.currentTarget || event.currentTarget;

  if (clickedItem.classList.contains("active")) {
    // 如果重複點擊同一個人 -> 取消選取，回到顯示全部
    clickedItem.classList.remove("active");
    renderProducts("all");
  } else {
    // 點擊其他人 -> 清除所有人 active，並幫自己加上，然後進行篩選
    items.forEach((i) => i.classList.remove("active"));
    clickedItem.classList.add("active");
    renderProducts(authorId);
  }
}

// 5. 網頁初始化啟動
loadProducts();
