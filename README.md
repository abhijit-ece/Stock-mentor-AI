# StockMentor

StockMentor is a gamified educational platform that teaches users how to trade stocks using virtual cash. Users can choose a starting persona (Bull, Bear, Gold, Risk), complete learning lessons, analyze their portfolios, and trade simulated stocks based on real-time market scenarios.

## Tech Stack

### Frontend
- **Framework:** React (v19)
- **Build Tool:** Vite (v8), TypeScript
- **Styling:** Tailwind CSS (v4)
- **Routing:** React Router DOM (v7)
- **Charts:** Recharts
- **Animations:** Framer Motion

### Backend
- **Framework:** Spring Boot (v3.3.4), Java 17
- **Security:** Spring Security (Stateless, JWT-based authentication)
- **Database:** In-memory H2 Database (local development) and PostgreSQL (production)
- **Build Tool:** Maven

---

## Getting Started

### Prerequisites
- **Node.js:** v18+ (for frontend)
- **Java JDK:** v17+ (for backend)
- **Maven:** (Included `mvnw` wrapper can be used)

### Local Setup & Execution

#### 1. Clone the Repository
```bash
git clone https://github.com/abhijit-ece/Stock-mentor-AI.git
cd Stock-mentor-AI
```

#### 2. Run the Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Build and run the Spring Boot application:
   - **Windows:**
     ```cmd
     mvnw.cmd spring-boot:run
     ```
   - **Mac/Linux:**
     ```bash
     chmod +x mvnw
     ./mvnw spring-boot:run
     ```
The backend API will run on `http://localhost:8080` (mapped to H2 console at `http://localhost:8080/h2-console`).

#### 3. Run the Frontend App
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
The frontend application will be available at `http://localhost:5173`. In development mode, requests to `/api` are automatically proxied to the backend at `http://localhost:8080`.

---

## Environment Variables

### Frontend (`frontend/.env`)
- `VITE_API_URL`: (Optional in local development, as the proxy is configured. For production, set to your backend deployment base URL e.g., `https://your-backend.onrender.com`).

### Backend (System Environment Variables)
- `PORT`: The port on which the Spring Boot server will run (defaults to `8080`).
- `APP_JWT_SECRET`: Secret key used for signing JSON Web Tokens. Must be a secure 256-bit string in production. If using a PostgreSQL database (production) and this variable is missing, the application will dynamically generate a secure random signing key on startup to protect token authenticity.
- `SPRING_DATASOURCE_URL`: PostgreSQL connection URL (e.g. `jdbc:postgresql://<host>:<port>/<dbname>`).
- `SPRING_DATASOURCE_DRIVER_CLASS`: `org.postgresql.Driver` (fallback is `org.h2.Driver`).
- `SPRING_DATASOURCE_USERNAME`: PostgreSQL username.
- `SPRING_DATASOURCE_PASSWORD`: PostgreSQL password.

---

## Production Deployment

### Frontend Deployment (Vercel)
1. Link the root folder to your Vercel project.
2. In the Vercel project settings, define:
   - **Build Command:** `npm run build --prefix frontend`
   - **Output Directory:** `frontend/dist`
   - **Install Command:** `npm install --prefix frontend`
3. Configure the following environment variables:
   - `BACKEND_API_URL` or `VITE_API_URL`: The URL of your deployed backend service (e.g., `https://stock-mentor-backend.onrender.com`).
4. Vercel automatically runs the serverless rewrite rule (using `vercel.json`) pointing all `/api/*` requests through `api/proxy.js` to the live backend server.

### Backend Deployment (Render / Railway)
1. Deploy the `backend/` directory as a Web Service.
2. Set the Runtime to **Java** (with Maven build commands: `mvn clean package -DskipTests` and run command: `java -jar target/backend-0.0.1-SNAPSHOT.jar`).
3. Set the database variables:
   - `SPRING_DATASOURCE_URL`: Pointer to your live PostgreSQL database instance.
   - `APP_JWT_SECRET`: A secure 256-bit signing key.

---

## Troubleshooting & Verification
- **CORS Issues:** The backend permits all origins to handle multi-tenant Vercel client domains safely.
- **Register / Auth Failures:**
  - *Local:* Ensure both the Spring Boot app (port 8080) and Vite server (port 5173) are running.
  - *Production:* Verify that `BACKEND_API_URL` is set in Vercel settings and that your backend service is awake and not in a sleeping state.
