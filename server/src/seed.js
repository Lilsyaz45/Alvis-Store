import { Product } from './models/Product.js'
import dotenv from 'dotenv'

dotenv.config()

const products = [
  {
    name: 'Human Artistic Tee',
    color: 'Off-White',
    price: 0.1,
    image: 'shirt-sample.png',
    description: 'Soft heavyweight cotton, relaxed fit, clean screen print. Built for everyday.',
    sizes: { S: 5, M: 10, L: 10, XL: 5 }
  },
  {
    name: 'Human Artistic Tee',
    color: 'Jet Black',
    price: 19.99,
    image: 'shirt-sample.png',
    description: 'Same cut, deeper tone. Pairs well with cargos, denim, and layered fits.',
    sizes: { S: 5, M: 10, L: 10, XL: 5 }
  },
  {
    name: 'Human Artistic Tee',
    color: 'Stone Grey',
    price: 19.99,
    image: 'shirt-sample.png',
    description: 'Neutral and clean. Premium feel with a modern silhouette.',
    sizes: { S: 5, M: 10, L: 10, XL: 5 }
  }
]

console.log('🌱 Seeding database...')

products.forEach(product => {
  try {
    const productId = Product.create({
      name: product.name,
      color: product.color,
      price: product.price,
      image: product.image,
      description: product.description
    })
    
    Object.entries(product.sizes).forEach(([size, stock]) => {
      Product.addSize(productId, size, stock)
    })
    
    console.log(`✅ Created: ${product.name} - ${product.color}`)
  } catch (error) {
    console.error(`❌ Failed to create ${product.name}:`, error.message)
  }
})

console.log('✅ Database seeded successfully')
process.exit(0)
