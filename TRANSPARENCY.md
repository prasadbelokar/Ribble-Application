# What you can verify about Ribble

**28 December 2026 · Android v3.0.0 (build 7)**

Ribble is built for G. H. Raisoni Management College. The [public modules](open-source/) let you run examples of timetable, reminder and payment behaviour. The complete Android project, admin panel, server, credentials and student records stay private.

## How Premium is checked

1. The backend creates an order with Cashfree and records its identifier and amount.
2. During verification the server fetches the order from Cashfree. A checkout screen alone cannot confirm payment.
3. The [payment helper](open-source/payments/index.js) checks the paid status, customer, order ID, currency, amount and matching local order. The snapshot uses ₹20 INR. Check the amount shown at checkout before paying.
4. If the checks pass, the helper marks the order successful and sets the account to Premium. The caller saves that change.

The [offline tests](open-source/tests/ribble.test.js) exercise matching and mismatched sample orders. They do not contact Cashfree or test a live transaction.

**Charged but still on the free plan?** Check Payment History before trying again. For a payment review or refund request, email [Ribble support](mailto:ribbleapplication@gmail.com) with the date, amount and order reference. Keep these details out of public issues. No refund eligibility or processing time is promised here.

## What remains unverified

This snapshot cannot establish that an installed APK or the running server uses identical code. It is not an independent audit. The [v3.0.0 release](https://github.com/sanketpadhyal/Ribble-Application/releases/tag/v3.0.0) contains documentation and images only. No official APK is attached to that release, so there is no APK checksum to compare here.

The dashboard figures are dated snapshots. Premium membership is an account status, not a count of successful purchases. The gallery includes staged classes and example notifications.

[Student data](PRIVACY.md) · [Android permissions](PERMISSIONS.md) · [Report a concern](SECURITY.md)
