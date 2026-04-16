$htmlFile = "C:\Users\Action Man\Desktop\EP\landing-page\admin.html"
$text = Get-Content $htmlFile -Raw

$newScript = @"
    <!-- Firebase and Application Logic -->
    <script type="module">
        import { db, storage } from './firebase.js';
        import { collection, addDoc, getDocs, doc, deleteDoc, onSnapshot, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
        import { ref, uploadBytesResumable, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

        let allTeachers = [];

        // Toast logic
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toastMsg');
        window.showToast = function(msg, type = 'success') {
            toastMsg.textContent = msg;
            toast.className = type;
            toast.innerHTML = `<i class="fas fa-` + (type === 'success' ? 'check' : 'exclamation') + `-circle" style="color: ` + (type === 'success' ? '#4CAF50' : 'var(--primary-red)') + `"></i> <span>` + msg + `</span>`;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        }

        document.getElementById('logoutBtn').addEventListener('click', () => {
            sessionStorage.removeItem('adminUnlocked');
            window.location.href = 'admin-login.html';
        });

        // Navigation
        const links = document.querySelectorAll('.sidebar-link[data-section]');
        const sections = document.querySelectorAll('.section-view');
        const pageTitle = document.getElementById('pageTitle');

        links.forEach(link => {
            link.addEventListener('click', () => {
                links.forEach(l => l.classList.remove('active'));
                sections.forEach(s => s.classList.remove('active'));
                
                link.classList.add('active');
                const targetId = 's-' + link.getAttribute('data-section');
                document.getElementById(targetId).classList.add('active');
                pageTitle.textContent = link.textContent.trim();
                
                // Triggers
                if(targetId === 's-attendance') {
                    renderAttendanceTable(allTeachers);
                }
            });
        });

        // Date Set
        const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        document.getElementById('currentDateDisplay').innerHTML = `<i class="far fa-calendar-alt"></i> ` + dateStr;
        const todayISO = new Date().toISOString().split('T')[0];
        if(document.getElementById('attendanceDate')) document.getElementById('attendanceDate').value = todayISO;

        // Firebase Teacher Load
        const qTeachers = query(collection(db, 'teachers'), orderBy('dateRegistered', 'desc'));
        onSnapshot(qTeachers, (snapshot) => {
            allTeachers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            renderTeachersTable(allTeachers);
            renderAttendanceTable(allTeachers);
        });

        function renderTeachersTable(data) {
            const tbody = document.getElementById('teachersTbody');
            tbody.innerHTML = '';
            if (data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="15" style="text-align: center; padding: 2rem;">No teachers registered yet.</td></tr>`;
                return;
            }
            data.forEach(t => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>`+(t.firstName || '-')+`</td>
                    <td>`+(t.lastName || '-')+`</td>
                    <td>`+(t.email || '-')+`</td>
                    <td>`+(t.phone || '-')+`</td>
                    <td>`+(t.emergencyPhone || '-')+`</td>
                    <td>`+(t.address || '-')+`</td>
                    <td>`+(t.education || '-')+`</td>
                    <td>`+(t.role || t.class || 'Teacher')+`</td>
                    <td>`+(t.experience || '-')+`</td>
                    <td>`+(t.age || '-')+`</td>
                    <td>`+(t.zone || '-')+`</td>
                    <td>`+(t.district || '-')+`</td>
                    <td>`+(t.congregation || '-')+`</td>
                    <td>`+(t.confirmationDate || '-')+`</td>
                    <td><button class="btn-icon" data-id="`+t.id+`" title="Delete Teacher"><i class="fas fa-trash"></i></button></td>
                `;
                tbody.appendChild(tr);
            });

            tbody.querySelectorAll('.btn-icon').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    if (confirm("Are you sure you want to delete this teacher?")) {
                        await deleteDoc(doc(db, 'teachers', btn.currentTarget.dataset.id));
                        window.showToast('Teacher removed');
                    }
                });
            });
        }

        // Export Actions
        if(document.getElementById('exportExcelBtn')) {
            document.getElementById('exportExcelBtn').addEventListener('click', () => {
                const ws = XLSX.utils.table_to_sheet(document.getElementById('teachersTable'));
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Teachers");
                XLSX.writeFile(wb, "Teachers_Data.xlsx");
            });
        }

        // Attendance Actions
        let attendanceAsc = true;
        document.getElementById('sortAttBtn').addEventListener('click', () => {
            attendanceAsc = !attendanceAsc;
            const sorted = [...allTeachers].sort((a,b) => {
                const nameA = ((a.firstName||"") + " " + (a.lastName||"")).toLowerCase();
                const nameB = ((b.firstName||"") + " " + (b.lastName||"")).toLowerCase();
                return attendanceAsc ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
            });
            renderAttendanceTable(sorted);
        });

        function getAttendanceData() { return JSON.parse(localStorage.getItem('epcg_attendance_data') || '{}'); }

        function renderAttendanceTable(list) {
            const tbody = document.getElementById('attendanceTbody');
            const date = document.getElementById('attendanceDate') ? document.getElementById('attendanceDate').value : todayISO;
            const records = getAttendanceData()[date] || {};

            // Sort A-Z strictly on mount usually
            const sortedList = [...list].sort((a,b) => {
                const nameA = ((a.firstName||"") + " " + (a.lastName||"") || a.name || "").toLowerCase();
                const nameB = ((b.firstName||"") + " " + (b.lastName||"") || b.name || "").toLowerCase();
                return attendanceAsc ? nameA.localeCompare(nameB) : nameB.localeCompare(nameA);
            });

            document.getElementById('attTotalDisplay').textContent = sortedList.length;

            tbody.innerHTML = '';
            sortedList.forEach(t => {
                const tr = document.createElement('tr');
                const isPresent = records[t.id] === true;
                tr.innerHTML = `
                    <td><strong>`+(t.firstName || '')+` `+(t.lastName || t.name || '-')+`</strong></td>
                    <td>`+(t.congregation || '-')+`</td>
                    <td class="no-print">
                        <input type="checkbox" class="toggle-switch att-toggle" data-id="`+t.id+`" `+(isPresent ? 'checked' : '')+`>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        if(document.getElementById('saveAttendanceBtn')) {
            document.getElementById('saveAttendanceBtn').addEventListener('click', () => {
                const date = document.getElementById('attendanceDate').value;
                const records = getAttendanceData();
                if(!records[date]) records[date] = {};
                document.querySelectorAll('.att-toggle').forEach(chk => { records[date][chk.dataset.id] = chk.checked; });
                localStorage.setItem('epcg_attendance_data', JSON.stringify(records));
                window.showToast("Attendance saved!");
            });
        }

        document.getElementById('attendanceDate').addEventListener('change', () => renderAttendanceTable(allTeachers));

        if(document.getElementById('exportAttExcelBtn')) {
            document.getElementById('exportAttExcelBtn').addEventListener('click', () => {
                const ws = XLSX.utils.table_to_sheet(document.getElementById('attendanceTable'));
                const wb = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(wb, ws, "Attendance");
                XLSX.writeFile(wb, "Attendance_Report.xlsx");
            });
        }

        if(document.getElementById('exportAttPdfBtn')) {
            document.getElementById('exportAttPdfBtn').addEventListener('click', () => {
                const element = document.getElementById('attendancePrintArea');
                html2pdf().from(element).set({
                    margin: 1,
                    filename: 'Attendance_Report.pdf',
                    html2canvas: { scale: 2 },
                    jsPDF: { orientation: 'portrait' }
                }).save();
            });
        }

        if(document.getElementById('printAttBtn')) {
            document.getElementById('printAttBtn').addEventListener('click', () => {
                window.print();
            });
        }

        // Learning Materials System
        window.loadMaterialsFromFirebase = function() {
            const qMat = query(collection(db, 'learning_resources'), orderBy('dateUploaded', 'desc'));
            onSnapshot(qMat, (snapshot) => {
                const tbody = document.getElementById('materialsTbody');
                tbody.innerHTML = '';
                snapshot.forEach(docSnap => {
                    const data = docSnap.data();
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><strong>`+data.title+`</strong><br><small>`+data.description+`</small></td>
                        <td>`+(data.category === 'action_song' ? 'Action Song' : 'General')+`</td>
                        <td>`+new Date(data.dateUploaded).toLocaleDateString()+`</td>
                        <td>
                            <a href="`+data.fileURL+`" target="_blank" class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.85rem;"><i class="fas fa-eye"></i> View</a>
                            <button class="btn btn-danger delete-mat-btn" data-id="`+docSnap.id+`" style="padding: 0.4rem 0.8rem;"><i class="fas fa-trash"></i></button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
                document.querySelectorAll('.delete-mat-btn').forEach(b => b.addEventListener('click', async (e) => {
                    await deleteDoc(doc(db, 'learning_resources', e.currentTarget.dataset.id));
                    window.showToast("Resource removed!");
                }));
            });
        }
        if(document.getElementById('materialsTbody')) loadMaterialsFromFirebase();

        if(document.getElementById('uploadMaterialForm')){
            document.getElementById('uploadMaterialForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const fileInput = document.getElementById('lmFile');
                const file = fileInput.files[0];
                if(!file) return;

                document.getElementById('lmSubmitBtn').disabled = true;
                document.getElementById('uploadProgressGroup').style.display = 'block';

                const storageRef = ref(storage, 'learning_resources/' + Date.now() + '_' + file.name);
                const uploadTask = uploadBytesResumable(storageRef, file);

                uploadTask.on('state_changed',
                    (snap) => {
                        document.getElementById('uploadProgressBar').style.width = (snap.bytesTransferred / snap.totalBytes) * 100 + '%';
                    },
                    (error) => { window.showToast("Upload failed", "error"); },
                    async () => {
                        const url = await getDownloadURL(uploadTask.snapshot.ref);
                        await addDoc(collection(db, 'learning_resources'), {
                            title: document.getElementById('lmTitle').value,
                            description: document.getElementById('lmDesc').value,
                            category: document.getElementById('lmCategory').value,
                            fileURL: url,
                            dateUploaded: new Date().toISOString()
                        });
                        document.getElementById('uploadMaterialForm').reset();
                        document.getElementById('lmSubmitBtn').disabled = false;
                        document.getElementById('uploadProgressGroup').style.display = 'none';
                        window.showToast("Uploaded Resource!");
                    }
                );
            });
        }

        // Gallery Admin System
        window.loadAdminGallery = function() {
            const qGal = query(collection(db, 'gallery_images'), orderBy('timestamp', 'desc'));
            onSnapshot(qGal, (snapshot) => {
                const tbody = document.getElementById('adminGalleryTbody');
                if(!tbody) return;
                tbody.innerHTML = '';
                snapshot.forEach(docSnap => {
                    const data = docSnap.data();
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><img src="`+data.src+`" width="80" style="border-radius:8px;"></td>
                        <td><strong>`+data.title+`</strong><br><small>`+data.description+`</small></td>
                        <td><button class="btn btn-danger delete-gal-btn" data-id="`+docSnap.id+`" style="padding: 0.4rem 0.8rem;"><i class="fas fa-trash"></i></button></td>
                    `;
                    tbody.appendChild(tr);
                });
                document.querySelectorAll('.delete-gal-btn').forEach(b => b.addEventListener('click', async (e) => {
                    await deleteDoc(doc(db, 'gallery_images', e.currentTarget.dataset.id));
                    window.showToast("Removed from Gallery!");
                }));
            });
        }
        loadAdminGallery();

        if(document.getElementById('uploadGalleryForm')) {
            document.getElementById('uploadGalleryForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                const file = document.getElementById('galFile').files[0];
                if(!file) return;

                document.getElementById('galSubmitBtn').disabled = true;
                document.getElementById('galProgressGroup').style.display = 'block';

                const storageRef = ref(storage, 'gallery_images/' + Date.now() + '_' + file.name);
                const uploadTask = uploadBytesResumable(storageRef, file);

                uploadTask.on('state_changed',
                    (snap) => {
                        document.getElementById('galProgressBar').style.width = (snap.bytesTransferred / snap.totalBytes) * 100 + '%';
                    },
                    (error) => { window.showToast("Upload failed", "error"); },
                    async () => {
                        const url = await getDownloadURL(uploadTask.snapshot.ref);
                        await addDoc(collection(db, 'gallery_images'), {
                            title: document.getElementById('galTitle').value,
                            description: document.getElementById('galDesc').value,
                            src: url,
                            timestamp: serverTimestamp()
                        });
                        document.getElementById('uploadGalleryForm').reset();
                        document.getElementById('galSubmitBtn').disabled = false;
                        document.getElementById('galProgressGroup').style.display = 'none';
                        window.showToast("Image Uploaded to gallery_images!");
                    }
                );
            });
        }
    </script>
</body>
</html>
"@

$text = [regex]::Replace($text, '<!-- Firebase and Application Logic -->[\s\S]*</body>\s*</html>', $newScript)
Set-Content -Path $htmlFile -Value $text
