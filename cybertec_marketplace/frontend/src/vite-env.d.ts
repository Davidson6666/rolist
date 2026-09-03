/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_CLOUDINARY_CLOUD_NAME: string;
  readonly VITE_CLOUDINARY_UPLOAD_PRESET: string;
  readonly VITE_PIX_KEY: string;
  readonly VITE_PIX_RECEIVER_NAME: string;
  readonly VITE_PIX_CITY: string;
  readonly VITE_SUPPORT_WHATSAPP: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
