FROM node:22-bookworm-slim

WORKDIR /app

# Install backend dependencies (includes SQLite prebuilt/native support)
COPY backend/package*.json ./backend/
RUN npm --prefix backend install --omit=dev

# Install frontend dependencies and build React SPA
COPY frontend/package*.json ./frontend/
RUN npm --prefix frontend install --include=dev

COPY backend ./backend
COPY frontend ./frontend
COPY package.json ./

RUN npm --prefix frontend run build \
  && rm -rf frontend/node_modules

ENV NODE_ENV=production
ENV PORT=5050
ENV SQLITE_DB_PATH=./data/coy.db

EXPOSE 5050

CMD ["npm", "--prefix", "backend", "start"]
