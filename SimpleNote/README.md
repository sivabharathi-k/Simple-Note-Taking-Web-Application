# SimpleNote - Advanced Note Management System

A feature-rich, modern note-taking application built with Spring Boot and vanilla JavaScript.

## ✨ Features

### Core Features
✅ **User Management** - Register and manage multiple users  
✅ **Rich Text Editor** - Format notes with bold, italic, underline  
✅ **Note Creation** - Create notes with title, content, and category  
✅ **Search & Filter** - Search notes by title or content  
✅ **Full CRUD** - Create, read, update, delete operations  
✅ **Responsive Design** - Works perfectly on desktop and mobile  

### Advanced Features
🆕 **Note Pinning** - Pin important notes to the top  
🆕 **Favorites System** - Mark notes as favorites for quick access  
🆕 **Smart Sorting** - Sort by chronological order or category  
🆕 **Rich Text Editing** - Format your notes with basic text styling  
🆕 **PDF Export** - Export all notes to PDF format  

## 🚀 Quick Start

1. **Setup MySQL Database:**
   ```sql
   CREATE DATABASE IF NOT EXISTS simplenote_db;
   ```

2. **Run the application:**
   ```bash
   start.bat
   ```

3. **Access the application:**
   ```
   http://localhost:9090
   ```

## 🎯 How to Use

### User Registration
1. Fill in name, email, contact (optional)
2. Click "Register"

### Creating Notes
1. Select a user from dropdown
2. Enter note title and content (with rich text formatting)
3. Add category (optional)
4. Check "Pin Note" to pin to top
5. Check "Add to Favorites" for quick access
6. Click "Save Note"

### Managing Notes
- **📌 Pin/Unpin**: Click pin icon to toggle
- **⭐ Favorite**: Click star icon to toggle  
- **✏️ Edit**: Click edit button to modify
- **🗑️ Delete**: Click delete button to remove
- **🔍 Search**: Type in search box for instant results
- **📊 Sort**: Choose chronological or category sorting
- **⭐ Filter**: Show favorites only
- **📄 Export**: Export all notes to PDF

## 🛠️ Database Setup

**MySQL Configuration:**
- Host: localhost:3306
- Database: simplenote_db
- Username: root
- Password: siva1306

## 📡 API Endpoints

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create user

### Notes
- `GET /api/users/{userId}/notes` - Get user's notes (sorted by pinned, then date)
- `GET /api/users/{userId}/notes/category-sorted` - Get notes sorted by category
- `GET /api/users/{userId}/notes/favorites` - Get favorite notes only
- `POST /api/users/{userId}/notes` - Create note
- `PUT /api/notes/{id}` - Update note
- `DELETE /api/notes/{id}` - Delete note
- `PUT /api/notes/{id}/pin` - Toggle pin status
- `PUT /api/notes/{id}/favorite` - Toggle favorite status
- `GET /api/users/{userId}/notes/search?query=` - Search notes

## 🏗️ Technology Stack

- **Backend:** Spring Boot 3.5.6, Spring Data JPA
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Database:** MySQL 8.0
- **Rich Text:** ContentEditable API
- **Export:** Browser Print API
- **Build:** Maven

## 🔐 Security Features

- User isolation (users see only their notes)
- Input validation and sanitization
- Secure database connections

## 📱 Mobile Support

- Fully responsive design
- Touch-friendly interface
- Mobile-optimized controls
- Swipe gestures support