import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'src/app/prisma/',
  migrations: {
    path: 'src/app/prisma/migrations',
  },
  datasource: {
    url: process.env.DIRECT_URL,
  },
});
