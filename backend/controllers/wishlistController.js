const prisma = require('../config/prisma');

// @desc    Get user's wishlist
// @route   GET /api/wishlist
const getWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const wishlist = await prisma.wishlist.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            images: true,
            category: true,
          },
        },
      },
      orderBy: { id: 'desc' },
    });

    res.json({
      success: true,
      count: wishlist.length,
      wishlist,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to wishlist or toggle
// @route   POST /api/wishlist
const addToWishlist = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'Product ID is required' });
    }

    const pId = parseInt(productId);

    // Check if already in wishlist
    const existing = await prisma.wishlist.findUnique({
      where: {
        userId_productId: {
          userId,
          productId: pId,
        },
      },
    });

    if (existing) {
      // Remove if already exists (toggle action)
      await prisma.wishlist.delete({
        where: { id: existing.id },
      });
      return res.json({
        success: true,
        action: 'removed',
        message: 'Product removed from wishlist',
      });
    }

    const item = await prisma.wishlist.create({
      data: {
        userId,
        productId: pId,
      },
      include: {
        product: {
          include: { images: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      action: 'added',
      message: 'Product added to wishlist',
      item,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from wishlist
// @route   DELETE /api/wishlist/:id
const removeFromWishlist = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);

    await prisma.wishlist.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Product removed from wishlist',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};
