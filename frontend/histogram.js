export function parseEdges(text) {
  const pieces = text.split(',').map(s => s.trim());
  if (pieces.length < 1 || pieces.length > 12 || pieces.some(s => !/^\d+$/.test(s))) throw new Error('Введите от 1 до 12 целых чисел через запятую.');
  const edges = pieces.map(Number);
  if (edges.some((n, i) => !Number.isSafeInteger(n) || n <= 0 || n > 2147483647 || (i > 0 && n <= edges[i-1]))) throw new Error('Границы должны быть положительными, строго возрастающими и не больше 2 147 483 647.');
  return edges;
}
export function histogram(prices, edges) {
  const bins = [0, ...edges].map((lower,i) => ({lower, upper: edges[i] ?? Infinity, count:0}));
  for (const price of prices) {
    const i = edges.findIndex(edge => price < edge);
    bins[i === -1 ? edges.length : i].count++;
  }
  return bins;
}
export async function loadEvents(request = fetch) {
  const result = new Map();
  let page = 1;
  for (;;) {
    const response = await request(`/api/v1/events?page=${page}&page_size=100`);
    if (!response.ok) throw new Error(`API: HTTP ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload.data) || !Number.isSafeInteger(payload.meta?.total) || payload.meta.total < 0) throw new Error('Некорректный ответ API.');
    for (const item of payload.data) {
      if (typeof item.id !== 'string' || !Number.isSafeInteger(item.price_rub) || item.price_rub < 0) throw new Error('Некорректная цена или ID мероприятия.');
      result.set(item.id, item.price_rub);
    }
    if (page * 100 >= payload.meta.total || payload.data.length === 0) break;
    page++;
  }
  return [...result.values()];
}
