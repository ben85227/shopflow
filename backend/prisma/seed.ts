import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const products = [
  {
    name: 'Essential Cotton Tee',
    description: '以 100% 有機棉製成的經典版型 T 恤，舒適透氣，適合日常穿搭。簡約設計讓它輕鬆搭配任何下著。',
    basePrice: 890,
    category: 'tops',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'XS', color: 'White', stock: 15 },
      { size: 'S', color: 'White', stock: 20 },
      { size: 'M', color: 'White', stock: 25 },
      { size: 'L', color: 'White', stock: 20 },
      { size: 'XL', color: 'White', stock: 10 },
      { size: 'XS', color: 'Black', stock: 15 },
      { size: 'S', color: 'Black', stock: 20 },
      { size: 'M', color: 'Black', stock: 25 },
      { size: 'L', color: 'Black', stock: 20 },
      { size: 'XL', color: 'Black', stock: 10 },
    ],
  },
  {
    name: 'Oversized Graphic Tee',
    description: '寬鬆版型搭配獨特印花設計，街頭感十足。厚磅棉料提供良好垂感，是潮流穿搭的必備單品。',
    basePrice: 1290,
    category: 'tops',
    images: [
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Beige', stock: 12 },
      { size: 'M', color: 'Beige', stock: 18 },
      { size: 'L', color: 'Beige', stock: 15 },
      { size: 'XL', color: 'Beige', stock: 8 },
      { size: 'S', color: 'Slate', stock: 10 },
      { size: 'M', color: 'Slate', stock: 15 },
      { size: 'L', color: 'Slate', stock: 12 },
    ],
  },
  {
    name: 'Classic Pullover Hoodie',
    description: '厚實刷毛材質，保暖舒適。前袋設計實用性強，是秋冬必備的基礎單品。寬鬆版型適合各種體型。',
    basePrice: 2190,
    category: 'tops',
    images: [
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Charcoal', stock: 10 },
      { size: 'M', color: 'Charcoal', stock: 15 },
      { size: 'L', color: 'Charcoal', stock: 12 },
      { size: 'XL', color: 'Charcoal', stock: 8 },
      { size: 'S', color: 'Cream', stock: 8 },
      { size: 'M', color: 'Cream', stock: 12 },
      { size: 'L', color: 'Cream', stock: 10 },
    ],
  },
  {
    name: 'Slim Fit Chinos',
    description: '修身版型的休閒長褲，採用棉混紡面料，兼顧舒適與俐落感。多色可選，輕鬆駕馭正式與休閒場合。',
    basePrice: 1990,
    category: 'bottoms',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: '28', color: 'Navy', stock: 12 },
      { size: '30', color: 'Navy', stock: 18 },
      { size: '32', color: 'Navy', stock: 20 },
      { size: '34', color: 'Navy', stock: 15 },
      { size: '28', color: 'Khaki', stock: 10 },
      { size: '30', color: 'Khaki', stock: 15 },
      { size: '32', color: 'Khaki', stock: 18 },
      { size: '34', color: 'Khaki', stock: 12 },
    ],
  },
  {
    name: 'Raw Denim Jeans',
    description: '正宗生仔布製成的原色牛仔褲，隨著穿著時間形成專屬於你的褪色紋路。直筒版型經典耐看。',
    basePrice: 3290,
    category: 'bottoms',
    images: [
      'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1602293589930-45aad59ba3ab?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: '28', color: 'Indigo', stock: 8 },
      { size: '30', color: 'Indigo', stock: 12 },
      { size: '32', color: 'Indigo', stock: 15 },
      { size: '34', color: 'Indigo', stock: 10 },
      { size: '36', color: 'Indigo', stock: 5 },
    ],
  },
  {
    name: 'Cargo Shorts',
    description: '多口袋機能設計的工裝短褲，耐磨厚實的棉質材料，夏日街頭穿搭首選。',
    basePrice: 1590,
    category: 'bottoms',
    images: [
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Olive', stock: 15 },
      { size: 'M', color: 'Olive', stock: 20 },
      { size: 'L', color: 'Olive', stock: 18 },
      { size: 'XL', color: 'Olive', stock: 10 },
      { size: 'S', color: 'Black', stock: 12 },
      { size: 'M', color: 'Black', stock: 16 },
      { size: 'L', color: 'Black', stock: 14 },
    ],
  },
  {
    name: 'Wool Blend Overcoat',
    description: '羊毛混紡大衣，精緻立體剪裁，穿上即散發成熟氣質。雙排釦設計，搭配任何正式或休閒場合皆宜。',
    basePrice: 8900,
    category: 'outerwear',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Camel', stock: 5 },
      { size: 'M', color: 'Camel', stock: 8 },
      { size: 'L', color: 'Camel', stock: 6 },
      { size: 'XL', color: 'Camel', stock: 4 },
      { size: 'S', color: 'Black', stock: 5 },
      { size: 'M', color: 'Black', stock: 8 },
      { size: 'L', color: 'Black', stock: 6 },
    ],
  },
  {
    name: 'Bomber Jacket',
    description: '飛行員夾克復刻款，採用尼龍面料搭配羅紋領口袖口，輕量保暖兼具時尚感。',
    basePrice: 4590,
    category: 'outerwear',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Black', stock: 10 },
      { size: 'M', color: 'Black', stock: 14 },
      { size: 'L', color: 'Black', stock: 12 },
      { size: 'XL', color: 'Black', stock: 8 },
      { size: 'S', color: 'Sage', stock: 6 },
      { size: 'M', color: 'Sage', stock: 9 },
      { size: 'L', color: 'Sage', stock: 7 },
    ],
  },
  {
    name: 'Denim Trucker Jacket',
    description: '經典牛仔布工作外套，四個口袋設計。歲月感的刷色處理，打造自然復古風格。',
    basePrice: 3490,
    category: 'outerwear',
    images: [
      'https://images.unsplash.com/photo-1544642899-f0d6e5f6ed6f?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Light Blue', stock: 8 },
      { size: 'M', color: 'Light Blue', stock: 12 },
      { size: 'L', color: 'Light Blue', stock: 10 },
      { size: 'XL', color: 'Light Blue', stock: 6 },
    ],
  },
  {
    name: 'Canvas Sneakers',
    description: '帆布運動鞋，橡膠大底提供良好抓地力，棉質內裡舒適透氣。百搭設計是休閒鞋款首選。',
    basePrice: 1890,
    category: 'footwear',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=750&fit=crop',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: '38', color: 'White', stock: 10 },
      { size: '39', color: 'White', stock: 12 },
      { size: '40', color: 'White', stock: 15 },
      { size: '41', color: 'White', stock: 14 },
      { size: '42', color: 'White', stock: 12 },
      { size: '43', color: 'White', stock: 8 },
      { size: '38', color: 'Black', stock: 8 },
      { size: '39', color: 'Black', stock: 10 },
      { size: '40', color: 'Black', stock: 12 },
      { size: '41', color: 'Black', stock: 12 },
      { size: '42', color: 'Black', stock: 10 },
    ],
  },
  {
    name: 'Leather Derby Shoes',
    description: '全粒面牛皮製成的德比鞋，手工縫製鞋底，穿著越久越顯韻味。適合商務及正式場合穿著。',
    basePrice: 5900,
    category: 'footwear',
    images: [
      'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: '39', color: 'Brown', stock: 5 },
      { size: '40', color: 'Brown', stock: 8 },
      { size: '41', color: 'Brown', stock: 10 },
      { size: '42', color: 'Brown', stock: 8 },
      { size: '43', color: 'Brown', stock: 6 },
      { size: '39', color: 'Black', stock: 5 },
      { size: '40', color: 'Black', stock: 8 },
      { size: '41', color: 'Black', stock: 10 },
      { size: '42', color: 'Black', stock: 8 },
    ],
  },
  {
    name: 'Ribbed Beanie',
    description: '羅紋針織毛帽，保暖又有型。100% 美麗諾羊毛材質，輕柔不刺激肌膚，是冬日必備配件。',
    basePrice: 690,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'One Size', color: 'Black', stock: 30 },
      { size: 'One Size', color: 'Cream', stock: 25 },
      { size: 'One Size', color: 'Burgundy', stock: 20 },
    ],
  },
  {
    name: 'Minimalist Tote Bag',
    description: '極簡帆布托特包，內附拉鍊夾層，容量大且實用。肩背或手提兩用設計。',
    basePrice: 1290,
    category: 'accessories',
    images: [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'One Size', color: 'Natural', stock: 20 },
      { size: 'One Size', color: 'Black', stock: 18 },
    ],
  },
  {
    name: 'Linen Shirt',
    description: '天然亞麻製成的長袖襯衫，透氣涼爽，夏日穿搭理想選擇。輕微的天然皺褶是亞麻布料的獨特魅力。',
    basePrice: 2490,
    category: 'tops',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Sand', stock: 12 },
      { size: 'M', color: 'Sand', stock: 16 },
      { size: 'L', color: 'Sand', stock: 14 },
      { size: 'XL', color: 'Sand', stock: 8 },
      { size: 'S', color: 'White', stock: 10 },
      { size: 'M', color: 'White', stock: 14 },
      { size: 'L', color: 'White', stock: 12 },
    ],
  },
  {
    name: 'Track Pants',
    description: '運動風工裝褲，側邊條紋設計，輕盈彈性面料兼顧運動與日常穿搭。鬆緊腰設計穿脫方便。',
    basePrice: 1790,
    category: 'bottoms',
    images: [
      'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=600&h=750&fit=crop',
    ],
    variants: [
      { size: 'S', color: 'Black', stock: 15 },
      { size: 'M', color: 'Black', stock: 20 },
      { size: 'L', color: 'Black', stock: 18 },
      { size: 'XL', color: 'Black', stock: 12 },
      { size: 'S', color: 'Navy', stock: 10 },
      { size: 'M', color: 'Navy', stock: 14 },
      { size: 'L', color: 'Navy', stock: 12 },
    ],
  },
]

const reviewContents = [
  { rating: 5, content: '品質超好，材質比照片看起來更好，非常推薦！' },
  { rating: 4, content: '版型很正，但尺寸偏大，建議選小一號。整體來說很滿意。' },
  { rating: 5, content: '已經買第三次了，每次都很滿意，這家品牌的品質真的穩定。' },
  { rating: 3, content: '顏色和照片有點落差，不過材質還可以。' },
  { rating: 5, content: '穿起來超舒服！朋友都問我在哪買的，強力推薦。' },
  { rating: 4, content: '做工精細，縫線整齊，性價比很高。' },
]

async function main() {
  console.log('開始 seeding...')

  // 清空現有資料
  await prisma.orderItem.deleteMany()
  await prisma.order.deleteMany()
  await prisma.cartItem.deleteMany()
  await prisma.review.deleteMany()
  await prisma.productVariant.deleteMany()
  await prisma.product.deleteMany()
  await prisma.user.deleteMany()

  // 建立 demo 用戶
  const hashedPassword = await bcrypt.hash('demo123456', 10)
  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@shopflow.com',
      password: hashedPassword,
      name: 'Demo User',
      isAdmin: true,
    },
  })
  console.log('建立 demo 用戶:', demoUser.email)

  // 建立商品
  for (const product of products) {
    const { variants, ...productData } = product
    const created = await prisma.product.create({
      data: {
        ...productData,
        variants: { create: variants },
      },
    })
    console.log('建立商品:', created.name)
  }

  // 幫前 5 個商品加評論
  const allProducts = await prisma.product.findMany({ take: 5 })
  for (let i = 0; i < allProducts.length; i++) {
    const review = reviewContents[i % reviewContents.length]
    await prisma.review.create({
      data: {
        userId: demoUser.id,
        productId: allProducts[i].id,
        rating: review.rating,
        content: review.content,
      },
    })
  }

  console.log('\nSeeding 完成！')
  console.log('Demo 帳號：demo@shopflow.com')
  console.log('Demo 密碼：demo123456')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
