# ---- مرحلة البناء (Build stage) ----
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- مرحلة التشغيل (Production stage) ----
FROM node:20-alpine

WORKDIR /app

# ننسخ بس الحاجات اللازمة للتشغيل، مش كل ملفات المصدر
COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 4000

CMD ["node", "dist/main"]
