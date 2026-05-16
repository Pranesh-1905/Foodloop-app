export const getUploadedFileUrl = (file) => {
  if (!file) {
    return undefined;
  }

  return `/uploads/${file.filename}`;
};
