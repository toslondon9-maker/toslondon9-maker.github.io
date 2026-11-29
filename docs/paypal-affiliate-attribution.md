# PayPal affiliate attribution — deployment runbook

## Design constraints

- Existing PayPal hosted payment URLs remain unchanged.
- PayPal webhook events are verified against PayPal's live API before they are forwarded to Google Apps Script.
- Only verified `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.REFUNDED`, and `PAYMENT.CAPTURE.REVERSED` events are written to the commission ledger.
- Event IDs are idempotent; duplicate deliveries cannot create duplicate ledger rows.
- Commission is calculated at 25% only when a completed capture matches a lead by payer email and that lead's affiliate code exists in the `Affiliate Partners` sheet with status `Approved`.
- Missing payer email, unmatched email, unapproved code, missing partner register, or uncertain transaction data is held for manual review. No commission is automatically awarded in those cases.
- Refund and reversal events update the original capture's commission status when a related capture ID is supplied and are retained as separate audit events.
- This integration never infers payer identity from the browser, a checkout return URL, or a referral click.

## Cloudflare Worker secrets

Configure these as Worker secrets (never commit values):

- `PAYPAL_CLIENT_ID`: Live PayPal REST app client ID.
- `PAYPAL_CLIENT_SECRET`: Live PayPal REST app secret.
- `PAYPAL_WEBHOOK_ID`: ID of the webhook created in the PayPal live developer dashboard.
- Existing `GOOGLE_APPS_SCRIPT_EXEC_URL` and `LEAD_CAPTURE_SHARED_SECRET` remain required.

Webhook URL:

`https://unleash-your-power-leads.toslondon9.workers.dev/paypal/webhook`

Register these event types: `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.REFUNDED`, `PAYMENT.CAPTURE.REVERSED`.

Use the live PayPal REST application that owns the payment links, not sandbox credentials.

## Google Sheet setup

The Apps Script creates an `Affiliate Commissions` sheet on the first verified event.

Create an `Affiliate Partners` sheet with this exact header row:

| Partner code | Partner email | Partner name | Status | Approved at | Notes |
| --- | --- | --- | --- | --- | --- |

Add a row only after approving a partner. Use the exact unique code issued to that partner and set Status to `Approved`. Set Status to `Suspended` or `Rejected` to prevent future commissions.

The lead capture sheet must retain the existing `Affiliate Code` column.

## Important hosted-link limitation

PayPal capture notifications may not contain payer email or the referral code. When the webhook payload does not provide payer email, the transaction is recorded as `Unmatched — manual review`; no commission is calculated. The order ID is retained to support reconciliation. This is deliberate: no attribution is invented.

Before automatic commissions are relied upon, run a low-value authorised purchase with an approved test partner and inspect the actual live webhook payload. If it lacks enough information to reconcile the buyer to their registration, use manual reconciliation or a PayPal-supported order metadata mechanism without replacing the hosted payment links.

## Deployment checklist

1. Review and merge the code after tests pass.
2. Configure the three PayPal Worker secrets.
3. Deploy the Worker.
4. Deploy the updated Google Apps Script version.
5. Register the PayPal webhook URL and selected events.
6. Add an approved test partner to `Affiliate Partners`.
7. Run a controlled test purchase and inspect the commission ledger.
8. Confirm refund/reversal handling before partner launch.

Do not describe affiliate commission tracking as live until steps 2–7 are complete and a test purchase reconciles correctly.
