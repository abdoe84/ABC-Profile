document.addEventListener('DOMContentLoaded', () => {
    // --- Loader Logic ---
    const loader = document.getElementById('loader');
    
    // Minimum display time for loader (e.g. 1.2s) to show off animation
    setTimeout(() => {
        loader.classList.add('fade-out');
        document.body.style.overflow = 'auto'; // Re-enable scroll
    }, 1500);

    // --- Sticky Header ---
    window.addEventListener('scroll', () => {
        const header = document.getElementById('header');
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // --- Reveal Animations ---
    const observerOptions = {
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // --- Stats Counter ---
    const stats = document.querySelectorAll('.count');
    stats.forEach(stat => {
        const updateCount = () => {
            const target = +stat.getAttribute('data-target');
            const count = +stat.getAttribute('data-count') || 0;
            const speed = 200;
            const inc = target / speed;

            if (count < target) {
                stat.setAttribute('data-count', count + inc);
                stat.innerText = Math.ceil(count + inc);
                setTimeout(updateCount, 1);
            } else {
                stat.innerText = target;
            }
        };

        const statObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                updateCount();
                statObserver.unobserve(stat);
            }
        });
        
        stat.setAttribute('data-target', stat.innerText);
        stat.innerText = '0';
        statObserver.observe(stat);
    });

    // --- Project Gallery Logic ---
    const galleryItems = document.querySelectorAll('.gallery-item');
    const filterBtns = document.querySelectorAll('.gallery-filters .filter-btn');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Scroll gallery back to top view for better UX
            const gallerySection = document.getElementById('project-gallery');
            if (gallerySection) {
                const headerOffset = 80;
                const elementPosition = gallerySection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }

            const filter = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                if (filter === 'all' || item.getAttribute('data-category') === filter) {
                    item.style.display = 'block';
                    setTimeout(() => item.style.opacity = '1', 10);
                } else {
                    item.style.opacity = '0';
                    setTimeout(() => item.style.display = 'none', 400);
                }
            });
        });
    });

    // --- Project Gallery Modal ---
    const galleryModal = document.getElementById('galleryModal');
    const galleryModalImg = document.getElementById('galleryModalImg');
    const galleryClose = document.getElementById('galleryClose');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            galleryModalImg.src = item.getAttribute('data-full');
            galleryModal.classList.add('active');
        });
    });

    if (galleryClose) {
        galleryClose.addEventListener('click', () => {
            galleryModal.classList.remove('active');
            galleryModalImg.src = '';
        });
    }

    if (galleryModal) {
        galleryModal.addEventListener('click', (event) => {
            if (event.target === galleryModal) {
                galleryModal.classList.remove('active');
                galleryModalImg.src = '';
            }
        });
    }

    // --- Interactive Coverage Map ---
    if (typeof L !== 'undefined' && document.getElementById('interactiveMap')) {
        const cityItems = document.querySelectorAll('.city-item');
        const map = L.map('interactiveMap', {
            scrollWheelZoom: true,
            minZoom: 5,
            maxZoom: 12
        }).setView([23.9, 45.1], 6);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 18,
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        const markersByCity = {};
        const bounds = [];

        cityItems.forEach(item => {
            const lat = parseFloat(item.getAttribute('data-lat'));
            const lng = parseFloat(item.getAttribute('data-lng'));
            const city = item.getAttribute('data-city');
            const marker = L.marker([lat, lng]).addTo(map).bindPopup(`<b>${city}</b><br>ABC Projects Location`);
            markersByCity[city] = marker;
            bounds.push([lat, lng]);
        });

        if (bounds.length > 0) {
            const coverageBounds = L.latLngBounds(bounds);
            map.fitBounds(coverageBounds, { padding: [30, 30] });
            map.setMaxBounds(coverageBounds.pad(0.35));
        }

        const setActiveCity = (selectedItem) => {
            cityItems.forEach(i => i.classList.remove('active'));
            selectedItem.classList.add('active');
        };

        cityItems.forEach(item => {
            item.addEventListener('click', () => {
                const lat = parseFloat(item.getAttribute('data-lat'));
                const lng = parseFloat(item.getAttribute('data-lng'));
                const city = item.getAttribute('data-city');
                map.flyTo([lat, lng], 10, { duration: 1.2 });
                markersByCity[city].openPopup();
                setActiveCity(item);
            });
        });
    }
});
