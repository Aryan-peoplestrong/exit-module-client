# ExitFlow — Angular Frontend

Employee Exit Management System built with Angular 17 (Standalone Components).

## Tech Stack

- **Angular 17** with standalone components
- **Signals** for reactive state management
- **Angular Router** with lazy loading
- **HTTP Client** with JWT interceptor
- **SCSS** component styles
- **Role-based routing** (Employee, L1 Manager, HR Manager, IT Admin)

## Project Structure

```
src/app/
├── core/
│   ├── guards/          # authGuard, roleGuard
│   ├── interceptors/    # JWT interceptor
│   └── services/        # AuthService, ExitRequestService, ItChecklistService
├── shared/
│   ├── components/
│   │   ├── sidebar/     # Navigation sidebar
│   │   └── status-badge/# Reusable status badge
│   └── models/          # TypeScript interfaces
└── features/
    ├── auth/            # Login & Signup
    ├── dashboard/       # Role-aware dashboard
    ├── exit-request/    # Employee exit submission & tracking
    ├── l1-manager/      # L1 approval workflow
    ├── hr-manager/      # HR approval workflow
    └── it-admin/        # IT clearance management
```

## Setup

```bash
# Install dependencies
npm install

# Start dev server (points to http://localhost:8080/api)
ng serve

# Build for production
ng build
```

## Environment Configuration

Edit `src/environments/environment.ts` to change the API URL:
```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api'
};
```

## Features by Role

### Employee
- Submit exit request with date & reason
- Track request status with visual timeline
- Upload clearance documents for IT stage

### L1 Manager
- View all pending requests from reportees
- Approve or reject with mandatory comments
- 30-day cooldown auto-applied on rejection

### HR Manager
- Review L1-approved requests
- Approve or reject with inline comment form
- Table view with quick action buttons

### IT Admin
- View pending IT clearance checklists
- See asset status (ID card, access card, laptop)
- Approve full clearance or reject (creates new iteration)

## API Integration

All API calls map to the Spring Boot backend:
- `POST /api/auth/login` — JWT authentication
- `POST /api/auth/signup` — User registration  
- `GET/POST /api/exit/*` — Exit request CRUD & approvals
- `GET/POST /api/checklist/*` — IT checklist management

JWT token is automatically attached to every request via the `jwtInterceptor`.
