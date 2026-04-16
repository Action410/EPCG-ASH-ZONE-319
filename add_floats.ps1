$htmlFiles = @(
    "C:\Users\Action Man\Desktop\EP\landing-page\index.html",
    "C:\Users\Action Man\Desktop\EP\landing-page\history.html",
    "C:\Users\Action Man\Desktop\EP\landing-page\executive.html",
    "C:\Users\Action Man\Desktop\EP\landing-page\learning.html",
    "C:\Users\Action Man\Desktop\EP\landing-page\teachers.html",
    "C:\Users\Action Man\Desktop\EP\landing-page\gallery.html"
)

$floatsHtml = @"
    <!-- Global Floating Engagement Buttons -->
    <a href="https://chat.whatsapp.com/CL8wttHakAd7QuI1ekD8hy?mode=gi_t" target="_blank" class="whatsapp-float">
        <i class="fab fa-whatsapp"></i>
    </a>
    <button class="share-float" onclick="shareWebsite()">
        <i class="fas fa-share-alt"></i>
    </button>
    <style>
        .whatsapp-float {
            position: fixed;
            bottom: 25px;
            right: 25px;
            width: 60px;
            height: 60px;
            background-color: #25d366;
            color: #FFF;
            border-radius: 50%;
            text-align: center;
            font-size: 30px;
            box-shadow: 2px 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.3s ease;
            text-decoration: none;
        }
        .whatsapp-float:hover {
            transform: scale(1.1);
            color: white;
        }
        
        .share-float {
            position: fixed;
            bottom: 25px;
            left: 25px;
            width: 60px;
            height: 60px;
            background-color: var(--primary-blue, #1565C0);
            color: #FFF;
            border-radius: 50%;
            text-align: center;
            font-size: 24px;
            box-shadow: 2px 2px 10px rgba(0,0,0,0.2);
            z-index: 1000;
            border: none;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.3s ease;
        }
        .share-float:hover {
            transform: scale(1.1);
        }
    </style>
    <script>
        function shareWebsite() {
            const shareData = {
                title: 'EPCG Ashiaman Zone Children Ministry',
                text: 'Check out our ministry platform!',
                url: 'https://epcg-ash-zone-319.vercel.app'
            };
            if (navigator.share) {
                navigator.share(shareData).catch(console.error);
            } else {
                navigator.clipboard.writeText(shareData.url);
                if(window.showToast) window.showToast('Link copied to clipboard!');
                else alert('Link copied to clipboard!');
            }
        }
    </script>
</body>
"@

foreach ($file in $htmlFiles) {
    if (Test-Path $file) {
        $content = Get-Content -Path $file -Raw
        
        if ($content -match 'class="whatsapp-float"') {
            $content = [regex]::Replace($content, "(?s)<!-- Global Floating Engagement Buttons -->.*?</body>", "</body>")
        }
        
        # Replace the last occurrence of </body>
        $lastIndex = $content.LastIndexOf("</body>")
        if ($lastIndex -ge 0) {
            $content = $content.Remove($lastIndex, 7).Insert($lastIndex, $floatsHtml)
            Set-Content -Path $file -Value $content
        }
    }
}
