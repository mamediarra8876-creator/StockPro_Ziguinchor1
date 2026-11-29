# Unified Full-Stack Cloud Image (Frontend React + Backend Express + Prisma SQLite)
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine AS backend-build
WORKDIR /app/backend
COPY backend/package*.json ./
COPY backend/prisma ./prisma/
RUN npm install
COPY backend/ ./
RUN npx prisma generate && npm run build
COPY --from=frontend-build /app/frontend/dist ./public

EXPOSE 3001
ENV NODE_ENV=production
ENV PORT=3001
CMD ["node", "dist/index.js"]
