# EmployFlow – Employee Management System

A full-stack Employee Management System built using React, Spring Boot, MySQL, Docker, Jenkins, Ansible, and AWS EC2.

This project demonstrates an end-to-end DevOps CI/CD workflow, from source code management and automated testing to Docker image publishing and automated cloud deployment.

## Project Status

**Successfully deployed on AWS EC2 with an automated Jenkins CI/CD pipeline.**

## Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Nginx |
| Backend | Java 21, Spring Boot, Maven |
| Database | MySQL 8.4 |
| Containerization | Docker, Docker Compose |
| CI/CD | Jenkins |
| Source Control | Git, GitHub |
| Container Registry | Docker Hub |
| Configuration Management | Ansible |
| Cloud Platform | AWS EC2 |
| Testing | JUnit, Spring Boot Test, Jest |

## Application Features

- Employee dashboard with summary statistics.
- Add, edit, search, filter, and delete employees.
- Manage departments and job roles.
- Track active and inactive employee status.
- Dynamic department and job-role selection.
- MySQL database integration with persistent storage.
- REST API integration between frontend and backend.
- Validation when deleting departments or job roles assigned to employees.

## Application Architecture

```text
Developer
    |
    v
  GitHub
    |
    v
  Jenkins
    |
    +---- Backend Tests
    |
    +---- Frontend Tests
    |
    v
 Docker Image Build
    |
    v
  Docker Hub
    |
    v
  Ansible
    |
    v
 AWS EC2
    |
    v
 Docker Compose
    |
    +---- React Frontend (Nginx)
    |
    +---- Spring Boot Backend
    |
    +---- MySQL Database
```

## AWS EC2 Deployment

EmployFlow is deployed on an Ubuntu-based AWS EC2 instance.

### Deployment Components

- AWS EC2 – Hosts the application.
- Docker Engine – Runs application containers.
- Docker Compose – Manages frontend, backend, and database services.
- Ansible – Automates application deployment.
- Jenkins – Executes the CI/CD pipeline.
- Docker Hub – Stores backend and frontend images.

### Production Docker Images

| Service | Docker Image |
|---|---|
| Frontend | `anirudhn202/employee-frontend:latest` |
| Backend | `anirudhn202/employee-backend:latest` |
| Database | `mysql:8.4` |

### Deployment Workflow

1. Developer pushes code to GitHub.
2. Jenkins checks out the latest source code.
3. Jenkins builds and tests the Spring Boot backend.
4. Jenkins installs frontend dependencies and runs tests.
5. Jenkins builds the frontend production application.
6. Docker images are built for frontend and backend.
7. Images are pushed to Docker Hub.
8. Jenkins connects to AWS EC2 using secured SSH credentials.
9. Ansible executes the deployment playbook.
10. Updated Docker images are pulled onto EC2.
11. Docker Compose starts or updates the application containers.
12. Ansible verifies application API health.

**Deployment Result:** The complete Jenkins pipeline was successfully executed, including Docker Hub publishing and AWS EC2 deployment.

### Accessing the AWS Application

```text
http://EC2_PUBLIC_IP
```

Replace `EC2_PUBLIC_IP` with the current public IPv4 address of the running EC2 instance.

Note: The public IP may change after stopping and starting the instance unless an Elastic IP is configured.

## Ansible Automation

The project includes these Ansible playbooks:

```text
ansible/
├── inventory.ini
├── install-docker.yml
├── prepare-deployment.yml
└── deploy.yml
```

- `install-docker.yml` – Installs Docker on EC2.
- `prepare-deployment.yml` – Prepares the application directory and deployment configuration.
- `deploy.yml` – Pulls updated images, starts containers, and verifies API health.

The initial setup playbooks prepare the EC2 server. Jenkins uses the deployment playbook for subsequent application deployments.

## Jenkins CI/CD Pipeline

The Jenkins declarative pipeline is configured in the repository's `Jenkinsfile`.

### Pipeline Stages

- Checkout source code from GitHub.
- Backend build and tests.
- Frontend tests and production build.
- Docker image build.
- Docker Hub authentication and image publishing.
- AWS EC2 deployment through Ansible.
- Application API health verification.

**Result: Jenkins pipeline execution completed successfully.**

## Run Locally

### Prerequisites

- Git
- Java 21
- Maven
- Node.js and npm
- Docker Engine
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/AnirudhN300/mini-project_automated-app.git
cd mini-project_automated-app
```

### 2. Create environment variables

Create a `.env` file in the project root:

```env
DB_NAME=employflow
DB_USER=employflow_user
DB_PASSWORD=your_database_password
DB_ROOT_PASSWORD=your_root_password
```

Use secure passwords. Never commit `.env` or production credentials to GitHub.

### 3. Build and start the application

```bash
docker compose up -d --build
```

### 4. Verify containers

```bash
docker compose ps
```

### 5. Access the local application

| Service | URL |
|---|---|
| Frontend | http://127.0.0.1:8083 |
| Backend API | http://127.0.0.1:8084/api/employees |
| MySQL | localhost:3307 |

## Testing

### Backend Tests

```bash
cd backend
mvn clean test
```

Backend CI tests use an H2 in-memory database.

### Frontend Tests

```bash
cd frontend
npm install
npm test -- --runInBand
```

### Frontend Production Build

```bash
npm run build
```

## Useful Docker Commands

```bash
# View running containers
docker compose ps

# View application logs
docker compose logs -f

# View backend logs
docker compose logs -f backend

# Start containers
docker compose up -d

# Stop containers
docker compose stop

# Rebuild and start
docker compose up -d --build
```

## Security Practices

- Jenkins credentials are used for Docker Hub authentication.
- EC2 SSH private key is stored securely in Jenkins Credentials.
- Database credentials are stored in environment files.
- Secrets and private keys are excluded from GitHub.
- SSH access is restricted to trusted IP addresses.
- MySQL is not exposed directly to the public internet.

## Future Enhancements

- Immutable Docker image tags.
- Automated deployment rollback.
- Prometheus and Grafana monitoring.
- Centralized application logging.
- Security scanning in the CI/CD pipeline.
- Authentication and role-based access control.

## Author

**Anirudh N.**

- GitHub: https://github.com/AnirudhN300
- Portfolio: https://anirudhn300.github.io/portfolio1/
- Project Repository: https://github.com/AnirudhN300/mini-project_automated-app
