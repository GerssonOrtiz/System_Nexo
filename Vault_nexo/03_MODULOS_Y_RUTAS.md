# 03 — Módulos y Rutas de la Aplicación

El sistema cuenta con 15 rutas estructuradas bajo el Next.js App Router, todas tipadas y renderizadas de forma dinámica/estática según corresponda. Incluye `loading.tsx` en `(dashboard)` y en `/proyectos/[id]` para transiciones instantáneas y optimización de fondo (`Fondo_Nexo.png`) y logo (`nexo_logo.png`) con `next/image`.

---

## 1. Mapa de Rutas

```
/
├── /login                         # Pantalla pública de autenticación
└── (dashboard)/                   # Zona autenticada protegida por proxy/layout
    ├── /tickets                   # Mesa de Ayuda (listado con filtros)
    ├── /tickets/nuevo             # Formulario de alta de ticket
    ├── /tickets/[id]              # Detalle, hilo de mensajes y notas internas
    ├── /taller                    # Pipeline de laboratorio (tarjetas activas)
    ├── /taller/nueva              # Ingreso de tarjeta (genera serial TRJ)
    ├── /taller/[id]               # Ficha de tarjeta: Stepper, BOM y Bitácora
    ├── /proyectos                 # Tablero de proyectos (solo ADMIN_TI)
    ├── /proyectos/[id]            # Espacio de trabajo: ideas, progreso, apuntes, bitácora y observaciones
    ├── /kb                        # Base de Conocimiento (artículos públicos/borradores)
    ├── /kb/nuevo                  # Editor de artículos en Markdown (solo ADMIN_TI)
    ├── /kb/[slug]                 # Visor de artículo con conteo de lecturas
    └── /admin/usuarios            # Alta de usuarios, reseteo de claves y activación
```

---

## 2. Descripción de Pantallas

### Mesa de Ayuda (`/tickets`)
- **Acceso:** Todos los usuarios autenticados.
- **Organización y Modales:** Listado tabular con códigos secuenciales estandarizados (`TK-001`, `TK-002`, ...), pestañas de estado con contadores, buscador y filtro por prioridad. Tanto la creación de nuevos tickets como la vista de detalle (con comentarios precargados desde el servidor) se abren en ventanas flotantes sin redirección.
- **Diferenciación de Rol:** El `SOLICITANTE` ve sus propios tickets; el `ADMIN_TI` ve los tickets de toda la empresa y puede cambiar su estado (`ABIERTO`, `EN_PROGRESO`, `EN_ESPERA`, `RESUELTO`, `CERRADO`). Todos los roles pueden eliminar tickets (borrado lógico `deleted_at` vía `supabaseAdmin` en Server Action protegida).
- **Comentarios:** Hilo interactivo dentro del modal de detalle. Los administradores disponen de un checkbox para marcar comentarios como "Nota interna (oculta al solicitante)".

### Taller de Tarjetas (`/taller`)
- **Acceso:** Exclusivo `ADMIN_TI` (la ruta `/taller/nueva` valida `requireRole(['ADMIN_TI'])` en el Server Component y delega el formulario a `new-board-form.tsx`).
- **Ficha Técnica (`/taller/[id]`):**
  - **Pipeline Stepper:** Muestra el progreso secuencial de 4 etapas (Diagnóstico, Reparación, Pruebas y Entrega) con marcas de tiempo `completed_at` y diálogo para adjuntar notas técnicas al avanzar.
  - **BOM (Lista de Materiales):** Alta de componentes por designador (`R12`, `C45`, `U3`), número de parte y encapsulado. Control de estado (`REQUERIDO`, `SOLICITADO`, `EN_STOCK`, `INSTALADO`).
  - **Bitácora Técnica:** Registro de notas de trabajo, alertas y mediciones de osciloscopio o multímetro (`TP3`, `3.3V`).

### Proyectos (`/proyectos`)
- **Acceso:** Exclusivo `ADMIN_TI` (RLS en base de datos + `requireRole(['ADMIN_TI'])` en Server Components y Server Actions).
- **Tablero (`/proyectos`):** Tarjetas con estado (`ACTIVO`, `EN_PAUSA`, `COMPLETADO`, `ARCHIVADO`), barra de progreso (0–100%), tags, color identificador, contador de entradas, filtros por estado, buscador y modal para crear proyectos.
- **Espacio de trabajo (`/proyectos/[id]`):**
  - Carga paralela (`Promise.all`) y skeleton instantáneo (`loading.tsx`).
  - Captura rápida por tipo (`IDEA`, `PROGRESO`, `APUNTE`, `BITACORA`, `DECISION`) con opción de fijar arriba (`is_pinned`).
  - Grid de tarjetas compactas (`line-clamp-3`) que al hacer clic abren un **modal flotante** con el texto completo y una sección de **Observaciones** (`project_entry_notes`).

### Base de Conocimiento (`/kb`)
- **Acceso:** Lectura para todos los usuarios autenticados (solo artículos con `is_published = true`). Edición y borradores exclusivos para `ADMIN_TI` (la ruta `/kb/nuevo` valida `requireRole(['ADMIN_TI'])` en el Server Component y delega el formulario a `new-kb-form.tsx`).
- **Visor (`/kb/[slug]`):** Formato enriquecido con tags, autor y conteo de vistas (`incrementArticleViews` exige `getCurrentProfile()` y validación Zod UUID del `articleId`).

### Gestión de Usuarios (`/admin/usuarios`)
- **Acceso:** Exclusivo `ADMIN_TI`.
- **Alta de cuentas:** Creación de usuarios con username, nombre, rol y contraseña temporal.
- **Controles de Superadmin:** Solo el usuario con `is_superadmin = true` (`venllas`) puede ver y accionar los botones de **Restablecer Contraseña** y **Activar/Desactivar Cuenta**.
