# API Documentation

The Performa Backend is a RESTful API. All routes are prefixed with `/api/v1`.

## Authentication (`/auth`)
- `POST /register`: Register a new user. Expects `firstName`, `lastName`, `email`, `password`.
- `POST /login`: Authenticate and receive a JWT. Expects `email`, `password`.
- `GET /me`: Fetch the currently authenticated user's profile.

## Users (`/users`)
*Requires Authentication. Writes require ADMIN/MANAGER.*
- `GET /`: Fetch paginated users with advanced filtering (`search`, `department`, `skill`, `role`).
- `GET /managers`: Fetch a lightweight list of users with the MANAGER or ADMIN role.
- `GET /:id`: Fetch a specific user profile including direct reports and manager details.
- `PUT /me`: Self-service profile update (firstName, lastName, password).
- `PUT /:id`: Update a user's organizational details.
- `DELETE /:id`: Delete a user.

## Performance Reviews (`/reviews`)
- `POST /`: Create a new performance review draft.
- `GET /`: Fetch all reviews. Managers see their team; Employees see their own.
- `GET /:id`: Fetch a specific review including timeline history.
- `PUT /:id`: Update a review (submit self-eval, submit manager eval, acknowledge).

## Skills & Competency (`/skills`)
- `GET /`: Fetch the global skill catalog.
- `POST /`: Add a new skill to the catalog.
- `GET /matrix`: Fetch a matrix of all employees and their respective proficiencies.
- `POST /employee/:id`: Map a skill to a specific employee with a proficiency rating.

## Training & Development (`/training`)
- `GET /`: Fetch the global training catalog.
- `POST /`: Create a new training course.
- `GET /my-plan`: Fetch trainings assigned to the current user.
- `POST /enroll`: Enroll an employee in a course.
- `PUT /enrollment/:id`: Update progress or mark a course as completed/certified.

## Goal Tracking (`/goals`)
- `POST /`: Create a new SMART goal.
- `GET /`: Fetch goals for the current user or direct reports.
- `PUT /:id`: Update goal progress (0-100) or status.

## Analytics & AI (`/analytics`)
*Requires MANAGER or ADMIN role.*
- `GET /dashboard`: Fetch high-level organizational KPIs (headcount, retention, review metrics).
- `GET /skill-gaps/employee/:id`: Calculate the delta between an employee's current skills and their role's required skills.
- `GET /summary/employee/:id`: Generate a natural-language AI performance summary based on historical data.
- `GET /promotion-readiness`: Returns an array of employees scored (0-100) on promotion viability using a weighted algorithm.
- `GET /attrition-risk`: Returns an array of employees scored (0-100) on flight risk based on engagement metrics.

## Notifications (`/notifications`)
- `GET /`: Fetch the current user's recent notifications.
- `PUT /:id/read`: Mark a specific notification as read.
- `PUT /mark-all-read`: Mark all notifications as read.
- `POST /trigger-reminders`: Scans the database and generates notifications for overdue goals, trainings, and pending reviews.

## Admin Control Panel (`/admin`)
*Strictly requires ADMIN role.*
- `GET /analytics`: Fetch raw system-wide statistics.
- `GET /activity-logs`: Fetch an immutable audit trail of system events.
- `PUT /users/:id/access`: Force-update a user's role, department, or active status.
