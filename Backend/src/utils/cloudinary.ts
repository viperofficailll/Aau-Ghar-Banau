import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME as string,
  api_key: process.env.CLOUDINARY_API_KEY as string,
  api_secret: process.env.CLOUDINARY_API_SECRET as string,
});

const uploadOnCloudinary = async (localfilepath: string) => {
  try {
    if (!localfilepath) return null;

    // 1. Upload the file to Cloudinary
    const response = await cloudinary.uploader.upload(localfilepath, {
      resource_type: "auto",
    });

    // 2. File has been uploaded successfully
    // Now remove the file from the local temp filesystem
    fs.unlinkSync(localfilepath);

    return response;
  } catch (error) {
    // 3. If the upload operation failed, remove the locally saved temporary file
    fs.unlinkSync(localfilepath);
    return null;
  }
};

export { uploadOnCloudinary };
