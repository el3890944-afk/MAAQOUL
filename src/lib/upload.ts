// ============================================================================
// MAAQOUL - Upload Utilities
// src/lib/upload.ts
// ============================================================================

import cloudinary from "./cloudinary";

// ============================================================================
// Upload Image
// ============================================================================

export async function uploadImage(file: string, folder = "maaqoul/images") {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: "image",
      overwrite: false,
    });

    return {
      success: true,
      publicId: result.public_id,
      url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    console.error("Upload Image Error:", error);

    return {
      success: false,
      message: "Failed to upload image.",
    };
  }
}

// ============================================================================
// Upload File
// ============================================================================

export async function uploadFile(file: string, folder = "maaqoul/files") {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: "auto",
      overwrite: false,
    });

    return {
      success: true,
      publicId: result.public_id,
      url: result.secure_url,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    console.error("Upload File Error:", error);

    return {
      success: false,
      message: "Failed to upload file.",
    };
  }
}

// ============================================================================
// Delete File
// ============================================================================

export async function deleteFile(publicId: string) {
  try {
    await cloudinary.uploader.destroy(publicId);

    return {
      success: true,
    };
  } catch (error) {
    console.error("Delete File Error:", error);

    return {
      success: false,
      message: "Failed to delete file.",
    };
  }
}

// ============================================================================
// Delete Multiple Files
// ============================================================================

export async function deleteFiles(publicIds: string[]) {
  try {
    await cloudinary.api.delete_resources(publicIds);

    return {
      success: true,
    };
  } catch (error) {
    console.error("Delete Files Error:", error);

    return {
      success: false,
      message: "Failed to delete files.",
    };
  }
}
