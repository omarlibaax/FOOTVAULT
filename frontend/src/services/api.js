import axios from 'axios'

const http = axios.create({
  baseURL: `${import.meta.env.BASE_URL}api/`,
  withCredentials: true,
  timeout: 30000,
})

let csrfToken = ''
let onSignedOut = () => {}
export const setCsrfToken = (token) => { if (token) csrfToken = token }
export const setSignedOutHandler = (fn) => { onSignedOut = fn }

http.interceptors.request.use((config) => {
  if (config.method !== 'get') config.headers['X-CSRF-Token'] = csrfToken
  return config
})

/** Every failure reaches the pages as { message, status, errors, data }. */
export class ApiError extends Error {
  constructor(message, status = 0, body = {}) {
    super(message)
    this.status = status
    this.errors = body.errors || {}
    this.data = body.data
  }
}

http.interceptors.response.use(
  (res) => {
    if (!res.data || res.data.success !== true) {
      throw new ApiError('The shop is not answering correctly. Check that Apache and MySQL are running.', res.status)
    }
    return res.data
  },
  async (error) => {
    const { response, config } = error
    if (response?.data?.code === 'csrf_expired' && !config.retried) {
      // The session ended while the page was open: get a new token and send the request again.
      const me = await http.get('auth/me.php')
      setCsrfToken(me.data.csrf_token)
      return http.request({ ...config, retried: true })
    }
    if (response?.status === 401) onSignedOut()
    const message = response?.data?.message
      || (response ? 'Something went wrong on the server. Please try again.' : 'No connection to the shop. Check your internet and try again.')
    throw new ApiError(message, response?.status, response?.data)
  },
)

const data = (promise) => promise.then((body) => body.data)
const get = (url, params) => data(http.get(url, { params }))

export const authApi = {
  me: () => get('auth/me.php'),
  login: (form) => data(http.post('auth/login.php', form)),
  register: (form) => data(http.post('auth/register.php', form)),
  logout: () => data(http.post('auth/logout.php')),
  updateProfile: (form) => data(http.put('auth/update-profile.php', form)),
  changePassword: (form) => data(http.put('auth/change-password.php', form)),
}

export const productApi = {
  list: (params) => get('products/index.php', params),
  filters: (params) => get('products/filters.php', params),
  show: (id) => get('products/show.php', { id }),
  nextCode: (type) => get('products/next-code.php', { type }),
  create: (form) => http.post('products/create.php', form),
  update: (form) => http.put('products/update.php', form),
  setStatus: (id, status) => http.put('products/set-status.php', { id, status }),
  remove: (id) => http.delete('products/delete.php', { params: { id } }),
  uploadImage: (file) => {
    const body = new FormData()
    body.append('image', file)
    return data(http.post('products/upload-image.php', body))
  },
}

export const wishlistApi = {
  list: () => get('wishlist/index.php'),
  add: (id) => http.post('wishlist/add.php', { product_id: id }),
  remove: (id) => http.delete('wishlist/remove.php', { params: { product_id: id } }),
}

export const reviewApi = {
  save: (form) => http.post('reviews/save.php', form),
  remove: (id) => http.delete('reviews/delete.php', { params: { id } }),
}

export const categoryApi = {
  list: () => get('categories/index.php'),
  create: (form) => http.post('categories/create.php', form),
  update: (form) => http.put('categories/update.php', form),
  remove: (id) => http.delete('categories/delete.php', { params: { id } }),
}

export const cartApi = {
  get: () => get('cart/index.php'),
  quote: (items) => data(http.post('cart/quote.php', { items })),
  merge: (items) => data(http.post('cart/merge.php', { items })),
  add: (line) => data(http.post('cart/add.php', line)),
  update: (line) => data(http.put('cart/update.php', line)),
  remove: (line) => data(http.delete('cart/remove.php', { data: line })),
}

export const orderApi = {
  create: (form) => data(http.post('orders/create.php', form)),
  list: (params) => get('orders/index.php', params),
  show: (id) => get('orders/show.php', { id }),
  track: (form) => data(http.post('orders/track.php', form)),
  updateStatus: (id, status, note = '') => http.put('orders/update-status.php', { id, order_status: status, note }),
}

export const notificationApi = {
  list: () => get('notifications/index.php'),
  read: (body) => data(http.put('notifications/read.php', body)),
}

export const paymentApi = {
  demo: (form) => http.post('payments/demo.php', form),
  methods: () => get('payments/methods.php'),
  start: (orderId) => data(http.post('payments/start.php', { order_id: orderId })),
  verify: (orderId) => data(http.post('payments/verify.php', { order_id: orderId })),
}

export const supportApi = {
  send: (form) => http.post('support/create.php', form),
  mine: () => get('support/index.php'),
  list: (params) => get('support/index.php', params),
  update: (form) => http.put('support/update.php', form),
}

export const adminApi = {
  dashboard: (days) => get('admin/dashboard.php', { days }),
  customers: (params) => get('customers/index.php', params),
  customer: (id) => get('customers/show.php', { id }),
  updateCustomer: (form) => http.put('customers/update.php', form),
}
