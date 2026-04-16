$htmlFile = "C:\Users\Action Man\Desktop\EP\landing-page\admin.html"
$text = Get-Content $htmlFile -Raw

# 1. Add Scripts in HEAD
$cdns = @"
    <!-- PDF & Excel Export Libraries -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>
    <script>
        if (sessionStorage.getItem('adminUnlocked') !== 'true') {
            window.location.href = 'admin-login.html';
        }
    </script>
</head>
"@
$text = [regex]::Replace($text, "<script>\s+// Security gate[\s\S]*?</script>\s*</head>", $cdns)

# 2. Modify Sidebar
$sidebarNav = @"
            <nav class="sidebar-nav">
                <a class="sidebar-link active" data-section="teachers">
                    <i class="fas fa-chalkboard-teacher"></i> Teachers
                </a>
                <a class="sidebar-link" data-section="attendance">
                    <i class="fas fa-clipboard-check"></i> Attendance
                </a>
                <a class="sidebar-link" data-section="learning">
                    <i class="fas fa-book"></i> Learning Mat.
                </a>
                <a class="sidebar-link" data-section="gallery">
                    <i class="fas fa-images"></i> Gallery Upload
                </a>
                
                <div style="margin-top: auto;"></div>
                
                <a href="index.html" class="sidebar-link" style="border-top: 1px solid rgba(255,255,255,0.1);">
                    <i class="fas fa-external-link-alt"></i> Back to Site
                </a>
            </nav>
"@
$text = [regex]::Replace($text, '<nav class="sidebar-nav">[\s\S]*?</nav>', $sidebarNav)

# Default to Teachers on load
$text = $text.Replace('<h1 id="pageTitle">Overview</h1>', '<h1 id="pageTitle">Teachers</h1>')

# Remove Overview and Reports HTML using positive lookahead/boundaries safely
$text = [regex]::Replace($text, "<!-- Overview Section -->[\s\S]*?<!-- Teachers Section -->", "<!-- Teachers Section -->")
$text = [regex]::Replace($text, "<!-- Reports Section -->[\s\S]*?<!-- Learning Section -->", "<!-- Learning Section -->")

# Expand Teacher Table
$teacherSection = @"
            <!-- Teachers Section -->
            <section id="s-teachers" class="section-view active">
                <div class="content-card" style="overflow-x: auto;">
                    <div class="card-header">
                        <h2>Registered Teachers</h2>
                        <div style="display: flex; gap: 1rem; align-items: center; flex-wrap: wrap;">
                            <input type="text" id="teacherSearch" class="form-control" placeholder="Search teachers...">
                            <select id="teacherFilter" class="form-control" style="width: auto;">
                                <option value="all">All Zones</option>
                                <option value="ashzone">Ashiaman Zone</option>
                            </select>
                            <button class="btn btn-outline" id="exportExcelBtn" style="color: #2e7d32; border-color: #2e7d32;">
                                <i class="fas fa-file-excel"></i> Export to Excel
                            </button>
                        </div>
                    </div>
                    <div class="table-responsive">
                        <table id="teachersTable">
                            <thead>
                                <tr>
                                    <th>First Name</th>
                                    <th>Last Name</th>
                                    <th>Email Address</th>
                                    <th>Phone Number</th>
                                    <th>Emergency Number</th>
                                    <th>Home Address</th>
                                    <th>Educational Qualification</th>
                                    <th>Teachers Role</th>
                                    <th>Experience (Yrs)</th>
                                    <th>Age</th>
                                    <th>Zone Name</th>
                                    <th>District Name</th>
                                    <th>Congregation Name</th>
                                    <th>Date of Confirmation</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="teachersTbody">
                                <tr><td colspan="15" style="text-align: center; color: var(--gray); padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
"@
$text = [regex]::Replace($text, "<!-- Teachers Section -->[\s\S]*?</section>", $teacherSection)

# Expand Attendance UI
$attendanceSection = @"
            <!-- Attendance Section -->
            <section id="s-attendance" class="section-view">
                <div class="content-card">
                    <div class="card-header">
                        <h2>Attendance Track</h2>
                        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
                            <input type="date" id="attendanceDate" class="form-control" style="width: 150px;">
                            <button class="btn btn-primary" id="exportAttPdfBtn" style="background: #d32f2f; padding: 0.5rem 1rem;">
                                <i class="fas fa-file-pdf"></i> PDF
                            </button>
                            <button class="btn btn-primary" id="exportAttExcelBtn" style="background: #2e7d32; padding: 0.5rem 1rem;">
                                <i class="fas fa-file-excel"></i> Excel
                            </button>
                            <button class="btn btn-outline" id="printAttBtn" style="padding: 0.5rem 1rem;">
                                <i class="fas fa-print"></i> Print
                            </button>
                        </div>
                    </div>
                    <div style="margin-bottom: 1rem; font-weight: 500; color: var(--primary-blue);">
                        Total Teachers Displayed: <span id="attTotalDisplay">0</span>
                    </div>
                    <div class="table-responsive" id="attendancePrintArea">
                        <table id="attendanceTable">
                            <thead>
                                <tr>
                                    <th>Teacher Name <button id="sortAttBtn" style="background:none;border:none;cursor:pointer;color:var(--gray);"><i class="fas fa-sort-alpha-down"></i></button></th>
                                    <th>Congregation Name</th>
                                    <th class="no-print">Present Status</th>
                                </tr>
                            </thead>
                            <tbody id="attendanceTbody">
                                <tr><td colspan="3" style="text-align: center; color: var(--gray); padding: 2rem;">Select a date or add teachers.</td></tr>
                            </tbody>
                        </table>
                    </div>
                    <div style="margin-top: 2rem; text-align: right; border-top: 1px solid #eee; padding-top: 1.5rem;" class="no-print">
                        <button class="btn btn-primary" id="saveAttendanceBtn" style="padding: 1rem 2rem;">
                            <i class="fas fa-save"></i> Save Attendance
                        </button>
                    </div>
                </div>
            </section>
"@

$text = [regex]::Replace($text, "<!-- Attendance Section -->[\s\S]*?</section>", $attendanceSection)

# Modify Learning Section
$learningSection = @"
            <!-- Learning Section -->
            <section id="s-learning" class="section-view">
                <div class="content-card">
                    <div class="card-header">
                        <h2>Upload Learning Resources</h2>
                    </div>
                    <form id="uploadMaterialForm" style="margin-top: 1.5rem; max-width: 600px;">
                        <div class="form-group">
                            <label>Resource Title</label>
                            <input type="text" id="lmTitle" class="form-control" required placeholder="eg. Beginner's Bible Guide">
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea id="lmDesc" class="form-control" required placeholder="Briefly describe the resource..." rows="3"></textarea>
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <select id="lmCategory" class="form-control" required>
                                <option value="general">General Resource</option>
                                <option value="action_song">Action Song</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>File Upload (PDF, DOC, Video, etc.)</label>
                            <input type="file" id="lmFile" class="form-control" required accept="*">
                            <div style="margin-top: 10px; display: none;" id="uploadProgressGroup">
                                <p style="margin: 0; font-size: 0.85rem; color: var(--primary-blue);" id="uploadStatusText">Uploading...</p>
                                <div style="width: 100%; height: 6px; background: #eee; border-radius: 3px; margin-top: 5px; overflow: hidden;">
                                    <div id="uploadProgressBar" style="height: 100%; width: 0%; background: var(--primary-blue); transition: width 0.3s;"></div>
                                </div>
                            </div>
                        </div>
                        <div class="form-actions" style="margin-top: 2rem;">
                            <button type="submit" class="btn btn-primary" id="lmSubmitBtn" style="width: 100%;">
                                <i class="fas fa-cloud-upload-alt"></i> Upload Material
                            </button>
                        </div>
                    </form>
                </div>
                
                <div class="content-card" style="margin-top: 2rem;">
                    <div class="card-header">
                        <h2>Recent Uploads</h2>
                    </div>
                    <div class="table-responsive">
                        <table id="materialsTable">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="materialsTbody">
                                <tr><td colspan="4" style="text-align: center; color: var(--gray); padding: 2rem;"><i class="fas fa-spinner fa-spin"></i> Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
"@

$text = [regex]::Replace($text, "<!-- Learning Section -->[\s\S]*?</section>", $learningSection)

# Add Gallery Upload section
$gallerySection = @"
            <!-- Gallery Upload Section -->
            <section id="s-gallery" class="section-view">
                <div class="content-card">
                    <div class="card-header">
                        <h2>Upload Gallery Image (Admin Only)</h2>
                    </div>
                    <form id="uploadGalleryForm" style="margin-top: 1.5rem; max-width: 600px;">
                        <div class="form-group">
                            <label>Image Title</label>
                            <input type="text" id="galTitle" class="form-control" required placeholder="eg. Children Convention 2026">
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <textarea id="galDesc" class="form-control" required placeholder="Brief description of the moment..." rows="3"></textarea>
                        </div>
                        <div class="form-group">
                            <label>Image File (JPG, PNG, GIF)</label>
                            <input type="file" id="galFile" class="form-control" required accept="image/*">
                            <div style="margin-top: 10px; display: none;" id="galProgressGroup">
                                <p style="margin: 0; font-size: 0.85rem; color: var(--primary-blue);" id="galStatusText">Uploading...</p>
                                <div style="width: 100%; height: 6px; background: #eee; border-radius: 3px; margin-top: 5px; overflow: hidden;">
                                    <div id="galProgressBar" style="height: 100%; width: 0%; background: var(--primary-blue); transition: width 0.3s;"></div>
                                </div>
                            </div>
                        </div>
                        <div class="form-actions" style="margin-top: 2rem;">
                            <button type="submit" class="btn btn-primary" id="galSubmitBtn" style="width: 100%;">
                                <i class="fas fa-cloud-upload-alt"></i> Upload to Gallery
                            </button>
                        </div>
                    </form>
                </div>
            </section>
"@

$text = $text.Replace("</main>", $gallerySection + "`n        </main>")

# Save changes dynamically to new file to allow JS injection mapping
Set-Content -Path "C:\Users\Action Man\Desktop\EP\landing-page\admin.html" -Value $text


