FROM node:20

WORKDIR /app

# Copy all files
COPY . .

# Build frontend
RUN cd frontend && npm install && npm run build

# Install backend dependencies
RUN cd backend && npm install

# HF Spaces defaults to port 7860, but process.env.PORT is usually set
EXPOSE 7860

WORKDIR /app/backend
CMD ["node", "index.js"]
