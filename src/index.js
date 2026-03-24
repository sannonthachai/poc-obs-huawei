require("dotenv").config();

const express = require("express");
const multer = require("multer");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const s3Client = require("./s3Client");

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const key = `advertisement/${req.file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    });

    await s3Client.send(command);

    // สร้าง pre-signed URL สำหรับเปิดไฟล์ (หมดอายุ 1 ชั่วโมง)
    const getCommand = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: key,
    });
    const signedUrl = await getSignedUrl(s3Client, getCommand, {
      expiresIn: 3600,
    });

    res.json({
      message: "File uploaded successfully",
      key,
      url: signedUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to upload file" });
  }
});

// GET Pre-signed URL - ใช้เปิดไฟล์จาก private bucket (Android, browser, etc.)
app.get("/api/file/:key", async (req, res) => {
  try {
    const { key } = req.params;
    const fullKey = `advertisement/${key}`;
    const expiresIn = parseInt(req.query.expiresIn) || 3600; // default 1 hour

    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME,
      Key: fullKey,
    });

    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });

    res.json({
      url: signedUrl,
      expiresIn,
    });
  } catch (error) {
    console.error("Get file error:", error);
    res.status(500).json({ error: "Failed to get file URL" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
