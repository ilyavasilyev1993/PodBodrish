/**
 * stores.js — загрузка, хранение и фильтрация точек продаж
 */

const StoresModule = (() => {
  let allStores = [];
  let currentFilter = 'all';

  /** Загрузить stores.json + merge с localStorage */
  async function loadStores() {
    let jsonStores = [];
    try {
      const resp = await fetch('data/stores.json');
      jsonStores = await resp.json();
    } catch (e) {
      console.warn('Не удалось загрузить stores.json:', e);
    }

    const localStores = getLocalStores();
    allStores = [...jsonStores, ...localStores];
    return allStores;
  }

  /** Получить точки из localStorage */
  function getLocalStores() {
    try {
      const data = localStorage.getItem('bodrish_partner_stores');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /** Сохранить новую точку от партнёра */
  function addPartnerStore(store) {
    const localStores = getLocalStores();
    store.id = Date.now();
    store.inStock = true;
    localStores.push(store);
    localStorage.setItem('bodrish_partner_stores', JSON.stringify(localStores));
    allStores.push(store);
    return store;
  }

  /** Получить все точки */
  function getAll() {
    return allStores;
  }

  /** Уникальные города для фильтров */
  function getCities() {
    const cities = [...new Set(allStores.map(s => s.city))];
    return cities.sort();
  }

  /** Уникальные регионы */
  function getRegions() {
    return [...new Set(allStores.map(s => s.region))].sort();
  }

  /** Фильтрация по городу */
  function filterByCity(city) {
    currentFilter = city;
    if (city === 'all') return allStores;
    return allStores.filter(s => s.city === city);
  }

  /** Поиск по тексту (город/регион/адрес/название) */
  function search(query) {
    if (!query) return allStores;
    const q = query.toLowerCase().trim();
    return allStores.filter(s =>
      s.city.toLowerCase().includes(q) ||
      s.region.toLowerCase().includes(q) ||
      s.address.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q)
    );
  }

  /** Найти ближайшие точки по координатам */
  function findNearest(lat, lng, limit = 50) {
    const withDist = allStores.map(s => ({
      ...s,
      distance: getDistance(lat, lng, s.lat, s.lng)
    }));
    withDist.sort((a, b) => a.distance - b.distance);
    return limit ? withDist.slice(0, limit) : withDist;
  }

  /** Расстояние между двумя координатами (km) — формула Хаверсина */
  function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function toRad(deg) {
    return deg * (Math.PI / 180);
  }

  /** Определить город по координатам (ближайшая точка) */
  function guessCityByCoords(lat, lng) {
    if (allStores.length === 0) return null;
    const nearest = findNearest(lat, lng, 1);
    return nearest.length ? nearest[0].city : null;
  }

  return {
    loadStores,
    addPartnerStore,
    getAll,
    getCities,
    getRegions,
    filterByCity,
    search,
    findNearest,
    guessCityByCoords
  };
})();
