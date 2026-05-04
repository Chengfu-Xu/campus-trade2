import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';
import { requireLogin } from '../middleware/auth.js';

const router = Router();

router.post('/', requireLogin, async (req, res, next) => {
  try {
    const { itemId, tradePlace, note } = req.body;
    const item = await prisma.item.findUnique({ where: { id: Number(itemId) } });
    if (!item || item.status !== 'AVAILABLE') {
      req.flash('error', '该商品当前不可下单');
      return res.redirect(`/items/${itemId}`);
    }
    if (item.sellerId === req.session.user.id) {
      req.flash('error', '不能购买自己发布的商品');
      return res.redirect(`/items/${itemId}`);
    }

    const orderNo = `CT${Date.now()}${Math.floor(Math.random() * 1000)}`;
    await prisma.$transaction([
      prisma.order.create({
        data: {
          orderNo,
          itemId: item.id,
          buyerId: req.session.user.id,
          amount: new Prisma.Decimal(item.price),
          tradePlace,
          note: note || null
        }
      }),
      prisma.item.update({ where: { id: item.id }, data: { status: 'RESERVED' } })
    ]);
    req.flash('success', '订单创建成功，请等待卖家确认');
    res.redirect('/me');
  } catch (error) {
    next(error);
  }
});

router.put('/:id/status', requireLogin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const order = await prisma.order.findUnique({ where: { id }, include: { item: true } });
    if (!order || (order.item.sellerId !== req.session.user.id && order.buyerId !== req.session.user.id && req.session.user.role !== 'ADMIN')) {
      req.flash('error', '无权处理该订单');
      return res.redirect('/me');
    }

    const itemStatus = status === 'COMPLETED' ? 'SOLD' : status === 'CANCELLED' ? 'AVAILABLE' : order.item.status;
    await prisma.$transaction([
      prisma.order.update({ where: { id }, data: { status } }),
      prisma.item.update({ where: { id: order.itemId }, data: { status: itemStatus } })
    ]);
    req.flash('success', '订单状态已更新');
    res.redirect('/me');
  } catch (error) {
    next(error);
  }
});

export default router;
