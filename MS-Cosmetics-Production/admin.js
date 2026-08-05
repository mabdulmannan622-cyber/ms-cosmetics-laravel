// Icons are initialized after login to ensure the admin wrapper is visible first

// --- Login Logic ---
function login() {
    const user = document.getElementById('admin-user').value;
    const pass = document.getElementById('admin-pass').value;

    const creds = JSON.parse(localStorage.getItem('adminCredentials')) || { username: 'Admin', password: '12' };

    if (user === creds.username && pass === creds.password) {
        document.getElementById('login-overlay').style.display = "none";
        document.getElementById('admin-wrapper').style.display = "flex";
        lucide.createIcons(); // Initialize icons AFTER wrapper is visible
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
    if (viewId === 'account-view') loadAccountInfo();
    if (viewId === 'orders-view') loadAdminOrders();
    if (viewId === 'dashboard-view') loadDashboardStats();
    
    // Re-render icons after view switch (new icons may have been injected)
    lucide.createIcons();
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

// --- Product Management (Supabase) ---
async function loadProducts() {
    const { data: products, error } = await supabaseClient
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error loading products:', error);
        return;
    }

    const tbody = document.getElementById('product-list-body');
    tbody.innerHTML = '';

    products.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><img src=\"${p.image_url}\" style=\"width:50px; height:50px; object-fit:cover; border-radius:6px;\"></td>
            <td style=\"font-weight:600;\">${p.title}</td>
            <td>৳ ${p.price}</td>
            <td>${p.category}</td>
            <td>
                <button class=\"btn-small\" onclick=\"editProduct('${p.id}')\">Edit</button>
                <button class=\"btn-danger\" onclick=\"deleteProduct('${p.id}')\" style=\"margin-left:0.5rem;\">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function saveProduct() {
    const title = document.getElementById('prod-title').value;
    const desc = document.getElementById('prod-desc').innerHTML;
    const price = document.getElementById('prod-price').value;
    const category = document.getElementById('prod-category').value;
    
    const sizes = [];
    document.querySelectorAll('.size-cb:checked').forEach(cb => sizes.push(cb.value));

    if (!title) {
        alert("Product title is required!");
        return;
    }

    const newProd = {
        title: title,
        description: desc,
        price: parseFloat(price) || 0,
        category: category,
        image_url: uploadedImages.length > 0 ? uploadedImages[0] : 'assets/cosmetics_jar.png',
        images: uploadedImages,
        colors: selectedColors,
        sizes: sizes
    };

    const { error } = await supabaseClient.from('products').insert([newProd]);

    if (error) {
        alert("Upload failed: " + error.message);
        return;
    }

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

    showView('products-view');
}

async function deleteProduct(id) {
    if(confirm("Are you sure you want to delete this product?")) {
        const { error } = await supabaseClient
            .from('products')
            .delete()
            .eq('id', id);
            
        if (error) alert("Error deleting: " + error.message);
        else loadProducts();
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
async function loadFlashSaleConfig() {
    const select = document.getElementById('manage-fs-product');
    select.innerHTML = '<option value=\"\">-- Let customer shop everything --</option>';
    
    const { data: products } = await supabaseClient.from('products').select('id, title, price');
    products?.forEach(p => {
        const opt = document.createElement('option');
        opt.value = p.id;
        opt.textContent = `${p.title} (৳${p.price})`;
        select.appendChild(opt);
    });

    const { data: config } = await supabaseClient.from('flash_sale').select('*').single();
    if (config) {
        document.getElementById('manage-fs-active').checked = config.is_active;
        if (config.end_date) {
            document.getElementById('manage-fs-datetime').value = new Date(new Date(config.end_date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,16);
        }
        document.getElementById('manage-fs-discount').value = config.discount_percentage;
        document.getElementById('manage-fs-product').value = config.target_product_id || '';
    }
}

async function adminSaveFlashSale() {
    const isActive = document.getElementById('manage-fs-active').checked;
    const dateInput = document.getElementById('manage-fs-datetime').value;
    const discount = document.getElementById('manage-fs-discount').value;
    const targetProduct = document.getElementById('manage-fs-product').value;

    if (!dateInput) {
        alert("Please set a valid date and time.");
        return;
    }

    const config = {
        id: 1, // We only use one config row
        is_active: isActive,
        end_date: new Date(dateInput).toISOString(),
        discount_percentage: parseInt(discount) || 0,
        target_product_id: targetProduct || null
    };

    const { error } = await supabaseClient.from('flash_sale').upsert([config]);
    if (error) alert("Error saving: " + error.message);
    else alert("Flash Sale Configuration Saved Successfully!");
}

// ===================================
// SOCIAL MEDIA CONFIGURATION
// ===================================
async function loadSocialConfig() {
    const { data: settings } = await supabaseClient.from('settings').select('*');
    settings?.forEach(s => {
        const input = document.getElementById(s.key);
        if (input) input.value = s.value;
    });
}

async function adminSaveSocial(keyId, name) {
    const val = document.getElementById(keyId).value;
    const { error } = await supabaseClient
        .from('settings')
        .upsert([{ key: keyId, value: val }]);

    if (error) alert("Error saving: " + error.message);
    else alert(name + " link saved successfully!");
}

// ===================================
// ORDER MANAGEMENT
// ===================================
async function loadAdminOrders() {
    const { data: orders, error } = await supabaseClient
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) return;

    const tbody = document.querySelector('#orders-view .data-table tbody');
    tbody.innerHTML = '';

    orders.forEach(o => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${o.id.slice(0,8)}</td>
            <td>${o.customer_name}</td>
            <td>${new Date(o.created_at).toLocaleDateString()}</td>
            <td>৳${o.total_amount}</td>
            <td><span class="status ${o.status === 'Completed' ? 'success' : 'warning'}">${o.status}</span></td>
            <td>
                <div style="display:flex; gap:0.5rem; align-items:center;">
                    ${o.status !== 'Completed' ? `<button class="btn-small btn-confirm" onclick="confirmOrder('${o.id}')" title="Confirm Order" style="background:#22c55e; color:white; border:none; display:inline-flex; align-items:center; gap:0.25rem; font-weight:600;"><i data-lucide="check" style="width:12px;height:12px;"></i> Confirm</button>` : ''}
                    <button class="btn-small" onclick="viewOrderDetails('${o.id}')">View</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

async function confirmOrder(id) {
    if (!confirm('Are you sure you want to confirm this order?')) return;
    const { error } = await supabaseClient
        .from('orders')
        .update({ status: 'Completed' })
        .eq('id', id);

    if (error) {
        alert('Error confirming order: ' + error.message);
        return;
    }

    alert('Order confirmed successfully!');
    if (typeof loadDashboardStats === 'function') loadDashboardStats();
    loadAdminOrders();
}

function viewOrderDetails(id) {
    alert("Order ID: #" + id.slice(0, 8) + "\nDetails modal is only available in the main dashboard version.");
}

async function loadDashboardStats() {
    // Dynamic dashboard stats from Supabase
    const { count: totalOrders } = await supabaseClient.from('orders').select('*', { count: 'exact', head: true });
    const { data: orders } = await supabaseClient.from('orders').select('total_amount');
    const { count: totalProducts } = await supabaseClient.from('products').select('*', { count: 'exact', head: true });

    const totalSales = orders?.reduce((sum, o) => sum + parseFloat(o.total_amount), 0) || 0;

    // Update UI (Assuming IDs from admin.html)
    const stats = document.querySelectorAll('.stat-card h3');
    if (stats.length >= 2) {
        stats[0].innerText = '৳ ' + totalSales.toLocaleString();
        stats[1].innerText = totalOrders || 0;
    }
}

// ===================================
// ACCOUNT CONFIGURATION
// ===================================
function loadAccountInfo() {
    // Pre-fill current username so admin knows what it is
    const creds = JSON.parse(localStorage.getItem('adminCredentials')) || { username: 'Admin', password: '12' };
    const userInput = document.getElementById('manage-username');
    if (userInput && !userInput.value) {
        userInput.placeholder = 'Current: ' + creds.username;
    }
}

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
