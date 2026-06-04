# 📚 Book Management Web Application

A full-stack web application to manage books using **React**, **Express**, and **MongoDB**.

## Features
- Add a book (Book ID, Title, Author, Genre, Published Year, Rating)
- Edit book details by Book ID
- Delete a book by Book ID
- View all books in a table

## Tech Stack
- **Frontend:** React
- **Backend:** Express.js
- **Database:** MongoDB (Mongoose)

---

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB running locally on port `27017`

---

### Backend

```bash
cd backend
npm install
npm start
```

Server runs at: `http://localhost:5000`

---

### Frontend

```bash
cd frontend
npm install
npm start
```

App runs at: `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| POST   | /books             | Add a new book      |
| GET    | /books             | Get all books       |
| PUT    | /books/:bookId     | Update book by ID   |
| DELETE | /books/:bookId     | Delete book by ID   |
