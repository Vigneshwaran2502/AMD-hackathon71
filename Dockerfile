# Use Node.js 18
FROM node:18-slim

# Set working directory
WORKDIR /app

# Copy backend dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# Copy the rest of the application
# This includes both 'backend' and 'frontend' folders
COPY . .

# Cloud Run uses the PORT environment variable
ENV PORT=8080
EXPOSE 8080

# Start the application from the backend folder
# server.js is configured to serve '../frontend' which now works correctly
CMD ["node", "backend/server.js"]
