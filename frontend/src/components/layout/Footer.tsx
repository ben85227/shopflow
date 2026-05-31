export function Footer() {
  return (
    <footer className="mt-auto border-t border-neutral-200 py-10">
      <div className="max-w-6xl mx-auto px-4 text-center text-sm text-neutral-400">
        <p className="font-bold text-black mb-1">SHOPFLOW</p>
        <p>© {new Date().getFullYear()} ShopFlow. 本站商品與資料均為示範用途。</p>
      </div>
    </footer>
  )
}
