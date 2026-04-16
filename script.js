/**
 * EPCG Ashiaman Zone Children Ministry - Platform JavaScript
 * Features: Navigation, Access Verification, Gallery Upload, UI Interactions
 */

import { db, storage } from './firebase.js';
import { collection, addDoc, getDocs, onSnapshot, query, orderBy, deleteDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-storage.js";

document.addEventListener('DOMContentLoaded', () => {
    // ============================================
    // GLOBAL VARIABLES & CONFIG
    // ============================================
    const ACCESS_CODE = 'ashzone-admin-319';
    const REDIRECT_URL = 'https://epcg-ashiaman-zone.web.app';
    const GALLERY_STORAGE_KEY = 'epcg_gallery_images';

    // ============================================
    // MOBILE NAVIGATION
    // ============================================
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close mobile menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // ============================================
    // ACTIVE PAGE HIGHLIGHTING
    // ============================================
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    navLinks.forEach(link => {
        const linkHref = link.getAttribute('href');
        if (linkHref === currentPage || (currentPage === '' && linkHref === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // ============================================
    // HEADER SCROLL EFFECT
    // ============================================
    const header = document.querySelector('.header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
            } else {
                header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.05)';
            }
        });
    }


    // ============================================
    // GALLERY UPLOAD SYSTEM
    // ============================================
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    const uploadPlaceholder = document.getElementById('uploadPlaceholder');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewImage = document.getElementById('previewImage');
    const removeImage = document.getElementById('removeImage');
    const uploadForm = document.getElementById('uploadForm');
    const imageTitle = document.getElementById('imageTitle');
    const imageDescription = document.getElementById('imageDescription');
    const confirmUpload = document.getElementById('confirmUpload');
    const cancelUpload = document.getElementById('cancelUpload');
    const uploadStatus = document.getElementById('uploadStatus');
    const galleryGrid = document.getElementById('galleryGrid');
    const imageCount = document.getElementById('imageCount');
    const clearGallery = document.getElementById('clearGallery');
    const galleryEmpty = document.getElementById('galleryEmpty');
    const imageModal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');
    const modalClose = document.getElementById('modalClose');

    let currentFile = null;

    if (uploadArea && imageInput) {
        // Click to upload
        uploadArea.addEventListener('click', (e) => {
            if (e.target !== removeImage && !e.target.closest('.btn-remove')) {
                imageInput.click();
            }
        });

        // File input change
        imageInput.addEventListener('change', (e) => {
            handleFileSelect(e.target.files[0]);
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            handleFileSelect(e.dataTransfer.files[0]);
        });
    }

    function handleFileSelect(file) {
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            showUploadStatus('Please select a valid image file (JPG, PNG, GIF)', 'error');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            showUploadStatus('Image size must be less than 5MB', 'error');
            return;
        }

        currentFile = file;

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            uploadPlaceholder.hidden = true;
            uploadPreview.hidden = false;
            uploadForm.hidden = false;
        };
        reader.readAsDataURL(file);
    }

    // Remove selected image
    if (removeImage) {
        removeImage.addEventListener('click', (e) => {
            e.stopPropagation();
            resetUpload();
        });
    }

    // Cancel upload
    if (cancelUpload) {
        cancelUpload.addEventListener('click', () => {
            resetUpload();
        });
    }

    // Confirm upload
    if (confirmUpload) {
        confirmUpload.addEventListener('click', async () => {
            if (!currentFile) return;

            const title = imageTitle.value.trim() || 'Untitled';
            const description = imageDescription.value.trim() || 'No description';

            // Show loading
            confirmUpload.classList.add('is-loading');
            confirmUpload.disabled = true;

            try {
                // Upload to Firebase Storage
                const storageRef = ref(storage, 'gallery_images/' + Date.now() + '_' + currentFile.name);
                const snapshot = await uploadBytes(storageRef, currentFile);
                const downloadURL = await getDownloadURL(snapshot.ref);

                // Save to Firestore
                await addDoc(collection(db, 'gallery_images'), {
                    src: downloadURL,
                    title: title,
                    description: description,
                    fileName: currentFile.name,
                    timestamp: serverTimestamp()
                });

                resetUpload();
                showUploadStatus('Image uploaded successfully!', 'success');

                setTimeout(() => {
                    uploadStatus.style.display = 'none';
                }, 3000);
            } catch (error) {
                console.error("Upload failed", error);
                showUploadStatus('Upload failed. Please try again.', 'error');
                resetUpload();
            }
        });
    }

    function resetUpload() {
        currentFile = null;
        imageInput.value = '';
        uploadPlaceholder.hidden = false;
        uploadPreview.hidden = true;
        uploadForm.hidden = true;
        imageTitle.value = '';
        imageDescription.value = '';
        if (confirmUpload) {
            confirmUpload.classList.remove('is-loading');
            confirmUpload.disabled = false;
        }
    }

    function showUploadStatus(message, type) {
        if (uploadStatus) {
            uploadStatus.textContent = message;
            uploadStatus.className = `upload-status ${type}`;
            uploadStatus.style.display = 'block';
        }
    }

    function loadGalleryImages() {
        const q = query(collection(db, 'gallery_images'), orderBy('timestamp', 'desc'));
        
        onSnapshot(q, (snapshot) => {
            // Clear existing dynamic images
            if (galleryGrid) {
                const dynamicCards = galleryGrid.querySelectorAll('.gallery-card[data-dynamic="true"]');
                dynamicCards.forEach(c => c.remove());
            }
            
            const homeGalleryGrid = document.getElementById('homeGalleryGrid');
            if (homeGalleryGrid) {
                const dynamicItems = homeGalleryGrid.querySelectorAll('.gallery-item[data-dynamic="true"]');
                dynamicItems.forEach(i => i.remove());
            }

            let count = 0;
            snapshot.forEach(docSnap => {
                const data = docSnap.data();
                data.id = docSnap.id;
                
                if (galleryGrid) {
                    addImageToGallery(data, true);
                }

                if (homeGalleryGrid && count < 8) {
                    addHomeGalleryItem(homeGalleryGrid, data);
                    count++;
                }
            });
            updateImageCount();
        }, (error) => {
            console.error("Error fetching images: ", error);
        });
    }

    function addHomeGalleryItem(container, data) {
        const item = document.createElement('div');
        item.className = 'gallery-item';
        item.setAttribute('data-dynamic', 'true');
        item.innerHTML = `<img src="${data.src}" alt="${escapeHtml(data.title)}" loading="lazy">`;
        container.insertBefore(item, container.firstChild);
    }

    function addImageToGallery(imageData, prepend = true) {
        const card = document.createElement('div');
        card.className = 'gallery-card';
        card.setAttribute('data-id', imageData.id);
        card.setAttribute('data-dynamic', 'true');
        card.innerHTML = `
            <div class="gallery-image-wrapper">
                <img src="${imageData.src}" alt="${escapeHtml(imageData.title)}" loading="lazy">
                <div class="gallery-overlay">
                    <h3>${escapeHtml(imageData.title)}</h3>
                    <p>${escapeHtml(imageData.description)}</p>
                </div>
            </div>
        `;

        // Add click to open modal
        card.addEventListener('click', () => {
            openModal(imageData);
        });

        if (prepend && galleryGrid) {
            galleryGrid.insertBefore(card, galleryGrid.firstChild);
        } else if (galleryGrid) {
            galleryGrid.appendChild(card);
        }
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function updateImageCount() {
        if (imageCount && galleryGrid) {
            const count = galleryGrid.querySelectorAll('.gallery-card').length;
            imageCount.innerHTML = `<i class="fas fa-image"></i> ${count} image${count !== 1 ? 's' : ''}`;
            
            if (galleryEmpty) {
                galleryEmpty.hidden = count > 0;
            }
        }
    }

    // Clear gallery
    if (clearGallery) {
        clearGallery.addEventListener('click', async () => {
            if (confirm('Are you sure you want to clear all uploaded images? Default images will remain.')) {
                try {
                    const snap = await getDocs(collection(db, 'gallery_images'));
                    snap.forEach(async (docSnap) => {
                        await deleteDoc(doc(db, 'gallery_images', docSnap.id));
                    });
                } catch(e) {
                    console.error("Error clearing gallery", e);
                }
            }
        });
    }

    // Modal functionality
    function openModal(imageData) {
        if (modalImage && modalTitle && modalDescription && imageModal) {
            modalImage.src = imageData.src;
            modalTitle.textContent = imageData.title;
            modalDescription.textContent = imageData.description;
            imageModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal() {
        if (imageModal) {
            imageModal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (imageModal) {
        imageModal.addEventListener('click', (e) => {
            if (e.target === imageModal) {
                closeModal();
            }
        });
    }

    // Keyboard navigation for modal
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && imageModal && imageModal.classList.contains('active')) {
            closeModal();
        }
    });

    // Load saved images on page load
    loadGalleryImages();

    // ============================================
    // SCROLL ANIMATIONS
    // ============================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const blockObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.style.opacity = 0;
        section.style.transform = 'translateY(20px)';
        section.style.transition = 'opacity 0.6s ease-out, transform 0.6s ease-out';
        blockObserver.observe(section);
    });

    // ============================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });





}); // End DOMContentLoaded
