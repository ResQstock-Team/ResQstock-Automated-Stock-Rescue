# Verification Sequence

1. Inward a batch expiring tomorrow:

```bash
curl -X POST http://localhost:8080/api/v1/batches \
  -H "Content-Type: application/json" \
  -d '{"productId": 1, "batchCode": "MILK-TEST-01", "quantity": 10, "costPrice": 2.50, "mfgDate": "2026-09-01", "expDate": "2026-09-07"}'
```

2. Trigger the pricing engine:

```bash
curl -X POST http://localhost:8080/api/v1/batches/run-pricing
```

Expected: batch status becomes `DONATION_READY` or `CRITICAL`, `currentPrice` drops 50-80%.

3. Make a customer reservation:

```bash
curl -X POST http://localhost:8080/api/v1/reservations \
  -H "Content-Type: application/json" \
  -d '{"batchId": 1, "userId": 2, "quantity": 1}'
```

Expected: `201 Created` with a `claimCode` like `CLM-4912`.

4. Fulfill the ticket:

```bash
curl -X POST "http://localhost:8080/api/v1/reservations/fulfill?claimCode=CLM-4912"
```

Expected: reservation status flips to `FULFILLED`, analytics counters increment.

5. Check analytics:

```bash
curl http://localhost:8080/api/v1/analytics/summary
```
