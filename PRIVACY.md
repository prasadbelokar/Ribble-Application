# How Ribble handles student data

This summary describes the app and backend code reviewed on 28 December 2026. It covers the main student features. It is not a complete retention policy.

| Feature | What happens |
| --- | --- |
| Sign-in | Google sign-in identifies your account using a Google ID, email and profile information. Ribble links a session to a device so that switching phones can end the earlier session. |
| Timetable | Enrolment matching uses college records such as your student name, roll number, registration number, cluster and batch to select a schedule. |
| Lecture feedback | A yes or no answer is linked to your account, class and submission time. Feedback records can include your name, email, roll number and batch. **Feedback is identifiable.** |
| App usage | Ribble sends activity updates to its backend. Administrators can see individual usage time, last activity and account status, as well as totals. |
| Live alerts | The backend associates an Expo push token with your session and device. Expo receives the destination token and notification content, which can include a subject, room, time and instructor. You can turn off live alerts in Ribble or disable notifications in Android. |
| Profile photo | A custom profile image can be uploaded to Cloudinary through Ribble’s backend. |
| College ID | Adding a card is optional. The app sends an image to the backend for a safety check and saves a copy on the phone. The reviewed check processes the image on the server. It does not establish whether the card is authentic. |
| Premium | Cashfree receives an order ID, amount, currency, customer ID, name, email and a phone field. The backend uses a fallback phone value when a suitable number is unavailable. Ribble stores order history, including amounts, dates and payment status. |

## Data requests

For access, correction or deletion requests, email [ribbleapplication@gmail.com](mailto:ribbleapplication@gmail.com) from the address linked to your account. Describe your request without attaching an ID card or payment credentials. Signing out ends a session. It does not delete your server records.

The reviewed code does not establish a single retention period for all records or a guaranteed deletion timeline. Contact support for the status of a specific request.
