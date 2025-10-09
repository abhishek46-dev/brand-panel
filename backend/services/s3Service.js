const { S3Client, GetObjectCommand, ListObjectsV2Command, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
require('dotenv').config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET_NAME || process.env.S3_BUCKET_NAME;

async function listLineSheetImages(prefix = 'linesheets/') {
  try {
    const command = new ListObjectsV2Command({
      Bucket: BUCKET_NAME,
      Prefix: prefix
    });

    const { Contents = [] } = await s3Client.send(command);
    
    // Filter out directories and non-image files
    const imageFiles = Contents.filter(file => {
      const key = file.Key.toLowerCase();
      return (
        !key.endsWith('/') && // Exclude directories
        (key.endsWith('.jpg') || key.endsWith('.jpeg') || key.endsWith('.png') || key.endsWith('.webp'))
      );
    });

    // Generate signed URLs for each image
    const imagesWithUrls = await Promise.all(
      imageFiles.map(async (file) => {
        const url = await getSignedUrl(
          s3Client,
          new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: file.Key,
          }),
          { expiresIn: 3600 } // URL expires in 1 hour
        );
        
        return {
          key: file.Key,
          url,
          lastModified: file.LastModified,
          size: file.Size
        };
      })
    );

    return imagesWithUrls;
  } catch (error) {
    console.error('Error listing line sheet images:', error);
    throw error;
  }
}

async function getImageUrl(key) {
  try {
    const url = await getSignedUrl(
      s3Client,
      new GetObjectCommand({
        Bucket: BUCKET_NAME,
        Key: key,
      }),
      { expiresIn: 3600 } // URL expires in 1 hour
    );
    return url;
  } catch (error) {
    console.error('Error generating signed URL:', error);
    throw error;
  }
}

async function getSignedUrlFor(bucket, key, expiresIn = 3600) {
  const url = await getSignedUrl(
    s3Client,
    new GetObjectCommand({ Bucket: bucket, Key: key }),
    { expiresIn }
  );
  return url;
}

// New: fetch an object from S3 (stream)
async function getObjectFromS3(bucket, key) {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  return s3Client.send(command);
}

async function uploadObjectToS3(bucket, key, body, contentType = 'application/octet-stream') {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: body,
    ContentType: contentType,
  });
  return s3Client.send(command);
}

module.exports = {
  listLineSheetImages,
  getImageUrl,
  getSignedUrlFor,
  getObjectFromS3,
  uploadObjectToS3,
};
