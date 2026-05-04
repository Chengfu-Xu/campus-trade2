# 校园二手交易平台

数据库系统原理大作业示例项目，使用 Express + Prisma + PostgreSQL 实现。

## 为什么推荐 Render

对课程大作业而言，Render 比腾讯云更适合快速完成部署和演示：

| 维度 | Render | 腾讯云 |
| --- | --- | --- |
| 上手成本 | GitHub 连接后自动构建部署，流程简单 | 需要购买云服务器、配置安全组、Node、进程守护、Nginx 等 |
| 数据库 | 可一键创建 PostgreSQL 并注入环境变量 | 通常需单独购买云数据库或自行维护 PostgreSQL |
| 成本 | 免费档足够课程演示 | 服务器和数据库一般都有持续费用 |
| 运维 | 平台托管，适合学生作业 | 更接近生产运维，配置复杂但可控性强 |
| 适合场景 | 快速上线、展示数据库功能、提交演示链接 | 需要长期运行、国内访问速度和备案/域名能力 |

本项目已提供 `render.yaml`，推荐使用 Render 部署。如果老师要求国内可访问性更稳定，或需要绑定国内域名，再考虑腾讯云。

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

## Render 部署步骤

1. 把本仓库推送到 GitHub。
2. 打开 Render，选择 `New` -> `Blueprint`。
3. 选择该 GitHub 仓库。
4. Render 会读取 `render.yaml`，自动创建 Web Service 和 PostgreSQL 数据库。
5. 首次构建会执行：
   - `npm install`
   - `prisma generate`
   - `prisma db push`
   - `node prisma/seed.js`
6. 部署完成后访问 Render 分配的网址。

## 腾讯云部署思路

如果使用腾讯云，建议：

1. 购买轻量应用服务器或 CVM。
2. 安装 Node.js 18+、Git、PostgreSQL 或购买 TencentDB for PostgreSQL。
3. 放通安全组端口 80/443。
4. 使用 PM2 运行 `npm start`。
5. 使用 Nginx 反向代理到本服务端口。
6. 配置环境变量 `DATABASE_URL`、`SESSION_SECRET`、`PORT`。

腾讯云更适合长期运行或国内访问要求强的项目，但课程作业初次部署建议优先 Render。
