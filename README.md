# CT Nails & Spa

Public site for CT Nails & Spa and mySpa.care.

## Your Skin Results

Clients open `/results`, enter an email, and receive a 6-digit code if an approved record exists. The page always says: "If we have results for this email, a code is on its way." The code email subject includes the code. A signed-in session lasts at most 30 minutes, and the page logs the client out after 10 minutes of no mouse, touch, scroll, or keyboard activity.

Records stay in private Vercel Blob storage. They are not committed to this repo and are not publicly fetchable. Only records with `"approved": true` are shown.

### Environment variables

- `BLOB_READ_WRITE_TOKEN` — private Blob store token
- `SKIN_RESULTS_ADMIN_SECRET` — bearer secret for uploads
- `SKIN_RESULTS_SESSION_SECRET` — signs session cookies and hashes one-time codes
- `RESEND_API_KEY` — sends the one-time code from `CT Nails & Spa <info@myspa.care>`

### Add or update one client record

Send JSON to `/api/results/admin` with the admin secret:

```bash
curl -X POST "https://www.myspa.care/api/results/admin" \
  -H "Authorization: Bearer $SKIN_RESULTS_ADMIN_SECRET" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "client@example.com",
    "firstName": "Alex",
    "scanDate": "2026-12-15",
    "overall": 78,
    "approved": true,
    "metrics": {
      "Pores": 62,
      "Spots": 48,
      "Wrinkles": 35,
      "Texture": 70,
      "Porphyrin": 41,
      "Pigmentation": 55,
      "Moisture": 68,
      "Sensitive Areas": 29,
      "Brown Areas": 44,
      "UV Damage": 51
    },
    "routine": [
      {
        "product": "ICD Moisture Cleansing Oil",
        "step": "1. Cleanse",
        "why": "Lifts sunscreen without stripping moisture.",
        "price": "$36"
      }
    ],
    "notes": "Reviewed with the client after the scan."
  }'
```

A fake demo record for `demo@myspa.care` is created automatically for testing. Do not upload real client data into the repo.

## Owner close out

Anthony opens `/owner`, enters the owner code, and taps **Close out** on a finished visit. The site emails that client a thank-you from `CT Nails & Spa <info@myspa.care>` with Reply-To `info@myspa.care`. The close-out is saved in private Blob storage, keyed by the calendar event id. The owner calendar then shows `✓ Closed out — thank-you sent` and will not send a second email. Client emails and phones stay off the public calendar.

`GET /api/closeouts?date=YYYY-MM-DD` returns that day's closed-out client emails for the nightly thank-you job. It requires `Authorization: Bearer $SKIN_RESULTS_ADMIN_SECRET`. The owner code is `OWNER_CALENDAR_PIN`.

Client emails are sent with Resend from `CT Nails & Spa <info@myspa.care>`: skin-results codes, CT Nails booking confirmations, and partner application confirmations. The `myspa.care` domain must be verified in Resend before those emails can be delivered. Salon notices for bookings, partner applications, and Chloe preview bookings still use the existing sendm8 relay to the salon inbox. Chloe preview bookings do not email the client.
