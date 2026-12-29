<p align="center">
  <img src="assets/ribble-rounded.svg" width="104" alt="Ribble app logo">
</p>

<h1 align="center">Ribble</h1>

> [!IMPORTANT]
> **This public repository documents Ribble’s features, updates and development progress.** You can explore screenshots, release notes and [selected open-source modules](open-source/).
>
> **The main app, backend, admin panel and deployment repositories are private.**
>
> We may open-source the full project in the future. We haven’t decided whether to do so, and there’s no release timeline.

<p align="center">
  <strong>What’s on now? Where’s my next class? When is my submission due?</strong><br>
  Ribble brings your timetable, exams and campus notices together on Android Phone.
</p>

<p align="center">
  <a href="#transparency">Transparency</a> ·
  <a href="#app-preview">App preview</a> ·
  <a href="#ribble-in-numbers">Usage</a> ·
  <a href="#a-day-with-ribble">Student experience</a> ·
  <a href="#device-security">Device security</a> ·
  <a href="#behind-the-timetable">Administration</a> ·
  <a href="#project-progress">Project progress</a>
</p>

> [!IMPORTANT]
> Ribble was built exclusively for **G. H. Raisoni Management College** and works only there. Its schedules and notices are specific to the college and its student groups.

## App preview

These Android screenshots use sample classes and test notifications to show how Ribble works. For current schedules and notices, check the app.

| Sign in | Device access | Dashboard |
| :---: | :---: | :---: |
| [![Ribble sign-in screen with college enrolment confirmation](assets/preview/sign-in.webp)](assets/preview/sign-in.webp) | [![Options when an account is active on another device](assets/preview/device-session.webp)](assets/preview/device-session.webp) | [![Current practical with time remaining](assets/preview/dashboard.webp)](assets/preview/dashboard.webp) |

| Calendar | Daily timetable | Lecture feedback |
| :---: | :---: | :---: |
| [![December calendar with the selected day’s classes](assets/preview/calendar.webp)](assets/preview/calendar.webp) | [![Lectures and breaks in time order](assets/preview/timetable.webp)](assets/preview/timetable.webp) | [![Confirm whether a scheduled class took place](assets/preview/feedback.webp)](assets/preview/feedback.webp) |

| Notices and exams | College ID | Android alerts |
| :---: | :---: | :---: |
| [![Holiday and timetable notices](assets/preview/notices.webp)](assets/preview/notices.webp) | [![Add a college ID card](assets/preview/id-card.webp)](assets/preview/id-card.webp) | [![Sample reminders and live lecture progress](assets/preview/notifications.webp)](assets/preview/notifications.webp) |

## Transparency

You can [inspect selected Ribble modules and run 14 offline tests](open-source/). The examples show how Ribble selects a lab, calculates reminders and checks a Premium payment. The [MIT licence](open-source/LICENSE) applies only to that folder.

- [How Premium payments are checked and what the public code can verify](TRANSPARENCY.md)
- [Student data, usage tracking and deletion requests](PRIVACY.md)
- [Android permissions and open questions](PERMISSIONS.md)
- [Report a security concern privately](SECURITY.md)

## Ribble in numbers

**28 December 2026** · Snapshot from the Ribble admin panel’s Overview and App Time reports.

![Dashboard overview showing 25 verified students, 2 active accounts this week and 16 Premium members](assets/overview.webp)

| Total accounts | Verified students | Active Premium plans | Active in the last 7 days |
| :---: | :---: | :---: | :---: |
| **38** | **25** | **16** | **2** |

**16 of 38 accounts (42.1%)** had an active Premium plan. The dashboard counts Premium status and student verification separately, so these groups can overlap.

### Daily activity

![Ribble activity chart for 29 November to 28 December 2026](assets/activity.webp)

### Time in the app

![App Time dashboard showing 12 hours 33 minutes across 38 accounts](assets/app-time.webp)

| App usage | Recorded time |
| :--- | ---: |
| Total time across all accounts | **12 h 33 min** |
| Average time per account | **19 min 50 sec** |

Usage time is cumulative across all 38 accounts. The seven-day window applies only to the active account count.

## A day with Ribble

Sign in with Google, enter your name as it appears on your college record and confirm your assigned group, called a **cluster**. Ribble then shows the timetable for that cluster.

| When | What you can do |
| :--- | :--- |
| Before leaving for college | Check the first lecture, its start time, the room and the faculty member. |
| Between classes | See how much time is left in a lecture or break and where to go next. |
| When a class changes | Check notices and report whether a scheduled lecture took place. |
| During exam week | Open the calendar to see colour-coded lectures, exams and submissions. Select a date for details. |
| At the campus entrance | Open a copy of your college ID card saved on your phone. |

**Premium live alerts** let you follow a lecture from the Android notification panel. You can turn reminders on or off and check your payment history in the app.

## Device security

**Each Ribble account can be active on one device at a time.** If you sign in on a second phone while the first is still signed in, Ribble shows [Account active elsewhere](assets/preview/device-session.webp).

- **Switch phones** — Choose **Sign out other device and continue**. You can do this even if you no longer have the old phone. The old session ends, and the previous phone must sign in again to access account data.
- **Keep the first phone signed in** — Choose **Use a different account** on the second phone.

## Behind the timetable

Administrators can edit schedules by weekday and cluster. For example, if a Monday lab moves to another room for one group, the administrator can update that group’s timetable without changing the others.

The admin panel also helps the team review student accounts, notification delivery, app usage and payments. The backend matches students to their schedules, handles exam and submission dates, and checks payment status before activating Premium.

## Project progress

| Milestone | What changed |
| :--- | :--- |
| **v2.0.0** | Introduced the redesigned dashboard, lecture reminders and UPI payments for Premium. |
| **v3.0.0 · Current build** | Added enrolment-based cluster matching, a calendar for exams and submissions, lecture feedback and a saved ID card view. |
| **December 2026** | Updated Premium payment checks and expanded automated tests for checkout and payment confirmations. |

---

The full Android app, admin panel and backend remain private. Only the modules in [open-source/](open-source/) are published for reuse.

## Team

- **[Sanket Padhyal](https://github.com/sanketpadhyal) — Lead Developer**<br>
  Oversees the entire Ribble project, from app and backend development to releases and ongoing maintenance.
- **[Prasad Belokar](https://github.com/prasadbelokar) — Administration & Marketing**<br>
  Manages the admin panel, keeps college timetables up to date and handles marketing for Ribble.
