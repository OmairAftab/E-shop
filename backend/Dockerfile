
FROM node:22-alpine

WORKDIR /app

# Copy root dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy backend source code
COPY backend ./backend

# Copy uploads directory
COPY uploads ./uploads

EXPOSE 8000

CMD ["node", "backend/server.js"]
