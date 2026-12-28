const premiumAmount = 20;
const currency = 'INR';

function applyPayment(user, orderId, response) {
  const data = response.data;
  if (response.status !== 200 || data?.order_status !== 'PAID') return false;
  if (data.order_id !== orderId || data.customer_details?.customer_id !== String(user._id)) return false;
  const amount = data.order_amount;
  const validAmount = amount === premiumAmount ||
    (typeof amount === 'string' && /^20(?:[.]0{1,2})?$/.test(amount));
  if (!validAmount || data.order_currency !== currency) return false;

  const order = user.orderHistory.find(item => item.orderId === orderId);
  if (!order || order.plan !== 'premium' || order.amount !== premiumAmount) return false;
  if (!['pending', 'failed', 'success'].includes(order.status)) return false;

  order.status = 'success';
  user.plan = 'premium';
  user.isSetupCompleted = true;
  return true;
}

module.exports = { applyPayment };
