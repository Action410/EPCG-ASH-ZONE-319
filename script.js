/**
 * EPCG Ashiaman Zone Children Ministry - Platform JavaScript
 * Features: Navigation, Access Verification, Gallery Upload, UI Interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    // ============================================
    // GLOBAL VARIABLES & CONFIG
    // ============================================
    const ACCESS_CODE = 'AshZONE319';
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
        confirmUpload.addEventListener('click', () => {
            if (!currentFile) return;

            const title = imageTitle.value.trim() || 'Untitled';
            const description = imageDescription.value.trim() || 'No description';

            // Show loading
            confirmUpload.classList.add('is-loading');
            confirmUpload.disabled = true;

            // Simulate upload delay
            setTimeout(() => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const imageData = {
                        id: Date.now(),
                        src: e.target.result,
                        title: title,
                        description: description,
                        timestamp: new Date().toISOString()
                    };

                    // Save to localStorage
                    saveGalleryImage(imageData);

                    // Add to gallery grid
                    addImageToGallery(imageData);

                    // Reset and show success
                    resetUpload();
                    showUploadStatus('Image uploaded successfully!', 'success');
                    updateImageCount();

                    // Clear success message after 3 seconds
                    setTimeout(() => {
                        uploadStatus.style.display = 'none';
                    }, 3000);
                };
                reader.readAsDataURL(currentFile);
            }, 1000);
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

    function saveGalleryImage(imageData) {
        let images = JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || '[]');
        images.unshift(imageData);
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(images));
    }

    function loadGalleryImages() {
        const images = JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || '[]');
        images.forEach(img => addImageToGallery(img, false));
        updateImageCount();
    }

    function addImageToGallery(imageData, prepend = true) {
        const card = document.createElement('div');
        card.className = 'gallery-card';
        card.setAttribute('data-id', imageData.id);
        card.innerHTML = `
            <div class="gallery-image-wrapper">
                <img src="${imageData.src}" alt="${imageData.title}" loading="lazy">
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
        clearGallery.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all uploaded images? Default images will remain.')) {
                localStorage.removeItem(GALLERY_STORAGE_KEY);
                
                // Remove only user-uploaded images (those with data-id starting with number)
                const cards = galleryGrid.querySelectorAll('.gallery-card');
                cards.forEach(card => {
                    const id = card.getAttribute('data-id');
                    if (!id.startsWith('default-')) {
                        card.remove();
                    }
                });
                
                updateImageCount();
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



    // ============================================
    // GLOBAL WHATSAPP FLOAT BUTTON
    // ============================================
    const waBtn = document.createElement('a');
    waBtn.href = "https://chat.whatsapp.com/CL8wttHakAd7QuI1ekD8hy?mode=gi_t";
    waBtn.target = "_blank";
    waBtn.className = "whatsapp-float";
    waBtn.innerHTML = '<i class="fab fa-whatsapp"></i>';
    waBtn.setAttribute('aria-label', 'Chat with us on WhatsApp');
    document.body.appendChild(waBtn);

}); // End DOMContentLoaded
