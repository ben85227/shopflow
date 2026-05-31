export interface User {
  id: number
  email: string
  name: string
  isAdmin: boolean
  createdAt?: string
}

export interface WishlistItem {
  id: number
  userId: number
  productId: number
  createdAt: string
  product: Product
}

export interface ProductVariant {
  id: number
  productId: number
  size: string
  color: string
  stock: number
}

export interface Review {
  id: number
  userId: number
  productId: number
  rating: number
  content: string
  createdAt: string
  user: { name: string }
}

export interface Product {
  id: number
  name: string
  description: string
  basePrice: number
  category: string
  images: string[]
  isActive: boolean
  variants: ProductVariant[]
  avgRating: number | null
  reviewCount: number
  reviews?: Review[]
  createdAt: string
}

export interface CartItem {
  id: number
  userId: number
  variantId: number
  quantity: number
  variant: ProductVariant & {
    product: {
      id: number
      name: string
      images: string[]
      basePrice: number
    }
  }
}

export interface OrderItem {
  id: number
  orderId: number
  variantId: number
  quantity: number
  unitPrice: number
  productName: string
  size: string
  color: string
}

export interface Order {
  id: number
  userId: number
  status: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  totalAmount: number
  recipientName: string
  address: string
  phone: string
  createdAt: string
  items: OrderItem[]
}

export interface ProductsResponse {
  products: Product[]
  total: number
  page: number
  totalPages: number
}
