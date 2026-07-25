import axios from "axios";
import FormData from "form-data";

// Sends the raw image buffer to remove.bg and returns a PNG buffer with the
// background stripped (transparent). Throws if the API call fails.
export async function removeBackground(imageBuffer) {
  const formData = new FormData();
  formData.append("image_file", imageBuffer, { filename: "upload.jpg" });
  formData.append("size", "auto");

  const response = await axios.post("https://api.remove.bg/v1.0/removebg", formData, {
    headers: {
      ...formData.getHeaders(),
      "X-Api-Key": process.env.REMOVEBG_API_KEY,
    },
    responseType: "arraybuffer",
  });

  return Buffer.from(response.data);
}