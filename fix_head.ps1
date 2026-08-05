$filePath = 'c:\Users\User\Desktop\ms cosmetics\index.html'
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# The head section is missing. Insert the correct head before <nav class="navbar">
$headBlock = @"
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=5.0">
    <title>MS Cosmetics - Home</title>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>
    <link rel="stylesheet" href="styles.css">
    <style>
        /* Home Specific Styles */
        .hero-section {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            padding: 4rem 5%; display: flex; align-items: center;
            justify-content: space-between; overflow: hidden;
            border-bottom: 1px solid var(--border-color);
        }
        [data-theme="dark"] .hero-section { background: linear-gradient(135deg, #1c2128 0%, #2a313c 100%); }
        .hero-content { flex: 1; }
        .hero-title { font-size: 4rem; font-weight: 800; line-height: 1.1; margin-bottom: 1rem; }
        .hero-subtitle { font-size: 1.2rem; color: var(--text-secondary); margin-bottom: 2rem; max-width: 500px; }
        .hero-buttons { display: flex; gap: 1rem; }
        .btn-outline { background-color: transparent; color: var(--text-primary); border: 2px solid var(--text-primary); padding: 0.8rem 2rem; border-radius: 30px; font-weight: 600; }
        .hero-images { flex: 1; display: flex; justify-content: flex-end; position: relative; }
        .hero-image-main { width: 300px; height: 400px; object-fit: cover; border-radius: 20px; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1); }
        .category-circles { display: flex; justify-content: center; gap: 3rem; padding: 3rem 5%; }
        .cat-item { display: flex; flex-direction: column; align-items: center; gap: 0.8rem; }
        .cat-circle { width: 80px; height: 80px; border-radius: 50%; overflow: hidden; border: 2px solid transparent; transition: all 0.3s ease; }
        .cat-item:hover .cat-circle { border-color: var(--brand-primary); transform: scale(1.05); }
        .cat-circle img { width: 100%; height: 100%; object-fit: cover; }
        .flash-sale { background-color: var(--brand-primary); color: white; padding: 2rem 5%; border-radius: 40px; margin: 2rem 5%; display: flex; justify-content: space-between; align-items: center; }
        .flash-sale h2 { font-size: 2rem; margin-bottom: 0.5rem; }
        .btn-white { background-color: white; color: var(--brand-primary); padding: 0.8rem 2rem; border-radius: 30px; font-weight: 600; }
        .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; margin-top: 4rem; }
        .product-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
        @media (max-width: 1200px) { .product-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 768px) { .product-grid { grid-template-columns: repeat(2, 1fr); gap: 0.8rem; } }
        .kids-corner-bg { background-color: rgba(245, 230, 230, 0.5); padding: 4rem 5%; margin-top: 4rem; }
        [data-theme="dark"] .kids-corner-bg { background-color: rgba(60, 40, 40, 0.2); }
        .newsletter { background-color: #5B403D; color: white; padding: 4rem 5%; border-radius: 20px; margin: 4rem 5%; text-align: center; }
        [data-theme="dark"] .newsletter { background-color: #3e2825; }
        .newsletter h2 { font-size: 2.5rem; margin-bottom: 1rem; }
        .newsletter-form { display: flex; max-width: 500px; margin: 2rem auto 0; background-color: rgba(0,0,0,0.3); border-radius: 30px; padding: 0.5rem; }
        .newsletter-form input { flex: 1; background: transparent; border: none; padding: 0.8rem 1.5rem; color: white; }
        .newsletter-form input::placeholder { color: rgba(255,255,255,0.7); }
        .newsletter-form button { background-color: var(--brand-primary); color: white; padding: 0.8rem 2rem; border-radius: 25px; font-weight: 600; }
    </style>
</head>
<body>

    <!-- Navbar -->
"@

$content = $content -replace '(?s)<head>\s*<nav', ($headBlock + "`r`n    <nav")
[System.IO.File]::WriteAllText($filePath, $content, [System.Text.Encoding]::UTF8)
Write-Host "SUCCESS: Head section restored"
