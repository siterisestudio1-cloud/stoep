import { uploadData, getUrl, remove } from "aws-amplify/storage";

// Uploads to private/<identityId>/<random>.<ext> and returns that path.
export async function uploadPhoto(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const name = `${crypto.randomUUID()}.${ext}`;
  let savedPath = "";
  const op = uploadData({
    path: ({ identityId }) => {
      savedPath = `private/${identityId}/${name}`;
      return savedPath;
    },
    data: file,
    options: { contentType: file.type },
  });
  await op.result;
  return savedPath;
}

// Turns a stored path into a short-lived viewable link (1 hour).
export async function photoUrl(path: string): Promise<string> {
  if (path.startsWith("http")) return path;
  const { url } = await getUrl({ path, options: { expiresIn: 3600 } });
  return url.toString();
}

export async function deletePhoto(path: string): Promise<void> {
  if (!path || path.startsWith("http")) return;
  await remove({ path });
}