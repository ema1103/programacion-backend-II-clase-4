# Ejercicio Clase 4 - Servidor Express con MongoDB y JWT

Servidor Express con MongoDB que gestiona usuarios con un sistema de autenticación JWT usando cookies signed.

## 📋 Pasos para Recrear el Proyecto

### 1. Crear el Proyecto e Instalar Dependencias

```bash
# Inicializar npm (si no está creado)
npm init -y

# Instalar todas las dependencias
npm install express mongoose jsonwebtoken bcrypt cookie-parser express-handlebars dotenv

# Instalar dependencias de desarrollo
npm install --save-dev nodemon
```

### 2. Configurar Variables de Entorno

Crear un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
PORT=8080
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/integrative_practice?retryWrites=true&w=majority
JWT_SECRET=tu_secret_key_super_segura_aqui_cambiar_en_produccion
COOKIE_SECRET=tu_cookie_secret_key_aqui_cambiar_en_produccion
```

**Importante:**
- Reemplazar `usuario` y `password` con tus credenciales de MongoDB Atlas
- Reemplazar `cluster.mongodb.net` con la URL de tu cluster
- Usar secretos fuertes y únicos para `JWT_SECRET` y `COOKIE_SECRET`

### 3. Configurar MongoDB Atlas

1. Acceder a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crear un nuevo cluster (o usar uno existente)
3. Configurar acceso de red (Network Access) para permitir conexiones desde tu IP
4. Crear un usuario de base de datos con permisos de lectura/escritura
5. Obtener la cadena de conexión (Connection String)
6. Actualizar `MONGODB_URI` en el archivo `.env`

**Nota:** La base de datos `integrative_practice` y la colección `users` se crearán automáticamente al ejecutar la aplicación por primera vez.

### 4. Estructura del Proyecto

```
ejercicio-clase-4/
├── src/
│   ├── config/
│   │   └── database.js          # Configuración de MongoDB
│   ├── middleware/
│   │   └── auth.js              # Middleware de autenticación
│   ├── models/
│   │   └── User.js              # Schema de Mongoose para usuarios
│   ├── routes/
│   │   ├── api/
│   │   │   └── users.js         # Rutas API (/api/users)
│   │   └── views/
│   │       └── users.js         # Rutas de vistas (/users)
│   ├── views/
│   │   ├── layouts/
│   │   │   └── main.hbs         # Layout principal
│   │   ├── partials/            # Componentes reutilizables
│   │   ├── login.hbs            # Vista de login
│   │   └── current.hbs          # Vista de usuario actual
│   └── app.js                   # Archivo principal del servidor
├── .env                         # Variables de entorno (crear manualmente)
├── .gitignore
├── package.json
└── README.md
```

### 5. Explicación de Archivos Clave

#### `src/models/User.js`
- Define el schema de Mongoose con los campos: `first_name`, `last_name`, `email` (único), `role` (default: 'user'), `password` (hash)
- Utiliza un pre-save hook para hashear automáticamente las contraseñas antes de guardar
- Incluye método `comparePassword` para validar contraseñas

#### `src/routes/api/users.js`
- Rutas CRUD completas para usuarios
- Ruta `/api/users/login` que valida credenciales y genera JWT
- El JWT se almacena en una cookie signed llamada `currentUser`

#### `src/routes/views/users.js`
- Ruta `/users/login` (GET) - Muestra formulario de login
- Ruta `/users/login` (POST) - Procesa el login y redirige
- Ruta `/users/current` (GET) - Muestra datos del usuario autenticado
- Protección de rutas usando middleware

#### `src/middleware/auth.js`
- `authenticate`: Verifica que el usuario esté logueado (protege `/current`)
- `redirectIfAuthenticated`: Redirige usuarios logueados desde `/login`

### 6. Ejecutar el Proyecto

```bash
# Modo desarrollo (con nodemon)
npm run dev

# Modo producción
npm start
```

El servidor estará disponible en `http://localhost:8080`

### 7. Probar la Aplicación

#### Crear un Usuario (vía API)

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan@example.com",
    "password": "password123"
  }'
```

#### Login (vía Vista)

1. Acceder a `http://localhost:8080/users/login`
2. Ingresar email y contraseña
3. Si las credenciales son correctas, serás redirigido a `/users/current`
4. Si son incorrectas, verás un mensaje de error

#### Rutas Disponibles

**API:**
- `GET /api/users` - Listar todos los usuarios
- `GET /api/users/:id` - Obtener usuario por ID
- `POST /api/users` - Crear nuevo usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario
- `POST /api/users/login` - Login (retorna JWT en cookie)

**Vistas:**
- `GET /users/login` - Formulario de login
- `POST /users/login` - Procesar login
- `GET /users/current` - Perfil del usuario (requiere autenticación)
- `GET /users/logout` - Cerrar sesión

### 8. Funcionalidades Implementadas

✅ Servidor Express configurado
✅ Conexión a MongoDB Atlas con base de datos `integrative_practice`
✅ Schema de usuario con Mongoose (first_name, last_name, email único, role, password hash)
✅ Rutas API `/api/users` con CRUD completo
✅ Ruta `/api/users/login` que valida y genera JWT
✅ JWT almacenado en cookie signed `currentUser`
✅ Vista `/users/login` con formulario Handlebars
✅ Vista `/users/current` que muestra datos del usuario
✅ Redirección a `/current` si login exitoso
✅ Redirección a `/login` si login falla
✅ Protección de `/current` (requiere autenticación)
✅ Protección de `/login` (redirige si ya está logueado)

### 9. Notas Importantes

- **Seguridad:** En producción, usar HTTPS y secrets más seguros
- **Cookies:** Las cookies están configuradas con `httpOnly` y `sameSite: 'strict'` para mayor seguridad
- **Password Hashing:** Se usa bcrypt con salt rounds de 10
- **JWT Expiración:** Los tokens expiran en 24 horas
- **Validaciones:** El email debe ser único y válido

### 10. Solución de Problemas

**Error de conexión a MongoDB:**
- Verificar que la IP esté permitida en Network Access de Atlas
- Verificar credenciales en `.env`
- Verificar que el cluster esté activo

**Cookie no se guarda:**
- Verificar que `COOKIE_SECRET` esté configurado
- En desarrollo, asegurarse de usar `http://localhost` y no `127.0.0.1`

**Usuario no puede acceder a `/current`:**
- Verificar que el JWT sea válido
- Limpiar cookies del navegador
- Hacer login nuevamente

## 🚀 Comandos Útiles

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev

# Ejecutar en producción
npm start
```

## 📚 Tecnologías Utilizadas

- **Express.js** - Framework web
- **MongoDB + Mongoose** - Base de datos y ODM
- **JWT (jsonwebtoken)** - Autenticación
- **bcrypt** - Hashing de contraseñas
- **cookie-parser** - Manejo de cookies
- **express-handlebars** - Motor de plantillas
- **dotenv** - Variables de entorno

