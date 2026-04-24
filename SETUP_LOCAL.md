# Guía de Instalación Local - Agente AI-Driven Finance Method

Esta guía te permite ejecutar la plataforma en tu máquina local para desarrollo, pruebas o demostración.

## Requisitos Previos

Asegúrate de tener instalado:

- **Node.js** v18+ (descargar desde https://nodejs.org/)
- **pnpm** v9+ (instalar con: `npm install -g pnpm`)
- **MySQL** v8+ o compatible (MariaDB, TiDB)
- **Git** (opcional, para clonar el repositorio)

Verifica las versiones:
```bash
node --version
pnpm --version
mysql --version
```

## Paso 1: Descargar y Extraer el Proyecto

### Opción A: Desde ZIP (Recomendado)
1. Descarga el archivo `ai-finance-agent.zip`
2. Extrae en tu directorio de trabajo:
```bash
unzip ai-finance-agent.zip
cd ai-finance-agent
```

### Opción B: Desde Git (Si tienes acceso al repositorio)
```bash
git clone <repository-url>
cd ai-finance-agent
```

## Paso 2: Instalar Dependencias

```bash
pnpm install
```

Este comando instalará todas las dependencias de Node.js necesarias (~5 minutos).

## Paso 3: Configurar Base de Datos

### 3.1 Crear Base de Datos MySQL

Conecta a tu servidor MySQL:
```bash
mysql -u root -p
```

Ejecuta estos comandos SQL:
```sql
CREATE DATABASE ai_finance_agent CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'ai_finance_user'@'localhost' IDENTIFIED BY 'secure_password_here';
GRANT ALL PRIVILEGES ON ai_finance_agent.* TO 'ai_finance_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3.2 Crear Archivo .env

En la raíz del proyecto, crea un archivo `.env.local`:

```env
# Base de Datos
DATABASE_URL="mysql://ai_finance_user:secure_password_here@localhost:3306/ai_finance_agent"

# OAuth (Manus - Opcional para desarrollo local)
VITE_APP_ID="your_app_id_here"
OAUTH_SERVER_URL="https://api.manus.im"
VITE_OAUTH_PORTAL_URL="https://portal.manus.im"
JWT_SECRET="your_jwt_secret_here_min_32_chars"

# Propietario del Proyecto
OWNER_NAME="Admin"
OWNER_OPEN_ID="admin-user-id"

# APIs Internas (Manus - Opcional)
BUILT_IN_FORGE_API_URL="https://api.manus.im"
BUILT_IN_FORGE_API_KEY="your_api_key_here"
VITE_FRONTEND_FORGE_API_URL="https://api.manus.im"
VITE_FRONTEND_FORGE_API_KEY="your_frontend_api_key_here"

# Analytics (Opcional)
VITE_ANALYTICS_ENDPOINT="https://analytics.example.com"
VITE_ANALYTICS_WEBSITE_ID="your_website_id"

# App Configuration
VITE_APP_TITLE="AI-Driven Finance Method"
VITE_APP_LOGO="https://example.com/logo.png"
```

**Nota:** Para desarrollo local sin OAuth, puedes usar valores dummy en las variables de Manus.

## Paso 4: Ejecutar Migraciones de Base de Datos

```bash
pnpm db:push
```

Este comando:
1. Genera las migraciones SQL desde el esquema Drizzle
2. Ejecuta las migraciones en tu base de datos
3. Crea todas las tablas necesarias

Verifica que se crearon las tablas:
```bash
mysql -u ai_finance_user -p ai_finance_agent -e "SHOW TABLES;"
```

Deberías ver 10 tablas:
- users
- sessions
- chat_messages
- phase_progress
- gates
- gate_completions
- evidence_registry
- certifications
- kpi_metrics
- audit_logs

## Paso 5: Iniciar el Servidor de Desarrollo

```bash
pnpm dev
```

El servidor iniciará en:
- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:3000/api/trpc

Verás un output similar a:
```
  VITE v7.1.7  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help

[2026-04-21T12:00:00.000Z] Server running on http://localhost:3000/
```

## Paso 6: Acceder a la Plataforma

Abre tu navegador y ve a:
```
http://localhost:5173
```

Deberías ver la página de inicio del Agente AI-Driven Finance Method.

## Desarrollo Local

### Estructura del Proyecto

```
ai-finance-agent/
├── client/                 # Frontend React
│   ├── src/
│   │   ├── pages/         # Páginas principales
│   │   ├── components/    # Componentes reutilizables
│   │   ├── lib/           # Utilidades
│   │   └── App.tsx        # Punto de entrada
│   └── index.html
├── server/                # Backend tRPC
│   ├── routers.ts         # Procedimientos tRPC
│   ├── db.ts              # Helpers de base de datos
│   ├── agentSystemPrompt.ts # System prompt del agente IA
│   └── _core/             # Infraestructura
├── drizzle/               # Esquema de base de datos
│   ├── schema.ts          # Definición de tablas
│   └── migrations/        # Migraciones SQL
├── shared/                # Código compartido
├── package.json
├── tsconfig.json
└── vite.config.ts
```

### Comandos Útiles

```bash
# Desarrollo con hot reload
pnpm dev

# Compilar para producción
pnpm build

# Ejecutar servidor de producción
pnpm start

# Ejecutar tests
pnpm test

# Verificar tipos TypeScript
pnpm check

# Formatear código
pnpm format

# Generar migraciones de base de datos
pnpm drizzle-kit generate

# Ejecutar migraciones
pnpm drizzle-kit migrate
```

## Solución de Problemas

### Error: "Cannot find module 'mysql2'"
```bash
pnpm install mysql2
```

### Error: "Database connection failed"
1. Verifica que MySQL está corriendo: `mysql -u root -p`
2. Verifica la URL en `.env.local`
3. Verifica credenciales de usuario

### Error: "Port 3000 already in use"
```bash
# Cambiar puerto en server/_core/index.ts
# O matar el proceso que usa el puerto
lsof -i :3000
kill -9 <PID>
```

### Error: "VITE_APP_ID is not set"
Asegúrate de que `.env.local` está en la raíz del proyecto y tiene todas las variables.

### Tests fallan
```bash
# Limpiar cache y reinstalar
rm -rf node_modules pnpm-lock.yaml
pnpm install
pnpm test
```

## Configuración de OAuth (Opcional)

Para usar autenticación Manus OAuth en desarrollo local:

1. Registra tu aplicación en https://manus.im
2. Obtén `VITE_APP_ID` y `VITE_FRONTEND_FORGE_API_KEY`
3. Configura la URL de callback: `http://localhost:5173/api/oauth/callback`
4. Actualiza `.env.local` con tus credenciales

## Deployment a Producción

### Compilar para Producción

```bash
pnpm build
```

Esto genera:
- `dist/` - Frontend compilado
- `dist/index.js` - Servidor backend

### Variables de Entorno en Producción

En tu servidor de producción, configura:
```bash
export DATABASE_URL="mysql://user:pass@host:3306/db"
export JWT_SECRET="your_secure_secret_32_chars_min"
export VITE_APP_ID="your_production_app_id"
# ... otras variables
```

### Ejecutar en Producción

```bash
NODE_ENV=production pnpm start
```

El servidor escuchará en `http://localhost:3000` por defecto.

## Monitoreo y Logs

Los logs se guardan en `.manus-logs/`:
- `devserver.log` - Logs del servidor
- `browserConsole.log` - Logs del navegador
- `networkRequests.log` - Requests HTTP
- `sessionReplay.log` - Eventos de usuario

Ver logs en tiempo real:
```bash
tail -f .manus-logs/devserver.log
```

## Soporte y Documentación

- **Documentación Completa:** Ver `DOCUMENTATION.md`
- **Arquitectura Técnica:** Ver `ARCHITECTURE.md`
- **Metodología:** Ver `DOCUMENTATION.md` (Sección "Metodología: 7 Fases Secuenciales")

## Siguientes Pasos

1. **Personalizar System Prompt:** Edita `server/agentSystemPrompt.ts` para ajustar el comportamiento del agente
2. **Agregar Datos de Prueba:** Crea un script en `server/seed-db.ts` para poblar datos iniciales
3. **Integrar APIs Externas:** Conecta con Oracle Fusion Cloud APIs en `server/routers.ts`
4. **Customizar UI:** Modifica componentes en `client/src/components/` según tus necesidades

---

**¡Listo!** Tu plataforma AI-Driven Finance Method está corriendo localmente. 🚀

Para preguntas o problemas, consulta la documentación o contacta al equipo de soporte.
