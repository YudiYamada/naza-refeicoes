/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_KITCHEN_WHATSAPP_NUMBER: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
