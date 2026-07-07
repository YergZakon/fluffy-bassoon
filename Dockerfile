# Stage 1: Build Angular application
FROM node:20.3.0 as build

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --force

# Copy the rest of the application code
COPY . .

# Build the Angular app
RUN npm run build -- --output-path=./dist/out

# Stage 2: Serve the Angular application with nginx
FROM nginx:1.21.1-alpine

# Copy the built Angular app from Stage 1
COPY --from=build /app/dist/out /usr/share/nginx/html

# Copy nginx configuration file
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Expose port 80 to the Docker host
EXPOSE 80

# Command to run nginx in foreground
CMD ["nginx", "-g", "daemon off;"]