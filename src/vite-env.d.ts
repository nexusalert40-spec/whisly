/// <reference types="vite/client" />

declare module "*.jpg?format=webp&quality=80" {
  const src: string;
  export default src;
}

declare module "*.jpg?format=webp&quality=70" {
  const src: string;
  export default src;
}

declare module "*.jpg?w=480;960;1440;1920&format=webp&quality=80&as=srcset" {
  const srcSet: string;
  export default srcSet;
}
