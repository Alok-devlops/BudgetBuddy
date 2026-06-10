# BudgetBuddy 💰

An AI-powered personal finance tracker that allows users to log expenses using natural language, visualize spending patterns, and gain insights through an interactive analytics dashboard.

## Features

### Expense Management

* Add expenses using natural language input
* View all expenses in a centralized dashboard
* Edit existing expenses
* Delete expenses
* Categorize expenses automatically

### Analytics Dashboard

* Total spending overview
* Transaction statistics
* Average expense tracking
* Category-wise spending breakdown
* Interactive charts and visualizations

### User Experience

* Modern responsive dashboard
* Dark theme UI
* Real-time updates
* Fast and intuitive workflow

## Tech Stack

### Frontend

* React
* TypeScript
* Tailwind CSS
* TanStack Query
* Recharts
* Axios

### Backend

* FastAPI
* SQLAlchemy
* Pydantic

### Database

* MySQL

## Architecture

```text
React + TypeScript Frontend
            │
            ▼
       FastAPI Backend
            │
            ▼
      SQLAlchemy ORM
            │
            ▼
          MySQL
```

## Project Structure

```text
BudgetBuddy/
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   └── parser.py
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

## API Endpoints

### Expenses

| Method | Endpoint         | Description                        |
| ------ | ---------------- | ---------------------------------- |
| POST   | `/chat`          | Add expense using natural language |
| GET    | `/expenses`      | Get all expenses                   |
| PUT    | `/expenses/{id}` | Update expense                     |
| DELETE | `/expenses/{id}` | Delete expense                     |

### Analytics

| Method | Endpoint              | Description                     |
| ------ | --------------------- | ------------------------------- |
| GET    | `/summary`            | Expense summary statistics      |
| GET    | `/category-breakdown` | Category-wise expense breakdown |

## Example Natural Language Input

```text
Spent 250 on pizza
Spent 500 on groceries
Bought shoes for 1500
Paid 120 for auto ride
```

The backend parses the message and automatically stores the expense in the database.

## Local Setup

### Backend

```bash
cd backend

python -m venv venv

venv\Scripts\activate

pip install fastapi uvicorn sqlalchemy pymysql python-dotenv

python -m uvicorn main:app --reload
```

Backend runs on:

```text
http://localhost:8000
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## Future Enhancements

* JWT Authentication
* User Accounts
* Voice-Based Expense Logging
* AI Spending Insights
* Budget Planning
* Monthly Reports
* Expense Predictions using Machine Learning

## Screenshots

Add dashboard screenshots here after deployment.

## Author

**Aditya Alok**

Engineering Student | Machine Learning Enthusiast | Full-Stack Developer
