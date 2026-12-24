# EmployFlow - Employee Management System

A full-stack Employee Management System built using React, Spring Boot, MySQL, Docker, and Jenkins.

## Technologies
- React and Vite
- Java 21 and Spring Boot
- Maven
- MySQL 8.4
- Docker and Docker Compose
- Jenkins
- Git and GitHub
- Ansible (deployment automation planned)

## Features
- Employee dashboard with summary statistics.
- Add, edit, search, filter, and delete employees.
- Manage departments and job roles.
- Track Active and Inactive employee status.
- MySQL database integration and persistent storage.
- REST API integration.
- Docker-based application deployment.
- Jenkins CI/CD pipeline with Docker image publishing.

## Architecture

Browser -> React Frontend (Nginx) -> Spring Boot REST API -> MySQL

## Run Locally

Clone the repository:

    git clone https://github.com/AnirudhN300/mini-project_automated-app.git
    cd mini-project_automated-app

Create a .env file in the project root:

    DB_NAME=employflow
    DB_USER=employflow_user
    DB_PASSWORD=your_database_password
    DB_ROOT_PASSWORD=your_root_password

Use your own passwords. Never commit the .env file.

Build and start:

    docker compose up -d --build

## Application URLs

- Frontend: http://127.0.0.1:8083
- Backend API: http://127.0.0.1:8084/api/employees
- MySQL: localhost:3307

## Useful Docker Commands

    docker compose ps
    docker compose logs -f
    docker compose stop
    docker compose up -d

## Backend Tests

    cd backend
    mvn clean test

## Frontend Build

    cd frontend
    npm install
    npm run build

## CI/CD

Jenkins pipeline stages:
1. Checkout source code.
2. Build and test backend.
3. Build frontend.
4. Build Docker images.
5. Push images to Docker Hub.
6. AWS deployment using Ansible (planned).

## Future Enhancements
- AWS deployment.
- Application monitoring and logging.
- Security scanning.
- Authentication and role-based access control.

## Author

Anirudh N.

GitHub: https://github.com/AnirudhN300

Portfolio: https://anirudhn300.github.io/portfolio1/
