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

### Backend Deployment (Render)
This project is configured for automated deployment to Render using the root `render.yaml` Blueprint specification.

#### Deploying with Blueprint (Recommended):
1. Push the code to your GitHub repository.
2. Go to your **Render Dashboard** -> **Blueprints** -> **New Blueprint Instance**.
3. Select your `Stock-mentor-AI` repository.
4. Render will automatically detect the `render.yaml` file, spin up a free PostgreSQL database (`stockmentordb`), and deploy the `stock-mentor-backend` Web Service.
5. Once deployed, get your Render backend URL (e.g., `https://stock-mentor-backend.onrender.com`).

#### Manual Deployment:
1. In Render Dashboard, click **New** -> **Web Service**.
2. Connect your GitHub repository and set the **Root Directory** to `backend`.
3. Set **Runtime** to `Docker` (Render will automatically detect the `Dockerfile` inside the `backend` folder).
4. Go to the **Environment** tab and add the following variables:
   - `DATABASE_URL`: Your Render Postgres Connection String (starts with `postgres://`). The backend dynamically translates this to JDBC format `jdbc:postgresql://` on startup using a custom `DatabaseConfig` class.
   - `SPRING_DATASOURCE_USERNAME`: Your Postgres username.
   - `SPRING_DATASOURCE_PASSWORD`: Your Postgres password.
   - `APP_JWT_SECRET`: A secure, secret key for signing JWTs (must be at least 256-bit).
   - `PORT`: `10000`

---

## Troubleshooting & Verification
- **Health Check**: Verify your service is live by visiting `<your-backend-url>/health` or `<your-backend-url>/api/health`.
- **CORS Issues:** The backend permits all origins specified in the `SecurityConfig.java` configuration, defaulting to Vercel production URLs and `http://localhost:5173`.
- **Backend API URL Configuration**: Verify that `BACKEND_API_URL` is set in Vercel settings and that your backend service is awake.

