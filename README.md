# Biblioteca Backend

Backend del sistema de gestión de biblioteca (Node.js + Express + Mongoose).

## Variables de entorno

Este proyecto usa `dotenv`. No subas tu `.env` al repositorio.

- `PORT` (opcional, por defecto `3000`)
- `MONGODB_URI` (requerida): cadena de conexión a MongoDB Atlas
- `NODE_ENV` (opcional): `development` o `production`

Ejemplo: revisa `./.env.example`.

## Subir a GitHub sin `.env`

1. Crea un repositorio nuevo en GitHub (vacío).
2. En tu PC, entra a la carpeta `backend`:
   ```bash
   cd backend
   ```
3. Inicializa Git y verifica que `.env` esté ignorado (ya está en `.gitignore`):
   ```bash
   git init
   git status
   ```
4. Añade y confirma los archivos:
   ```bash
   git add .
   git commit -m "Subir backend inicial sin .env"
   ```
5. Agrega el remoto y sube (reemplaza con tu URL real):
   ```bash
   git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
   git branch -M main
   git push -u origin main
   ```

> Consejo: Mantén `backend/.env` solo en tu máquina. Usa `backend/.env.example` para documentar las variables necesarias.

## Ejecutar localmente

```bash
npm install
npm run dev # o: npm start
```

Servidor en `http://localhost:3000` (o el `PORT` que definas).

## Desplegar en Render

1. En Render, crea un nuevo Web Service.
2. Fuente: tu repositorio de GitHub (carpeta `backend`). Si el repo tiene frontend, especifica `Root Directory: backend` en los settings del servicio.
3. Define:
   - `Build Command`: `npm install`
   - `Start Command`: `npm start`
4. Variables de entorno en Render (Environment → Add Secret):
   - `MONGODB_URI`: tu cadena de conexión (Atlas).
   - `PORT`: Render asigna uno, puedes omitirlo si usa el puerto asignado automáticamente.
   - `NODE_ENV`: `production`.
5. CORS: en `server.js` están configurados orígenes permitidos. Añade tu dominio de Render si es distinto.
   - Ahora puedes usar `CORS_ORIGINS` para especificar orígenes permitidos (separados por comas).
   - Ejemplos:
     - Local: `CORS_ORIGINS="http://localhost:4200,http://localhost:4201"`
     - Vercel prod + previews: `CORS_ORIGINS="https://frontend-bliblioteca.vercel.app,https://*.vercel.app"`
   - El comodín `*.vercel.app` permite los dominios de preview de Vercel.

## Endpoints

- `GET /api/health` → estado del servidor y DB
- `GET /api/users` → listar usuarios (sin contraseñas)
- `POST /api/auth/login` → login con username/email + password
- `GET /api/books` → listar libros
- `GET /api/loans` → listar préstamos

## Notas

- Si Render te indica que debe usar el puerto asignado, asegúrate de mantener `const PORT = process.env.PORT || 3000`.
- Este backend no usa JWT actualmente; el login retorna datos del usuario sin token.
- Si tu frontend está en Vercel y el login falla con errores de CORS, configura `CORS_ORIGINS` en Render con tu dominio de Vercel y, opcionalmente, `https://*.vercel.app` para previews.