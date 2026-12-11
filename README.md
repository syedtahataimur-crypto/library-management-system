# Library Management System

Full-stack app built with React, Django REST Framework and SQLite.

## Features
- Register and Login (token authentication)
- Staff can add, edit and delete books
- Members can search, borrow and return books
- Form validation, error handling, responsive design

## Backend Setup
```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

## Frontend Setup
```
cd frontend
npm install
npm run dev
```

## Team
- Syed Taha Taimur 271072493
- Farman Ahmed 271064505