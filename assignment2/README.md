# Mini Project Manager (C# .NET 8 + React/TypeScript)

Full-stack mini project manager with JWT auth, projects, and tasks.

## Tech Stack
- Backend: .NET 8 Web API, Entity Framework Core, SQLite, JWT
- Frontend: React + TypeScript (Vite), TailwindCSS, Axios, React Router

## Local Setup

Prerequisites:
- .NET 8 SDK
- Node.js 18+

1. Clone the repo
```bash
git clone <your-repo-url> mini-project-manager
cd mini-project-manager
```

2. Backend
```bash
cd backend
# restore & run
dotnet restore
# optional: create EF migrations
# dotnet tool update --global dotnet-ef
# dotnet ef migrations add InitialCreate
# dotnet ef database update
# run
dotnet run
```
- API default URLs: `http://localhost:5180` and `https://localhost:7180`
- Swagger at: `http://localhost:5180/swagger`

3. Frontend
```bash
cd ../frontend
npm install
# configure API URL if needed
# echo VITE_API_URL=http://localhost:5180 > .env.local
npm run dev
```
- App at: `http://localhost:5173`

## Environment Variables
Backend `backend/appsettings.json`:
- `ConnectionStrings:Default` – SQLite file path
- `Jwt:Key` – secret key (change for production)
- `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiryMinutes`
- `Cors:Origin` – frontend origin

Frontend `.env.local`:
- `VITE_API_URL` – backend base URL

## API Endpoints
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/projects`
- POST `/api/projects`
- DELETE `/api/projects/{id}`
- GET `/api/projects/{id}/tasks`
- POST `/api/projects/{id}/tasks`
- PUT `/api/tasks/{id}`
- DELETE `/api/tasks/{id}`

## Deployment

### Backend (Render)
- Create a new Web Service from the `backend` folder
- Build command: `dotnet restore && dotnet publish -c Release -o out`
- Start command: `dotnet out/Backend.dll`
- Set environment variables (Jwt config) and `ASPNETCORE_URLS` as needed

Dockerfile example (optional):
```dockerfile
# build stage
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY backend/ ./
RUN dotnet restore && dotnet publish -c Release -o /app

# runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app ./
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "Backend.dll"]
```

### Frontend (Vercel)
- Set Environment Variable `VITE_API_URL` to your backend URL
- Build command: `npm run build`
- Output directory: `dist`

## Security & Notes
- Change `Jwt:Key` before production
- CORS origin should match deployed frontend
- Server enables `Database.EnsureCreated()`; switch to migrations for production

## Scripts
- Backend: `dotnet run` in `backend`
- Frontend: `npm run dev` in `frontend`

## License
MIT
