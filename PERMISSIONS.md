# Android permissions

This inventory covers the Android app’s source manifest and selected runtime requests as of 28 December 2026. Dependencies can add permissions during packaging. The final APK was not inspected.

| Permission or prompt | What the review found |
| --- | --- |
| INTERNET | The app connects to sign-in, timetable, notice and payment services. |
| POST_NOTIFICATIONS | The dashboard asks for notification access for live alerts. |
| Photo library | The profile and ID card screens request access when you choose an image. |
| READ_EXTERNAL_STORAGE and WRITE_EXTERNAL_STORAGE | Both legacy permissions are declared through Android API 32. The need for broad write access remains unconfirmed. |
| VIBRATE | The app uses haptic feedback during interactions. |
| RECEIVE_BOOT_COMPLETED | Declared in the manifest. The review did not confirm which release feature needs it. |
| SYSTEM_ALERT_WINDOW | Allows an app with the relevant access to display content over other apps. No required Ribble feature was confirmed for this declaration. |
| QUERY_ALL_PACKAGES | Requests broad visibility into installed apps. The review did not establish a need for this scope or confirm that Ribble collects an app inventory. |

A manifest declaration alone does not show what was granted or used. Review permissions in Android Settings under Apps → Ribble. Overlay access may appear under Special app access.

[How selected photos and device information are handled](PRIVACY.md)
