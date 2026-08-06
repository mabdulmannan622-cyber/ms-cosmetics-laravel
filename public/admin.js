// Extract old price helper
function extractOldPrice(description) {
    if (!description) return { cleanDesc: '', oldPrice: '' };
    const match = description.match(/<div id="meta-old-price" style="display:\s*none;?">([\s\S]*?)<\/div>/i);
    if (match) {
        const oldPrice = match[1].trim();
        const cleanDesc = description.replace(/<div id="meta-old-price" style="display:\s*none;?">[\s\S]*?<\/div>/i, '');
        return { cleanDesc, oldPrice };
    }
    return { cleanDesc: description, oldPrice: '' };
}

// Extract metadata helper (generic: extracts value of any hidden meta div by id)
function extractMeta(description, metaId) {
    if (!description) return { cleanDesc: description || '', value: '' };
    const regex = new RegExp('<div id="' + metaId + '" style="display:\\s*none;?">([\\s\\S]*?)<\/div>', 'i');
    const match = description.match(regex);
    if (match) {
        const value = match[1].trim();
        const cleanDesc = description.replace(regex, '');
        return { cleanDesc, value };
    }
    return { cleanDesc: description, value: '' };
}

// Embed or remove metadata helper
function embedMeta(desc, metaId, value) {
    // First remove existing tag
    const regex = new RegExp('<div id="' + metaId + '" style="display:\\s*none;?">([\\s\\S]*?)<\/div>', 'gi');
    let clean = desc.replace(regex, '');
    if (value !== null && value !== undefined && value !== '') {
        clean += '<div id="' + metaId + '" style="display:none;">' + value + '</div>';
    }
    return clean;
}

// Icons are initialized after login to ensure the admin wrapper is visible first

// --- Login Logic ---
async function login() {
    const user = document.getElementById('admin-user').value.trim();
    const pass = document.getElementById('admin-pass').value;

    let dbUser = 'Admin';
    let dbPass = '1234';

    try {
        const { data: userRow } = await supabaseClient.from('settings').select('value').eq('key', 'admin-username').single();
        const { data: passRow } = await supabaseClient.from('settings').select('value').eq('key', 'admin-password').single();

        if (userRow && userRow.value) dbUser = userRow.value;
        if (passRow && passRow.value) dbPass = passRow.value;
    } catch (err) {
        console.error('Failed to connect to Supabase database. Using fallback credentials:', err);
    }

    if (user.toLowerCase() === dbUser.toLowerCase() && pass === dbPass) {
        document.getElementById('login-overlay').style.display = "none";
        document.getElementById('admin-wrapper').style.display = "flex";
        lucide.createIcons(); // Initialize icons AFTER wrapper is visible
        loadDashboardStats(); // Load dashboard stats initially
        loadProducts(); // Load products in background
        initDashboardRealtime(); // Start real-time updates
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

// --- Limited Edition Toggle UI Helper ---
function updateToggleUI(isOn) {
    const track = document.getElementById('toggle-track');
    const thumb = document.getElementById('toggle-thumb');
    const label = document.getElementById('limited-edition-label');
    if (track) track.style.background = isOn ? '#CB4F35' : '#ccc';
    if (thumb) thumb.style.transform = isOn ? 'translateX(22px)' : 'translateX(0)';
    if (label) { label.innerText = isOn ? 'On — Limited Edition Badge দেখাবে' : 'Off'; label.style.color = isOn ? '#CB4F35' : 'var(--text-muted)'; }
}

// Bind toggle on admin.html load (runs after DOM is ready)
window.addEventListener('load', function () {
    const cb = document.getElementById('prod-limited-edition');
    if (cb) {
        cb.addEventListener('change', function () {
            updateToggleUI(this.checked);
        });
    }
});

// Check if user presses Enter
document.getElementById('admin-pass').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') login();
});

// --- View Navigation ---
function showView(viewId) {
    if (viewId === 'upload-view' && !window._isEditingProductTrigger) {
        resetUploadForm();
    }
    window._isEditingProductTrigger = false;

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.sidebar-nav a').forEach(a => a.classList.remove('active'));

    document.getElementById(viewId).classList.add('active');

    const navLink = document.getElementById('nav-' + viewId);
    if (navLink) navLink.classList.add('active');

    if (viewId === 'products-view') loadProducts();
    if (viewId === 'flash-sale-view') loadFlashSaleConfig();
    if (viewId === 'pixel-view') loadPixelConfig();
    if (viewId === 'social-view') loadSocialConfig();
    if (viewId === 'account-view') loadAccountInfo();
    if (viewId === 'orders-view') loadAdminOrders();
    if (viewId === 'dashboard-view') loadDashboardStats();
    if (viewId === 'page-editor-view') loadPageEditor('about');
    if (viewId === 'reviews-view') loadReviews();
    if (viewId === 'members-view') loadMembers();
    if (viewId === 'marketing-view') loadMarketingConfig();

    // Re-render icons after view switch (new icons may have been injected)
    lucide.createIcons();
}

// --- Custom Modal Dialog Helpers ---
function showCustomConfirm(title, message, icon = '⚠️') {
    return new Promise((resolve) => {
        const modal = document.getElementById('custom-dialog-modal');
        const titleEl = document.getElementById('custom-dialog-title');
        const messageEl = document.getElementById('custom-dialog-message');
        const iconEl = document.getElementById('custom-dialog-icon');
        const cancelBtn = document.getElementById('custom-dialog-cancel');
        const okBtn = document.getElementById('custom-dialog-ok');

        if (!modal) {
            resolve(confirm(message));
            return;
        }

        titleEl.innerText = title;
        messageEl.innerText = message;
        iconEl.innerText = icon;
        cancelBtn.style.display = 'inline-block';

        const cleanup = () => {
            modal.style.display = 'none';
            okBtn.onclick = null;
            cancelBtn.onclick = null;
        };

        okBtn.onclick = () => {
            cleanup();
            resolve(true);
        };

        cancelBtn.onclick = () => {
            cleanup();
            resolve(false);
        };

        modal.style.display = 'flex';
    });
}

function showCustomAlert(title, message, icon = 'ℹ️') {
    return new Promise((resolve) => {
        const modal = document.getElementById('custom-dialog-modal');
        const titleEl = document.getElementById('custom-dialog-title');
        const messageEl = document.getElementById('custom-dialog-message');
        const iconEl = document.getElementById('custom-dialog-icon');
        const cancelBtn = document.getElementById('custom-dialog-cancel');
        const okBtn = document.getElementById('custom-dialog-ok');

        if (!modal) {
            alert(message);
            resolve();
            return;
        }

        titleEl.innerText = title;
        messageEl.innerText = message;
        iconEl.innerText = icon;
        cancelBtn.style.display = 'none';

        const cleanup = () => {
            modal.style.display = 'none';
            okBtn.onclick = null;
        };

        okBtn.onclick = () => {
            cleanup();
            resolve();
        };

        modal.style.display = 'flex';
    });
}

// --- Rich Text Selection Management & Execution ---
let savedSelectionRange = null;

function saveSelection() {
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
        const activeEl = document.activeElement;
        // Only save selection if it's inside one of our rich text editors
        if (activeEl && (activeEl.id === 'prod-desc' || activeEl.id === 'page-editor-content')) {
            savedSelectionRange = selection.getRangeAt(0);
        }
    }
}

// Attach mouseup and keyup listeners to rich text editors to save selection range
document.addEventListener('DOMContentLoaded', () => {
    const bindEvents = () => {
        const prodDesc = document.getElementById('prod-desc');
        const pageEditor = document.getElementById('page-editor-content');

        [prodDesc, pageEditor].forEach(el => {
            if (el) {
                el.addEventListener('mouseup', saveSelection);
                el.addEventListener('keyup', saveSelection);
            }
        });
    };

    bindEvents();
    setTimeout(bindEvents, 1000); // Re-bind to be safe in case of transitions
});

function execCmd(command, value = null, targetId = 'prod-desc') {
    const target = document.getElementById(targetId);
    if (target) {
        target.focus();
        if (savedSelectionRange) {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(savedSelectionRange);
        }
    }

    if (command === 'fontSizePx') {
        document.execCommand('styleWithCSS', false, false);
        document.execCommand('fontSize', false, '7');
        const fontElements = target.querySelectorAll('font[size="7"]');
        fontElements.forEach(el => {
            el.removeAttribute('size');
            el.style.fontSize = value;
        });
    } else if (command === 'fontName') {
        document.execCommand('styleWithCSS', false, true);
        document.execCommand('fontName', false, value);
    } else if (command === 'formatBlock') {
        document.execCommand('formatBlock', false, value);
    } else {
        document.execCommand('styleWithCSS', false, true);
        document.execCommand(command, false, value);
    }

    saveSelection();
}

// --- Dynamic Attributes Setup ---
let selectedColors = [];
let editingProductId = null;

function resetSizeCheckboxes() {
    const container = document.querySelector('.size-options');
    if (container) {
        container.innerHTML = `
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="XS" class="size-cb"> XS</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="S" class="size-cb"> S</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="M" class="size-cb"> M</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="L" class="size-cb"> L</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="XL" class="size-cb"> XL</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="XXL" class="size-cb"> XXL</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="3XL" class="size-cb"> 3XL</label>
            <label style="border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;"><input type="checkbox" value="Free Size" class="size-cb"> Free Size</label>
        `;
    }
}

function addCustomSize(sizeVal = '') {
    const input = document.getElementById('custom-size-input');
    const val = (sizeVal || (input ? input.value : '')).trim();
    if (!val) return;

    let exists = false;
    document.querySelectorAll('.size-cb').forEach(cb => {
        if (cb.value.toUpperCase() === val.toUpperCase()) {
            cb.checked = true;
            exists = true;
        }
    });

    if (!exists) {
        const container = document.querySelector('.size-options');
        if (container) {
            const label = document.createElement('label');
            label.style.cssText = 'border:1px solid var(--border); padding:0.3rem 0.6rem; border-radius:4px; font-weight:normal; cursor:pointer;';

            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.value = val;
            cb.className = 'size-cb';
            cb.checked = true;

            label.appendChild(cb);
            label.appendChild(document.createTextNode(' ' + val));
            container.appendChild(label);
        }
    }

    if (input) input.value = '';
}
function addColor(colorHex) {
    const inputHex = colorHex.includes('|') ? colorHex.split('|')[0] : colorHex;
    const exists = selectedColors.some(c => {
        const existingHex = c.includes('|') ? c.split('|')[0] : c;
        return existingHex.toLowerCase() === inputHex.toLowerCase();
    });

    if (!exists) {
        selectedColors.push(colorHex);
        renderColors();
    }
}

function removeColor(idx) {
    selectedColors.splice(idx, 1);
    renderColors();
}

async function createCustomColor() {
    const picker = document.getElementById('creator-color-picker');
    const nameInput = document.getElementById('creator-color-name');
    if (!picker || !nameInput) return;

    const hex = picker.value;
    const name = nameInput.value.trim();
    if (!name) {
        await showCustomAlert("Required Field", "Please enter a color name!", "🎨");
        return;
    }

    const value = `${hex}|${name}`;
    addColor(value);
    nameInput.value = '';
}

function renderColors() {
    const list = document.getElementById('color-list');
    list.innerHTML = '';

    if (selectedColors.length === 0) {
        list.innerHTML = '<span style="font-size:0.85rem; color:var(--text-muted);">No colors selected yet.</span>';
        return;
    }

    selectedColors.forEach((color, i) => {
        let hex = color;
        let name = color;
        if (color && color.includes('|')) {
            const parts = color.split('|');
            hex = parts[0];
            name = parts[1];
        }

        const row = document.createElement('div');
        row.style.cssText = 'display:flex; align-items:center; gap:0.5rem; background:var(--bg-white); border:1px solid var(--border); padding:0.35rem 0.6rem; border-radius:4px; font-size:0.85rem; font-weight:600;';

        const dot = document.createElement('div');
        dot.style.cssText = `width:16px; height:16px; border-radius:50%; background-color:${hex}; border:1px solid #ccc;`;

        const label = document.createElement('span');
        label.innerText = `${name} (${hex})`;
        label.style.flex = '1';
        label.style.color = 'var(--text-main)';

        const removeBtn = document.createElement('span');
        removeBtn.innerHTML = '&times;';
        removeBtn.style.cssText = 'color:#ef4444; font-size:1.2rem; cursor:pointer; font-weight:bold; padding:0 0.25rem;';
        removeBtn.onclick = () => removeColor(i);

        row.appendChild(dot);
        row.appendChild(label);
        row.appendChild(removeBtn);
        list.appendChild(row);
    });
}

async function convertToWebP(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.onload = (e) => {
            const img = new Image();
            img.onerror = () => reject(new Error("Failed to load image"));
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const maxDim = 1200;
                if (width > maxDim || height > maxDim) {
                    if (width > height) {
                        height = Math.round((height * maxDim) / width);
                        width = maxDim;
                    } else {
                        width = Math.round((width * maxDim) / height);
                        height = maxDim;
                    }
                }
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/webp', 0.8));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

// --- Mock Image Upload Preview ---
let uploadedImages = [];
document.getElementById('prod-images').addEventListener('change', async function (e) {
    const files = Array.from(e.target.files);

    for (const file of files) {
        try {
            const webpData = await convertToWebP(file);
            uploadedImages.push(webpData);
            renderImages();
        } catch (err) {
            console.error('WebP conversion failed for:', file.name, err);
            await showCustomAlert("Conversion Error", `Could not convert ${file.name} to WebP. Skipping...`, "🖼️");
        }
    }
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
            <td><img src="${p.image_url}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;"></td>
            <td style="font-weight:600;">${p.title}</td>
            <td>৳ ${p.price}</td>
            <td>${p.category}</td>
            <td>
                <button class="btn-small btn-secondary" onclick="copyProductLink('${p.id}')"><i data-lucide="copy" style="width:12px;height:12px;"></i> Copy Link</button>
            </td>
            <td>
                <button class="btn-small" onclick="editProduct('${p.id}')">Edit</button>
                <button class="btn-danger btn-small" onclick="deleteProduct('${p.id}')" style="margin-left:0.5rem;">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

function resetUploadForm() {
    editingProductId = null;

    // Reset view title and button text
    const titleEl = document.querySelector('#upload-view h2');
    if (titleEl) titleEl.innerText = "Add New Product";

    const saveBtn = document.querySelector('#upload-view .btn-primary[onclick="saveProduct()"]');
    if (saveBtn) saveBtn.innerText = "Publish Product";

    // Clear inputs
    document.getElementById('prod-title').value = '';
    document.getElementById('prod-desc').innerHTML = '<p>Write your product description here...</p>';
    document.getElementById('prod-price').value = '';
    document.getElementById('prod-old-price').value = '';
    document.getElementById('prod-category').value = 'Men';

    // Clear Limited Edition toggle
    const limitedCb = document.getElementById('prod-limited-edition');
    if (limitedCb) {
        limitedCb.checked = false;
        updateToggleUI(false);
    }

    // Clear Delivery Charge fields
    const delInside = document.getElementById('prod-delivery-inside');
    const delOutside = document.getElementById('prod-delivery-outside');
    if (delInside) delInside.value = '';
    if (delOutside) delOutside.value = '';

    // Clear sizes
    resetSizeCheckboxes();

    // Clear colors
    selectedColors = [];
    renderColors();

    // Clear images
    uploadedImages = [];
    renderImages();
}

async function saveProduct() {
    const title = document.getElementById('prod-title').value;
    const desc = document.getElementById('prod-desc').innerHTML;
    const price = document.getElementById('prod-price').value;
    const oldPrice = document.getElementById('prod-old-price').value.trim();
    const category = document.getElementById('prod-category').value;
    const isLimited = document.getElementById('prod-limited-edition')?.checked ? '1' : '';
    const deliveryInside = document.getElementById('prod-delivery-inside')?.value.trim() || '';
    const deliveryOutside = document.getElementById('prod-delivery-outside')?.value.trim() || '';

    const sizes = [];
    document.querySelectorAll('.size-cb:checked').forEach(cb => sizes.push(cb.value));

    if (!title) {
        await showCustomAlert("Required Field", "Product title is required!", "📝");
        return;
    }

    // Embed all metadata into description HTML
    let finalDesc = desc;
    finalDesc = embedMeta(finalDesc, 'meta-old-price', oldPrice);
    finalDesc = embedMeta(finalDesc, 'meta-limited', isLimited);
    finalDesc = embedMeta(finalDesc, 'meta-delivery-inside', deliveryInside);
    finalDesc = embedMeta(finalDesc, 'meta-delivery-outside', deliveryOutside);

    const newProd = {
        title: title,
        description: finalDesc,
        price: parseFloat(price) || 0,
        category: category,
        image_url: uploadedImages.length > 0 ? uploadedImages[0] : 'assets/cosmetics_jar.png',
        images: uploadedImages,
        colors: selectedColors,
        sizes: sizes
    };

    const publishBtn = document.querySelector('#upload-view .btn-primary[onclick="saveProduct()"]');
    if (publishBtn) {
        publishBtn.disabled = true;
        publishBtn.innerText = editingProductId ? 'Updating... Please Wait' : 'Publishing... Please Wait';
    }

    let error;
    if (editingProductId) {
        const { error: err } = await supabaseClient
            .from('products')
            .update(newProd)
            .eq('id', editingProductId);
        error = err;
    } else {
        const { error: err } = await supabaseClient.from('products').insert([newProd]);
        error = err;
    }

    if (publishBtn) {
        publishBtn.disabled = false;
        publishBtn.innerText = editingProductId ? 'Update Product' : 'Publish Product';
    }

    if (error) {
        await showCustomAlert("Error", "Upload failed: " + error.message, "❌");
        return;
    }

    await showCustomAlert("Success", editingProductId ? "Product Updated Successfully!" : "Product Uploaded Successfully!", "✅");

    resetUploadForm();
    showView('products-view');
}

async function deleteProduct(id) {
    if (await showCustomConfirm("Delete Product", "Are you sure you want to delete this product? This action cannot be undone.")) {
        const { error } = await supabaseClient
            .from('products')
            .delete()
            .eq('id', id);

        if (error) await showCustomAlert("Error", "Error deleting: " + error.message, "❌");
        else loadProducts();
    }
}

async function editProduct(id) {
    try {
        const { data: product, error } = await supabaseClient
            .from('products')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !product) {
            await showCustomAlert("Error", "Failed to load product details: " + (error ? error.message : "Not found"), "❌");
            return;
        }

        // Set global editing tracking variable
        editingProductId = product.id;

        // Set flag so showView does not reset the form
        window._isEditingProductTrigger = true;

        // Parse old price from description metadata if it exists
        const { cleanDesc, oldPrice } = extractOldPrice(product.description || '');
        // Parse limited edition and delivery charge metadata
        const r1 = extractMeta(cleanDesc, 'meta-limited');
        const r2 = extractMeta(r1.cleanDesc, 'meta-delivery-inside');
        const r3 = extractMeta(r2.cleanDesc, 'meta-delivery-outside');
        const isLimited = r1.value === '1';
        const deliveryInside = r2.value;
        const deliveryOutside = r3.value;
        const visibleDesc = r3.cleanDesc;

        // Populate fields
        document.getElementById('prod-title').value = product.title || '';
        document.getElementById('prod-desc').innerHTML = visibleDesc || '<p>Write your product description here...</p>';
        document.getElementById('prod-price').value = product.price || '';
        document.getElementById('prod-old-price').value = oldPrice || '';
        document.getElementById('prod-category').value = product.category || 'Men';

        // Populate Limited Edition toggle
        const limitedCb = document.getElementById('prod-limited-edition');
        if (limitedCb) {
            limitedCb.checked = isLimited;
            updateToggleUI(isLimited);
        }

        // Populate Delivery Charge fields
        const delInEl = document.getElementById('prod-delivery-inside');
        const delOutEl = document.getElementById('prod-delivery-outside');
        if (delInEl) delInEl.value = deliveryInside || '';
        if (delOutEl) delOutEl.value = deliveryOutside || '';

        // Populate sizes checkboxes
        resetSizeCheckboxes();
        const sizes = product.sizes || [];
        sizes.forEach(sz => {
            addCustomSize(sz);
        });

        // Populate colors
        selectedColors = product.colors || [];
        renderColors();

        // Populate images
        uploadedImages = product.images || (product.image_url ? [product.image_url] : []);
        renderImages();

        // Switch to upload view
        showView('upload-view');

        // Update view title and button text (must run after showView since showView may touch elements)
        const titleEl = document.querySelector('#upload-view h2');
        if (titleEl) titleEl.innerText = "Edit Product";

        const saveBtn = document.querySelector('#upload-view .btn-primary[onclick="saveProduct()"]');
        if (saveBtn) saveBtn.innerText = "Update Product";
    } catch (err) {
        console.error("Error loading product for edit:", err);
        await showCustomAlert("Error", "An error occurred while loading the product details.", "❌");
    }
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
            document.getElementById('manage-fs-datetime').value = new Date(new Date(config.end_date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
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
        await showCustomAlert("Required Field", "Please set a valid date and time.", "⏰");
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
    if (error) await showCustomAlert("Error", "Error saving: " + error.message, "❌");
    else await showCustomAlert("Success", "Flash Sale Configuration Saved Successfully!", "✅");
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

    if (error) await showCustomAlert("Error", "Error saving: " + error.message, "❌");
    else await showCustomAlert("Success", name + " link saved successfully!", "✅");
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
            <td>#${o.id.slice(0, 8)}</td>
            <td>${o.customer_name}</td>
            <td>${new Date(o.created_at).toLocaleDateString()}</td>
            <td>৳${o.total_amount}</td>
            <td><span class="status ${o.status === 'Completed' ? 'success' : 'warning'}">${o.status}</span></td>
            <td>
                <div style="display:flex; gap:0.5rem; align-items:center;">
                    ${o.status !== 'Completed' ? `<button class="btn-small btn-confirm" onclick="confirmOrder('${o.id}')" title="Confirm Order" style="background:#22c55e; color:white; border:none; display:inline-flex; align-items:center; gap:0.25rem; font-weight:600;"><i data-lucide="check" style="width:12px;height:12px;"></i> Confirm</button>` : ''}
                    <button class="btn-small" onclick="viewOrderDetails('${o.id}')" title="View Order Details"><i data-lucide="eye" style="width:14px;height:14px;"></i></button>
                    <button class="btn-danger btn-small" onclick="deleteOrder('${o.id}')" title="Delete Order"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function loadDashboardStats() {
    const { count: totalOrders } = await supabaseClient.from('orders').select('*', { count: 'exact', head: true });
    const { count: totalMembers } = await supabaseClient.from('newsletters').select('*', { count: 'exact', head: true });
    const { data: orders } = await supabaseClient.from('orders').select('total_amount');
    const { count: totalProducts } = await supabaseClient.from('products').select('*', { count: 'exact', head: true });

    const totalSales = orders?.reduce((sum, o) => sum + parseFloat(o.total_amount || 0), 0) || 0;

    const salesEl = document.getElementById('stat-total-sales');
    const ordersEl = document.getElementById('stat-total-orders');
    const productsEl = document.getElementById('stat-total-products');
    const membersEl = document.getElementById('stat-total-members');

    if (salesEl) salesEl.innerText = '৳ ' + totalSales.toLocaleString('en-IN');
    if (ordersEl) ordersEl.innerText = totalOrders || 0;
    if (productsEl) productsEl.innerText = totalProducts || 0;
    if (membersEl) membersEl.innerText = totalMembers || 0;

    // Load recent orders into dashboard table
    const { data: recentOrders } = await supabaseClient.from('orders').select('*').order('created_at', { ascending: false }).limit(5);
    const dashTbody = document.getElementById('dashboard-recent-orders');

    if (dashTbody && recentOrders) {
        if (recentOrders.length > 0) {
            dashTbody.innerHTML = '';
            recentOrders.forEach(o => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td>#${o.id.slice(0, 8)}</td><td>${o.customer_name}</td><td>${new Date(o.created_at).toLocaleDateString()}</td><td>৳${o.total_amount}</td><td><span class="status ${o.status === 'Completed' ? 'success' : 'warning'}">${o.status || 'Pending'}</span></td>
                <td>
                    <div style="display:flex; gap:0.5rem; align-items:center;">
                        ${o.status !== 'Completed' ? `<button class="btn-small btn-confirm" onclick="confirmOrder('${o.id}')" title="Confirm Order" style="background:#22c55e; color:white; border:none; display:inline-flex; align-items:center; gap:0.25rem; font-weight:600;"><i data-lucide="check" style="width:12px;height:12px;"></i> Confirm</button>` : ''}
                        <button class="btn-danger btn-small" onclick="deleteOrder('${o.id}')" title="Delete Order"><i data-lucide="trash-2" style="width:14px;height:14px;"></i></button>
                    </div>
                </td>`;
                dashTbody.appendChild(tr);
            });
            lucide.createIcons();
        } else {
            dashTbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888; padding:2rem;">No orders yet. Orders will appear here once customers place them.</td></tr>';
        }
    }
}

// Real-time Dashboard Updates
function initDashboardRealtime() {
    supabaseClient
        .channel('dashboard-changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
            console.log('Real-time update received:', payload);
            loadDashboardStats(); // Refresh stats on any change
            if (document.getElementById('orders-view').classList.contains('active')) {
                loadAdminOrders(); // Also refresh full orders list if visible
            }
        })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
            loadDashboardStats(); // Refresh product count
        })
        .subscribe();
}


// ===================================
// ACCOUNT CONFIGURATION
// ===================================
async function loadAccountInfo() {
    const { data: userRow } = await supabaseClient.from('settings').select('value').eq('key', 'admin-username').single();
    const dbUser = (userRow && userRow.value) ? userRow.value : 'Admin';

    const userInput = document.getElementById('manage-username');
    if (userInput && !userInput.value) {
        userInput.placeholder = 'Current: ' + dbUser;
    }

    // Load admin email
    supabaseClient.from('settings').select('value').eq('key', 'admin-email').single().then(({ data }) => {
        const emailInput = document.getElementById('admin-email-input');
        if (emailInput && data?.value) emailInput.value = data.value;
    });
}

async function saveAdminEmail() {
    const emailInput = document.getElementById('admin-email-input');
    if (!emailInput || !emailInput.value.includes('@')) {
        await showCustomAlert("Invalid Input", "Please enter a valid email address.", "✉️");
        return;
    }
    const { error } = await supabaseClient.from('settings').upsert([{ key: 'admin-email', value: emailInput.value }]);
    if (error) await showCustomAlert("Error", "Error saving email: " + error.message, "❌");
    else await showCustomAlert("Success", "Admin notification email saved successfully! Orders will be sent to: " + emailInput.value, "✅");
}

async function adminSaveAccount() {
    const user = document.getElementById('manage-username').value;
    const pass = document.getElementById('manage-password').value;
    if (!user || !pass) {
        await showCustomAlert("Required Fields", "Both username and password are required.", "🔐");
        return;
    }

    const updates = [
        { key: 'admin-username', value: user },
        { key: 'admin-password', value: pass }
    ];

    const { error } = await supabaseClient.from('settings').upsert(updates);

    if (error) {
        await showCustomAlert("Error", "Error saving credentials: " + error.message, "❌");
    } else {
        await showCustomAlert("Success", "Admin login credentials updated successfully!", "✅");
        document.getElementById('manage-username').value = "";
        document.getElementById('manage-password').value = "";
        loadAccountInfo();
    }
}

// End of Admin Account config

// ===================================
// ADMIN THEME TOGGLE
// ===================================
function initAdminTheme() {
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    const icon = document.getElementById('admin-theme-icon');
    if (icon) {
        icon.setAttribute('data-lucide', currentTheme === 'dark' ? 'sun' : 'moon');
    }
}

function toggleAdminTheme() {
    const html = document.documentElement;
    let currentTheme = html.getAttribute('data-theme') || 'light';
    let newTheme = currentTheme === 'light' ? 'dark' : 'light';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('adminTheme', newTheme);
    applyAdminTheme(newTheme);
}

function applyAdminTheme(theme) {
    const icon = document.getElementById('admin-theme-icon');
    if (icon) {
        icon.setAttribute('data-lucide', theme === 'dark' ? 'sun' : 'moon');
        lucide.createIcons();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Load admin theme from separate key
    const savedTheme = localStorage.getItem('adminTheme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    applyAdminTheme(savedTheme);
});

// ===================================
// MOBILE SIDEBAR TOGGLE
// ===================================
function toggleSidebar() {
    const wrapper = document.getElementById('admin-wrapper');
    const icon = document.getElementById('sidebar-toggle-icon');
    if (wrapper.classList.contains('sidebar-open')) {
        wrapper.classList.remove('sidebar-open');
        if (icon) icon.setAttribute('data-lucide', 'arrow-right');
    } else {
        wrapper.classList.add('sidebar-open');
        if (icon) icon.setAttribute('data-lucide', 'arrow-left');
    }
    lucide.createIcons();
}

// Close sidebar on mobile when a link is clicked
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.sidebar-nav a').forEach(a => {
        a.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                const wrapper = document.getElementById('admin-wrapper');
                if (wrapper.classList.contains('sidebar-open')) {
                    wrapper.classList.remove('sidebar-open');
                    const icon = document.getElementById('sidebar-toggle-icon');
                    if (icon) icon.setAttribute('data-lucide', 'arrow-right');
                    lucide.createIcons();
                }
            }
        });
    });
});

// ===================================
// PAGE EDITOR
// ===================================
let _currentEditSlug = 'about';

async function loadPageEditor(slug) {
    _currentEditSlug = slug;

    // Update tab active state
    document.querySelectorAll('.page-editor-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-page') === slug) tab.classList.add('active');
    });

    const statusEl = document.getElementById('page-editor-status');
    if (statusEl) statusEl.innerText = 'Loading...';

    const { data, error } = await supabaseClient.from('pages').select('*').eq('slug', slug).single();

    const titleInput = document.getElementById('page-editor-title');
    const contentInput = document.getElementById('page-editor-content');

    if (data) {
        if (titleInput) titleInput.value = data.title || '';
        if (contentInput) contentInput.innerHTML = data.content || '';
    } else {
        if (titleInput) titleInput.value = '';
        if (contentInput) contentInput.innerHTML = '';
    }

    if (statusEl) statusEl.innerText = '';
}

async function savePageContent() {
    const titleInput = document.getElementById('page-editor-title');
    const contentInput = document.getElementById('page-editor-content');
    const statusEl = document.getElementById('page-editor-status');

    if (!titleInput.value.trim()) {
        await showCustomAlert("Required Field", "Please enter a page title.", "📄");
        return;
    }

    if (statusEl) statusEl.innerText = 'Saving...';

    const { error } = await supabaseClient.from('pages').upsert([{
        slug: _currentEditSlug,
        title: titleInput.value.trim(),
        content: contentInput.innerHTML,
        updated_at: new Date().toISOString()
    }]);

    if (error) {
        await showCustomAlert("Error", "Error saving page: " + error.message, "❌");
        if (statusEl) statusEl.innerText = '';
    } else {
        if (statusEl) statusEl.innerText = '✓ Saved successfully!';
        setTimeout(() => { if (statusEl) statusEl.innerText = ''; }, 3000);
    }
}

// Function to show the modal
async function viewOrderDetails(orderId) {
    const { data: order, error } = await supabaseClient
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

    if (error || !order) {
        await showCustomAlert("Error", "Failed to load order details.", "❌");
        return;
    }

    let colorHtml = order.product_color || 'N/A';
    if (colorHtml && colorHtml !== 'N/A' && colorHtml !== 'Default') {
        const colors = colorHtml.split(' | ');
        colorHtml = colors.map(c => `<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background-color:${c};border:1px solid #ccc;margin-right:4px;vertical-align:middle;"></span>`).join('');
    }

    const content = `
        <p><strong>Order ID:</strong> #${order.id}</p>
        <p><strong>Date:</strong> ${new Date(order.created_at).toLocaleString()}</p>
        <p><strong>Status:</strong> ${order.status}</p>
        <hr style="border: 0; border-top: 1px solid var(--border); margin: 1rem 0;">
        <h4 style="margin-bottom:0.5rem;">Customer Info</h4>
        <p><strong>Name:</strong> ${order.customer_name || 'N/A'}</p>
        <p><strong>Phone:</strong> ${order.phone || 'N/A'}</p>
        <p><strong>Email:</strong> ${order.email || 'N/A'}</p>
        <p><strong>Address:</strong> ${order.address || 'N/A'}</p>
        <hr style="border: 0; border-top: 1px solid var(--border); margin: 1rem 0;">
        <h4 style="margin-bottom:0.5rem;">Product Details</h4>
        <p><strong>Product:</strong> ${order.product_title || 'N/A'}</p>
        <p><strong>Size:</strong> ${order.product_size || 'N/A'}</p>
        <p style="display:flex; align-items:center; gap:5px;"><strong>Color:</strong> ${colorHtml}</p>
        <p style="font-size: 1.2rem; margin-top: 1rem; border-top: 1px solid var(--border); padding-top: 1rem;"><strong>Total Amount:</strong> <span style="color: var(--brand-primary); font-weight:600;">৳${order.total_amount || 0}</span></p>
    `;

    const modalContent = document.getElementById('order-modal-content');
    if (modalContent) modalContent.innerHTML = content;

    const modal = document.getElementById('order-modal');
    if (modal) modal.style.display = 'flex';
}

function closeOrderModal() {
    const modal = document.getElementById('order-modal');
    if (modal) modal.style.display = 'none';
}

async function deleteOrder(id) {
    if (!await showCustomConfirm("Delete Order", "Are you sure you want to delete this order? This action cannot be undone.")) return;
    const { error } = await supabaseClient.from('orders').delete().eq('id', id);
    if (error) {
        await showCustomAlert("Error", "Error deleting order: " + error.message, "❌");
        return;
    }
    loadDashboardStats();
    if (document.getElementById('orders-view').classList.contains('active')) {
        loadAdminOrders();
    }
}

async function confirmOrder(id) {
    if (!await showCustomConfirm("Confirm Order", "Are you sure you want to confirm this order?")) return;
    const { error } = await supabaseClient
        .from('orders')
        .update({ status: 'Completed' })
        .eq('id', id);

    if (error) {
        await showCustomAlert("Error", "Error confirming order: " + error.message, "❌");
        return;
    }

    await showCustomAlert("Success", "Order confirmed successfully!", "✅");
    loadDashboardStats();
    if (document.getElementById('orders-view').classList.contains('active')) {
        loadAdminOrders();
    }
}

// ==========================================
// REVIEWS MANAGEMENT
// ==========================================

async function loadReviews() {
    const container = document.getElementById('reviews-list');
    if (!container) return;
    container.innerHTML = '<p style="color:var(--text-muted);">Loading...</p>';

    const { data: reviews, error } = await supabaseClient
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false });

    if (error || !reviews || reviews.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);">No reviews yet. Click "Add Review" to add one.</p>';
        return;
    }

    container.innerHTML = reviews.map(r => {
        const stars = '★'.repeat(r.rating || 5) + '☆'.repeat(5 - (r.rating || 5));
        const screenshotHtml = r.screenshot_url
            ? `<img src="${r.screenshot_url}" alt="Review screenshot" style="width:100%; border-radius:8px; margin-top:0.75rem; cursor:pointer; max-height:200px; object-fit:cover;" onclick="window.open('${r.screenshot_url}','_blank')">`
            : '';
        const textHtml = r.review_text
            ? `<p style="font-style:italic; color:var(--text-main); margin:0.5rem 0;">"${r.review_text}"</p>`
            : '';
        return `
        <div style="background:var(--bg-white); border:1px solid var(--border); border-radius:12px; padding:1.25rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                <div>
                    <div style="color:#f59e0b; font-size:1.1rem; margin-bottom:0.25rem;">${stars}</div>
                    <h4 style="margin:0; color:var(--text-main);">${r.customer_name}</h4>
                    <span style="font-size:0.8rem; color:var(--text-muted);">Verified Buyer</span>
                </div>
                <button onclick="deleteReview('${r.id}')" class="btn-danger" style="padding:0.3rem 0.7rem; font-size:0.8rem; border-radius:4px; cursor:pointer;">Delete</button>
            </div>
            ${textHtml}
            ${screenshotHtml}
        </div>`;
    }).join('');
}

function openAddReviewModal() {
    document.getElementById('rv-name').value = '';
    document.getElementById('rv-text').value = '';
    document.getElementById('rv-rating').value = '5';
    document.getElementById('rv-screenshot').value = '';
    document.getElementById('rv-preview').innerHTML = '';
    const modal = document.getElementById('review-modal');
    if (modal) modal.style.display = 'flex';
    lucide.createIcons();

    // Preview image on select
    document.getElementById('rv-screenshot').onchange = function () {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = e => {
                document.getElementById('rv-preview').innerHTML = `<img src="${e.target.result}" style="max-width:100%; border-radius:8px; max-height:150px; object-fit:cover;">`;
            };
            reader.readAsDataURL(file);
        }
    };
}

function closeReviewModal() {
    const modal = document.getElementById('review-modal');
    if (modal) modal.style.display = 'none';
}

async function saveReview() {
    const name = document.getElementById('rv-name').value.trim();
    const text = document.getElementById('rv-text').value.trim();
    const rating = parseInt(document.getElementById('rv-rating').value);
    const fileInput = document.getElementById('rv-screenshot');

    if (!name) {
        await showCustomAlert("Required Field", "Please enter the customer name.", "👤");
        return;
    }

    const saveBtn = document.querySelector('#review-modal .btn-primary');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = 'Saving...'; }

    let screenshotUrl = null;

    // Convert screenshot to Base64 WebP data URL if provided
    if (fileInput.files && fileInput.files[0]) {
        const file = fileInput.files[0];
        try {
            screenshotUrl = await convertToWebP(file);
        } catch (err) {
            console.warn('WebP conversion failed for review screenshot, trying standard base64 read:', err);
            try {
                screenshotUrl = await new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onerror = () => reject(new Error("Failed to read file"));
                    reader.onload = e => resolve(e.target.result);
                    reader.readAsDataURL(file);
                });
            } catch (readErr) {
                console.error('Base64 read failed:', readErr);
            }
        }
    }

    const { error } = await supabaseClient.from('reviews').insert([{
        customer_name: name,
        review_text: text || null,
        rating: rating,
        screenshot_url: screenshotUrl
    }]);

    if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<i data-lucide="save"></i> Save Review'; lucide.createIcons(); }

    if (error) {
        await showCustomAlert("Error", "Error saving review: " + error.message, "❌");
        return;
    }

    closeReviewModal();
    loadReviews();
}

async function deleteReview(id) {
    if (!await showCustomConfirm("Delete Review", "Are you sure you want to delete this review?")) return;
    const { error } = await supabaseClient.from('reviews').delete().eq('id', id);
    if (error) { await showCustomAlert("Error", "Error: " + error.message, "❌"); return; }
    loadReviews();
}

// ===================================
// MEMBER MANAGEMENT (Newsletter)
// ===================================

async function loadMembers() {
    const tbody = document.getElementById('members-list');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:var(--text-muted);">Loading members...</td></tr>';

    const { data: members, error } = await supabaseClient
        .from('newsletters')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:red;">Error: ${error.message}</td></tr>`;
        return;
    }

    const countEl = document.getElementById('members-count');
    if (countEl) countEl.innerText = members.length;

    if (members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:var(--text-muted); padding:2rem;">No members registered yet.</td></tr>';
        return;
    }

    tbody.innerHTML = members.map((m, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td style="font-weight:600; color:var(--primary);">${m.email}</td>
            <td style="color:var(--text-muted); font-size:0.9rem;">${new Date(m.created_at).toLocaleDateString()}</td>
            <td>
                <div style="display:flex; gap:0.5rem;">
                    <button class="btn-primary btn-small" onclick="openSinglePromoModal('${m.email}')" title="Send Offer"><i data-lucide="send" style="width:14px;height:14px;"></i> Send Offer</button>
                    <button class="btn-danger btn-small" onclick="deleteMember('${m.id}')" title="Remove Member"><i data-lucide="trash-2" style="width:14px;height:14px;"></i> Remove</button>
                </div>
            </td>
        </tr>
    `).join('');
    lucide.createIcons();
}

async function deleteMember(id) {
    if (!await showCustomConfirm("Remove Member", "Are you sure you want to remove this member? They will no longer receive offers.")) return;
    const { error } = await supabaseClient.from('newsletters').delete().eq('id', id);
    if (error) await showCustomAlert("Error", "Error: " + error.message, "❌");
    else loadMembers();
}

let targetPromoEmails = [];

function openPromoEmailModal() {
    targetPromoEmails = []; // Empty means all
    document.getElementById('promo-subject').value = '';
    document.getElementById('promo-message').value = '';
    document.getElementById('promo-modal').style.display = 'flex';
}

function openSinglePromoModal(email) {
    targetPromoEmails = [email];
    document.getElementById('promo-subject').value = 'Special Offer for You!';
    document.getElementById('promo-message').value = '';
    document.getElementById('promo-modal').style.display = 'flex';
}

function closePromoModal() {
    document.getElementById('promo-modal').style.display = 'none';
}

async function sendPromoEmail() {
    const subject = document.getElementById('promo-subject').value.trim();
    const message = document.getElementById('promo-message').value.trim();

    if (!subject || !message) {
        await showCustomAlert("Required Fields", "Please fill in both subject and message.", "✉️");
        return;
    }

    let emails = targetPromoEmails;
    if (emails.length === 0) {
        const { data: members } = await supabaseClient.from('newsletters').select('email');
        if (!members || members.length === 0) {
            await showCustomAlert("No Recipients", "No members found to send email to.", "👥");
            return;
        }
        emails = members.map(m => m.email);
    }

    const sendBtn = document.querySelector('#promo-modal .btn-primary');
    const originalContent = sendBtn.innerHTML;
    sendBtn.disabled = true;
    sendBtn.innerText = 'Sending...';

    try {
        const response = await fetch('https://kyubojrkltexsyizimrc.supabase.co/functions/v1/send-newsletter-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
                'apikey': SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                subject: subject,
                message: message,
                recipients: emails
            })
        });

        const result = await response.json();
        if (result.success) {
            await showCustomAlert("Success", `Promo email has been sent to ${emails.length} member(s).`, "✅");
            closePromoModal();
        } else {
            await showCustomAlert("Error", "Failed to send: " + (result.error || 'Unknown error'), "❌");
        }
    } catch (err) {
        console.error('Promo send error:', err);
        await showCustomAlert("Error", "An error occurred. Check console.", "❌");
    } finally {
        sendBtn.disabled = false;
        sendBtn.innerHTML = originalContent;
        lucide.createIcons();
    }
}

// ===================================
// MARKETING & FACEBOOK FEED
// ===================================

async function loadMarketingConfig() {
    const { data: urlSetting } = await supabaseClient.from('settings').select('value').eq('key', 'site-base-url').single();
    if (urlSetting && urlSetting.value) {
        const input = document.getElementById('base-url-input');
        if (input) input.value = urlSetting.value;
    }
}

async function generateFacebookFeed() {
    const baseUrlInput = document.getElementById('base-url-input');
    const baseUrl = baseUrlInput ? baseUrlInput.value.trim().replace(/\/$/, '') : '';

    if (!baseUrl) {
        await showCustomAlert("Required Field", "Please enter your website's base URL (e.g., https://mscosmetics.com)", "🌐");
        return;
    }

    // Save base URL for next time
    await supabaseClient.from('settings').upsert([{ key: 'site-base-url', value: baseUrl }]);

    const { data: products, error } = await supabaseClient.from('products').select('*');
    if (error || !products) {
        await showCustomAlert("Error", "Error fetching products: " + (error ? error.message : "No products found"), "❌");
        return;
    }

    // Facebook Catalog CSV Headers
    const headers = ["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"];

    const rows = products.map(p => {
        const cleanDesc = p.description ? p.description.replace(/<[^>]*>/g, '').replace(/[\r\n]+/g, ' ').replace(/"/g, '""') : "";
        const price = `${p.price} BDT`;
        const link = `${baseUrl}/product.html?id=${p.id}`;

        return [
            `"${p.id}"`,
            `"${p.title.replace(/"/g, '""')}"`,
            `"${cleanDesc}"`,
            `"in stock"`,
            `"new"`,
            `"${price}"`,
            `"${link}"`,
            `"${p.image_url}"`,
            `"MS Cosmetics"`
        ].join(",");
    });

    const csvContent = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const downloadLink = document.createElement("a");
    downloadLink.setAttribute("href", url);
    downloadLink.setAttribute("download", "facebook_catalog_feed.csv");
    downloadLink.style.visibility = 'hidden';
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    await showCustomAlert("Success", "Facebook Product Feed CSV has been generated and downloaded!", "✅");
}

async function copyProductLink(id) {
    let baseUrl = '';
    try {
        const { data: urlSetting } = await supabaseClient.from('settings').select('value').eq('key', 'site-base-url').single();
        if (urlSetting && urlSetting.value) {
            baseUrl = urlSetting.value.replace(/\/$/, '');
        }
    } catch (e) { }

    // Fallback to current domain if setting is missing or invalid
    if (!baseUrl) {
        baseUrl = window.location.origin;
    }

    // Construct the direct link with the ID parameter
    const productUrl = `${baseUrl}/product.html?id=${id}`;

    // Use the clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(productUrl).then(async () => {
            const btn = event.target.closest('button');
            if (btn) {
                const originalText = btn.innerHTML;
                btn.innerHTML = '✓ Copied!';
                btn.style.background = '#22c55e';
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                }, 2000);
            } else {
                await showCustomAlert("Success", "Product Link Copied!\n" + productUrl, "🔗");
            }
        }).catch(err => {
            prompt("Please copy the link below:", productUrl);
        });
    } else {
        prompt("Please copy the link below:", productUrl);
    }
}

// --- Meta Pixel Config Functions ---
async function loadPixelConfig() {
    try {
        const { data } = await supabaseClient.from('settings').select('value').eq('key', 'facebook-pixel-id').single();
        const input = document.getElementById('manage-pixel-id');
        if (input && data) {
            input.value = data.value || '';
        }
    } catch(e) {
        console.warn('Failed to load Meta Pixel ID:', e);
    }
}

async function adminSavePixelId() {
    const input = document.getElementById('manage-pixel-id');
    const pixelId = input ? input.value.trim() : '';
    
    try {
        const { error } = await supabaseClient.from('settings').upsert({ key: 'facebook-pixel-id', value: pixelId });
        if (error) throw error;
        await showCustomAlert('Saved!', 'Meta Pixel ID updated successfully!', '✅');
    } catch(e) {
        await showCustomAlert('Error', 'Failed to save Meta Pixel ID: ' + e.message, '❌');
    }
}

