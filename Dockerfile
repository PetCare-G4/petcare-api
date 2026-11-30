# Imagen base de Node.js
FROM node:24-slim

# Directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias de producción
RUN npm install --omit=dev

# Copiar el código fuente
COPY src/ ./src/

# Puerto interno de la API
EXPOSE 3000

# Iniciar el servidor
CMD ["npm", "start"]
