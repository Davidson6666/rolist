const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Envia uma imagem direto do navegador pro Cloudinary usando um upload
 * preset "unsigned". Não passa pelo backend e não expõe nenhuma chave
 * secreta — só o cloud name e o nome do preset, que são públicos.
 */
export async function uploadImage(file: File): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Upload de imagem não configurado. Confira VITE_CLOUDINARY_CLOUD_NAME e VITE_CLOUDINARY_UPLOAD_PRESET no .env.'
    );
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'rolist-listings');

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    throw new Error('Não deu pra enviar essa imagem. Tenta outra ou de novo.');
  }

  const data = await res.json();
  return data.secure_url as string;
}

export async function uploadImages(
  files: File[],
  onProgress?: (done: number, total: number) => void
): Promise<string[]> {
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const url = await uploadImage(files[i]);
    urls.push(url);
    onProgress?.(i + 1, files.length);
  }
  return urls;
}
