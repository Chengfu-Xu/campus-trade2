export function money(value) {
  const number = Number(value || 0);
  return `¥${number.toFixed(2)}`;
}

export function shortDate(value) {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export function orderStatusText(status) {
  return {
    PENDING: '待确认',
    CONFIRMED: '已确认',
    COMPLETED: '已完成',
    CANCELLED: '已取消'
  }[status] || status;
}

export function itemStatusText(status) {
  return {
    AVAILABLE: '可购买',
    RESERVED: '已预订',
    SOLD: '已售出',
    OFFLINE: '已下架'
  }[status] || status;
}
