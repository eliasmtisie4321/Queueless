// Reads for Home (S1) and Basket (S4). Uses Supabase when it's set up, and the sample data
// (src/lib/sampleData.js) when it isn't. If a table is missing, sample data is used in development
// only; on the live site the error is shown instead, so fake stores never reach real users.
import { isDev, supabase } from './supabase.js'
import { ApiError } from './api.js'
import { messages } from './messages.js'
import { sampleListings, sampleProducts, sampleStores, sampleSuburbs } from './sampleData.js'

// Postgres / PostgREST codes for "table or view does not exist"
const MISSING_TABLE_CODES = new Set(['42P01', 'PGRST205', 'PGRST200'])

function isMissingTable(error) {
  return MISSING_TABLE_CODES.has(error?.code)
}

// Missing tables fall back to sample data only during development.
function shouldUseSample(error) {
  return isDev && isMissingTable(error)
}

function isSampleId(id) {
  return typeof id === 'string' && id.startsWith('sample-')
}

// On the live site a missing Supabase config is an error, never a reason to show sample data.
function notConfigured() {
  return new ApiError(messages.serverError, 0, 'NOT_CONFIGURED')
}

export async function fetchSuburbs() {
  if (!supabase) {
    if (isDev) return sampleSuburbs
    throw notConfigured()
  }
  const { data, error } = await supabase.from('suburbs').select('id, name, city').order('name')
  if (error) {
    if (shouldUseSample(error)) return sampleSuburbs
    throw error
  }
  return data
}

export async function fetchNearbyStores(suburbId) {
  if (!supabase || isSampleId(suburbId)) {
    if (isDev) return sampleStores.filter((s) => !suburbId || s.suburbId === suburbId)
    if (!supabase) throw notConfigured()
    suburbId = null // a sample suburb left in the browser from development: show all stores
  }

  let query = supabase.from('stores').select('id, name, suburb_id, suburbs(name)').order('name')
  if (suburbId) query = query.eq('suburb_id', suburbId)
  const { data: stores, error } = await query
  if (error) {
    if (shouldUseSample(error)) return sampleStores
    throw error
  }

  const levels = await fetchQueueLevels(stores.map((s) => s.id))

  return stores.map((s) => ({
    id: s.id,
    name: s.name,
    suburbId: s.suburb_id,
    suburbName: /** @type {any} */ (s.suburbs)?.name ?? '',
    queueLevel: levels[s.id] ?? 'unknown',
  }))
}

// BR4 queue level per store from the view store_queue_status (#12, migration queue_view).
// If the view isn't pushed yet, every store shows Unknown.
async function fetchQueueLevels(storeIds) {
  const levels = {}
  if (storeIds.length === 0) return levels
  const { data, error } = await supabase
    .from('store_queue_status')
    .select('store_id, level')
    .in('store_id', storeIds)
  if (error && !isMissingTable(error)) throw error
  for (const row of data ?? []) levels[row.store_id] = row.level
  return levels
}

function sampleBasketPrices(productIds) {
  const ids = new Set(productIds)
  const listings = sampleListings.filter((l) => ids.has(l.productId))
  const storeIds = new Set(listings.map((l) => l.storeId))
  return {
    products: sampleProducts.filter((p) => ids.has(p.id)),
    stores: sampleStores.filter((s) => storeIds.has(s.id)),
    listings,
  }
}

/**
 * Products, prices and stores for the basket comparison (S4, BR3).
 * Returns { products, stores, listings } in the shape utils/basketTotals.js expects.
 */
export async function fetchBasketPrices(productIds) {
  if (productIds.length === 0) return { products: [], stores: [], listings: [] }
  if (!supabase || productIds.some(isSampleId)) {
    if (isDev) return sampleBasketPrices(productIds)
    if (!supabase) throw notConfigured()
    productIds = productIds.filter((id) => !isSampleId(id)) // sample items left from development
  }
  if (productIds.length === 0) return { products: [], stores: [], listings: [] }

  const [productsRes, listingsRes] = await Promise.all([
    supabase.from('products').select('id, product_name, brand_label, volumetric_size').in('id', productIds),
    supabase
      .from('listings')
      .select('product_id, store_id, price_zar, stock_status, stores(id, name, suburb_id, suburbs(name))')
      .in('product_id', productIds),
  ])
  const error = productsRes.error ?? listingsRes.error
  if (error) {
    if (shouldUseSample(error)) return sampleBasketPrices(productIds)
    throw error
  }

  const storesById = new Map()
  for (const l of listingsRes.data) {
    const store = /** @type {any} */ (l.stores)
    if (store) storesById.set(store.id, store)
  }
  const levels = await fetchQueueLevels([...storesById.keys()])

  return {
    products: productsRes.data.map((p) => ({
      id: p.id,
      name: p.product_name,
      brand: p.brand_label,
      size: p.volumetric_size,
    })),
    stores: [...storesById.values()].map((s) => ({
      id: s.id,
      name: s.name,
      suburbId: s.suburb_id,
      suburbName: s.suburbs?.name ?? '',
      queueLevel: levels[s.id] ?? 'unknown',
    })),
    listings: listingsRes.data.map((l) => ({
      productId: l.product_id,
      storeId: l.store_id,
      price: Number(l.price_zar),
      stockStatus: l.stock_status,
    })),
  }
}
