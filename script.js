mapboxgl.accessToken = 'pk.eyJ1IjoianVzdGluNTMyMDcxIiwiYSI6ImNta2NtMG1ocjAybGwzZHNjd3hvNzBmZGQifQ.bH5dRPSXtcdVHhO0BKiwdQ';

const edinburghBounds = [
    [-3.32, 55.89], 
    [-3.05, 55.99]  
];

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/justin532071/cmlin2dx4003201sk9m071n4o',
    center: [-3.1883, 55.9533],
    zoom: 13,
    maxBounds: edinburghBounds
});

const foodLayerId = "edinburgh-rest";
const hoverPopup = new mapboxgl.Popup({ closeButton: false, closeOnClick: false, offset: 15 });

function closeSidebar() { document.getElementById('restaurant-detail-panel').style.width = "0"; }

function openSidebarContent(props) {
    const container = document.getElementById('side-info');
    const name = props.name || "Unknown Venue";
    const googleUrl = `http://googleusercontent.com/maps.google.com/maps?q=${encodeURIComponent(name + ' Edinburgh')}`;

    let infoHtml = `<h2 style="font-family:'DM Serif Display'; font-size:26px;">${name}</h2><hr style="margin:20px 0; border:0; border-top:1px solid #eee;">`;
    
    const fields = [
        { label: "🍴 Cuisine", value: props.cuisine || props.Cuisine },
        { label: "📍 Address", value: props['addr:street'] ? `${props['addr:housenumber'] || ''} ${props['addr:street']}` : props.address },
        { label: "🕒 Opening Hours", value: props.opening_hours },
        { label: "📞 Phone", value: props.phone || props['contact:phone'] },
        { label: "🌐 Website", value: props.website || props['contact:website'] }
    ];

    fields.forEach(field => {
        if (field.value) {
            infoHtml += `
                <div class="info-item" style="margin-bottom:15px;">
                    <span style="font-weight:bold; color:#888; font-size:11px; text-transform:uppercase; display:block;">${field.label}</span>
                    <span style="font-size:14px;">${field.label === '🌐 Website' ? `<a href="${field.value}" target="_blank">Visit Site</a>` : field.value}</span>
                </div>`;
        }
    });

    infoHtml += `<a href="${googleUrl}" target="_blank" class="google-btn">Open in Google Maps</a>`;
    container.innerHTML = infoHtml;
    document.getElementById('restaurant-detail-panel').style.width = "350px";
}

map.on("load", () => {
    map.addControl(new MapboxGeocoder({ accessToken: mapboxgl.accessToken, mapboxgl: mapboxgl, placeholder: "Search..." }));
    map.addControl(new mapboxgl.NavigationControl(), "top-right");

    map.on('mouseenter', foodLayerId, (e) => {
        map.getCanvas().style.cursor = 'pointer';
        const props = e.features[0].properties;
        hoverPopup.setLngLat(e.features[0].geometry.coordinates)
            .setHTML(`<strong>${props.name || "Venue"}</strong><br><small>${props.cuisine || props.Cuisine || ""}</small>`)
            .addTo(map);
    });

    map.on('mouseleave', foodLayerId, () => {
        map.getCanvas().style.cursor = '';
        hoverPopup.remove();
    });

    map.on('click', foodLayerId, (e) => {
        const props = e.features[0].properties;
        map.flyTo({ center: e.features[0].geometry.coordinates, zoom: 15.5 });
        openSidebarContent(props);
    });

    map.on('click', (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: [foodLayerId] });
        if (features.length === 0) closeSidebar();
    });
    document.getElementById("filters").addEventListener("change", (e) => {
        const val = e.target.value;
        if (val === 'all') {
            map.setFilter(foodLayerId, null);
        } else {
            map.setFilter(foodLayerId, [
                'any',
                ['in', val, ['downcase', ['coalesce', ['get', 'cuisine'], ['get', 'Cuisine'], '']]]
            ]);
        }
    });
});