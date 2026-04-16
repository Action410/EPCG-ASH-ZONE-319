$htmlFile = "C:\Users\Action Man\Desktop\EP\landing-page\admin.html"
$content = Get-Content -Path $htmlFile -Raw

$searchLogic = @"
        // Search Teachers
        document.getElementById('teacherSearch').addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase();
            const filtered = allTeachers.filter(t => 
                (t.firstName || '').toLowerCase().includes(val) || 
                (t.lastName || '').toLowerCase().includes(val) || 
                (t.name || '').toLowerCase().includes(val) || 
                (t.email || '').toLowerCase().includes(val)
            );
            renderTeachersTable(filtered);
        });

        // Export Actions
"@

$content = [regex]::Replace($content, "// Export Actions", $searchLogic)

# Apply horizontal scroll rule on Teachers Table
$content = $content.Replace('<table id="teachersTable">', '<table id="teachersTable" style="white-space: nowrap; min-width: 100%; border-collapse: collapse;">')

Set-Content -Path $htmlFile -Value $content
