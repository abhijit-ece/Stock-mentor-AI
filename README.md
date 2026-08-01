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
- `APP_JWT_SECRET`: Secret key used for signing JSON Web Tokens. Must be a secure 256-bit string in production.
- `SPRING_DATASOURCE_URL`: PostgreSQL connection URL (e.g. `jdbc:postgresql://<host>:<port>/<dbname>`).
- `SPRING_DATASOURCE_DRIVER_CLASS`: `org.postgresql.Driver` (fallback is `org.h2.Driver`).
- `SPRING_DATASOURCE_USERNAME`: PostgreSQL username.
- `SPRING_DATASOURCE_PASSWORD`: PostgreSQL password.
