import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireLogin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { q = '', category = '', status = 'AVAILABLE' } = req.query;
    const where = {
      ...(status ? { status } : {}),
      ...(category ? { categoryId: Number(category) } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: 'insensitive' } },
              { description: { contains: q, mode: 'insensitive' } }
            ]
          }
        : {})
    };
    const [items, categories, stats] = await Promise.all([
      prisma.item.findMany({
        where,
        include: { seller: true, category: true, _count: { select: { comments: true, favorites: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.$transaction([
        prisma.user.count(),
        prisma.item.count(),
        prisma.order.count(),
        prisma.item.count({ where: { status: 'AVAILABLE' } })
      ])
    ]);

    res.render('home', {
      title: '校园二手交易平台',
      items,
      categories,
      filters: { q, category, status },
      stats: { users: stats[0], items: stats[1], orders: stats[2], available: stats[3] }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/items/new', requireLogin, async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.render('item-form', { title: '发布商品', item: null, categories });
  } catch (error) {
    next(error);
  }
});

router.post('/items', requireLogin, async (req, res, next) => {
  try {
    const { title, description, price, condition, imageUrl, categoryId } = req.body;
    await prisma.item.create({
      data: {
        title,
        description,
        price: new Prisma.Decimal(price),
        condition,
        imageUrl: imageUrl || null,
        categoryId: Number(categoryId),
        sellerId: req.session.user.id
      }
    });
    req.flash('success', '商品发布成功');
    res.redirect('/');
  } catch (error) {
    next(error);
  }
});

router.get('/items/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.item.update({ where: { id }, data: { viewCount: { increment: 1 } } });
    const item = await prisma.item.findUnique({
      where: { id },
      include: {
        seller: true,
        category: true,
        comments: { include: { user: true }, orderBy: { createdAt: 'desc' } },
        favorites: true,
        orders: true
      }
    });
    if (!item) return res.status(404).render('404', { title: '商品不存在' });

    let isFavorite = false;
    if (req.session.user) {
      isFavorite = Boolean(
        await prisma.favorite.findUnique({
          where: { userId_itemId: { userId: req.session.user.id, itemId: id } }
        })
      );
    }
    res.render('item-detail', { title: item.title, item, isFavorite });
  } catch (error) {
    next(error);
  }
});

router.get('/items/:id/edit', requireLogin, async (req, res, next) => {
  try {
    const item = await prisma.item.findUnique({ where: { id: Number(req.params.id) } });
    if (!item || (item.sellerId !== req.session.user.id && req.session.user.role !== 'ADMIN')) {
      req.flash('error', '只能编辑自己发布的商品');
      return res.redirect('/');
    }
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' } });
    res.render('item-form', { title: '编辑商品', item, categories });
  } catch (error) {
    next(error);
  }
});

router.put('/items/:id', requireLogin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const item = await prisma.item.findUnique({ where: { id } });
    if (!item || (item.sellerId !== req.session.user.id && req.session.user.role !== 'ADMIN')) {
      req.flash('error', '无权修改该商品');
      return res.redirect('/');
    }
    const { title, description, price, condition, imageUrl, categoryId, status } = req.body;
    await prisma.item.update({
      where: { id },
      data: {
        title,
        description,
        price: new Prisma.Decimal(price),
        condition,
        imageUrl: imageUrl || null,
        categoryId: Number(categoryId),
        status
      }
    });
    req.flash('success', '商品信息已更新');
    res.redirect(`/items/${id}`);
  } catch (error) {
    next(error);
  }
});

router.post('/items/:id/comments', requireLogin, async (req, res, next) => {
  try {
    const itemId = Number(req.params.id);
    await prisma.comment.create({
      data: { itemId, userId: req.session.user.id, content: req.body.content }
    });
    req.flash('success', '留言已发布');
    res.redirect(`/items/${itemId}`);
  } catch (error) {
    next(error);
  }
});

router.post('/items/:id/favorite', requireLogin, async (req, res, next) => {
  try {
    const itemId = Number(req.params.id);
    const where = { userId_itemId: { userId: req.session.user.id, itemId } };
    const favorite = await prisma.favorite.findUnique({ where });
    if (favorite) {
      await prisma.favorite.delete({ where });
      req.flash('success', '已取消收藏');
    } else {
      await prisma.favorite.create({ data: { userId: req.session.user.id, itemId } });
      req.flash('success', '收藏成功');
    }
    res.redirect(`/items/${itemId}`);
  } catch (error) {
    next(error);
  }
});

router.get('/me', requireLogin, async (req, res, next) => {
  try {
    const userId = req.session.user.id;
    const [myItems, myOrders, favorites] = await Promise.all([
      prisma.item.findMany({ where: { sellerId: userId }, include: { category: true }, orderBy: { createdAt: 'desc' } }),
      prisma.order.findMany({ where: { buyerId: userId }, include: { item: true }, orderBy: { createdAt: 'desc' } }),
      prisma.favorite.findMany({ where: { userId }, include: { item: { include: { category: true } } }, orderBy: { createdAt: 'desc' } })
    ]);
    res.render('me', { title: '个人中心', myItems, myOrders, favorites });
  } catch (error) {
    next(error);
  }
});

export default router;
