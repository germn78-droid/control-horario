# TimeTrack - Control de Jornadas

Aplicación de control de jornadas laborales desarrollada con Next.js 14, TypeScript, Tailwind CSS y Supabase.

## Requisitos

- Node.js 18+
- Cuenta en [Supabase](https://supabase.com)

## Configuración

### 1. Variables de Entorno

Copia el archivo de ejemplo y configura tus credenciales de Supabase:

```bash
cp .env.example .env.local
```

Edita `.env.local` con tus credenciales:

```env
NEXT_PUBLIC_SUPABASE_URL=tu-url-de-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

### 2. Base de Datos

Ejecuta el script `supabase-schema.sql` en el SQL Editor de Supabase para crear las tablas y políticas necesarias.

### 3. Instalación

```bash
npm install
```

### 4. Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Características

- ✅ Registro de entrada/salida (check-in/check-out)
- ✅ Gestión de descansos
- ✅ Validación: no permite cerrar jornada con descanso activo
- ✅ Cronómetro en tiempo real
- ✅ Dashboard con estadísticas
- ✅ Informes con filtrado por fechas
- ✅ Exportación a PDF y CSV
- ✅ Autenticación con Supabase Auth
- ✅ Row Level Security (RLS) para protección de datos

## Estructura del Proyecto

```
src/
├── app/
│   ├── (auth)/          # Páginas de autenticación
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/     # Páginas protegidas
│   │   ├── dashboard/
│   │   ├── reports/
│   │   └── settings/
│   └── globals.css      # Tokens de diseño
├── components/
│   ├── features/        # Componentes de negocio
│   ├── layout/          # Sidebar, Header, etc.
│   └── ui/              # Componentes base
└── lib/
    ├── services/        # Lógica de negocio
    ├── supabase/        # Cliente y tipos
    └── utils.ts         # Utilidades
```

## Tecnologías

- **Next.js 14+** - Framework React con App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Estilos
- **Supabase** - Auth + PostgreSQL + RLS
- **Lucide React** - Iconos
- **jsPDF** - Generación de PDFs
- **date-fns** - Manejo de fechas
