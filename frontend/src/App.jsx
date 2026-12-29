import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import StoreLayout from './layouts/StoreLayout.jsx'
import AccountLayout from './layouts/AccountLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { Loading } from './components/States.jsx'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import ProductDetails from './pages/ProductDetails.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Order from './pages/Order.jsx'
import DemoPayment from './pages/DemoPayment.jsx'
import TrackOrder from './pages/TrackOrder.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'
import Profile from './pages/account/Profile.jsx'
import Password from './pages/account/Password.jsx'
import Wishlist from './pages/account/Wishlist.jsx'
import Notifications from './pages/account/Notifications.jsx'
import MyOrders from './pages/account/MyOrders.jsx'

// Customers never download the admin code
const AdminApp = lazy(() => import('./pages/admin/AdminApp.jsx'))

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/admin/*" element={<ProtectedRoute admin><AdminApp /></ProtectedRoute>} />
        <Route element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="product/:id" element={<ProductDetails />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="order/:id" element={<Order />} />
          <Route path="pay/:id" element={<DemoPayment />} />
          <Route path="track" element={<TrackOrder />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="account" element={<ProtectedRoute><AccountLayout /></ProtectedRoute>}>
            <Route index element={<MyOrders />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="profile" element={<Profile />} />
            <Route path="password" element={<Password />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
