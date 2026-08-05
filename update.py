import os
import glob

# The HTML snippet for the 4 company links
company_links = """                <h4>Company</h4>
                <ul>
                    <li><a href="about.html">About Us</a></li>
                    <li><a href="sustainability.html">Sustainability</a></li>
                    <li><a href="returns.html">Returns</a></li>
                    <li><a href="delivery.html">Delivery</a></li>
                </ul>"""

social_links = """                <h4>Social Media</h4>
                <div class="social-links">
                    <a href="#"><i data-lucide="facebook"></i></a>
                    <a href="#"><i data-lucide="instagram"></i></a>
                    <a href="#"><i data-lucide="twitter"></i></a>
                    <a href="https://wa.me/8801234567890" target="_blank" title="WhatsApp"><svg fill="currentColor" viewBox="0 0 24 24" width="20px" height="20px"><path d="M11.99 2C6.47 2 2 6.48 2 12c0 1.76.46 3.42 1.25 4.89L2 22l5.24-1.18c1.43.74 3.05 1.18 4.75 1.18 5.52 0 10-4.48 10-10S17.51 2 11.99 2zm0 18.17c-1.46 0-2.87-.38-4.13-1.07l-.3-.16-3.07.7.83-2.95-.19-.3C4.38 15.06 4 13.58 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8.01 8zM16.3 14.8c-.24-.12-1.4-.69-1.62-.77-.21-.08-.37-.12-.52.12-.15.24-.61.77-.75.93-.14.16-.28.18-.52.06-.24-.12-1-.37-1.91-1.18-.7-.63-1.18-1.41-1.32-1.65-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.52-1.26-.71-1.72-.19-.46-.38-.4-.52-.41-.14-.01-.3-.01-.46-.01-.16 0-.41.06-.63.3-.22.24-.85.83-.85 2.03 0 1.2.87 2.36.99 2.52.12.16 1.7 2.62 4.14 3.67.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.48-.07 1.4-.57 1.6-1.12.19-.55.19-1.02.13-1.12-.06-.11-.22-.17-.46-.29z"/></svg></a>
                </div>"""

floating_whatsapp = """    <a href="https://wa.me/8801234567890" target="_blank" class="floating-whatsapp">
        <svg fill="#fff" viewBox="0 0 24 24" width="35px" height="35px"><path d="M11.99 2C6.47 2 2 6.48 2 12c0 1.76.46 3.42 1.25 4.89L2 22l5.24-1.18c1.43.74 3.05 1.18 4.75 1.18 5.52 0 10-4.48 10-10S17.51 2 11.99 2zm0 18.17c-1.46 0-2.87-.38-4.13-1.07l-.3-.16-3.07.7.83-2.95-.19-.3C4.38 15.06 4 13.58 4 12c0-4.41 3.59-8 8-8s8 3.59 8 8-3.59 8-8.01 8zM16.3 14.8c-.24-.12-1.4-.69-1.62-.77-.21-.08-.37-.12-.52.12-.15.24-.61.77-.75.93-.14.16-.28.18-.52.06-.24-.12-1-.37-1.91-1.18-.7-.63-1.18-1.41-1.32-1.65-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.52-1.26-.71-1.72-.19-.46-.38-.4-.52-.41-.14-.01-.3-.01-.46-.01-.16 0-.41.06-.63.3-.22.24-.85.83-.85 2.03 0 1.2.87 2.36.99 2.52.12.16 1.7 2.62 4.14 3.67.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.48-.07 1.4-.57 1.6-1.12.19-.55.19-1.02.13-1.12-.06-.11-.22-.17-.46-.29z"/></svg>
    </a>
    <script src="script.js"></script>"""

import re

for file in glob.glob("*.html"):
    with open(file, "r", encoding="utf-8") as f:
        content = f.read()
    
    # 1. Update Company links
    # Try to find the company block
    content = re.sub(r'<h4>Company</h4>[\s\S]*?</ul>', company_links, content)
    
    # 2. Update Social links
    content = re.sub(r'<h4>Social Media</h4>[\s\S]*?</div>', social_links, content)
    
    # 3. Add floating whatsapp before script.js
    if 'class="floating-whatsapp"' not in content:
        content = content.replace('<script src="script.js"></script>', floating_whatsapp)
        
    with open(file, "w", encoding="utf-8") as f:
        f.write(content)

print("Updated HTML files.")
