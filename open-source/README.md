# Ribble public modules

These are selected functions and one UI component from Ribble, extracted on 28 December 2026. The JavaScript examples run locally with Node.js 22 or newer. They need no account, package installation, network connection or credentials.

From the repository root, run the tests with

```sh
node --test open-source/tests/*.test.js
```

| Source | What you can check |
| --- | --- |
| [Timetable](timetable/index.js) | How a practical is matched to a batch, how room and instructor text is assembled and how times are displayed. |
| [Calendar](calendar/index.js) and [holidays](calendar/holidays.js) | How local times are converted to dates and how holidays are looked up. The holiday file contains one fictional entry. |
| [Notifications](notifications/index.js) | How reminder times, progress bars, completion messages and days off are calculated. These functions return objects without sending them. Use fictional inputs because a job object includes its recipient. |
| [Payment checks](payments/index.js) | How a matching order updates an in-memory account. This helper expects a trusted server response. It cannot authenticate a payment on its own. |
| [Progress indicator](components/SakugaProgress.tsx) | Ribble’s React Native animation. To render it, use a React Native project with React and react-native-svg. The Node tests exclude this component. |

### Try a class reminder

Run this example from the repository root. A class at 9:30 AM in India starts at 04:00 UTC, so a ten-minute reminder falls at 03:50 UTC.

```js
const { createJob } = require('./open-source/notifications');
const student = { _id: 'example', activeSessionId: 'example', pushTokenSessionId: 'example', expoPushToken: 'dummy' };
const slot = { type: 'lecture', subject: 'Example', startTime: '09:30', endTime: '10:30' };
const job = createJob(student, '2030-01-01', 'Asia/Kolkata', 'reminder', slot, 'example', 0, 10);
console.log(job.scheduledAt.toISOString()); // 2030-01-01T03:50:00.000Z
```

### Scope and licence

The original function bodies come from the timetable, notification scheduler and Cashfree modules. Imports and exports were adapted for standalone use. The holiday lookup and progress component were copied unchanged. Tests and sample records were written for this release.

The [MIT licence](LICENSE) covers only this directory. It does not cover the Ribble brand, screenshots, private app or hosted service. See [what this snapshot can establish](../TRANSPARENCY.md).
