const endpoint = 'https://world.openfoodfacts.org/cgi/search.pl'

const number = value => Math.round((Number(value) || 0) * 10) / 10

const commonFoods = [
  ['Pasta di semola, cotta', 158, 5.8, 30.9, 0.9],
  ['Riso bianco, cotto', 130, 2.7, 28.2, 0.3],
  ['Riso basmati, cotto', 121, 3.5, 25.2, 0.4],
  ['Pane integrale', 247, 12.5, 41.3, 3.4],
  ['Petto di pollo, cotto', 165, 31, 0, 3.6],
  ['Fesa di tacchino, cotta', 135, 30, 0, 1],
  ['Salmone, cotto', 206, 22, 0, 12],
  ['Tonno al naturale, sgocciolato', 116, 25.5, 0, 0.8],
  ['Uovo intero', 143, 12.6, 0.7, 9.5],
  ['Yogurt greco 0%', 59, 10.3, 3.6, 0.4],
  ['Latte parzialmente scremato', 46, 3.3, 4.9, 1.6],
  ['Fiocchi di avena', 372, 13.5, 58.7, 7],
  ['Mandorle', 579, 21.2, 21.6, 49.9],
  ['Banana', 89, 1.1, 22.8, 0.3],
  ['Mela', 52, 0.3, 13.8, 0.2],
  ['Avocado', 160, 2, 8.5, 14.7],
  ['Olio extravergine di oliva', 884, 0, 0, 100],
  ['Patate, cotte', 87, 1.9, 20.1, 0.1],
  ['Zucchine, cotte', 15, 1.1, 2.7, 0.4],
  ['Ceci, cotti', 164, 8.9, 27.4, 2.6],
].map(([name, calories, protein, carbs, fat], index) => ({
  id: `common-${index}`, name, calories, protein, carbs, fat, source: 'Alimento base',
}))

export async function searchFoods(query) {
  const normalized = query.trim().toLocaleLowerCase('it')
  const localResults = commonFoods.filter(food => food.name.toLocaleLowerCase('it').includes(normalized))
  const params = new URLSearchParams({
    search_terms: normalized,
    search_simple: '1',
    action: 'process',
    json: '1',
    page_size: '8',
    fields: 'code,product_name,product_name_it,brands,image_front_small_url,nutriments',
  })
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000)
    const response = await fetch(`${endpoint}?${params}`, { signal: controller.signal })
    clearTimeout(timeout)
    if (!response.ok) throw new Error('Food library request failed')
    const data = await response.json()
    const products = (data.products || []).map(product => {
      const n = product.nutriments || {}
      return {
        id: product.code, name: product.product_name_it || product.product_name, brand: product.brands,
        image: product.image_front_small_url, calories: Math.round(Number(n['energy-kcal_100g']) || 0),
        protein: number(n.proteins_100g), carbs: number(n.carbohydrates_100g), fat: number(n.fat_100g),
        source: 'Open Food Facts',
      }
    }).filter(product => product.id && product.name && product.calories > 0)
    return [...localResults, ...products].slice(0, 10)
  } catch {
    return localResults
  }
}
