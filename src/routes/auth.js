import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';

const router = Router();

router.get('/register', (req, res) => {
  res.render('register', { title: '注册' });
});

router.post('/register', async (req, res, next) => {
  try {
    const { studentNo, name, email, password, phone, dormitory } = req.body;
    if (!studentNo || !name || !email || !password) {
      req.flash('error', '学号、姓名、邮箱和密码不能为空');
      return res.redirect('/register');
    }

    const exists = await prisma.user.findFirst({
      where: { OR: [{ studentNo }, { email }] }
    });
    if (exists) {
      req.flash('error', '该学号或邮箱已注册');
      return res.redirect('/register');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { studentNo, name, email, passwordHash, phone, dormitory }
    });
    req.session.user = { id: user.id, name: user.name, role: user.role };
    req.flash('success', '注册成功，欢迎使用校园交易平台');
    res.redirect('/');
  } catch (error) {
    next(error);
  }
});

router.get('/login', (req, res) => {
  res.render('login', { title: '登录' });
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      req.flash('error', '邮箱或密码错误');
      return res.redirect('/login');
    }
    req.session.user = { id: user.id, name: user.name, role: user.role };
    req.flash('success', `欢迎回来，${user.name}`);
    res.redirect('/');
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
});

export default router;
