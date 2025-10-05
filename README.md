# MicroCourses API

A comprehensive online learning platform API built with Node.js, Express, and MongoDB. Supports course creation, enrollment, progress tracking, and certificate generation.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB (v5+)
- Cloudinary account (for image uploads)
- Email service (Gmail SMTP recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Microcourse
   ```

2. **Install dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the `server` directory:
   ```env
   # Database
   MONGODB_URL=mongodb://localhost:27017/microcourses
   
   # JWT
   JWT_SECRET=your_super_secret_jwt_key_here
   
   # Server
   PORT=4000
   
   # Cloudinary (for image uploads)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   
   # Email (for OTP)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

4. **Start the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

5. **Seed the database (optional)**
   ```bash
   npm run seed
   ```

## 📚 API Documentation

### Base URL
```
http://localhost:4000/api/v1
```

### Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Error Format
All errors follow this uniform format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "field": "field_name", // optional
    "message": "Human readable error message"
  }
}
```

## 🔐 Authentication Endpoints

### Send OTP
**POST** `/auth/sendotp`

Send OTP for user registration.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

### Sign Up
**POST** `/auth/signup`

Register a new user with OTP verification.

**Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "confirmPassword": "securePassword123",
  "accountType": "Learner",
  "contactNumber": "+1234567890",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "user_id",
    "email": "john@example.com"
  }
}
```

### Login
**POST** `/auth/login`

Authenticate user and get JWT token.

**Request:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "accountType": "Learner",
    "isApproved": true
  },
  "message": "Logged in successfully"
}
```

## 📖 Course Endpoints

### Get All Courses (Public)
**GET** `/course/getAllCourses?limit=10&offset=0`

Get paginated list of published courses.

**Query Parameters:**
- `limit` (optional): Number of items per page (default: 10)
- `offset` (optional): Number of items to skip (default: 0)

**Response:**
```json
{
  "success": true,
  "message": "Data for all courses fetched successfully",
  "data": {
    "items": [
      {
        "_id": "course_id",
        "courseName": "JavaScript Fundamentals",
        "courseDescription": "Learn the basics of JavaScript",
        "price": 99,
        "thumbnail": "https://cloudinary.com/image.jpg",
        "instructor": {
          "_id": "instructor_id",
          "firstName": "Jane",
          "lastName": "Smith"
        },
        "category": {
          "_id": "category_id",
          "name": "Programming"
        },
        "status": "Published"
      }
    ],
    "next_offset": 10,
    "total": 25
  }
}
```

### Get Course Details
**POST** `/course/getCourseDetails`

Get detailed information about a specific course.

**Request:**
```json
{
  "courseId": "course_id"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "course_id",
    "courseName": "JavaScript Fundamentals",
    "courseDescription": "Learn the basics of JavaScript",
    "whatYouWillLearn": ["Variables", "Functions", "Objects"],
    "price": 99,
    "thumbnail": "https://cloudinary.com/image.jpg",
    "courseContent": [
      {
        "_id": "section_id",
        "sectionName": "Introduction",
        "lessons": [
          {
            "_id": "lesson_id",
            "title": "What is JavaScript?",
            "order": 1,
            "videoUrl": "https://cloudinary.com/video.mp4"
          }
        ]
      }
    ],
    "studentsEnrolled": ["user_id1", "user_id2"],
    "instructor": {
      "_id": "instructor_id",
      "firstName": "Jane",
      "lastName": "Smith"
    },
    "category": {
      "_id": "category_id",
      "name": "Programming"
    }
  }
}
```

### Create Course (Creator Only)
**POST** `/course/createCourse`

Create a new course. Requires Creator role and approval.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
Idempotency-Key: unique_key_here (optional)
```

**Request (Form Data):**
```
courseName: "Advanced React"
courseDescription: "Learn advanced React concepts"
whatYouWillLearn: "Hooks, Context, Performance"
price: 199
tag: "react,javascript,frontend"
category: "category_id"
thumbnailImage: <file>
```

**Response:**
```json
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "_id": "course_id",
    "courseName": "Advanced React",
    "status": "Draft"
  }
}
```

### Enroll in Course (Learner Only)
**POST** `/course/enroll`

Enroll in a course. Requires Learner role.

**Request:**
```json
{
  "courseId": "course_id"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Enrolled successfully"
}
```

### Get My Courses (Creator Only)
**GET** `/course/mine`

Get all courses created by the authenticated creator.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "course_id",
      "courseName": "Advanced React",
      "status": "Draft",
      "price": 199,
      "category": {
        "name": "Programming"
      }
    }
  ]
}
```

### Get Enrolled Courses (Learner Only)
**GET** `/course/enrolled`

Get all courses the learner is enrolled in.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "course_id",
      "courseName": "JavaScript Fundamentals",
      "courseDescription": "Learn the basics of JavaScript",
      "thumbnail": "https://cloudinary.com/image.jpg",
      "category": {
        "name": "Programming"
      }
    }
  ]
}
```

### Complete Lesson (Learner Only)
**POST** `/course/completeLesson`

Mark a lesson as completed and track progress.

**Request:**
```json
{
  "courseId": "course_id",
  "sectionId": "section_id",
  "lessonId": "lesson_id"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Lesson completed successfully"
}
```

### Get My Certificates
**GET** `/course/certificates`

Get all certificates earned by the user.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "certificate_id",
      "serialHash": "MC-2024-001-ABC123",
      "course": {
        "_id": "course_id",
        "courseName": "JavaScript Fundamentals",
        "thumbnail": "https://cloudinary.com/image.jpg"
      },
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

## 📚 Section & Lesson Management (Creator Only)

### Add Section
**POST** `/course/addSection`

Add a new section to a course.

**Request:**
```json
{
  "sectionName": "Advanced Concepts",
  "courseId": "course_id"
}
```

### Add Lesson
**POST** `/course/addLesson`

Add a new lesson to a section.

**Headers:**
```
Content-Type: multipart/form-data
```

**Request (Form Data):**
```
sectionId: "section_id"
title: "React Hooks Deep Dive"
order: 1
videoFile: <file>
```

### Update Section
**POST** `/course/updateSection`

Update section details.

**Request:**
```json
{
  "sectionId": "section_id",
  "sectionName": "Updated Section Name"
}
```

### Delete Section
**POST** `/course/deleteSection`

Delete a section and all its lessons.

**Request:**
```json
{
  "sectionId": "section_id"
}
```

## 🏷️ Category Endpoints

### Get All Categories (Public)
**GET** `/category/all`

Get all available categories.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "category_id",
      "name": "Programming",
      "description": "Learn programming languages and concepts"
    }
  ]
}
```

### Create Category (Admin Only)
**POST** `/category/createCategory`

Create a new category.

**Request:**
```json
{
  "name": "Data Science",
  "description": "Learn data analysis and machine learning"
}
```

### Update Category (Admin Only)
**POST** `/category/updateCategory`

Update category details.

**Request:**
```json
{
  "categoryId": "category_id",
  "name": "Updated Category Name",
  "description": "Updated description"
}
```

### Delete Category (Admin Only)
**POST** `/category/deleteCategory`

Delete a category.

**Request:**
```json
{
  "categoryId": "category_id"
}
```

## 👨‍💼 Admin Endpoints

### Approve Creator (Admin Only)
**POST** `/admin/approve-creator`

Approve a creator account.

**Request:**
```json
{
  "userId": "user_id"
}
```

### Publish Course (Admin Only)
**POST** `/admin/publish-course`

Publish a course for public access.

**Request:**
```json
{
  "courseId": "course_id"
}
```

### Set Course Status (Admin Only)
**POST** `/admin/course/status`

Set course status (Draft, Published, Archived).

**Request:**
```json
{
  "courseId": "course_id",
  "status": "Published"
}
```

### Get All Courses (Admin Only)
**GET** `/admin/courses`

Get all courses with admin details.

### Get All Creators (Admin Only)
**GET** `/admin/creators`

Get all creator accounts with approval status.

### Seed Database (Admin Only)
**POST** `/admin/seed`

Populate database with sample data.

## 🔧 System Endpoints

### Health Check
**GET** `/api/health`

Check if the API is running.

**Response:**
```json
{
  "success": true,
  "message": "ok"
}
```

### API Metadata
**GET** `/api/_meta`

Get API metadata and version information.

## 🚦 Rate Limiting

- **Limit**: 60 requests per minute per user
- **Response**: `429 Too Many Requests`
- **Error Format**:
```json
{
  "error": {
    "code": "RATE_LIMIT",
    "message": "Too many requests"
  }
}
```

## 🔄 Idempotency

All POST endpoints support idempotency using the `Idempotency-Key` header:

```
Idempotency-Key: unique_request_id_here
```

If the same key is used within the cache TTL, the previous response will be returned.

## 🧪 Test Credentials

### Admin User
```
Email: raushan.r.8789@gmail.com
Password: Admin@123
```

### Creator User
```
Email: creator@microcourses.com
Password: creator123
```

### Learner User
```
Email: learner@microcourses.com
Password: learner123
```

## 📊 Seed Data

The seed script creates:
- 1 Admin user
- 2 Creator users (1 approved, 1 pending)
- 3 Learner users
- 5 Categories
- 10 Sample courses
- Course sections and lessons

Run the seed script:
```bash
npm run seed
```

## 🛠️ Development

### Project Structure
```
server/
├── config/          # Database and Cloudinary configuration
├── controllers/     # Route handlers
├── middlewares/     # Authentication, rate limiting, etc.
├── models/          # MongoDB schemas
├── routes/          # API routes
├── utils/           # Helper functions
└── index.js         # Server entry point
```

### Key Features
- ✅ JWT Authentication
- ✅ Role-based Access Control (RBAC)
- ✅ File Upload (Cloudinary)
- ✅ Email Service (OTP)
- ✅ Rate Limiting
- ✅ Idempotency Support
- ✅ Pagination
- ✅ Error Handling
- ✅ CORS Enabled
- ✅ Progress Tracking
- ✅ Certificate Generation

## 📝 Notes

- All timestamps are in ISO 8601 format
- File uploads are handled via Cloudinary
- OTP expires in 5 minutes
- JWT tokens expire in 2 hours
- Course statuses: Draft, Published, Archived
- User roles: Admin, Creator, Learner
- Creators require admin approval before creating courses

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
