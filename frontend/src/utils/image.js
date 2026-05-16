import { STATIC_URL } from "../constants/config";

export const getImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return null;
  }

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${STATIC_URL}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};
