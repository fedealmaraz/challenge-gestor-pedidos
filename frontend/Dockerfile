# frontend/Dockerfile

# 1. Imagen Base
FROM node:20-alpine

# 2. Directorio de trabajo
WORKDIR /app

# 3. Copiar dependencias e instalar
COPY package*.json ./
RUN npm install

# 4. Copiar código fuente
COPY . .

# 5. Construir la aplicación para producción (crea la carpeta /dist)
RUN npm run build

# 6. Instalar un servidor web ligero globalmente
RUN npm install -g serve

# 7. Exponer el puerto que usaremos (Vite preview usa 4173, serve usa 3000 por defecto, usaremos 5173 para ser consistentes)
EXPOSE 5173

# 8. Servir la carpeta 'dist' en el puerto 5173
CMD ["serve", "-s", "dist", "-l", "5173"]