(() => {
    // Map configuration for Tamil Nadu parking intelligence.
    const FALLBACK_CHENNAI = { lat: 13.0827, lng: 80.2707 };
    const TAMIL_NADU_CENTER = { lat: 11.1271, lng: 78.6569 };
    const REFRESH_INTERVAL_MS = 12000;
    const LOCATION_SESSION_KEY = 'pss_map_user_location_v1';

    const mapEl = document.getElementById('smartParkingMap');
    if (!mapEl || typeof L === 'undefined') return;

    const nearestListEl = document.getElementById('nearestParkingList');
    const refreshStatusEl = document.getElementById('mapRefreshStatus');
    const locateMeBtn = document.getElementById('locateMeBtn');
    const recenterTamilNaduBtn = document.getElementById('recenterTamilNaduBtn');
    const locationLoadingEl = document.getElementById('locationLoading');
    const locationPermissionPopupEl = document.getElementById('locationPermissionPopup');
    const allowLocationBtn = document.getElementById('allowLocationBtn');
    const useDefaultLocationBtn = document.getElementById('useDefaultLocationBtn');

    const map = L.map(mapEl, {
        zoomControl: true,
        minZoom: 6,
    }).setView([TAMIL_NADU_CENTER.lat, TAMIL_NADU_CENTER.lng], 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const clusterGroup = L.markerClusterGroup({
        disableClusteringAtZoom: 15,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
    });
    map.addLayer(clusterGroup);

    let userLocation = null;
    let userMarker = null;
    let markerByParkingId = new Map();
    let parkingData = [];
    let refreshTimer = null;

    function setLoading(isLoading) {
        if (!locationLoadingEl) return;
        locationLoadingEl.classList.toggle('hidden', !isLoading);
    }

    function setStatus(message) {
        if (!refreshStatusEl) return;
        refreshStatusEl.textContent = message;
    }

    function showPermissionPopup(show) {
        if (!locationPermissionPopupEl) return;
        locationPermissionPopupEl.classList.toggle('hidden', !show);
    }

    function saveLocationToSession(lat, lng, source = 'granted') {
        try {
            sessionStorage.setItem(LOCATION_SESSION_KEY, JSON.stringify({ lat, lng, source }));
        } catch (_) {}
    }

    function getSessionLocation() {
        try {
            const raw = sessionStorage.getItem(LOCATION_SESSION_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (typeof parsed?.lat !== 'number' || typeof parsed?.lng !== 'number') return null;
            return parsed;
        } catch (_) {
            return null;
        }
    }

    function formatMoney(value) {
        const amount = Number(value || 0);
        return `Rs ${amount.toFixed(2)}/hr`;
    }

    // Accurate distance calculation (km) for nearest parking suggestions.
    function haversineKm(lat1, lon1, lat2, lon2) {
        const toRad = (deg) => (deg * Math.PI) / 180;
        const earthRadius = 6371;
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return earthRadius * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
    }

    function navigateUrl(lat, lng) {
        return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    }

    function markerIconType(spot, isNearest) {
        if (isNearest) return 'nearest';
        return spot.available_slots > 0 ? 'available' : 'full';
    }

    function createParkingIcon(spot, isNearest) {
        const type = markerIconType(spot, isNearest);
        return L.divIcon({
            className: 'parking-marker-wrapper',
            html: `<div class="marker-dot ${type}"></div>`,
            iconSize: [16, 16],
            iconAnchor: [8, 8],
            popupAnchor: [0, -10],
        });
    }

    function createUserIcon() {
        return L.divIcon({
            className: 'user-marker-wrapper',
            html: '<div class="user-location-dot"></div>',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
        });
    }

    function popupHtml(spot) {
        const slotLabel = spot.available_slots > 0 ? `${spot.available_slots} slots available` : 'Currently full';
        return `
            <div class="map-popup-card">
                <h4>${spot.name}</h4>
                <div class="map-popup-meta">
                    <span>${spot.city || ''}</span>
                    <span>${formatMoney(spot.price)}</span>
                    <span>${slotLabel}</span>
                </div>
                <a class="popup-nav-btn" target="_blank" rel="noopener" href="${navigateUrl(spot.lat, spot.lng)}">
                    <i class="fas fa-route"></i> Navigate
                </a>
            </div>
        `;
    }

    function renderParkingMarkers(spots, nearestIds = new Set()) {
        clusterGroup.clearLayers();
        markerByParkingId.clear();

        spots.forEach((spot) => {
            const isNearest = nearestIds.has(spot.id);
            const marker = L.marker([spot.lat, spot.lng], {
                icon: createParkingIcon(spot, isNearest),
                title: spot.name,
            }).bindPopup(popupHtml(spot), { maxWidth: 260 });

            markerByParkingId.set(spot.id, marker);
            clusterGroup.addLayer(marker);
        });
    }

    function renderNearestSuggestions(spotsWithDistance) {
        const nearest = spotsWithDistance.slice(0, 3);

        if (!nearest.length) {
            nearestListEl.innerHTML = `
                <div class="nearest-card">
                    <h4>No parking spots found nearby.</h4>
                    <div class="nearest-meta">Try again after live data refresh.</div>
                </div>
            `;
            return;
        }

        nearestListEl.innerHTML = nearest
            .map((item) => {
                const spot = item.spot;
                const slots = spot.available_slots > 0 ? `${spot.available_slots} slots` : 'Full';
                return `
                    <article class="nearest-card">
                        <h4>${spot.name}</h4>
                        <div class="nearest-meta">
                            <span>${formatMoney(spot.price)}</span>
                            <span>${slots}</span>
                            <span>${spot.city || ''}</span>
                        </div>
                        <div class="nearest-actions">
                            <span class="nearest-distance">${item.distance.toFixed(2)} km away</span>
                            <a class="popup-nav-btn" target="_blank" rel="noopener" href="${navigateUrl(spot.lat, spot.lng)}">
                                Navigate
                            </a>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    function updateNearestAndHighlights() {
        if (!parkingData.length) return;
        if (!userLocation) {
            renderParkingMarkers(parkingData, new Set());
            nearestListEl.innerHTML = `
                <div class="nearest-card">
                    <h4>Location not available.</h4>
                    <div class="nearest-meta">Enable location access to get nearest suggestions.</div>
                </div>
            `;
            return;
        }

        const spotsWithDistance = parkingData
            .map((spot) => ({
                spot,
                distance: haversineKm(userLocation.lat, userLocation.lng, spot.lat, spot.lng),
            }))
            .sort((a, b) => a.distance - b.distance);

        const nearestIds = new Set(spotsWithDistance.slice(0, 3).map((entry) => entry.spot.id));
        renderParkingMarkers(parkingData, nearestIds);
        renderNearestSuggestions(spotsWithDistance);
    }

    function setUserLocation(lat, lng, shouldPan = true, source = 'granted') {
        userLocation = { lat, lng };
        saveLocationToSession(lat, lng, source);

        if (userMarker) {
            userMarker.setLatLng([lat, lng]);
        } else {
            userMarker = L.marker([lat, lng], {
                icon: createUserIcon(),
                title: 'Your location',
                zIndexOffset: 900,
            }).addTo(map);
            userMarker.bindPopup('<strong>You are here</strong>');
        }

        if (shouldPan) {
            map.setView([lat, lng], 13, { animate: true });
        }

        updateNearestAndHighlights();
    }

    function detectCurrentLocation(forcePan = false, autoTriggered = false) {
        if (!navigator.geolocation) {
            setStatus('Location access denied, showing default location');
            setUserLocation(FALLBACK_CHENNAI.lat, FALLBACK_CHENNAI.lng, true, 'fallback');
            showPermissionPopup(true);
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLoading(false);
                showPermissionPopup(false);
                setUserLocation(position.coords.latitude, position.coords.longitude, forcePan || !userLocation, 'granted');
            },
            () => {
                setLoading(false);
                setStatus('Location access denied, showing default location');
                setUserLocation(FALLBACK_CHENNAI.lat, FALLBACK_CHENNAI.lng, true, 'fallback');
                // Keep popup visible so user can retry or choose default manually.
                showPermissionPopup(true);
                if (!autoTriggered) {
                    setStatus('Location access denied, showing default location');
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 9000,
                maximumAge: 30000,
            }
        );
    }

    // Pull live parking inventory and refresh map/UI state.
    async function loadParkingLocations() {
        try {
            const response = await fetch('/api/parking-locations/', {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            parkingData = Array.isArray(data)
                ? data.map((spot) => ({
                      ...spot,
                      id: Number(spot.id),
                      lat: Number(spot.lat),
                      lng: Number(spot.lng),
                      price: Number(spot.price || 0),
                      available_slots: Number(spot.available_slots || 0),
                  }))
                : [];

            updateNearestAndHighlights();
            const timeLabel = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            refreshStatusEl.textContent = `Live slots updated at ${timeLabel}`;
        } catch (error) {
            refreshStatusEl.textContent = 'Unable to refresh live availability. Retrying...';
        }
    }

    function startLiveRefresh() {
        loadParkingLocations();
        refreshTimer = window.setInterval(loadParkingLocations, REFRESH_INTERVAL_MS);
    }

    locateMeBtn?.addEventListener('click', () => {
        showPermissionPopup(true);
        detectCurrentLocation(true, false);
    });
    recenterTamilNaduBtn?.addEventListener('click', () => {
        map.setView([TAMIL_NADU_CENTER.lat, TAMIL_NADU_CENTER.lng], 7, { animate: true });
    });
    allowLocationBtn?.addEventListener('click', () => detectCurrentLocation(true, false));
    useDefaultLocationBtn?.addEventListener('click', () => {
        showPermissionPopup(false);
        setStatus('Location access denied, showing default location');
        setUserLocation(FALLBACK_CHENNAI.lat, FALLBACK_CHENNAI.lng, true, 'fallback');
    });

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && !refreshTimer) {
            startLiveRefresh();
        }
        if (document.visibilityState === 'hidden' && refreshTimer) {
            clearInterval(refreshTimer);
            refreshTimer = null;
        }
    });

    window.addEventListener('beforeunload', () => {
        if (refreshTimer) clearInterval(refreshTimer);
    });

    const sessionLocation = getSessionLocation();
    if (sessionLocation && sessionLocation.source === 'granted') {
        showPermissionPopup(false);
        setUserLocation(sessionLocation.lat, sessionLocation.lng, true, 'granted');
    } else {
        showPermissionPopup(true);
        // Wait for explicit user action on "Allow" button to trigger browser permission prompt.
    }
    startLiveRefresh();
})();
