let PRODUCTS = [];
let CART = JSON.parse(localStorage.getItem('hudaCart') || '{}');

const productsGrid = document.getElementById('productsGrid');
const searchInput = document.getElementById('searchInput');
const openCartBtn = document.getElementById('openCartBtn');
const cartPanel = document.getElementById('cartPanel');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const categoryBtnsEl = document.getElementById('categoryBtns');

const SHEETY_PRODUCTS = "https://api.sheety.co/41ee9b530e753daca90243067e66b23e/اصناف الهدى/sheet2";

function saveCart() {
    localStorage.setItem('hudaCart', JSON.stringify(CART));
    renderCart();
}

function addToCart(id, qty=1){
    const p = PRODUCTS.find(x=>x.id==id);
    if(!p) return;
    if(!CART[id]) CART[id] = {...p, qty:0};
    CART[id].qty += qty;
    saveCart();
}

function renderCart() {
    const items = Object.values(CART);
    if(!items.length){
        cartItemsEl.innerHTML="<p>السلة فارغة</p>";
        cartTotalEl.textContent=0;
        document.getElementById('cartCount').textContent=0;
        return;
    }
    cartItemsEl.innerHTML = items.map(it=>`
        <div class="cart-item" data-id="${it.id}">
            <div>${it.name}</div>
            <input type="number" min="1" value="${it.qty}" class="cart-qty">
            <div>${(it.price*it.qty).toFixed(2)} ج.م</div>
            <button class="btn outline btn-remove">حذف</button>
        </div>
    `).join('');

    document.querySelectorAll('.cart-qty').forEach(input=>{
        input.addEventListener('change', e=>{
            const id=e.target.closest('.cart-item').dataset.id;
            CART[id].qty = Math.max(1, Number(e.target.value));
            saveCart();
        });
    });

    document.querySelectorAll('.btn-remove').forEach(btn=>{
        btn.addEventListener('click', e=>{
            const id=e.target.closest('.cart-item').dataset.id;
            delete CART[id];
            saveCart();
        });
    });

    cartTotalEl.textContent = items.reduce((s,i)=>s+i.price*i.qty,0).toFixed(2);
    document.getElementById('cartCount').textContent = items.reduce((s,i)=>s+i.qty,0);
}

function renderProductsInContainer(container, list){
    container.innerHTML = list.map(p=>`
        <div class="card">
            <img src="${p.img}" alt="${p.name}">
            <h4>${p.name}</h4>
            <p>فئة: ${p.category}</p>
            <p>الشركة: ${p.manufacturer}</p>
            <div class="price">${p.price.toFixed(2)} ج.م</div>
            <div class="card-actions">
                <button class="btn primary" onclick="addToCart(${p.id})">أضف للسلة</button>
            </div>
        </div>
    `).join('');
    container.style.display='grid';
    container.style.gridTemplateColumns='repeat(auto-fill,minmax(220px,1fr))';
    container.style.gap='20px';
}

function renderCategoryButtons(){
    const categories = ["الكل", ...new Set(PRODUCTS.map(p=>p.category))];
    categoryBtnsEl.innerHTML = categories.map(cat=>`
        <div class="category-container">
            <button class="btn outline category-btn" data-cat="${cat}">${cat}</button>
            <div class="category-products" style="display:none;"></div>
        </div>
    `).join('');

    document.querySelectorAll('.category-btn').forEach(btn=>{
        btn.addEventListener('click', ()=>{
            const container = btn.parentElement;
            const prodDiv = container.querySelector('.category-products');
            const cat = btn.dataset.cat;

            document.querySelectorAll('.category-products').forEach(d=>{
                if(d !== prodDiv) d.style.display='none';
            });

            if(prodDiv.style.display==='none'){
                let list = (cat==="الكل") ? PRODUCTS : PRODUCTS.filter(p=>p.category===cat);
                renderProductsInContainer(prodDiv, list);
            } else {
                prodDiv.style.display='none';
            }
        });
    });
}

function filterCurrentCategory(searchValue){
    const openContainer = Array.from(document.querySelectorAll('.category-products')).find(d=>d.style.display==='grid');
    if(!openContainer) return;

    const category = openContainer.previousElementSibling.dataset.cat;
    let list = (category==="الكل") ? PRODUCTS : PRODUCTS.filter(p=>p.category===category);
    list = list.filter(p=>p.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchValue.toLowerCase()));
    renderProductsInContainer(openContainer, list);
}

searchInput.addEventListener("input", e=>{
    filterCurrentCategory(e.target.value);
});

openCartBtn.addEventListener('click', ()=>cartPanel.classList.toggle('open'));

document.getElementById("checkoutBtn").addEventListener("click", ()=>{
    if(Object.values(CART).length===0){ alert("السلة فارغة!"); return; }
    window.location.href="checkout.html";
});

async function loadProducts(){
    try {
        const res = await fetch(SHEETY_PRODUCTS);
        const data = await res.json();
        const sheetData = data.sheet2||[];
        PRODUCTS = sheetData.map((item,index)=>({
            id: item["رقم الصنف"] || index+1,
            name: item["إسم الصنف"] || "غير معروف",
            category: item["فئه الصنف"] || "",
            manufacturer: item["الشركه المنتجه"] || "",
            price: parseFloat(item["سعر البيع"]||0),
            img: item.image || "https://via.placeholder.com/300x200?text=Product"
        }));
        renderCategoryButtons();
    } catch(err){
        console.error(err);
        productsGrid.innerHTML="<p>فشل تحميل المنتجات.</p>";
    }
}

window.addEventListener('DOMContentLoaded', ()=>{
    loadProducts();
    renderCart();

    const logoutBtn = document.getElementById("logoutBtn");
    logoutBtn.addEventListener("click", ()=>{
        localStorage.removeItem("currentUser");
        location.reload();
    });
});
