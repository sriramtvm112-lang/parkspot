/**
 * ParkSpotShare - Home Page JavaScript
 * Handles loading featured parking cards.
 */

const FeaturedParking = {
    init() {
        this.container = document.getElementById('featuredParking');
        if (!this.container) return;
        this.loadFeaturedParking();
    },

    async loadFeaturedParking() {
        try {
            const response = await fetch('/api/parking/spots/?ordering=-rating&page_size=4');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);

            const data = await response.json();
            const spots = data?.results || data || [];
            if (!spots.length) {
                this.showFallbackData();
                return;
            }

            this.renderParkingCards(spots);
        } catch (error) {
            console.error('Error loading featured parking:', error);
            this.showFallbackData();
        }
    },

    renderParkingCards(spots) {
        this.container.innerHTML = spots.slice(0, 4).map((spot) => `
            <div class="parking-card" data-animate="fade-up">
                <div class="card-image">
                    <img src="${this.resolveImageUrl(spot)}"
                         alt="${spot.name || 'Parking Space'}"
                         loading="lazy"
                         onerror="this.onerror=null;this.src='${this.fallbackImage()}'">
                    <div class="card-badge">${this.resolveType(spot)}</div>
                    <button class="favorite-btn" data-id="${spot.id}">
                        <i class="far fa-heart"></i>
                    </button>
                </div>
                <div class="card-content">
                    <div class="card-header">
                        <div>
                            <h3>${spot.name || 'Premium Parking'}</h3>
                            <p class="location">
                                <i class="fas fa-map-marker-alt"></i>
                                ${this.resolveLocation(spot)}
                            </p>
                        </div>
                        <div class="rating">
                            <i class="fas fa-star"></i>
                            <span>${spot.rating || '4.5'}</span>
                        </div>
                    </div>
                    <div class="features">
                        ${this.renderFeatures(this.resolveFeatures(spot))}
                    </div>
                    <div class="card-footer">
                        <div class="price">
                            <span class="currency">Rs</span>
                            <span class="amount">${spot.price_per_hour || '50'}</span>
                            <span class="period">/hour</span>
                        </div>
                        <a href="/parking/${spot.id}/" class="btn btn-primary btn-sm">Book Now</a>
                    </div>
                </div>
            </div>
        `).join('');

        this.container.querySelectorAll('.favorite-btn').forEach((btn) => {
            btn.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                this.toggleFavorite(btn);
            });
        });

        if (typeof gsap !== 'undefined') {
            gsap.utils.toArray('.parking-card').forEach((card, i) => {
                gsap.fromTo(
                    card,
                    { opacity: 0, y: 30 },
                    { opacity: 1, y: 0, duration: 0.6, delay: i * 0.1 }
                );
            });
        }
    },

    resolveImageUrl(spot) {
        const raw = spot.main_image || spot.image || '';
        if (!raw || typeof raw !== 'string') return this.fallbackImage();
        if (raw.startsWith('http://') || raw.startsWith('https://') || raw.startsWith('data:')) return raw;
        if (raw.startsWith('/')) return raw;
        return `/${raw}`;
    },

    fallbackImage() {
        return `data:image/svg+xml;utf8,${encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500">
                <defs>
                    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#101a2d"/>
                        <stop offset="100%" stop-color="#1f2d4d"/>
                    </linearGradient>
                </defs>
                <rect width="100%" height="100%" fill="url(#g)"/>
                <rect x="120" y="90" width="560" height="320" rx="24" stroke="#6366f1" stroke-width="8" fill="#14213d"/>
                <circle cx="400" cy="250" r="58" fill="#10b981"/>
                <text x="400" y="445" fill="#ffffff" font-size="42" text-anchor="middle" font-family="Arial, sans-serif">Parking Image</text>
            </svg>`
        )}`;
    },

    resolveType(spot) {
        const typeMap = {
            covered: 'Covered',
            outdoor: 'Open',
            underground: 'Underground',
            indoor: 'Indoor',
        };
        return typeMap[spot.parking_type] || 'Standard';
    },

    resolveLocation(spot) {
        return [spot.city, spot.address].filter(Boolean).join(', ') || 'City Center';
    },

    resolveFeatures(spot) {
        const features = [];
        if (spot.has_security) features.push('security');
        if (spot.has_cctv) features.push('cctv');
        if (spot.has_electric_charging) features.push('ev_charging');
        if (spot.is_24_7) features.push('24_7');
        if (spot.parking_type === 'covered') features.push('covered');
        if (spot.has_handicap_access) features.push('disabled_access');
        return features;
    },

    renderFeatures(features) {
        const iconMap = {
            security: '<i class="fas fa-shield-alt"></i>',
            cctv: '<i class="fas fa-video"></i>',
            ev_charging: '<i class="fas fa-charging-station"></i>',
            covered: '<i class="fas fa-warehouse"></i>',
            '24_7': '<i class="fas fa-clock"></i>',
            disabled_access: '<i class="fas fa-wheelchair"></i>',
        };

        if (!features.length) {
            return '<span class="feature"><i class="fas fa-check"></i> Standard</span>';
        }

        return features.slice(0, 3).map((f) => (
            `<span class="feature">${iconMap[f] || '<i class="fas fa-check"></i>'} ${f.replace(/_/g, ' ')}</span>`
        )).join('');
    },

    showFallbackData() {
        const fallback = [
            {
                id: 1,
                name: 'Downtown Premium Parking',
                city: 'Chennai',
                address: 'Anna Salai',
                price_per_hour: 60,
                rating: '4.8',
                parking_type: 'covered',
                has_security: true,
                has_cctv: true,
                is_24_7: true,
                main_image: this.fallbackImage(),
            },
            {
                id: 2,
                name: 'Mall Parking Complex',
                city: 'Coimbatore',
                address: 'Gandhipuram',
                price_per_hour: 40,
                rating: '4.5',
                parking_type: 'outdoor',
                has_security: true,
                has_electric_charging: true,
                is_24_7: true,
                main_image: this.fallbackImage(),
            },
            {
                id: 3,
                name: 'Secure Basement Parking',
                city: 'Madurai',
                address: 'KK Nagar',
                price_per_hour: 80,
                rating: '4.9',
                parking_type: 'underground',
                has_security: true,
                has_cctv: true,
                main_image: this.fallbackImage(),
            },
            {
                id: 4,
                name: 'EV Charging Station',
                city: 'Trichy',
                address: 'Srirangam',
                price_per_hour: 55,
                rating: '4.7',
                parking_type: 'covered',
                has_electric_charging: true,
                is_24_7: true,
                main_image: this.fallbackImage(),
            },
        ];
        this.renderParkingCards(fallback);
    },

    toggleFavorite(btn) {
        const icon = btn.querySelector('i');
        if (icon.classList.contains('far')) {
            icon.classList.remove('far');
            icon.classList.add('fas');
            btn.classList.add('active');
            window.ParkSpotShare?.Toast?.success('Added to favorites!');
        } else {
            icon.classList.remove('fas');
            icon.classList.add('far');
            btn.classList.remove('active');
        }
    },
};

document.addEventListener('DOMContentLoaded', () => {
    FeaturedParking.init();
});
