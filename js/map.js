/**
 * map.js — Яндекс.Карты: инициализация, метки, геолокация
 */

const MapModule = (() => {
  let map = null;
  let clusterer = null;
  let placemarks = [];

  /** Инициализация карты */
  function init() {
    return new Promise((resolve) => {
      ymaps.ready(() => {
        map = new ymaps.Map('map', {
          center: [42.98, 47.50], // Махачкала по умолчанию
          zoom: 12,
          controls: ['zoomControl', 'geolocationControl']
        }, {
          suppressMapOpenBlock: true
        });

        clusterer = new ymaps.Clusterer({
          preset: 'islands#greenClusterIcons',
          groupByCoordinates: false,
          clusterDisableClickZoom: false,
          clusterBalloonContentLayout: 'cluster#balloonCarousel'
        });

        map.geoObjects.add(clusterer);
        resolve(map);
      });
    });
  }

  /** Разместить метки на карте */
  function setMarkers(stores) {
    if (!map || !clusterer) return;

    clusterer.removeAll();
    placemarks = [];

    stores.forEach(store => {
      if (!store.lat || !store.lng) return;

      const stockText = store.inStock ? 'В наличии' : 'Нет в наличии';
      const stockColor = store.inStock ? '#00E676' : '#FF1744';

      const placemark = new ymaps.Placemark(
        [store.lat, store.lng],
        {
          balloonContentHeader: `<strong>${escapeHtml(store.name)}</strong>`,
          balloonContentBody: `
            <div style="font-size:13px;line-height:1.5">
              <div>${escapeHtml(store.address)}</div>
              <div>${escapeHtml(store.city)}, ${escapeHtml(store.region)}</div>
              <div>📞 ${escapeHtml(store.phone)}</div>
              <div>🕐 ${escapeHtml(store.hours)}</div>
              <div style="color:${stockColor};font-weight:600;margin-top:4px">${stockText}</div>
            </div>
          `,
          hintContent: store.name
        },
        {
          preset: store.inStock ? 'islands#greenDotIcon' : 'islands#grayDotIcon'
        }
      );

      placemarks.push(placemark);
    });

    clusterer.add(placemarks);

    // Подгоняем видимую область
    if (placemarks.length > 0) {
      map.setBounds(clusterer.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 40
      }).catch(() => {});
    }
  }

  /** Центрировать карту на город */
  function centerOnCity(cityName) {
    if (!map) return;
    ymaps.geocode(cityName, { results: 1 }).then(res => {
      const firstGeoObject = res.geoObjects.get(0);
      if (firstGeoObject) {
        const coords = firstGeoObject.geometry.getCoordinates();
        map.setCenter(coords, 12, { duration: 500 });
      }
    });
  }

  /** Центрировать по координатам */
  function centerOnCoords(lat, lng, zoom) {
    if (!map) return;
    map.setCenter([lat, lng], zoom || 12, { duration: 500 });
  }

  /** Автоопределение геолокации */
  function detectLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Геолокация недоступна'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        err => reject(err),
        { enableHighAccuracy: false, timeout: 8000 }
      );
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  return {
    init,
    setMarkers,
    centerOnCity,
    centerOnCoords,
    detectLocation
  };
})();
