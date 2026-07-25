const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient({
  log: ['error']
});

async function withRetry(fn, retries = 3, delayMs = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err;
      console.log(`⚠️ Connection issue (attempt ${attempt}/${retries}). Retrying in ${delayMs}ms...`);
      await new Promise((res) => setTimeout(res, delayMs));
    }
  }
}

async function main() {
  console.log('🌱 Starting resilient database seeding on Neon PostgreSQL...');

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await withRetry(() =>
    prisma.user.upsert({
      where: { email: 'admin@ecommerce.com' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@ecommerce.com',
        password: adminPassword,
        role: 'ADMIN',
        phone: '+1 800 555 0199',
        address: '100 Admin Way, Silicon Valley, CA',
        cart: { create: {} },
      },
    })
  );

  const demoUser = await withRetry(() =>
    prisma.user.upsert({
      where: { email: 'user@ecommerce.com' },
      update: {},
      create: {
        name: 'Rahul Sharma',
        email: 'user@ecommerce.com',
        password: userPassword,
        role: 'USER',
        phone: '+91 9876543210',
        address: '42 MG Road, Indiranagar, Bengaluru, Karnataka 560038',
        cart: { create: {} },
      },
    })
  );

  console.log(`✅ Seeded Users: Admin (${admin.email}), User (${demoUser.email})`);

  const categoryNames = [
    'Electronics',
    'Mobiles & Tablets',
    'Fashion & Apparel',
    'Home & Kitchen',
    'Appliances',
    'Gaming & Consoles',
  ];

  const categories = {};
  for (const name of categoryNames) {
    const cat = await withRetry(() =>
      prisma.category.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    );
    categories[name] = cat.id;
  }

  console.log('✅ Seeded Categories:', Object.keys(categories).join(', '));

  const sampleProducts = [
    // --- MOBILES & TABLETS ---
    {
      title: 'Apple iPhone 15 Pro Max (256 GB) - Natural Titanium',
      brand: 'Apple',
      categoryId: categories['Mobiles & Tablets'],
      description: 'Forged in titanium with revolutionary A17 Pro chip, customizable Action button, 48MP main camera, and 5x Telephoto optical zoom.',
      specifications: JSON.stringify({ "Display": "6.7-inch Super Retina XDR", "Processor": "A17 Pro Chip", "Storage": "256 GB", "Camera": "48MP + 12MP + 12MP", "OS": "iOS 17" }),
      price: 159900.0,
      discount: 8.0,
      stock: 25,
      rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Samsung Galaxy S24 Ultra 5G (Titanium Gray, 12GB RAM, 512GB Storage)',
      brand: 'Samsung',
      categoryId: categories['Mobiles & Tablets'],
      description: 'Meet Galaxy S24 Ultra with Galaxy AI. Instant Live Translate, Circle to Search, S-Pen included, and 200MP Quad Telephoto camera system.',
      specifications: JSON.stringify({ "RAM": "12GB", "Storage": "512GB", "Processor": "Snapdragon 8 Gen 3 for Galaxy", "Battery": "5000 mAh", "Screen": "6.8-inch QHD+ Dynamic AMOLED 2X" }),
      price: 139999.0,
      discount: 12.0,
      stock: 18,
      rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Google Pixel 8 Pro (Bay Blue, 128GB Storage, 12GB RAM)',
      brand: 'Google',
      categoryId: categories['Mobiles & Tablets'],
      description: 'The all-pro phone engineered by Google. Powered by Google Tensor G3 chip, AI camera features, Best Take, and Magic Eraser.',
      specifications: JSON.stringify({ "RAM": "12GB", "Storage": "128GB", "Chipset": "Google Tensor G3", "Display": "6.7-inch LTPO OLED 120Hz", "Camera": "50MP Main + 48MP Ultrawide" }),
      price: 106999.0,
      discount: 15.0,
      stock: 15,
      rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'OnePlus 12 5G (Silky Black, 16GB RAM, 512GB Storage)',
      brand: 'OnePlus',
      categoryId: categories['Mobiles & Tablets'],
      description: 'Smooth Beyond Belief. Snapdragon 8 Gen 3, 4th Gen Hasselblad Camera for Mobile, and 100W SUPERVOOC fast charging.',
      specifications: JSON.stringify({ "RAM": "16GB LPDDR5X", "Storage": "512GB UFS 4.0", "Battery": "5400 mAh", "Charging": "100W Wired + 50W Wireless" }),
      price: 69999.0,
      discount: 10.0,
      stock: 30,
      rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&auto=format&fit=crop&q=80'
      ],
    },

    // --- ELECTRONICS & COMPUTERS ---
    {
      title: 'Apple MacBook Pro 16-inch M3 Max (36GB Unified RAM, 1TB SSD) - Space Black',
      brand: 'Apple',
      categoryId: categories['Electronics'],
      description: 'Mind-blowing performance with M3 Max 16-core CPU and 40-core GPU. Liquid Retina XDR display with up to 22 hours battery life.',
      specifications: JSON.stringify({ "Processor": "Apple M3 Max", "RAM": "36GB Unified", "Storage": "1TB SSD", "Screen": "16.2-inch Liquid Retina XDR", "OS": "macOS Sonoma" }),
      price: 349900.0,
      discount: 5.0,
      stock: 10,
      rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
      brand: 'Sony',
      categoryId: categories['Electronics'],
      description: 'Two processors and 8 microphones for unprecedented noise cancellation. Crystal-clear hands-free calling and 30-hour battery life.',
      specifications: JSON.stringify({ "Color": "Black", "Battery": "30 Hours", "Bluetooth": "v5.2 with LDAC", "Weight": "250g", "Features": "Speak-to-Chat, Multipoint" }),
      price: 29990.0,
      discount: 20.0,
      stock: 45,
      rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Dell XPS 15 9530 Laptop (13th Gen Intel i9-13900H, 32GB RAM, 1TB SSD, RTX 4070)',
      brand: 'Dell',
      categoryId: categories['Electronics'],
      description: 'Stunning 15.6-inch 3.5K OLED Touch Display with ultra-thin InfinityEdge bezels and precision machined aluminum body.',
      specifications: JSON.stringify({ "CPU": "Intel Core i9-13900H", "GPU": "NVIDIA RTX 4070 8GB", "RAM": "32GB DDR5", "Display": "15.6-inch 3.5K OLED Touch" }),
      price: 269990.0,
      discount: 14.0,
      stock: 8,
      rating: 4.6,
      images: [
        'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Bose QuietComfort Ultra Wireless Noise Cancelling Earbuds',
      brand: 'Bose',
      categoryId: categories['Electronics'],
      description: 'Breakthrough spatialized audio for immersive listening. CustomTune technology personalizes sound to your ear shape.',
      specifications: JSON.stringify({ "Battery": "Up to 6 Hours (24 Hrs with Case)", "Noise Cancelling": "World-class Active NC", "Water Resistance": "IPX4" }),
      price: 25900.0,
      discount: 10.0,
      stock: 22,
      rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&auto=format&fit=crop&q=80'
      ],
    },

    // --- GAMING & CONSOLES ---
    {
      title: 'Sony PlayStation 5 Slim Console (Disc Edition)',
      brand: 'Sony',
      categoryId: categories['Gaming & Consoles'],
      description: 'Experience lightning-fast loading with an ultra-high speed SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio.',
      specifications: JSON.stringify({ "Storage": "1TB Custom NVMe SSD", "Resolution": "4K 120Hz / 8K Support", "HDR": "Yes", "Included": "DualSense Wireless Controller" }),
      price: 54990.0,
      discount: 10.0,
      stock: 14,
      rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Asus ROG Ally Gaming Handheld (AMD Z1 Extreme, 16GB RAM, 512GB SSD, 120Hz FHD)',
      brand: 'Asus',
      categoryId: categories['Gaming & Consoles'],
      description: 'Play all your PC games on a portable handheld console running Windows 11 with 120Hz Full HD touch screen.',
      specifications: JSON.stringify({ "APU": "AMD Ryzen Z1 Extreme", "RAM": "16GB LPDDR5", "Display": "7-inch FHD 120Hz IPS", "OS": "Windows 11 Home" }),
      price: 69990.0,
      discount: 18.0,
      stock: 16,
      rating: 4.6,
      images: [
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80'
      ],
    },

    // --- FASHION & APPAREL ---
    {
      title: 'Nike Air Jordan 1 Retro High OG Unisex Sneakers',
      brand: 'Nike',
      categoryId: categories['Fashion & Apparel'],
      description: 'Iconic sneaker design that started it all. Genuine leather upper, encapsulated Air-Sole unit for lightweight cushioning.',
      specifications: JSON.stringify({ "Sole": "Rubber", "Closure": "Lace-Up", "Upper Material": "Full-grain Leather", "Colorway": "Chicago Red/White/Black" }),
      price: 16995.0,
      discount: 15.0,
      stock: 35,
      rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Levi’s Men’s 511 Slim Fit Stretch Jeans',
      brand: 'Levis',
      categoryId: categories['Fashion & Apparel'],
      description: 'A modern slim with room to move. The 511 Slim Fit Jeans are a classic since right now, with premium stretch denim.',
      specifications: JSON.stringify({ "Fit": "Slim", "Fabric": "99% Cotton, 1% Elastane", "Wash": "Dark Indigo", "Rise": "Mid Rise" }),
      price: 4599.0,
      discount: 30.0,
      stock: 60,
      rating: 4.5,
      images: [
        'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80'
      ],
    },

    // --- HOME & KITCHEN ---
    {
      title: 'Dyson V15 Detect Cordless Vacuum Cleaner (Gold/Nickel)',
      brand: 'Dyson',
      categoryId: categories['Home & Kitchen'],
      description: 'Intelligent cordless vacuum with laser illumination that reveals invisible dust on hard floors, and LCD screen displaying scientific proof of deep clean.',
      specifications: JSON.stringify({ "Suction Power": "230 AW", "Runtime": "Up to 60 Mins", "Filtration": "HEPA 99.99%", "Weight": "3.1kg" }),
      price: 65900.0,
      discount: 12.0,
      stock: 12,
      rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=800&auto=format&fit=crop&q=80'
      ],
    },
    {
      title: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker (6 Quart)',
      brand: 'Instant Pot',
      categoryId: categories['Home & Kitchen'],
      description: 'Replaces 7 kitchen appliances: Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker and warmer.',
      specifications: JSON.stringify({ "Capacity": "6 Quarts", "Power": "1000W", "Material": "Stainless Steel", "Programs": "13 Smart Touch Buttons" }),
      price: 11999.0,
      discount: 25.0,
      stock: 40,
      rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=800&auto=format&fit=crop&q=80'
      ],
    },

    // --- APPLIANCES ---
    {
      title: 'LG 55-inch OLED evo C3 Series 4K Smart TV (2023 Model)',
      brand: 'LG',
      categoryId: categories['Appliances'],
      description: 'Self-lit OLED pixels deliver infinite contrast, 100% color fidelity, α9 AI Processor Gen6, 120Hz refresh rate, Dolby Vision & Atmos.',
      specifications: JSON.stringify({ "Screen Size": "55 Inch", "Display": "4K OLED evo", "Refresh Rate": "120Hz Native", "Smart OS": "webOS 23 with ThinQ AI" }),
      price: 119990.0,
      discount: 22.0,
      stock: 10,
      rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&auto=format&fit=crop&q=80'
      ],
    }
  ];

  for (const p of sampleProducts) {
    const existing = await withRetry(() =>
      prisma.product.findFirst({ where: { title: p.title } })
    );

    if (!existing) {
      const product = await withRetry(() =>
        prisma.product.create({
          data: {
            title: p.title,
            brand: p.brand,
            categoryId: p.categoryId,
            description: p.description,
            specifications: p.specifications,
            price: p.price,
            discount: p.discount,
            stock: p.stock,
            rating: p.rating,
            images: {
              create: p.images.map((url, idx) => ({
                imageUrl: url,
                publicId: `sample_img_${Date.now()}_${Math.floor(Math.random() * 10000)}_${idx}`,
              })),
            },
          },
        })
      );

      await withRetry(() =>
        prisma.review.create({
          data: {
            productId: product.id,
            userId: demoUser.id,
            rating: 5,
            review: `Authentic item! Exactly matching Amazon/Flipkart/eBay description. Ultra fast delivery and original manufacturer packaging.`,
          },
        })
      );
      console.log(`+ Inserted: ${product.title}`);
    }
  }

  console.log(`✅ Seeded ${sampleProducts.length} authentic Amazon, Flipkart & eBay products with default HD product images!`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
