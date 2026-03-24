# Node.js S3 Huawei OBS - File Upload API

Node.js Express API for uploading files to Huawei Cloud OBS (S3-compatible) private bucket with pre-signed URL support.

## Project Structure

```
nodejs-s3-huawei/
├── src/
│   ├── index.js        # Express server & API routes
│   └── s3Client.js     # S3-compatible client for Huawei OBS
├── .env.example        # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Prerequisites

- Node.js >= 18
- Huawei Cloud OBS bucket (private)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env` file from template:

```bash
cp .env.example .env
```

3. Update `.env` with your Huawei OBS credentials:

```env
S3_ACCESS_KEY_ID=your-access-key-id
S3_SECRET_ACCESS_KEY=your-secret-access-key
S3_ENDPOINT=https://obs.ap-southeast-2.myhuaweicloud.com
S3_BUCKET_NAME=your-bucket-name
S3_REGION=ap-southeast-2
PORT=3000
```

4. Start the server:

```bash
# Production
npm start

# Development (auto-reload)
npm run dev
```

## API Endpoints

### 1. Upload File

Upload a file to the `advertisement/` folder in the bucket.

```
POST /api/upload
Content-Type: multipart/form-data
```

**Request:**

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@./golang.jpg"
```

**Response:**

```json
{
  "message": "File uploaded successfully",
  "key": "advertisement/golang.jpg",
  "url": "https://gps-vendor.obs.ap-southeast-2.myhuaweicloud.com/advertisement/golang.jpg?X-Amz-Algorithm=...&X-Amz-Signature=..."
}
```

> The `url` is a pre-signed URL (expires in 1 hour). The `key` is used to retrieve the file later.

### 2. Get Pre-signed URL

Get a temporary pre-signed URL to access a file from the private bucket.

```
GET /api/file/:key
```

**Parameters:**

| Parameter  | Type   | Location | Description                        |
|------------|--------|----------|------------------------------------|
| `key`      | string | path     | Filename (without `advertisement/` prefix) |
| `expiresIn`| number | query    | URL expiry in seconds (default: 3600) |

**Request:**

```bash
curl http://localhost:3000/api/file/golang.jpg

# Custom expiry (2 hours)
curl http://localhost:3000/api/file/golang.jpg?expiresIn=7200
```

**Response:**

```json
{
  "url": "https://gps-vendor.obs.ap-southeast-2.myhuaweicloud.com/advertisement/golang.jpg?X-Amz-Algorithm=...&X-Amz-Signature=...",
  "expiresIn": 3600
}
```

> The returned `url` can be opened directly in any browser, Android app, or any HTTP client without authentication.

## Notes

- All files are stored under the `advertisement/` folder in the bucket
- Uploading a file with the same name will overwrite the existing file
- Pre-signed URLs are temporary and expire after the specified duration (default 1 hour, max 7 days)
- The bucket must be **private** - pre-signed URLs provide secure temporary access
- Huawei OBS requires `forcePathStyle: false` (virtual-hosted style)
