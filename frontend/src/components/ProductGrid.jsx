import ProductCard from './ProductCard.jsx'

export default function ProductGrid({ products, loading, columns = 'lg:grid-cols-4', placeholders = 4 }) {
  const grid = `grid grid-cols-2 gap-3 sm:gap-4 ${columns}`
  if (!products) {
    return (
      <div className={grid} role="status" aria-label="Loading products">
        {Array.from({ length: placeholders }, (_, i) => <div key={i} className="aspect-[4/6] animate-pulse border border-line bg-panel" />)}
      </div>
    )
  }
  return (
    <div className={`${grid} transition-opacity ${loading ? 'opacity-50' : ''}`}>
      {products.map((p) => <ProductCard key={p.id} product={p} />)}
    </div>
  )
}
