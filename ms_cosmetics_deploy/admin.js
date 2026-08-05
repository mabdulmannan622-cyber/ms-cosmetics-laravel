// Initialize Icons
lucide.createIcons();

// --- Login Logic ---
function login() {
    const user = document.getElementById('admin-user').value;
    const pass = document.getElementById('admin-pass').value;

    const creds = JSON.parse(localStorage.getItem('adminCredentials')) || { username: 'Admin', password: '12' };

    if (user === creds.username && pass === creds.password) {
        document.getElementById('login-overlay').style.display = "none";
        document.getElementById('admin-wrapper').style.display = "flex";
        loadProducts(); // Load initially
    } else {
        document.getElementById('login-error').style.display = "block";
    }
}

function logout() {
    document.getElementById('admin-wrapper').style.display = "none";
    document.getElementById('login-overlay').style.display = "flex";
    document.getElementById('admin-pass').value = '';
    document.getElementById('login-error').style.display = "none";
}

// Check if user presses Enter
document.getElementById('admin-pass').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') login();
});

// --- View Navigation ---
function showView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));
    
    document.getElementById(viewId).classList.add('active');
    
    const navLink = document.getElementById('nav-' + viewId);
    if(navLink) navLink.classList.add('active');

    if (viewId === 'products-view') loadProducts();
    if (viewId === 'flash-sale-view') loadFlashSaleConfig();
    if (viewId === 'social-view') loadSocialConfig();
}

// --- Rich Text Execution ---
function execCmd(command, value = null) {
    // If working with fonts, ensure selection is active otherwise it may fail silently
    document.execCommand('styleWithCSS', false, true); // force inline styles which works infinitely better
    document.execCommand(command, false, value);
    document.getElementById('prod-desc').focus();
}

// --- Dynamic Attributes Setup ---
let selectedColors = [];
function addColor(colorHex) {
    if (!selectedColors.includes(colorHex)) {
        selectedColors.push(colorHex);
        renderColors();
    }
}

function removeColor(idx) {
    selectedColors.splice(idx, 1);
    renderColors();
}

function renderColors() {
    const list = document.getElementById('color-list');
    list.innerHTML = '';
    selectedColors.forEach((color, i) => {
        const dot = document.createElement('div');
        dot.style.width = '30px';
        dot.style.height = '30px';
        dot.style.borderRadius = '50%';
        dot.style.backgroundColor = color;
        dot.style.cursor = 'pointer';
        dot.style.border = '2px solid #ccc';
        dot.title = 'Click to remove';
        dot.onclick = () => removeColor(i);
        list.appendChild(dot);
    });
}

// --- Mock Image Upload Preview ---
let uploadedImages = [];
document.getElementById('prod-images').addEventListener('change', function(e) {
    const files = Array.from(e.target.files);
    const container = document.getElementById('image-preview-container');
    
    files.forEach(file => {
        // Just mocking with a fake src since we can't upload to a real server locally without setup
        // We will read as dataURL for local preview
        const reader = new FileReader();
        reader.onload = (event) => {
            uploadedImages.push(event.target.result);
            renderImages();
        };
        reader.readAsDataURL(file);
    });
});

function renderImages() {
    const container = document.getElementById('image-preview-container');
    container.innerHTML = '';
    uploadedImages.forEach((src, idx) => {
        const img = document.createElement('img');
        img.src = src;
        img.style.width = '80px';
        img.style.height = '80px';
        img.style.objectFit = 'cover';
        img.style.borderRadius = '8px';
        img.style.border = '1px solid #ccc';
        img.onclick = () => {
            uploadedImages.splice(idx, 1);
            renderImages();
        }
        img.title = "Click to remove";
        img.style.cursor = "pointer";
        container.appendChild(img);
    });
}

// --- Product Management (Local Storage) ---
// Dummy initial data if none exists
if (!localStorage.getItem('adminProducts')) {
    localStorage.setItem('adminProducts', JSON.stringify([
        { id: 1, title: 'Summer Floral Dress', price: 2100, category: 'Women', image: 'assets/coral_dress.png' },
        { id: 2, title: 'Men Premium Polo', price: 1800, category: 'Men', image: 'assets/mens_shirt.png' },
        { id: 3, title: 'Advanced Repair Cream', price: 850, category: 'Cosmetics', image: 'assets/cosmetics_jar.png' }
    ]));
}

function loadProducts() {
    const products = JSON.parse(localStorage.getItem('adminProducts')) || [];
    const tbody = document.getElementById('product-list-body');
    tbody.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src="${p.image}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;"></td>
            <td style="font-weight:600;">${p.title}</td>
            <td>৳ ${p.price}</td>
            <td>${p.category}</td>
            <td>
                <button class="btn-small" onclick="editProduct(${p.id})">Edit</button>
                <button class="btn-danger" onclick="deleteProduct(${p.id})" style="margin-left:0.5rem;">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function saveProduct() {
    const title = document.getElementById('prod-title').value;
    const desc = document.getElementById('prod-desc').innerHTML;
    const price = document.getElementById('prod-price').value;
    const category = document.getElementById('prod-category').value;
    
    // Get sizes
    const sizes = [];
    document.querySelectorAll('.size-cb:checked').forEach(cb => sizes.push(cb.value));

    if (!title) {
        alert("Product title is required!");
        return;
    }

    const newProd = {
        id: Date.now(),
        title: title,
        desc: desc,
        price: price || 0,
        category: category,
        image: uploadedImages.length > 0 ? uploadedImages[0] : 'assets/cosmetics_jar.png', // use uploaded or dummy
        images: uploadedImages,
        colors: selectedColors,
        sizes: sizes
    };

    const products = JSON.parse(localStorage.getItem('adminProducts')) || [];
    products.unshift(newProd);
    localStorage.setItem('adminProducts', JSON.stringify(products));

    alert("Product Uploaded Successfully!");
    
    // Reset Form
    document.getElementById('prod-title').value = '';
    document.getElementById('prod-desc').innerHTML = '<p>Write your product description here...</p>';
    document.getElementById('prod-price').value = '';
    document.querySelectorAll('.size-cb').forEach(cb => cb.checked = false);
    selectedColors = [];
    renderColors();
    uploadedImages = [];
    renderImages();

    // Go back to products list
    showView('products-view');
}

function deleteProduct(id) {
    if(confirm("Are you sure you want to delete this product?")) {
        let products = JSON.parse(localStorage.getItem('adminProducts')) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem('adminProducts', JSON.stringify(products));
        loadProducts();
    }
}

function editProduct(id) {
    // This is just a simulation of editing by moving to upload view
    alert("In a full backend system, this would load the product details back into the WordPress editor. Simulation only.");
    showView('upload-view');
}

// ===================================
// FLASH SALE CONFIGURATION
// ===================================
function loadFlashSaleConfig() {
    // Fill product dropdown
    const select = document.getElementById('manage-fs-product');
    select.innerHTML = '<option value="">-- Let customer shop everything --</option>';
    const products = JSON.parse(localStorage.getItem('adminProducts')) || [];
    products.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = p.title + ' (৳' + p.price + ')';
        select.appendChild(opt);
    });

    // Get current config
    const config = JSON.parse(localStorage.getItem('flashSaleConfig')) || {
        isActive: true,
        endDate: "", // Empty means not set
        discountPercentage: 15,
        targetProduct: ""
    };

    document.getElementById('manage-fs-active').checked = config.isActive;
    document.getElementById('manage-fs-datetime').value = config.endDate ? new Date(config.endDate - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,16) : "";
    document.getElementById('manage-fs-discount').value = config.discountPercentage;
    document.getElementById('manage-fs-product').value = config.targetProduct;
}

function adminSaveFlashSale() {
    const isActive = document.getElementById('manage-fs-active').checked;
    const dateInput = document.getElementById('manage-fs-datetime').value;
    const discount = document.getElementById('manage-fs-discount').value;
    const targetProduct = document.getElementById('manage-fs-product').value;

    let timestamp = "";
    if(dateInput) {
        timestamp = new Date(dateInput).getTime();
    } else {
        alert("Please set a valid date and time for the flash sale.");
        return;
    }

    const config = {
        isActive: isActive,
        endDate: timestamp,
        discountPercentage: discount || 15,
        targetProduct: targetProduct
    };

    localStorage.setItem('flashSaleConfig', JSON.stringify(config));
    alert("Flash Sale Configuration Saved Successfully!");
}

// ===================================
// SOCIAL MEDIA CONFIGURATION
// ===================================
function loadSocialConfig() {
    const config = JSON.parse(localStorage.getItem('socialConfig')) || {};
    if(config['social-fb']) document.getElementById('social-fb').value = config['social-fb'];
    if(config['social-ig']) document.getElementById('social-ig').value = config['social-ig'];
    if(config['social-yt']) document.getElementById('social-yt').value = config['social-yt'];
    if(config['social-tt']) document.getElementById('social-tt').value = config['social-tt'];
    if(config['social-wa']) document.getElementById('social-wa').value = config['social-wa'];
}

// ===================================
// ACCOUNT CONFIGURATION
// ===================================
function adminSaveAccount() {
    const user = document.getElementById('manage-username').value;
    const pass = document.getElementById('manage-password').value;
    if(!user || !pass) {
        alert("Both username and password are required.");
        return;
    }
    localStorage.setItem('adminCredentials', JSON.stringify({ username: user, password: pass }));
    alert("Admin login credentials updated successfully!");
    document.getElementById('manage-username').value = "";
    document.getElementById('manage-password').value = "";
}

function adminSaveSocial(keyId, name) {
    const val = document.getElementById(keyId).value;
    let config = JSON.parse(localStorage.getItem('socialConfig')) || {};
    config[keyId] = val;
    localStorage.setItem('socialConfig', JSON.stringify(config));
    alert(name + " link saved successfully! Updates will apply to the main website immediately.");
}
