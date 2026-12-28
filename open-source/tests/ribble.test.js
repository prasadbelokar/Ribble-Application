const { test } = require('node:test');
const assert = require('node:assert/strict');
const cal = require('../calendar');
const holidays = require('../calendar/holidays');
const tt = require('../timetable');
const alerts = require('../notifications');
const { applyPayment } = require('../payments');

const day = '2030-01-01';
const tz = 'Asia/Kolkata';
const slot = { type: 'lecture', subject: 'Example', startTime: '09:30', endTime: '10:30' };
const student = { _id: 'sample', activeSessionId: 'demo', pushTokenSessionId: 'demo', expoPushToken: 'not-a-push-token' };

test('local class time and midnight in India', () => {
  assert.equal(cal.getInstant(day, '09:30', tz).toISOString(), '2030-01-01T04:00:00.000Z');
  assert.equal(cal.getDateKey(new Date('2029-12-31T19:00:00Z'), tz), day);
  assert.equal(cal.addDays(day, -1), '2029-12-31');
  assert.equal(cal.getDayName(day), 'tuesday');
});
test('holiday fixture and clear day use distinct alerts', () => {
  assert.equal(holidays.isHolidayDate(day), true);
  assert.equal(holidays.isHolidayDate(cal.addDays(day, 1)), false);
  assert.equal(alerts.createHolidayJob(student,day,tz).payload.title, 'Example holiday');
  assert.equal(alerts.createClearDayJob(student,cal.addDays(day,1),tz).notificationType, 'clear_day');
});
test('practical uses the matching batch room', () => {
  const lab = { ...slot, type:'lab', batches: [{batch:'X1',roomOrLab:'A'}, {batch:'X2',roomOrLab:'B'}] };
  const result = tt.resolveSlotForStudent(lab,'X2',['X1','X2']);
  assert.equal(result.roomOrLab, 'B');
  assert.deepEqual(result.batches, ['X2']);
  assert.equal(tt.format12h('12:00'), '12:00 PM');
  assert.equal(tt.timeToMinutes('09:30'), 570);
});
for (const minutes of [5,10,20]) {
  test('reminder scheduled '+minutes+' minutes before class', () => {
    const job = alerts.createJob(student,day,tz,'reminder',slot,'sample',0,minutes);
    assert.equal(Date.parse(job.payload.data.startAt)-job.scheduledAt.getTime(),minutes*60000);
  });
}
test('halfway through a lecture the alert shows 30 minutes left', () => {
  const job = alerts.createJob(student,day,tz,'live',slot,'sample',30);
  assert.equal(job.payload.data.progressPercent,50);
  assert.equal(job.payload.data.remainingMinutes,30);
  assert.match(job.payload.body,/50%/);
  assert.equal(alerts.createJob(student,day,tz,'complete',slot,'sample').scheduledAt.toISOString(),job.payload.data.endAt);
});

function checkout() {
  const user = {_id:'sample',plan:'free',orderHistory:[{orderId:'sample-order',amount:20,plan:'premium',status:'pending'}]};
  const response = {status:200,data:{order_status:'PAID',order_id:'sample-order',customer_details:{customer_id:'sample'},order_amount:'20.00',order_currency:'INR'}};
  return {user,response};
}
test('matching sample payment updates the in-memory order', () => {
  const {user,response} = checkout();
  assert.equal(applyPayment(user,'sample-order',response),true);
  assert.equal(user.plan,'premium');
  assert.equal(user.orderHistory[0].status,'success');
});
for (const [key,value] of Object.entries({order_status:'PENDING',order_id:'other',customer_details:{customer_id:'other'},order_amount:10,order_currency:'USD'})) {
  test('mismatched '+key+' leaves the sample account unchanged', () => {
    const {user,response} = checkout();
    const before = structuredClone(user);
    response.data[key] = value;
    assert.equal(applyPayment(user,'sample-order',response),false);
    assert.deepEqual(user,before);
  });
}
test('a refunded order stays refunded', () => {
  const {user,response} = checkout();
  user.orderHistory[0].status='refunded';
  assert.equal(applyPayment(user,'sample-order',response),false);
  assert.equal(user.orderHistory[0].status,'refunded');
});
