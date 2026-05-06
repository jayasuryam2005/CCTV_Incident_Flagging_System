# CCTV Incident Flagging System Backend

Spring Boot backend for the `CCTV Incident Flagging System` frontend.

## Stack

- Java 17
- Spring Boot 3
- Spring Web
- Spring Data JPA
- MySQL

## Features

- user login and registration
- incident creation, listing, assignment, and status updates
- camera listing
- notifications and unread counts
- dashboard summary metrics

## Database Setup

Use MySQL and either keep the defaults in `src/main/resources/application.properties` or set:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/cctv_incident_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_password"
```

## Run

```powershell
cd backend
mvn spring-boot:run
```

The backend starts on `http://localhost:8080`.

## Seed Users

- `admin@cctv.com` / `admin123`
- `john@cctv.com` / `john123`
- `sarah@cctv.com` / `sarah123`
- `mike@cctv.com` / `mike123`

## Main Endpoints

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/users`
- `GET /api/users?role=user`
- `GET /api/cameras`
- `GET /api/incidents`
- `GET /api/incidents/{id}`
- `POST /api/incidents`
- `PATCH /api/incidents/{id}/status`
- `PATCH /api/incidents/{id}/assign`
- `GET /api/notifications`
- `GET /api/notifications/unread-count`
- `PATCH /api/notifications/{id}/read`
- `PATCH /api/notifications/read-all`
- `GET /api/dashboard/summary`

## Example Incident Payload

```json
{
  "title": "Restricted Area Entry",
  "description": "An unidentified person entered the lab after working hours.",
  "type": "TRESPASSING",
  "location": "Research Lab - Block B",
  "reportedBy": 2,
  "cameraId": "CAM-006",
  "priority": "HIGH",
  "images": []
}
```

## Frontend Integration

Your current frontend still uses mock data in React contexts. To connect it, point your React API calls to `http://localhost:8080/api`.
