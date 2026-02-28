# Hybrid E-Commerce Setup Instructions

## 1. Environment Variables Template

Create a `.env.local` file in the root of your Next.js project. It must contain the following connection strings:

```env
# neon.tech PostgreSQL Connection URL (Pooler URL recommended)
# Format: postgresql://<user>:<password>@<ep-name>.pooler.REGION.aws.neon.tech/neondb?sslmode=require
DATABASE_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"

# MongoDB Atlas Connection URL
# Format: mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority"
MONGODB_DB_NAME="ecommerce_nosql"
```

## 2. Dependency Installation

Use the following exact `pnpm` command to install the required dependencies (Next.js serverless Neon driver + standard MongoDB driver):

```bash
pnpm install @neondatabase/serverless mongodb
```

*(Note: We do not need `pg` or `pg-pool` directly as `@neondatabase/serverless` implements its own lightweight WebSocket-based alternative which is ideal for Vercel edge/serverless boundaries and prevents connection exhaustion).*

## 3. Creating the Next.js Monorepo structure

If you haven't initialized Next.js yet, ensure you are using the App Router:
```bash
pnpm create next-app@latest .
```
*(Select 'Yes' for TypeScript, Tailwind CSS, App Router).*
