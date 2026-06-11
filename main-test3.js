//20260604 更新可以讀取雲端商品圖片連結
//對應page2.html的版本，這裡是測試版，還沒優化圖片顯示方式，先確保能讀取雲端圖片連結就好

// 1. 全域變數存放「原始陣列資料」
let allProducts = [];

// ==========================================
// 💡 自動適應多種 Google 雲端網址的轉換器
// ==========================================
function formatImageUrl(url) {
  if (!url) return "";

  if (url.includes("drive.google.com")) {
    let fileId = "";

    // 格式 A：標準的 /file/d/【ID】/view
    if (url.includes("/file/d/")) {
      const match = url.match(/\/d\/([^/]+)/);
      if (match) fileId = match[1];
    }
    // 格式 B：另一種常見的 id=【ID】
    else if (url.includes("id=")) {
      const match = url.match(/id=([^&]+)/);
      if (match) fileId = match[1];
    }

    if (fileId) {
      // 這是目前最通用的直連格式
      return `https://drive.google.com/uc?export=view&id=${fileId}`;
    }
  }
  return url;
}

// 2. 讀取 JSON 資料
async function loadProducts() {
  try {
    const response = await fetch("products.json");
    allProducts = await response.json();
    console.log("JSON 載入成功");
    renderProducts("all");
  } catch (error) {
    console.error("商品資料載入失敗:", error);
  }
}

// 3. 根據 author 篩選並渲染商品
function renderProducts(authorId) {
  const grid = document.querySelector(".product-grid");
  grid.innerHTML = "";

  let displayList =
    authorId === "all"
      ? allProducts
      : allProducts.filter((item) => item.author === authorId);

  if (displayList.length === 0) {
    grid.innerHTML = '<p class="no-product">該創作者目前暫無周邊商品</p>';
    return;
  }

  displayList.forEach((item) => {
    const isDriveUrl = item.image && item.image.includes("drive.google.com");
    let imageHtml = "";

    if (isDriveUrl) {
      // 💡 如果是雲端硬碟，自動切換成你當初測試成功的 iframe 路線
      // 我們要把網址末端的 /view 或 ?usp=sharing 變成 /preview，這樣內嵌才會漂亮
      let previewUrl = item.image;
      if (previewUrl.includes("/view")) {
        previewUrl = previewUrl.replace("/view", "/preview");
      } else if (!previewUrl.includes("/preview")) {
        // 如果沒有 /view 也沒有 /preview，幫它補上
        const match = previewUrl.match(/\/d\/([^/]+)/);
        if (match && match[1]) {
          previewUrl = `https://drive.google.com/file/d/${match[1]}/preview`;
        }
      }
      imageHtml = `<iframe src="${previewUrl}" style="width:100%; height:100%; border:none;" scrolling="no"></iframe>`;
    } else if (item.image) {
      // 💡 如果是本地圖片，正常使用 img
      imageHtml = `<img src="${item.image}" alt="${item.title}" loading="lazy">`;
    } else {
      imageHtml = `<div class="no-image">暫無圖片</div>`;
    }

    const card = `
        <div class="product-card">
            <div class="product-image-wrapper">
                ${imageHtml}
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

function switchMember(authorId) {
  const items = document.querySelectorAll(".avatar-item");
  const clickedItem = window.event.currentTarget || event.currentTarget;

  if (clickedItem.classList.contains("active")) {
    clickedItem.classList.remove("active");
    renderProducts("all");
  } else {
    items.forEach((i) => i.classList.remove("active"));
    clickedItem.classList.add("active");
    renderProducts(authorId);
  }
}

loadProducts();
