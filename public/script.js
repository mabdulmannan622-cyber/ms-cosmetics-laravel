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

// Generic metadata extractor for product description
function extractMeta(description, metaId) {
    if (!description) return { cleanDesc: description || '', value: '' };
    const regex = new RegExp('<div id="' + metaId + '" style="display:\\s*none;?">([\\s\\S]*?)<\\/div>', 'i');
    const match = description.match(regex);
    if (match) {
        return { cleanDesc: description.replace(regex, ''), value: match[1].trim() };
    }
    return { cleanDesc: description, value: '' };
}

// Strip ALL hidden meta tags from description before displaying
function stripAllMeta(description) {
    if (!description) return '';
    return description.replace(/<div id="meta-[^"]*" style="display:\s*none;?">[\s\S]*?<\/div>/gi, '');
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide icons
    lucide.createIcons();

    // Theme toggle logic
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');

    // Check local storage for theme
    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            let newTheme = theme === 'light' ? 'dark' : 'light';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if (!themeIcon) return;
        if (theme === 'dark') {
            themeIcon.setAttribute('data-lucide', 'sun');
        } else {
            themeIcon.setAttribute('data-lucide', 'moon');
        }
        lucide.createIcons();
    }

    // Interactive buttons effect (Simple animation)
    const buttons = document.querySelectorAll('button');
    buttons.forEach(btn => {
        btn.addEventListener('mousedown', function () {
            this.style.transform = 'scale(0.95)';
        });
        btn.addEventListener('mouseup', function () {
            this.style.transform = '';
        });
        btn.addEventListener('mouseleave', function () {
            this.style.transform = '';
        });
    });

    // =====================
    // SEARCH FUNCTIONALITY
    // =====================
    initSearch();
});

// Global product cache for search
let _allProductsCache = null;

async function initSearch() {
    const searchInput = document.querySelector('.search-bar input');
    if (!searchInput) return;

    // Create search results dropdown
    const searchBar = document.querySelector('.search-bar');
    const dropdown = document.createElement('div');
    dropdown.id = 'search-dropdown';
    dropdown.style.cssText = 'position:absolute; top:100%; left:0; right:0; background:var(--bg-secondary,#fff); border:1px solid var(--border-color,#e5e5e5); border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,0.12); max-height:380px; overflow-y:auto; z-index:9999; display:none; margin-top:6px;';
    searchBar.style.position = 'relative';
    searchBar.appendChild(dropdown);

    // Load all products once for fast search
    async function loadProductCache() {
        if (_allProductsCache) return _allProductsCache;
        try {
            const { data } = await supabaseClient.from('products').select('id,title,price,category,image_url,description').order('created_at', { ascending: false });
            _allProductsCache = data || [];
        } catch(e) { _allProductsCache = []; }
        return _allProductsCache;
    }

    let searchTimeout;
    searchInput.addEventListener('input', async function() {
        clearTimeout(searchTimeout);
        const query = this.value.trim().toLowerCase();

        if (query.length < 1) {
            dropdown.style.display = 'none';
            dropdown.innerHTML = '';
            return;
        }

        searchTimeout = setTimeout(async () => {
            const products = await loadProductCache();
            const results = products.filter(p =>
                p.title.toLowerCase().includes(query) ||
                (p.category && p.category.toLowerCase().includes(query)) ||
                (p.description && p.description.toLowerCase().includes(query))
            );

            dropdown.innerHTML = '';

            if (results.length === 0) {
                dropdown.innerHTML = '<div style="padding:1rem 1.2rem; color:#888; font-size:0.9rem;">No products found for "' + query + '"</div>';
            } else {
                results.slice(0, 8).forEach(p => {
                    const item = document.createElement('div');
                    item.style.cssText = 'display:flex; align-items:center; gap:0.8rem; padding:0.7rem 1rem; cursor:pointer; border-bottom:1px solid var(--border-color,#eee); transition:background 0.15s;';
                    item.innerHTML = `
                        <img src="${p.image_url}" style="width:44px;height:44px;object-fit:cover;border-radius:8px;background:#f0f0f0;" onerror="this.src='assets/cosmetics_jar.png'">
                        <div style="flex:1;">
                            <div style="font-weight:600;font-size:0.9rem;">${p.title}</div>
                            <div style="font-size:0.8rem;color:#888;">${p.category}</div>
                        </div>
                        <div style="font-weight:700;color:var(--brand-primary,#CB4F35);">\u09f3${parseFloat(p.price).toLocaleString('en-IN')}</div>
                    `;
                    item.addEventListener('mouseenter', () => item.style.background = 'var(--bg-tertiary,#f5f5f5)');
                    item.addEventListener('mouseleave', () => item.style.background = '');
                    item.addEventListener('click', () => {
                        sessionStorage.setItem('currentProductData', JSON.stringify(p));
                        window.location.href = 'product.html';
                    });
                    dropdown.appendChild(item);
                });
            }

            dropdown.style.display = 'block';
        }, 200);
    });

    // Close dropdown on outside click
    document.addEventListener('click', function(e) {
        if (!searchBar.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    });

    // Handle Enter key — go to first result
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            const firstItem = dropdown.querySelector('div[style*="cursor:pointer"]');
            if (firstItem) firstItem.click();
        }
    });
}

// Newsletter Subscription Handler
async function handleNewsletterSubscribe() {
    const input = document.getElementById('newsletter-email');
    if (!input || !input.value.includes('@')) {
        alert("Please enter a valid email address!");
        return;
    }
    
    // Check if already subscribed
    const { data: existing } = await supabaseClient
        .from('newsletters')
        .select('id')
        .eq('email', input.value.trim())
        .single();

    if (existing) {
        alert("This email is already registered as a Premium Member!");
        input.value = '';
        return;
    }

    // Insert into Supabase
    const { error } = await supabaseClient
        .from('newsletters')
        .insert([{ email: input.value.trim() }]);

    if (error) {
        alert("Something went wrong. Please try again.");
        console.error(error);
        return;
    }

    // Create an overlay
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.style.cssText = 'position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.7); z-index:9999; display:flex; align-items:center; justify-content:center; backdrop-filter:blur(4px);';

    // Create the modal box
    const modal = document.createElement('div');
    modal.style.cssText = 'background:var(--bg-primary, #ffffff); padding:2.5rem; border-radius:15px; max-width:450px; text-align:center; box-shadow:0 20px 40px rgba(0,0,0,0.4); color:var(--text-primary, #111); border:1px solid var(--border-color, #eee);';

    modal.innerHTML = `
        <div style="font-size: 3.5rem; margin-bottom: 1rem; filter: drop-shadow(0 4px 10px rgba(245,166,35,0.3));">✨</div>
        <h3 style="font-size: 1.8rem; margin-bottom: 0.5rem; font-weight:700;">Welcome, Premium Member!</h3>
        <p style="margin-bottom: 2rem; line-height: 1.6; color: var(--text-secondary, #555); font-size:1.05rem;">
            Congratulations! Your email <strong>${input.value}</strong> has been added to our <strong>Premium Customer List</strong>.
            <br><br>Expect exclusive offers, early access, and special discounts directly in your inbox!
        </p>
        <button style="background-color: var(--brand-primary, #CB4F35); color: #fff; padding: 0.9rem 2.5rem; border: none; border-radius: 30px; cursor: pointer; font-weight: 700; font-size:1rem; transition:transform 0.2s;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" onclick="this.parentElement.parentElement.remove()">Got It, Thanks!</button>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    input.value = ''; // Reset input
}

// Start Flash Sale Timer
async function initFlashSale() {
    const saleContainer = document.getElementById('flash-sale-container');
    if (!saleContainer) return;

    // Fetch Admin Config from Supabase
    const { data: config, error } = await supabaseClient
        .from('flash_sale')
        .select('*')
        .single();

    if (error || !config || !config.is_active) {
        saleContainer.style.display = 'none';
        return;
    } else {
        saleContainer.style.display = 'flex';
    }

    // Assign discount dynamically
    const badge = document.getElementById('flash-badge');
    if (badge) badge.innerText = config.discount_percentage + "% OFF";

    // Fetch target product to show actual price
    if (config.target_product_id) {
        const { data: product } = await supabaseClient
            .from('products')
            .select('*')
            .eq('id', config.target_product_id)
            .single();

        if (product) {
            const originalPrice = parseFloat(product.price);
            const discountedPrice = Math.round(originalPrice * (1 - config.discount_percentage / 100));
            
            const descEl = document.getElementById('flash-sale-desc');
            if (descEl) {
                descEl.innerHTML = `<strong>${product.title}</strong><br>
                    <span style="font-size:1.2rem; color: #f8c1b8;">Original: ৳${originalPrice.toLocaleString('en-IN')}</span>
                    <span style="font-size:1.5rem; font-weight:bold; margin-left:0.5rem; color: #fff;">Sale: ৳${discountedPrice.toLocaleString('en-IN')}</span>`;
            }

            // Update "Grab the Offer" button to link to target product
            const grabBtn = saleContainer.querySelector('.btn-white');
            if (grabBtn) {
                grabBtn.onclick = function() {
                    sessionStorage.setItem('currentProductData', JSON.stringify(product));
                    window.location.href = 'product.html';
                };
            }
        }
    }

    // Set end date
    const endDate = new Date(config.end_date).getTime();

    const timerInterval = setInterval(function() {
        const now = new Date().getTime();
        const distance = endDate - now;

        if (distance <= 0) {
            clearInterval(timerInterval);
            const header = document.getElementById('flash-sale-header');
            if (header) header.innerText = "OFFER EXPIRED";
            const ct = document.getElementById('countdown-timer');
            if (ct) ct.style.display = 'none';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (document.getElementById('cd-days')) document.getElementById('cd-days').innerText = String(days).padStart(2, '0');
        if (document.getElementById('cd-hours')) document.getElementById('cd-hours').innerText = String(hours).padStart(2, '0');
        if (document.getElementById('cd-mins')) document.getElementById('cd-mins').innerText = String(minutes).padStart(2, '0');
        if (document.getElementById('cd-secs')) document.getElementById('cd-secs').innerText = String(seconds).padStart(2, '0');
    }, 1000);
}

async function initSocialLinks() {
    const { data: settings } = await supabaseClient.from('settings').select('*');
    if (!settings) return;

    settings.forEach(s => {
        if (s.key === 'social-wa') {
            let numberVal = s.value.replace(/[^0-9]/g, '');
            // Auto prefix Bangladesh country code if missing
            if (numberVal.startsWith('01') && numberVal.length === 11) {
                numberVal = '88' + numberVal;
            }
            const link = "https://wa.me/" + numberVal;
            const floatWa = document.querySelector('.floating-whatsapp');
            if (floatWa) floatWa.href = link;
        } else {
            let site = "";
            if (s.key === 'social-fb') site = "facebook";
            else if (s.key === 'social-ig') site = "instagram";
            else if (s.key === 'social-yt') site = "youtube";
            else if (s.key === 'social-tt') site = "tiktok";

            if (site) {
                const linkTags = document.querySelectorAll(`a[href*="${site}"]`);
                linkTags.forEach(tag => tag.href = s.value);
            }
            
            // Fallback for direct IDs if present
            const linkTagById = document.querySelector(`a[id="${s.key}"]`);
            if (linkTagById) linkTagById.href = s.value;
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initFlashSale();
    initSocialLinks();
});

// ==========================================
// DYNAMIC PRODUCT ROUTING
// ==========================================
// Save clicked product to session storage BEFORE navigating away
document.addEventListener('click', function (e) {
    const card = e.target.closest('.product-card');
    if (card) {
        // If we attached full JSON to the card (dynamic)
        const rawData = card.getAttribute('data-product');
        if (rawData) {
            sessionStorage.setItem('currentProductData', rawData);
        } else {
            // Static fallback
            const img = card.querySelector('.product-image');
            const title = card.querySelector('.product-title');
            const price = card.querySelector('.product-price');

            if (img && title && price) {
                // mock basic data if mostly static
                const fallbackData = {
                    title: title.innerText,
                    price: price.innerText.replace(/[^0-9]/g, ''),
                    image_url: img.getAttribute('src')
                };
                sessionStorage.setItem('currentProductData', JSON.stringify(fallbackData));
            }
        }
    }
}, true); // Capture phase is important so this triggers before inline onclick

// Load clicked product to product.html and cart.html
document.addEventListener('DOMContentLoaded', () => {
    const prodDataStr = sessionStorage.getItem('currentProductData');
    if (window.location.pathname.toLowerCase().includes('product.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const urlId = urlParams.get('id');

        async function initProductPage() {
            let p = null;

            // 1. High Priority: Load from URL ID (for direct links from Facebook/Search)
            if (urlId && typeof supabaseClient !== 'undefined') {
                try {
                    const { data, error } = await supabaseClient.from('products').select('*').eq('id', urlId).single();
                    if (data) {
                        p = data;
                        // Important: Override session storage so cart.html sees THIS product
                        sessionStorage.setItem('currentProductData', JSON.stringify(p));
                    } else if (error) {
                        console.error("Product fetch error:", error);
                    }
                } catch (err) {
                    console.error("Database connection failed:", err);
                }
            }

            // 2. Fallback: Load from Session Storage (for internal site navigation)
            if (!p && prodDataStr) {
                try {
                    p = JSON.parse(prodDataStr);
                } catch(e) { p = null; }
            }

            // If no product found, show a message or redirect
            if (!p) {
                const mainTitle = document.getElementById('mainProductTitle');
                if (mainTitle) mainTitle.innerText = "Product Not Found";
                return;
            }
            
            // Populate Product Data
            document.title = (p.title || 'Product') + ' - MS Cosmetics';

            const mainImg = document.getElementById('mainImage');
            if (mainImg && p.image_url) mainImg.src = p.image_url;

            const title = document.getElementById('mainProductTitle');
            if (title) title.innerText = p.title;

            // SEO Meta Tags
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute('content', `Buy ${p.title} at MS Cosmetics. ${p.category || ''} category. Price: ৳${p.price}. Order Now!`);
            }

            const categoryLabel = document.getElementById('product-cat');
            if (categoryLabel) categoryLabel.innerText = p.category ? p.category.toUpperCase() : "MS COSMETICS";

            const priceEl = document.getElementById('mainProductPrice');
            const oldPriceEl = document.getElementById('mainProductOldPrice');
            const { cleanDesc, oldPrice } = extractOldPrice(p.description || '');
            // Extract limited edition and delivery charge from metadata
            const r1 = extractMeta(cleanDesc, 'meta-limited');
            const r2 = extractMeta(r1.cleanDesc, 'meta-delivery-inside');
            const r3 = extractMeta(r2.cleanDesc, 'meta-delivery-outside');
            const isLimited = r1.value === '1';
            const deliveryInside = r2.value ? parseInt(r2.value) : null;
            const deliveryOutside = r3.value ? parseInt(r3.value) : null;
            const visibleDesc = stripAllMeta(r3.cleanDesc);

            // Store delivery info in session for cart.html
            sessionStorage.setItem('productDeliveryInside', deliveryInside !== null ? deliveryInside : '');
            sessionStorage.setItem('productDeliveryOutside', deliveryOutside !== null ? deliveryOutside : '');

            // Show/hide Limited Edition badge
            const badge = document.querySelector('.badge-limited');
            if (badge) badge.style.display = isLimited ? '' : 'none';

            if (priceEl && p.price) {
                priceEl.innerText = '৳' + p.price;
                if (oldPriceEl) {
                    if (oldPrice) {
                        oldPriceEl.innerText = '৳' + parseFloat(oldPrice).toLocaleString('en-IN');
                        oldPriceEl.style.display = '';
                    } else {
                        oldPriceEl.style.display = 'none';
                    }
                }
            }

            const descEl = document.getElementById('mainProductDesc');
            if (descEl) descEl.innerHTML = visibleDesc;

            // Populate Colors
            const colorSection = document.getElementById('color-section');
            const dynamicColors = document.getElementById('dynamic-colors');
            if (p.colors && p.colors.length > 0) {
                if (colorSection) colorSection.style.display = 'block';
                if (dynamicColors) {
                    dynamicColors.innerHTML = '';
                    p.colors.forEach((c, idx) => {
                        const dot = document.createElement('div');
                        dot.className = idx === 0 ? 'color-dot active' : 'color-dot';
                        
                        let colorValue = c;
                        let colorName = '';
                        if (c && c.includes('|')) {
                            const parts = c.split('|');
                            colorValue = parts[0];
                            colorName = parts[1];
                        }
                        
                        dot.style.backgroundColor = colorValue;
                        dot.setAttribute('data-color', colorValue);
                        if (colorName) dot.title = colorName;
                        
                        dot.onclick = function() {
                            this.classList.toggle('active');
                        };
                        dynamicColors.appendChild(dot);
                    });
                }
            } else if (colorSection) {
                colorSection.style.display = 'none';
            }

            // Populate Sizes
            const sizeSection = document.getElementById('size-section');
            const dynamicSizes = document.getElementById('dynamic-sizes');
            if (p.sizes && p.sizes.length > 0) {
                if (sizeSection) sizeSection.style.display = 'block';
                if (dynamicSizes) {
                    dynamicSizes.innerHTML = '';
                    p.sizes.forEach((s, idx) => {
                        const box = document.createElement('div');
                        box.className = idx === 0 ? 'size-box active' : 'size-box';
                        box.innerText = s;
                        box.onclick = function() {
                            this.classList.toggle('active');
                        };
                        dynamicSizes.appendChild(box);
                    });
                }
            } else if (sizeSection) {
                sizeSection.style.display = 'none';
            }

            // Populate Gallery
            const thumbContainer = document.getElementById('product-thumbnails');
            if (thumbContainer) {
                thumbContainer.innerHTML = '';
                const allImages = (p.images && p.images.length > 0) ? p.images : [p.image_url];
                allImages.forEach((imgUrl, idx) => {
                    if (!imgUrl) return;
                    const t = document.createElement('img');
                    t.src = imgUrl;
                    t.className = idx === 0 ? 'thumbnail active' : 'thumbnail';
                    t.setAttribute('onclick', 'changeImage(this)');
                    thumbContainer.appendChild(t);
                });
            }
        }
        initProductPage();
    }

    if (window.location.pathname.toLowerCase().includes('cart.html')) {
        if (prodDataStr) {
            const p = JSON.parse(prodDataStr);
            const cImg = document.getElementById('cart-item-img');
            if (cImg) cImg.src = p.image_url;
            const cTitle = document.getElementById('cart-item-title');
            if (cTitle) cTitle.innerText = p.title;

            if (p.price) {
                const priceValEl = document.getElementById('price-val');
                if (priceValEl) priceValEl.innerText = p.price.toLocaleString('en-IN');
                const cOldPrice = document.getElementById('cart-item-old-price');
                if (cOldPrice) cOldPrice.innerText = "৳" + Math.round(p.price * 1.1).toLocaleString('en-IN');
            }
        }
    }

    // Call live rendering
    renderLiveProducts();
});

// ==========================================
// DYNAMIC HOMEPAGE / RECENT PRODUCTS RENDER
// ==========================================
async function renderLiveProducts() {
    const grid = document.getElementById('category-grid');
    if (!grid) return;

    // Clear static placeholders immediately
    grid.innerHTML = '';

    const { data: products, error } = await supabaseClient
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

    if (error || !products || products.length === 0) {
        grid.innerHTML = '<p style=\"text-align:center; width:100%; grid-column:1/-1;\">Welcome to MS Cosmetics! More products coming soon.</p>';
        return;
    }

    const path = window.location.pathname.toLowerCase();
    // Check if the page is the homepage based on elements present in the DOM
    const isHomePage = document.getElementById('testimonials-grid') !== null || document.getElementById('home-men-grid') !== null;

    function createCard(p) {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.cursor = 'pointer';
        card.setAttribute('data-product', JSON.stringify(p));
        card.innerHTML = `
            <img src="${p.image_url}" alt="${p.title}" class="product-image" style="object-fit:cover;" loading="lazy">
            <h3 class="product-title">${p.title}</h3>
            <p class="product-price">৳${p.price}</p>
            <button class="btn-add-bag" onclick="event.stopPropagation(); window.location.href='product.html'">Add to Bag</button>
        `;
        card.onclick = () => window.location.href = 'product.html';
        return card;
    }

    function populateGrid(gridId, productList, limit = null) {
        const grid = document.getElementById(gridId);
        if (!grid) return;
        grid.innerHTML = '';
        if (!productList || productList.length === 0) {
            grid.innerHTML = '<p style="text-align:center; width:100%; grid-column:1/-1;">No products available matching this category yet.</p>';
            return;
        }
        const list = limit ? productList.slice(0, limit) : productList;
        list.forEach(p => grid.appendChild(createCard(p)));
    }

    if (isHomePage) {
        // Populate New Arrivals (limit 8)
        populateGrid('category-grid', products, 8);
        
        // Populate distinct category rows
        populateGrid('home-men-grid', products.filter(p => p.category === 'Men'), 4);
        populateGrid('home-women-grid', products.filter(p => p.category === 'Women'), 4);
        populateGrid('home-kids-grid', products.filter(p => p.category === 'Kids'), 4);
        populateGrid('home-cosmetics-grid', products.filter(p => p.category === 'Cosmetics'), 4);
        populateGrid('home-electronics-grid', products.filter(p => p.category === 'Electronics'), 4);
    } else {
        // Category Page rendering
        let filteredProducts = products;
        const cleanPath = path.replace(/\/$/, '').split('/').pop().replace('.html', '');
        
        if (cleanPath === 'women') {
            filteredProducts = products.filter(p => p.category === 'Women');
        } else if (cleanPath === 'men') {
            filteredProducts = products.filter(p => p.category === 'Men');
        } else if (cleanPath === 'kids') {
            filteredProducts = products.filter(p => p.category === 'Kids');
        } else if (cleanPath === 'cosmetics') {
            filteredProducts = products.filter(p => p.category === 'Cosmetics');
        } else if (cleanPath === 'electronics') {
            filteredProducts = products.filter(p => p.category === 'Electronics');
        }
        
        populateGrid('category-grid', filteredProducts);
    }
}
