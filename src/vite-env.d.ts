/// <reference types="vite/client" />

declare module "*.jpg?format=webp&quality=80" {
  const src: string;
  export default src;
}
