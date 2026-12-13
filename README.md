# Smart Perishable Inventory & Dynamic Food Waste Mitigation Engine

## Stack
- Backend: Java 17/21, Spring Boot 3.2+, Spring Data JPA, MySQL 8+
- Frontend: React 18 (Vite), TailwindCSS, lucide-react, recharts, qrcode.react, axios

## Running the backend

```bash
cd backend
mvn spring-boot:run
```

The app auto-creates the database (`createDatabaseIfNotExist=true`) and runs `schema.sql`
on startup (Hibernate `ddl-auto=update` handles entity mapping; `schema.sql` seeds demo data).
Update `src/main/resources/application.properties` with your local MySQL credentials first.

API base URL: `http://localhost:8080/api/v1`

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend dev server: `http://localhost:5173` (Vite proxies `/api` to `http://localhost:8080`).

## Verification sequence

See the curl sequence in `VERIFY.md` for an end-to-end smoke test of the pricing engine,
reservation flow, and fulfillment flow.

## Demo accounts (seeded)

| Role | Email | Password |
|---|---|---|
| Store Manager | manager@store.com | admin123 |
| Shopper | sarah@gmail.com | pass123 |
| NGO | contact@cityfoodrescue.org | ngo123 |

Auth is intentionally simple (plain session/token check, no Spring Security filter chain) —
the frontend uses a role switcher in the Navbar to simulate the three portals.
