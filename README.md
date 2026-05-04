# 校园二手交易平台

数据库系统原理大作业示例项目，使用 Express + Prisma + PostgreSQL 实现。

## 当前推荐部署方案：Vercel + Neon PostgreSQL

你不想在 Render Blueprint 提交身份证明是合理的。为了减少实名认证、服务器运维和费用风险，本项目改为推荐：

- 网站部署：Vercel
- 数据库：Neon PostgreSQL
- 代码托管：GitHub

| 维度 | Vercel + Neon | Render Blueprint | 腾讯云 |
| --- | --- | --- | --- |
| 身份验证 | 通常 GitHub 登录即可，门槛较低 | 可能要求身份验证 | 国内云平台通常要求实名 |
| 费用 | 免费档适合课程演示 | 免费档适合课程演示，但你当前遇到验证要求 | 通常会产生服务器/数据库费用 |
| 部署难度 | 较低 | 较低 | 较高 |
| 数据库 | Neon 免费 PostgreSQL | Render PostgreSQL | 自建或购买云数据库 |
| 适合场景 | 课程作业、快速公网访问 | 课程作业、快速公网访问 | 长期运行、国内访问、生产运维 |

结论：如果你不想提交身份证明，建议使用 **Vercel + Neon**。

## 已实现功能

- 用户注册、登录、退出
- 商品分类管理
- 商品发布、编辑、状态维护
- 商品搜索、分类筛选、状态筛选
- 商品详情、浏览量统计
- 收藏/取消收藏
- 留言咨询
- 下单、取消订单、订单状态更新
- 个人中心
- 管理后台
- PostgreSQL 数据表关系、主键、外键、唯一约束、索引、枚举状态

## 数据库实体

- `User` 用户
- `Category` 商品分类
- `Item` 商品
- `Order` 订单
- `Comment` 留言
- `Favorite` 收藏

## 本地运行

1. 安装依赖：

```bash
npm install
```

2. 复制环境变量文件：

```bash
copy .env.example .env
```

3. 修改 `.env` 中的 `DATABASE_URL` 为 PostgreSQL 连接串。

4. 同步数据库并初始化数据：

```bash
npx prisma db push
npm run db:seed
```

5. 启动项目：

```bash
npm run dev
```

默认访问：`http://localhost:3000`

测试账号：

- 管理员：`admin@campus.test` / `123456`
- 学生：`li@campus.test` / `123456`
- 学生：`wang@campus.test` / `123456`

## Vercel + Neon 部署步骤

### 1. 创建 Neon 数据库

1. 打开 Neon 官网并用 GitHub 登录。
2. 新建一个 PostgreSQL 项目，例如 `campus-trade`。
3. 复制数据库连接串，通常形如：

```text
postgresql://user:password@host.neon.tech/dbname?sslmode=require
```

### 2. 推送代码到 GitHub

把本项目推送到 GitHub 仓库。

### 3. 在 Vercel 导入项目

1. 打开 Vercel。
2. 选择 `Add New` -> `Project`。
3. 选择你的 GitHub 仓库。
4. Framework Preset 选择 `Other`。
5. Build Command 保持：

```bash
npm run build
```

6. Output Directory 留空。

### 4. 配置环境变量

在 Vercel 项目的 Environment Variables 中添加：

```text
DATABASE_URL=你的 Neon PostgreSQL 连接串
SESSION_SECRET=任意一串较长随机字符
NODE_ENV=production
```

### 5. 初始化数据库

Vercel 只负责部署网站，数据库表需要手动初始化一次。在本地终端执行：

```bash
set DATABASE_URL=你的 Neon PostgreSQL 连接串
npx prisma db push
npm run db:seed
```

如果你使用 PowerShell，执行：

```powershell
$env:DATABASE_URL="你的 Neon PostgreSQL 连接串"
npx prisma db push
npm run db:seed
```

### 6. 访问网站

部署完成后，Vercel 会给你一个公网地址，例如：

```text
https://campus-trade-xxx.vercel.app
```

把这个链接提交给老师即可。

## 注意事项

- Vercel 免费档适合课程演示。
- Neon 免费数据库也适合课程演示，但免费额度政策可能变化。
- 这个项目使用 `express-session` 的内存会话，适合演示；如果长期上线，应改为数据库或 Redis 会话存储。
- 如果老师要求展示数据库表结构，可以使用 `prisma/schema.prisma` 作为关系模型说明基础。

## 腾讯云部署思路

如果最终还是使用腾讯云，建议：

1. 购买轻量应用服务器或 CVM。
2. 安装 Node.js 18+、Git、PostgreSQL 或购买 TencentDB for PostgreSQL。
3. 放通安全组端口 80/443。
4. 使用 PM2 运行 `npm start`。
5. 使用 Nginx 反向代理到本服务端口。
6. 配置环境变量 `DATABASE_URL`、`SESSION_SECRET`、`PORT`。

腾讯云更适合长期运行或国内访问要求强的项目，但课程作业初次部署建议优先 Vercel + Neon。
