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
        btn.addEventListener('mousedown', function() {
            this.style.transform = 'scale(0.95)';
        });
        btn.addEventListener('mouseup', function() {
            this.style.transform = '';
            // if it has hover effect it will handle translation naturally
        });
        btn.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });
});

// Newsletter Subscription Handler
function handleNewsletterSubscribe() {
    const input = document.getElementById('newsletter-email');
    if (!input || !input.value.includes('@')) {
        alert("Please enter a valid email address!");
        return;
    }
    
    // Create an overlay
    const overlay = document.createElement('div');
    overlay.style.position = 'fixed';
    overlay.style.top = '0';
    overlay.style.left = '0';
    overlay.style.width = '100vw';
    overlay.style.height = '100vh';
    overlay.style.backgroundColor = 'rgba(0,0,0,0.6)';
    overlay.style.zIndex = '9999';
    overlay.style.display = 'flex';
    overlay.style.alignItems = 'center';
    overlay.style.justifyContent = 'center';

    // Create the modal box
    const modal = document.createElement('div');
    modal.style.backgroundColor = 'var(--bg-primary, #ffffff)';
    modal.style.padding = '2rem';
    modal.style.borderRadius = '8px';
    modal.style.maxWidth = '400px';
    modal.style.textAlign = 'center';
    modal.style.boxShadow = '0 10px 30px rgba(0,0,0,0.3)';
    modal.style.color = 'var(--text-primary, #333)';

    modal.innerHTML = `
        <div style="font-size: 3rem; color: #f5a623; margin-bottom: 1rem;">&#9993;</div>
        <h3 style="font-size: 1.5rem; margin-bottom: 1rem;">Verification Sent</h3>
        <p style="margin-bottom: 1.5rem; line-height: 1.6; color: var(--text-secondary, #666);">
            A verification link has been sent to <strong>${input.value}</strong>.
            <br><br>Please check your inbox and verify your email to confirm the 15% discount offer!
        </p>
        <button style="background-color: var(--text-primary, #111); color: var(--bg-primary, #fff); padding: 0.8rem 2rem; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;" onclick="this.parentElement.parentElement.remove()">Got It</button>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Clear the input
}

// Start Flash Sale Timer
function initFlashSale() {
    const saleContainer = document.getElementById('flash-sale-container');
    if (!saleContainer) return;

    // Retrieve Admin Config from Local Storage
    const adminConfig = JSON.parse(localStorage.getItem('flashSaleConfig')) || {
        isActive: true,
        endDate: new Date().getTime() + 1000*60*60*24*3, // 3 days default fallback
        discountPercentage: 15,
        targetProduct: ""
    };

    if (!adminConfig.isActive) {
        saleContainer.style.display = 'none';
        return;
    } else {
        saleContainer.style.display = 'flex'; // ensure visible
    }

    // Assign discount dynamically
    const badge = document.getElementById('flash-badge');
    if (badge) {
        badge.innerText = adminConfig.discountPercentage + "% OFF";
    }

    // Update the Grab Offer button to point to the specific product if requested
    if (adminConfig.targetProduct) {
        const products = JSON.parse(localStorage.getItem('adminProducts')) || [];
        const targeted = products.find(p => p.id == adminConfig.targetProduct);
        if (targeted) {
            saleContainer.querySelector('button').onclick = function(e) {
                // Mimic the exact routing behavior
                sessionStorage.setItem('currentProductImage', targeted.image || targeted.images[0]);
                sessionStorage.setItem('currentProductTitle', targeted.title);
                sessionStorage.setItem('currentProductPrice', "৳ " + targeted.price);
                window.location.href = 'product.html';
                e.stopPropagation();
            };
        }
    }

    // Set end date based on duration
    const endDate = parseInt(adminConfig.endDate);

    const timerInterval = setInterval(function() {
        const now = new Date().getTime();
        const distance = endDate - now;

        if (distance <= 0 || !endDate) {
            clearInterval(timerInterval);
            const header = document.getElementById('flash-sale-header');
            if (header) header.innerText = "OFFER EXPIRED";
            const desc = document.getElementById('flash-sale-desc');
            if (desc) desc.innerText = "This flash sale has ended. Stay tuned for the next one!";
            
            const ct = document.getElementById('countdown-timer');
            if (ct) ct.style.display = 'none';
            if (badge) badge.style.display = 'none';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const elDays = document.getElementById('cd-days');
        const elHours = document.getElementById('cd-hours');
        const elMins = document.getElementById('cd-mins');
        const elSecs = document.getElementById('cd-secs');

        if (elDays) elDays.innerText = String(days).padStart(2, '0');
        if (elHours) elHours.innerText = String(hours).padStart(2, '0');
        if (elMins) elMins.innerText = String(minutes).padStart(2, '0');
        if (elSecs) elSecs.innerText = String(seconds).padStart(2, '0');
        
    }, 1000);
}

function initSocialLinks() {
    const config = JSON.parse(localStorage.getItem('socialConfig'));
    if (!config) return;

    // Normal footprint
    if(config['social-fb']) {
        const f = document.querySelector('a[title="Facebook"]');
        if(f) f.href = config['social-fb'];
    }
    if(config['social-ig']) {
        const i = document.querySelector('a[title="Instagram"]');
        if(i) i.href = config['social-ig'];
    }
    if(config['social-yt']) {
        const y = document.querySelector('a[title="YouTube"]');
        if(y) y.href = config['social-yt'];
    }
    if(config['social-tt']) {
        const t = document.querySelector('a[title="TikTok"]');
        if(t) t.href = config['social-tt'];
    }
    // WhatsApp Links
    if(config['social-wa']) {
        const num = config['social-wa'];
        const link = "https://wa.me/" + num.replace(/[^0-9]/g, '');
        // Footer Whatsapp
        const fWa = document.querySelector('a[title="Chat on WhatsApp"]');
        if(fWa) fWa.href = link;
        
        // Floating Whatsapp
        const floatWa = document.querySelector('.floating-whatsapp');
        if(floatWa) floatWa.href = link;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initFlashSale();
    initSocialLinks();
});

// ==========================================
// DYNAMIC PRODUCT ROUTING
// ==========================================
// Save clicked product to session storage BEFORE navigating away
document.addEventListener('click', function(e) {
    const card = e.target.closest('.product-card');
    if (card) {
        const img = card.querySelector('.product-image');
        const title = card.querySelector('.product-title');
        const price = card.querySelector('.product-price');
        
        if (img && title && price) {
            sessionStorage.setItem('currentProductImage', img.getAttribute('src'));
            sessionStorage.setItem('currentProductTitle', title.innerText);
            sessionStorage.setItem('currentProductPrice', price.innerText);
        }
    }
}, true); // Capture phase is important so this triggers before inline onclick

// Load clicked product to product.html and cart.html
document.addEventListener('DOMContentLoaded', () => {
    const pImg = sessionStorage.getItem('currentProductImage');
    const pTitle = sessionStorage.getItem('currentProductTitle');
    const pPrice = sessionStorage.getItem('currentProductPrice');

    if (window.location.pathname.toLowerCase().includes('product.html')) {
        if (pImg) {
            const mainImg = document.getElementById('mainImage');
            if (mainImg) mainImg.src = pImg;
        }
        if (pTitle) {
            const h1 = document.getElementById('mainProductTitle');
            if (h1) h1.innerText = pTitle;
            document.title = pTitle + ' - MS Cosmetics';
            
            // optional: update breadcrumb title with product name
            const breadcrumbs = document.querySelectorAll('.breadcrumb span');
            if (breadcrumbs.length > 0) {
                breadcrumbs[breadcrumbs.length - 1].innerText = pTitle;
            }
        }
        if (pPrice) {
            const priceEl = document.getElementById('mainProductPrice');
            if (priceEl) priceEl.innerText = pPrice;
        }
    }

    if (window.location.pathname.toLowerCase().includes('cart.html')) {
        if (pImg) {
            const cImg = document.getElementById('cart-item-img');
            if (cImg) cImg.src = pImg;
        }
        if (pTitle) {
            const cTitle = document.getElementById('cart-item-title');
            if (cTitle) cTitle.innerText = pTitle;
        }
        if (pPrice) {
            const cOldPrice = document.getElementById('cart-item-old-price');
            // Mock an old price (+10%)
            if (cOldPrice) {
                const num = parseInt(pPrice.replace(/[^0-9]/g, ''));
                cOldPrice.innerText = "৳" + Math.round(num * 1.1).toLocaleString('en-IN');
            }
        }
    }
    
    // Call live rendering
    renderLiveProducts();
});

// ==========================================
// DYNAMIC HOMEPAGE / RECENT PRODUCTS RENDER
// ==========================================
function renderLiveProducts() {
    const grid = document.getElementById('category-grid');
    if (!grid) return; // Only run if the grid exists on this page

    const products = JSON.parse(localStorage.getItem('adminProducts')) || [];
    if (products.length === 0) return; // If local storage is empty, keep the static HTML

    grid.innerHTML = ''; // Clear static items

    // Decide how many to show, and filter by category based on filename (Optional)
    let filteredProducts = products;
    const path = window.location.pathname.toLowerCase();
    
    if (path.includes('men.html')) {
        filteredProducts = products.filter(p => p.category === 'Men');
    } else if (path.includes('women.html')) {
        filteredProducts = products.filter(p => p.category === 'Women');
    } else if (path.includes('kids.html')) {
        filteredProducts = products.filter(p => p.category === 'Kids');
    } else if (path.includes('cosmetics.html')) {
        filteredProducts = products.filter(p => p.category === 'Cosmetics');
    } else {
        // On index page, maybe limit to newest 8?
        filteredProducts = products.slice(0, 8);
    }

    if(filteredProducts.length === 0) {
        grid.innerHTML = '<p style="text-align:center; width:100%; grid-column:1/-1;">No products available matching this category yet.</p>';
        return;
    }

    filteredProducts.forEach(p => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.style.cursor = 'pointer';

        // Using exactly the same styling rules from index.html
        card.innerHTML = `
            <img src="${p.image || p.images[0]}" alt="${p.title}" class="product-image" style="object-fit:cover;">
            <h3 class="product-title">${p.title}</h3>
            <p class="product-price">৳${p.price}</p>
            <button class="btn-add-bag" onclick="event.stopPropagation(); window.location.href='product.html'">Add to Bag</button>
        `;

        grid.appendChild(card);
    });
}
