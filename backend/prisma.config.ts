// Prisma 7+ configuration file compatibility
import * as dotenv from 'dotenv';
dotenv.config();

export default {
  schema: 'prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/taskdb?schema=public',
  },
};
