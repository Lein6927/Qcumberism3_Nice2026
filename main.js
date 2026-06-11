//抓取json檔資料
//對應page2.html
let allProducts = {};

// ==========================================
// 2. 資料處理區 (Data / API Fetch)
// 讀取 JSON 資料
// ==========================================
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
console.log("抓取商品資料:", allProducts);

// 新增一個專門轉換 Google 雲端硬碟網址的輔助功能
function formatImageUrl(url) {
  if (!url) return "";

  // 如果是 Google 雲端硬碟的連結
  if (url.includes("drive.google.com")) {
    // 使用正規表示式抓取 /d/ 後面的那串檔案 ID
    const match = url.match(/\/d\/([^/]+)/);
    if (match && match[1]) {
      const fileId = match[1];
      // 回傳最新的 Google 圖片直連格式
      return `https://lh3.googleusercontent.com/d/${fileId}`;
    }
  }
  // 如果是本地路徑 (如 ./images/...) 或是已經轉換過的網址，就原封不動回傳
  return url;
}

// ==========================================
// 原先版本
// 負責處理成員選擇的邏輯，點擊某個成員的頭像時，會根據目前選擇切換顯示對應的商品。
// 底下沒抓到先註解20260519
// function switchMember(memberId) {
//   const items = document.querySelectorAll(".avatar-item");
//   const groups = document.querySelectorAll(".product-group");
//   const clickedItem = window.event.currentTarget;
//   const parentContainer = document.querySelector(".member-products");

//   // 判斷：如果點擊的是已經「啟動」的成員，則切換回「全部顯示」
//   if (clickedItem.classList.contains("active")) {
//     // 1. 移除所有人的 active 狀態
//     items.forEach((item) => item.classList.remove("active"));
//     // 2. 移除所有商品的個別顯示
//     groups.forEach((group) => group.classList.remove("active"));
//     // 3. 讓父容器進入「全部顯示」模式
//     parentContainer.classList.add("show-all");
//   } else {
//     // 否則，執行正常的切換邏輯
//     // 1. 清除所有狀態
//     items.forEach((item) => item.classList.remove("active"));
//     groups.forEach((group) => group.classList.remove("active"));
//     parentContainer.classList.remove("show-all");

//     // 2. 啟動當前點擊的對象
//     clickedItem.classList.add("active");
//     const targetGroup = document.getElementById(memberId);
//     if (targetGroup) {
//       targetGroup.classList.add("active");
//     }
//   }
// }

// 渲染商品 HTML 到網格中

// ==========================================
// 3. 畫面渲染區 (UI Render)
// ==========================================
function renderProducts(memberId) {
  const grid = document.querySelector(".product-grid");
  grid.innerHTML = ""; // 先清空舊商品

  let displayList = [];
  let displayList =
    memberId === "all"
      ? Object.values(allProducts).flat()
      : allProducts[memberId] || [];
  //這裡如果沒有改善就改這裡
  //三元運算法 類似if...else的簡寫
  //? 後面：如果為真（是 all），執行 Object.values(allProducts).flat()
  //: 後面：如果為假（點了特定成員），執行 (allProducts[memberId] || [])
  // 除錯用：看看這次到底要畫幾件商品
  console.log(
    `正在渲染【${memberId}】的商品，共 ${displayList.length} 件:`,
    displayList,
  );

  if (memberId === "all") {
    // 合併所有成員的商品陣列
    Object.values(allProducts).forEach((list) => {
      displayList = displayList.concat(list);
    });
  } else {
    displayList = allProducts[memberId] || [];
  }
  // 如果完全沒有商品，顯示提示字
  if (displayList.length === 0) {
    grid.innerHTML = '<p class="no-product">目前暫無周邊商品</p>';
    return;
  }
  //畫面渲染
  // 動態產生商品卡片 HTML
  displayList.forEach((item) => {
    // 1. 先處理圖片網址轉換
    const finalImageUrl = formatImageUrl(item.image);
    // 2. 建立卡片外框-div
    const card = document.createElement("div");
    card.className = `card ${item.author.toLowerCase()}`;

    //
    let cardContent = `
        <div class="product-card">
            <div class="product-image-wrapper">
    `;

    // 3. 判斷是否有圖片（不論本地或雲端，現在都走 img 標籤）
    if (finalImageUrl) {
      cardContent += `<img src="${finalImageUrl}" alt="${item.title}" loading="lazy" width="100%" />`;
    } else {
      // 防呆：如果完全沒給圖片，放一個預設占位圖或文字
      cardContent += `<div class="no-image">暫無圖片</div>`;
    }

    // 4. 拼接剩餘的商品資訊
    cardContent += `
            </div>
            <div class="product-info">
                <h4>${item.title}</h4>
                <p>$ ${item.price}</p>
                <p class="product-note">${item.note || ""}</p> 
            </div>
        </div>
    `;

    // 5. 把組合好的 HTML 塞進 card 元素
    card.innerHTML = cardContent;
    // 6. *重要* 因為 card 是 DOM 物件，必須用 appendChild 塞進網格中，畫面才不會壞掉
    grid.appendChild(card);

    grid.innerHTML += card;
  });
}
// ==========================================
// 4. 使用者互動事件 (Event Handlers)
// ==========================================
function switchMember(memberId) {
  const items = document.querySelectorAll(".avatar-item");
  const clickedItem = window.event.currentTarget;
  // 除錯用：檢查點擊時傳進來的 ID 是什麼
  console.log("點擊了成員標籤，傳入的 ID 為:", memberId);

  if (clickedItem.classList.contains("active")) {
    items.forEach((i) => i.classList.remove("active"));
    renderProducts("all");
  } else {
    items.forEach((i) => i.classList.remove("active"));
    clickedItem.classList.add("active");
    renderProducts(memberId);
  }
}

// 網頁初始化執行
loadProducts();
