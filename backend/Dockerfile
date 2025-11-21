# backend/Dockerfile

# 1. Usamos una imagen base de Node.js ligera
FROM node:20-alpine

# 2. Establecemos el directorio de trabajo dentro del contenedor
WORKDIR /app

# 3. Copiamos los archivos de dependencias primero (para aprovechar la caché)
COPY package*.json ./

# 4. Instalamos las dependencias
RUN npm install

# 5. Copiamos el resto del código fuente
COPY . .

# 6. Generamos el cliente de Prisma (necesario porque el entorno cambia a Linux)
RUN npx prisma generate

# 7. Compilamos el proyecto (TypeScript -> JavaScript)
RUN npm run build

# 8. Exponemos el puerto 3000
EXPOSE 3000

# 9. Comando para iniciar la app en modo producción
CMD ["npm", "run", "start:prod"]