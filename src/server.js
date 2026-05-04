import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import methodOverride from 'method-override';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { exposeLocals } from './middleware/auth.js';
import { money, shortDate, orderStatusText, itemStatusText } from './lib/formatters.js';
import authRoutes from './routes/auth.js';
import itemRoutes from './routes/items.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.set('trust proxy', 1);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 7,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production'
    }
  })
);
app.use(flash());
app.use(exposeLocals);

app.locals.money = money;
app.locals.shortDate = shortDate;
app.locals.orderStatusText = orderStatusText;
app.locals.itemStatusText = itemStatusText;

app.use(authRoutes);
app.use('/', itemRoutes);
app.use('/orders', orderRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).render('404', { title: '页面不存在' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { title: '系统错误', message: err.message });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Campus Trade running on port ${port}`);
});
