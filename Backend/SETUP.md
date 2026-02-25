# Backend Setup Guide

## Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Cloudinary account (optional for local development)

## Environment Configuration

### Required Configuration
The following environment variables are already configured in `.env`:

```env
PORT=5001
MONGO_URI=mongodb://localhost:27017
ACCESS_TOKEN_SECRET=aau_ghar_banau_access_token_secret_key_2026_very_long_and_secure_string_here
REFRESH_TOKEN_SECRET=aau_ghar_banau_refresh_token_secret_key_2026_very_long_and_secure_string_here
FRONTEND_URL=http://localhost:3003
```

### Optional Configuration (for production)

#### Cloudinary Setup (Image Upload)
1. Create a free account at https://cloudinary.com
2. Get your credentials from the dashboard
3. Update `.env`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

**Note:** If Cloudinary is not configured, the system will use placeholder avatars for user profiles.

#### Google OAuth Setup (Optional)
1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5001/api/v1/gharbanau/auth/google/callback`
6. Update `.env`:
```env
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

## MongoDB Setup

### Option 1: Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service:
   ```bash
   # Windows (as Administrator)
   net start MongoDB
   ```
3. MongoDB will run on `mongodb://localhost:27017`

### Option 2: MongoDB Atlas (Cloud)
1. Create free cluster at https://www.mongodb.com/cloud/atlas
2. Get connection string
3. Update `.env`:
   ```env
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net
   ```

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create required directories:
   ```bash
   mkdir -p public/temp
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

## Testing Registration

### Without Cloudinary (Local Development)
1. Navigate to http://localhost:3003/auth
2. Click "दर्ता गर्नुहोस् (Register)"
3. Fill in the form:
   - Username: testuser123
   - Email: test@example.com
   - Phone: 9800000000
   - Password: password123
   - Upload any image
4. Submit - User will be created with a placeholder avatar

### With Cloudinary (Production)
Same steps as above, but the uploaded image will be stored on Cloudinary.

## Troubleshooting

### Error: "ENOENT: no such file or directory, open 'Backend/public/temp/...'"
**Solution:** The `public/temp` directory is missing. Run:
```bash
mkdir -p Backend/public/temp
```

### Error: "Failed to upload image"
**Solution:** Cloudinary credentials are not configured. Either:
1. Add Cloudinary credentials to `.env`, OR
2. Continue without Cloudinary (placeholder avatars will be used)

### Error: "Invalid scheme, expected connection string to start with 'mongodb://'"
**Solution:** Check `MONGO_URI` in `.env`. It should be:
- Local: `mongodb://localhost:27017`
- Atlas: `mongodb+srv://username:password@cluster.mongodb.net`

### Error: "User with email or username already exists"
**Solution:** The user is already registered. Try logging in or use a different email/username.

## API Endpoints

### Authentication
- `POST /api/v1/gharbanau/auth/register` - Register new user
- `POST /api/v1/gharbanau/auth/login` - Login user
- `GET /api/v1/gharbanau/auth/google` - Google OAuth login

### Properties (Dalali)
- `GET /api/v1/gharbanau/property` - Get all properties
- `POST /api/v1/gharbanau/property` - Create property (requires auth)
- `GET /api/v1/gharbanau/property/:id` - Get property by ID
- `PUT /api/v1/gharbanau/property/:id` - Update property (requires auth)
- `DELETE /api/v1/gharbanau/property/:id` - Delete property (requires auth)

### User
- `GET /api/v1/gharbanau/user/getprofile` - Get user profile (requires auth)
- `PUT /api/v1/gharbanau/user/edit-profile` - Update profile (requires auth)
- `POST /api/v1/gharbanau/user/logout` - Logout user

## Security Notes

- Token secrets are pre-configured for development
- For production, generate new secure random strings
- Never commit real Cloudinary/Google credentials to git
- Use environment-specific `.env` files
