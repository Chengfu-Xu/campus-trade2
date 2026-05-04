import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const [users, items, orders, categories] = await Promise.all([
      prisma.user.findMany({ orderBy: { createdAt: 'desc' }, take: 20 }),
      prisma.item.findMany({ include: { seller: true, category: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
      prisma.order.findMany({ include: { buyer: true, item: true }, orderBy: { createdAt: 'desc' }, take: 20 }),
      prisma.category.findMany({ include: { _count: { select: { items: true } } }, orderBy: { name: 'asc' } })
    ]);
    res.render('admin', { title: '管理后台', users, items, orders, categories });
  } catch (error) {
    next(error);
  }
});

router.post('/categories', requireAdmin, async (req, res, next) => {
  try {
    await prisma.category.create({ data: { name: req.body.name, description: req.body.description || null } });
    req.flash('success', '分类已新增');
    res.redirect('/admin');
  } catch (error) {
    next(error);
  }
});

export default router;
