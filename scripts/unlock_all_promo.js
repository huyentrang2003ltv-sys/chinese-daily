'use strict';

const accounts = require('../server/accounts');

const total = accounts.unlockAllUsersAndGrantOneMonthFree();
console.log(`[PROMO] Hoàn tất mở khóa và cấp 1 tháng free cho ${total} tài khoản.`);
const users = accounts.users();
console.log(`[PROMO] Chi tiết danh sách tài khoản (${users.length}):`);
users.forEach(u => {
  const vip = accounts.vipInfo(u);
  console.log(` - ${u.email} [${u.role}]: locked=${u.isLocked}, VIP=${vip.label}, còn lại=${vip.daysRemaining} ngày`);
});
