import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'src/app/prisma/',
  migrations: {
    path: 'src/app/prisma/migrations',
  },
  datasource: {
    url: env('DIRECT_URL'),
  },
});
