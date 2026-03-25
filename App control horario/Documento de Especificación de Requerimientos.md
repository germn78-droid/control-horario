# Especificación de Requerimientos: App Control Horario (v1.1)

## 1. Introducción
Sistema de gestión de jornadas laborales con arquitectura **BaaS (Supabase)** y frontend reactivo. Cumple con normativas de registro de jornada y **RGPD**.

## 2. Definiciones Técnicas
* **Stack:** Next.js 14+ / React 18+, TypeScript, Tailwind CSS, shadcn/ui.
* **Backend:** Supabase (Auth, PostgreSQL, RLS, Edge Functions).
* **Time Standard:** Todos los registros temporales se almacenarán en **UTC**.

---

## 3. Requerimientos Funcionales (RF)

### 3.1. Autenticación y Usuarios
* **RF-001 (Registro):** Email único, password fuerte (8+ caracteres, mezcla alfanumérica), verificación de correo obligatoria.
* **RF-002 (Acceso):** Sesiones mediante JWT (Supabase Auth).

### 3.2. Gestión de Jornadas
* **RF-003 (Entrada):** Registro de `check_in` en UTC. Cambia estado a `active`.
* **RF-004 (Salida):** Registro de `check_out` en UTC. Cambia estado a `completed`.
* **RF-005 (Descansos):** Registro de `break_start` y `break_end`. Mientras hay un descanso activo, el estado de la jornada cambia a `paused`.
* **RF-006 (Validación Crítica):** El sistema **no permitirá** registrar un `check_out` (fin de jornada) si existe un registro de `break` (descanso) abierto. El usuario debe finalizar el descanso antes de cerrar la jornada.

### 3.3. Reportes
* **RF-007:** Cálculo de horas netas: $(check\_out - check\_in) - \sum(descansos)$.
* **RF-008:** Exportación a PDF y CSV con filtrado por rango de fechas.

---

## 4. Requerimientos No Funcionales (RNF)
* **RNF-001 (Seguridad):** Row Level Security (RLS) activo. Los usuarios solo acceden a sus propios IDs.
* **RNF-002 (Rendimiento):** Carga inicial < 2s; actualización de estado en tiempo real.
* **RNF-003 (UI/UX):** Diseño Mobile-first, soporte para Dark Mode.

---

## 5. Modelo de Datos (PostgreSQL / Supabase)

### 5.1. Tabla: `profiles`
| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY (auth.users.id) | Referencia a Auth |
| `full_name` | TEXT | NULLABLE | Nombre completo |
| `updated_at` | TIMESTAMPTZ | DEFAULT NOW() | Último cambio |

### 5.2. Tabla: `time_entries`
| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Identificador único |
| `user_id` | UUID | REFERENCES profiles(id) | Dueño del registro |
| `status` | TEXT | DEFAULT 'active' | Valores: `active`, `paused`, `completed` |
| `check_in` | TIMESTAMPTZ | NOT NULL | Entrada (UTC) |
| `check_out` | TIMESTAMPTZ | NULLABLE | Salida (UTC) |
| `total_hours` | DECIMAL(5,2) | NULLABLE | Horas netas calculadas |
| `created_at` | TIMESTAMPTZ | DEFAULT NOW() | Fecha creación |

### 5.3. Tabla: `breaks`
| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Identificador único |
| `time_entry_id` | UUID | REFERENCES time_entries(id) | Jornada vinculada |
| `break_start` | TIMESTAMPTZ | NOT NULL | Inicio descanso (UTC) |
| `break_end` | TIMESTAMPTZ | NULLABLE | Fin descanso (UTC) |
| `duration_min` | INTEGER | NULLABLE | Minutos transcurridos |

---

## 6. Lógica de Seguridad (RLS Policies)
```sql
-- Ejemplo de política para time_entries
ALTER TABLE time_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own entries" 
ON time_entries FOR ALL 
USING (auth.uid() = user_id);