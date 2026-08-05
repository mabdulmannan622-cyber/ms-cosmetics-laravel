$filePath = 'c:\Users\User\Desktop\ms cosmetics\index.html'
$content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)

# Remove the static Women's Fashion section through Beauty & Cosmetics section
# These are the duplicate sections - we keep the dynamic ones above (home-men-grid, etc.)

# Pattern: from "<!-- Women's Fashion -->" to just before "<!-- Testimonials -->"
$startMarker = "    <!-- Women's Fashion -->"
$endMarker = "    <!-- Testimonials -->"

$startIdx = $content.IndexOf($startMarker)
$endIdx = $content.IndexOf($endMarker)

if ($startIdx -ge 0 -and $endIdx -gt $startIdx) {
    $before = $content.Substring(0, $startIdx)
    $after = $content.Substring($endIdx)
    $newContent = $before + "`r`n" + $after
    [System.IO.File]::WriteAllText($filePath, $newContent, [System.Text.Encoding]::UTF8)
    Write-Host "SUCCESS: Removed static duplicate sections (chars $startIdx to $endIdx)"
} else {
    Write-Host "Markers not found. Start=$startIdx, End=$endIdx"
    # Try to find what's there
    $idx1 = $content.IndexOf("Women")
    Write-Host "First 'Women' at: $idx1"
    $idx2 = $content.IndexOf("Testimonials")
    Write-Host "First 'Testimonials' at: $idx2"
}
