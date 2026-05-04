import bcrypt from 'bcryptjs';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.favorite.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.item.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const categories = await Promise.all([
    prisma.category.create({ data: { name: '教材资料', description: '课本、考研资料、打印材料' } }),
    prisma.category.create({ data: { name: '数码电子', description: '耳机、键盘、平板、相机等' } }),
    prisma.category.create({ data: { name: '生活用品', description: '宿舍用品、收纳、台灯等' } }),
    prisma.category.create({ data: { name: '运动户外', description: '球拍、自行车、健身器材' } })
  ]);

  const passwordHash = await bcrypt.hash('123456', 10);
  const admin = await prisma.user.create({
    data: {
      studentNo: 'admin001',
      name: '管理员',
      email: 'admin@campus.test',
      passwordHash,
      phone: '18800000000',
      dormitory: '信息楼 A 区',
      role: 'ADMIN'
    }
  });
  const alice = await prisma.user.create({
    data: {
      studentNo: '20260001',
      name: '李同学',
      email: 'li@campus.test',
      passwordHash,
      phone: '18800000001',
      dormitory: '梅园 3 栋'
    }
  });
  const bob = await prisma.user.create({
    data: {
      studentNo: '20260002',
      name: '王同学',
      email: 'wang@campus.test',
      passwordHash,
      phone: '18800000002',
      dormitory: '竹园 6 栋'
    }
  });

  const items = await Promise.all([
    prisma.item.create({
      data: {
        title: '数据库系统概论 第五版',
        description: '数据库课程经典教材，带部分课堂笔记，适合复习期末和课程设计。',
        price: new Prisma.Decimal('28.00'),
        condition: '八成新',
        imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=900&auto=format&fit=crop',
        sellerId: alice.id,
        categoryId: categories[0].id
      }
    }),
    prisma.item.create({
      data: {
        title: '机械键盘 87 键',
        description: '青轴机械键盘，敲代码很舒服，外观无明显磕碰。',
        price: new Prisma.Decimal('99.00'),
        condition: '九成新',
        imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=900&auto=format&fit=crop',
        sellerId: bob.id,
        categoryId: categories[1].id
      }
    }),
    prisma.item.create({
      data: {
        title: '宿舍护眼台灯',
        description: '三档亮度，可折叠，适合晚自习和宿舍桌面使用。',
        price: new Prisma.Decimal('35.00'),
        condition: '九成新',
        imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=900&auto=format&fit=crop',
        sellerId: alice.id,
        categoryId: categories[2].id
      }
    })
  ]);

  await prisma.comment.create({ data: { userId: admin.id, itemId: items[0].id, content: '这本教材还有课后答案吗？' } });
  await prisma.favorite.create({ data: { userId: bob.id, itemId: items[0].id } });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async error => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
