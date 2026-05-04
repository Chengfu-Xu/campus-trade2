export function exposeLocals(req, res, next) {
  res.locals.currentUser = req.session.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
}

export function requireLogin(req, res, next) {
  if (!req.session.user) {
    req.flash('error', '请先登录后再继续操作');
    return res.redirect('/login');
  }
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'ADMIN') {
    req.flash('error', '需要管理员权限');
    return res.redirect('/');
  }
  next();
}
