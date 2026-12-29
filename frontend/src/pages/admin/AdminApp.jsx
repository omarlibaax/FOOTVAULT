import { Route, Routes } from 'react-router-dom'
import AdminLayout from '../../layouts/AdminLayout.jsx'
import NotFound from '../NotFound.jsx'
import Dashboard from './Dashboard.jsx'
import Products from './Products.jsx'
import ProductForm from './ProductForm.jsx'
import Categories from './Categories.jsx'
import Orders from './Orders.jsx'
import OrderView from './OrderView.jsx'
import Messages from './Messages.jsx'
import Customers from './Customers.jsx'
import CustomerView from './CustomerView.jsx'

export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<ProductForm key="new" />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="categories" element={<Categories />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderView />} />
        <Route path="messages" element={<Messages />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/:id" element={<CustomerView />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
