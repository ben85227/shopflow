import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-8xl font-bold text-neutral-100 select-none">404</p>
      <h1 className="text-2xl font-bold mt-4 mb-2">找不到這個頁面</h1>
      <p className="text-neutral-400 mb-8">你要找的頁面可能已移除或網址輸入錯誤。</p>
      <div className="flex gap-3">
        <Link to="/"><Button variant="outline">回首頁</Button></Link>
        <Link to="/products"><Button>瀏覽商品</Button></Link>
      </div>
    </div>
  )
}
