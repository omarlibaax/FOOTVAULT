import { Link } from 'react-router-dom'
import ProductGrid from '../../components/ProductGrid.jsx'
import { Message } from '../../components/States.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import { useTitle } from '../../hooks/useTitle.js'

export default function Wishlist() {
  useTitle('Your wishlist')
  const { products, loading } = useWishlist()
  if (!loading && !products.length) {
    return <Message title="Your wishlist is empty" text="Press the heart on a product to save it here."><Link className="btn-lime" to="/shop">Go to the shop</Link></Message>
  }
  return <ProductGrid products={loading ? null : products} />
}
