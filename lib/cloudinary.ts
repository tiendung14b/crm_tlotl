import { v2 as cloudinary } from "cloudinary";
import { db } from "./db";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder: string;
}

export async function getCloudinaryConfig(): Promise<CloudinaryConfig> {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME || "";
  let apiKey = process.env.CLOUDINARY_API_KEY || "";
  let apiSecret = process.env.CLOUDINARY_API_SECRET || "";
  let folder = process.env.CLOUDINARY_FOLDER || "komoberi_crm";

  try {
    const res = await db.execute("SELECT key, value FROM system_settings WHERE key LIKE 'cloudinary_%'");
    for (const row of res.rows) {
      const k = String(row.key);
      const v = String(row.value);
      if (k === "cloudinary_cloud_name" && v) cloudName = v;
      if (k === "cloudinary_api_key" && v) apiKey = v;
      if (k === "cloudinary_api_secret" && v) apiSecret = v;
      if (k === "cloudinary_folder" && v) folder = v;
    }
  } catch (err) {
    console.error("Failed to read settings from DB, using fallback env:", err);
  }

  return { cloudName, apiKey, apiSecret, folder };
}

export async function initCloudinaryClient() {
  const config = await getCloudinaryConfig();
  if (!config.cloudName || !config.apiKey || !config.apiSecret) {
    throw new Error(
      "Cloudinary chưa được cấu hình. Vui lòng thiết lập biến môi trường hoặc cập nhật trong Cài đặt hệ thống."
    );
  }

  cloudinary.config({
    cloud_name: config.cloudName,
    api_key: config.apiKey,
    api_secret: config.apiSecret,
    secure: true,
  });
  return { cloudinary, config };
}

export async function uploadImage(
  dataUriOrBuffer: string,
  subFolder?: string
): Promise<{ url: string; public_id: string; width?: number; height?: number }> {
  const { config } = await initCloudinaryClient();
  const targetFolder = subFolder ? `${config.folder}/${subFolder}` : config.folder;

  const result = await cloudinary.uploader.upload(dataUriOrBuffer, {
    folder: targetFolder,
    resource_type: "auto",
  });

  return {
    url: result.secure_url || result.url,
    public_id: result.public_id,
    width: result.width,
    height: result.height,
  };
}

export async function testCloudinaryConnection(testConfig?: Partial<CloudinaryConfig>) {
  const current = await getCloudinaryConfig();
  const cloudName = testConfig?.cloudName || current.cloudName;
  const apiKey = testConfig?.apiKey || current.apiKey;
  const apiSecret = testConfig?.apiSecret || current.apiSecret;

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const pingResult = await cloudinary.api.ping();
  return pingResult;
}
