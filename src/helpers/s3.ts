import AWS from "aws-sdk";
import { config } from "../config.js";
import { v4 as uuid } from "uuid";

const s3 = new AWS.S3({
  region: config.AWS_REGION,
  accessKeyId: config.AWS_ACCESS_KEY_ID,
  secretAccessKey: config.AWS_SECRET_ACCESS_KEY
});

export async function uploadPdfBufferToS3(
  buffer: Buffer,
  filename?: string
): Promise<string> {
  const key = `${config.S3_PREFIX}/${filename || `${Date.now()}-${uuid()}.pdf`}`;

  await s3
    .putObject({
      Bucket: config.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: "application/pdf"
    })
    .promise();

  if (config.S3_PUBLIC) {
    if (config.BASE_PUBLIC_URL) {
      return `${config.BASE_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
    }
    return `https://${config.S3_BUCKET}.s3.${config.AWS_REGION}.amazonaws.com/${key}`;
  }

  return s3.getSignedUrl("getObject", {
    Bucket: config.S3_BUCKET,
    Key: key,
    Expires: 3600
  });
}
