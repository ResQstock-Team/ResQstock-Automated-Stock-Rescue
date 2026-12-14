import axios from 'axios'

const client = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
})

// --- Products ---
export const getProducts = () => client.get('/products')
export const createProduct = (payload) => client.post('/products', payload)

// --- Batches ---
export const getBatches = () => client.get('/batches')
export const inwardBatch = (payload) => client.post('/batches', payload)
export const runPricingEngine = () => client.post('/batches/run-pricing')
export const getShopperEligibleBatches = () => client.get('/batches/shopper-eligible')
export const getDonationReadyBatches = () => client.get('/batches/donation-ready')

// --- Reservations ---
export const createReservation = (payload) => client.post('/reservations', payload)
export const fulfillReservation = (claimCode) =>
  client.post(`/reservations/fulfill?claimCode=${encodeURIComponent(claimCode)}`)
export const getReservations = () => client.get('/reservations')
export const cancelReservation = (reservationId, userId) =>
  client.post(`/reservations/${reservationId}/cancel?userId=${userId}`)

// --- Donations ---
export const claimSurplus = (payload) => client.post('/donations', payload)
export const verifyHandover = (payload) => client.post('/donations/verify-handover', payload)
export const getDonations = () => client.get('/donations')

// --- Analytics ---
export const getAnalyticsSummary = () => client.get('/analytics/summary')
export const getStatusDistribution = () => client.get('/analytics/status-distribution')

// --- Auth ---
export const login = (payload) => client.post('/auth/login', payload)
export const register = (payload) => client.post('/auth/register', payload)
export default client
