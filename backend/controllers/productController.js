const prisma = require('../config/prisma');
const { uploadToCloudinary, deleteFromCloudinary } = require('../cloudinary/cloudinary');

// @desc    Get all products with filtering, sorting, search, pagination
// @route   GET /api/products
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      categoryId,
      brand,
      minPrice,
      maxPrice,
      minRating,
      minDiscount,
      inStock,
      sortBy,
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 12;
    const skip = (pageNum - 1) * limitNum;

    // Build Prisma filter clauses
    const where = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    if (brand) {
      where.brand = { equals: brand, mode: 'insensitive' };
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    if (minRating) {
      where.rating = { gte: parseFloat(minRating) };
    }

    if (minDiscount) {
      where.discount = { gte: parseFloat(minDiscount) };
    }

    if (inStock === 'true' || inStock === true) {
      where.stock = { gt: 0 };
    }

    // Build orderBy
    let orderBy = { createdAt: 'desc' };
    if (sortBy === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price_desc') {
      orderBy = { price: 'desc' };
    } else if (sortBy === 'rating_desc') {
      orderBy = { rating: 'desc' };
    } else if (sortBy === 'best_selling') {
      orderBy = { stock: 'asc' }; // or review count / items sold
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true } },
          images: true,
          _count: { select: { reviews: true } },
        },
        orderBy,
        skip,
        take: limitNum,
      }),
      prisma.product.count({ where }),
    ]);

    res.json({
      success: true,
      count: products.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
const getProductById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        images: true,
        reviews: {
          include: {
            user: { select: { id: true, name: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Fetch similar products in same category
    const similarProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
      },
      include: {
        images: true,
      },
      take: 4,
    });

    res.json({
      success: true,
      product,
      similarProducts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product (Admin) with Cloudinary image uploads
// @route   POST /api/products
const createProduct = async (req, res, next) => {
  try {
    const {
      categoryId,
      title,
      description,
      brand,
      specifications,
      price,
      discount,
      stock,
      imageUrl, // Optional direct URL string fallback
    } = req.body;

    if (!categoryId || !title || !price) {
      return res.status(400).json({ success: false, message: 'Category, title, and price are required' });
    }

    const createdProduct = await prisma.product.create({
      data: {
        categoryId: parseInt(categoryId),
        title,
        description: description || '',
        brand: brand || 'Generic',
        specifications: specifications || null,
        price: parseFloat(price),
        discount: discount ? parseFloat(discount) : 0.0,
        stock: stock ? parseInt(stock) : 10,
      },
    });

    // Handle Cloudinary Uploads from req.files if provided
    const imageRecords = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'ecommerce_products');
        imageRecords.push({
          productId: createdProduct.id,
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
    } else if (imageUrl) {
      // If a single image URL string was passed in body
      imageRecords.push({
        productId: createdProduct.id,
        imageUrl,
        publicId: `custom_${Date.now()}`,
      });
    } else {
      // Default fallback image
      imageRecords.push({
        productId: createdProduct.id,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
        publicId: `default_${Date.now()}`,
      });
    }

    if (imageRecords.length > 0) {
      await prisma.productImages.createMany({ data: imageRecords });
    }

    const fullProduct = await prisma.product.findUnique({
      where: { id: createdProduct.id },
      include: { category: true, images: true },
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product: fullProduct,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
const updateProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    const {
      categoryId,
      title,
      description,
      brand,
      specifications,
      price,
      discount,
      stock,
      rating,
    } = req.body;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!existingProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Update product fields
    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        ...(categoryId && { categoryId: parseInt(categoryId) }),
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(brand && { brand }),
        ...(specifications !== undefined && { specifications }),
        ...(price && { price: parseFloat(price) }),
        ...(discount !== undefined && { discount: parseFloat(discount) }),
        ...(stock !== undefined && { stock: parseInt(stock) }),
        ...(rating !== undefined && { rating: parseFloat(rating) }),
      },
    });

    // Handle new images upload to Cloudinary if files are attached
    if (req.files && req.files.length > 0) {
      // Delete old Cloudinary images
      for (const img of existingProduct.images) {
        await deleteFromCloudinary(img.publicId);
      }
      await prisma.productImages.deleteMany({ where: { productId: id } });

      // Upload new images
      const newImageRecords = [];
      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer, 'ecommerce_products');
        newImageRecords.push({
          productId: id,
          imageUrl: result.secure_url,
          publicId: result.public_id,
        });
      }
      await prisma.productImages.createMany({ data: newImageRecords });
    }

    const fullProduct = await prisma.product.findUnique({
      where: { id },
      include: { category: true, images: true },
    });

    res.json({
      success: true,
      message: 'Product updated successfully',
      product: fullProduct,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (Admin) and destroy Cloudinary images
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    const product = await prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Clean up Cloudinary images
    for (const image of product.images) {
      await deleteFromCloudinary(image.publicId);
    }

    // Delete product from database (cascade deletes images, cart items, wishlist)
    await prisma.product.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Product and associated Cloudinary images deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
