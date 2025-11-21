# Gestor de Pedidos - Full Stack Challenge AI First (Futura Haus) 🚀

Aplicación web para la gestión integral de inventario, clientes y pedidos, desarrollada con una arquitectura moderna, tipado estricto y despliegue.

## 🛠️ Stack Tecnológico

- **Frontend:** React (Vite), TypeScript, Tailwind CSS, Shadcn UI.
- **Backend:** NestJS, TypeScript, Prisma ORM, PostgreSQL.
- **Infraestructura:** Docker & Docker Compose.
- **Seguridad:** JWT Auth & Bcrypt.

## 🧠 Funcionalidades Principales

### Autenticación Robusta:
- Registro y Login de usuarios.
- Protección de rutas con Guards y JWT Strategies.

### Gestión de Inventario (Productos):
- CRUD completo.
- Validación de tipos de datos (Precios, Stock, SKU único).

### Gestión de Clientes:
- Base de datos de clientes con validación de email único.

### Sistema de Pedidos Transaccional:
- **Atomicidad:** Uso de `Prisma.$transaction` para garantizar la integridad de datos.
- **Control de Stock:** Descuento automático de inventario al confirmar.
- **Rollback:** Si falla el stock, el pedido no se crea (Atomicidad).
- **Cálculo en vivo:** Totalización dinámica en el frontend.

### Dashboard en Tiempo Real:
- Métricas de ventas totales, clientes y productos.
- Actividad reciente.

## 📦 Instalación y Ejecución (Modo Docker) - Recomendado

La aplicación está lista para correr con un solo comando.

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/fedealmaraz/challenge-gestor-pedidos.git](https://github.com/fedealmaraz/challenge-gestor-pedidos.git)
   cd gestor-pedidos


## Iniciar la aplicación:

   docker compose up --build


La primera ejecución puede demorar unos minutos mientras se construyen las imágenes.

**Accesos:**

**Frontend:** http://localhost:5173

**Backend API:** http://localhost:3000/api

## 🧪 Usuarios de Prueba

   Se puede registrar un usuario nuevo o utilizar las credenciales por defecto (si la DB fue inicializada):

   Email: admin@test.com

   Password: 123456

## 🔧 Ejecución Manual (Desarrollo)

Si se desea ejecutar los servicios individualmente sin Docker Compose:

Base de Datos: docker compose up db -d

### Backend:
Renombrar .env.example a .env en la carpeta backend/.

cd backend
npm install
npx prisma migrate dev --name init
npm run start:dev


### Frontend:

cd frontend
npm install
npm run dev


### ✅ Testing

La aplicación incluye tests E2E para validar el flujo crítico de creación de pedidos y control de stock.

cd backend
npm run test:e2e


### 🤖 Uso de Herramientas de IA

Siguiendo la metodología AI First, este proyecto fue desarrollado utilizando un flujo de trabajo asistido para maximizar la productividad y calidad del código.

**Herramientas Utilizadas:**

**Cursor (IDE) / Gemini:**

Rol: Copiloto de arquitectura y depuración.

Uso: Generación de estructuras base (boilerplate) para NestJS y Prisma. Refactorización de código para patrones de diseño (Repository/Service). Depuración de errores de configuración de Docker y CORS.

**v0 (Vercel)/ GPT 5.1:**

Rol: Generación de UI.

Uso: Creación rápida de componentes visuales (Tablas, Formularios, Dashboard) utilizando Tailwind CSS y Shadcn UI, acelerando el desarrollo del Frontend.

**Ajustes Manuales y Comprensión:**

La IA generó la base, pero se realizaron intervenciones manualmente:

Integración: Conexión manual de los componentes "innecesarios" de v0 con la lógica de estado de React (hook-form, Context API).

Lógica Transaccional: Refinamiento manual del servicio OrdersService para asegurar que Prisma.$transaction maneje correctamente los tipos de datos y excepciones de negocio.

Dockerización: Ajuste de los Dockerfile y docker-compose.yml para asegurar la comunicación correcta entre redes internas.

