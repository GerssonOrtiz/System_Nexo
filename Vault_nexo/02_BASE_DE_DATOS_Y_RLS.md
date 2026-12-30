# 02 — Base de Datos y Seguridad RLS

El modelo de datos se diseñó para PostgreSQL 15+ en Supabase. Cuenta con **13 tablas**, 9 tipos ENUM, triggers de auditoría inmutables y funciones atómicas transaccionales (`SECURITY DEFINER` con `search_path = public, pg_temp`).

---

## 1. Tablas y Tipos

### Tipos ENUM
- `user_role`: `'SOLICITANTE' | 'ADMIN_TI'`
- `ticket_status`: `'ABIERTO' | 'EN_PROGRESO' | 'EN_ESPERA' | 'RESUELTO' | 'CERRADO'`
- `ticket_priority`: `'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA'`
- `board_status`: `'EN_LABORATORIO' | 'EN_REPARACION' | 'REPARADA' | 'ENTREGADA'`
- `repair_step`: `'DIAGNOSTICO' | 'REPARACION' | 'PRUEBAS' | 'ENTREGA'`
- `component_status`: `'REQUERIDO' | 'EN_STOCK' | 'SOLICITADO' | 'INSTALADO'`
- `log_kind`: `'NOTA_TECNICA' | 'MEDICION' | 'CAMBIO_ESTADO' | 'ALERTA'`
- `project_status`: `'ACTIVO' | 'EN_PAUSA' | 'COMPLETADO' | 'ARCHIVADO'`
- `project_entry_kind`: `'IDEA' | 'PROGRESO' | 'APUNTE' | 'BITACORA' | 'DECISION'`

### Tablas del Sistema
| Tabla | Clave Primaria | Propósito | RLS |
|---|---|---|---|
| `public.profiles` | `id` (UUID references auth.users) | Perfil de usuario, username único, rol y flags de superadmin y actividad | ✅ |
| `public.board_serial_counters` | `year` (int) | Contador atómico para seriales anuales `TRJ-{YYYY}-{NNN}` | ✅ |
| `public.boards` | `id` (UUID) | Ficha de tarjeta electrónica con serial, modelo, cliente y fase actual | ✅ |
| `public.board_steps` | `id` (UUID) | Registro histórico de inicio y fin de cada paso del pipeline | ✅ |
| `public.board_components` | `id` (UUID) | Lista de materiales (BOM) requeridos/instalados por tarjeta | ✅ |
| `public.board_logs` | `id` (UUID) | Bitácora técnica con notas, cambios de fase y mediciones JSONB | ✅ |
| `public.tickets` | `id` (UUID) | Incidencias y requerimientos de soporte técnico | ✅ |
| `public.ticket_comments` | `id` (UUID) | Mensajes y notas internas sobre cada ticket | ✅ |
| `public.kb_articles` | `id` (UUID) | Artículos de conocimiento técnico en Markdown | ✅ |
| `public.audit_logs` | `id` (bigint identity) | Registro inmutable append-only de mutaciones del sistema | ✅ |
| `public.projects` | `id` (UUID) | Proyectos internos (estado, progreso 0–100%, color, tags, borrado lógico) | ✅ |
| `public.project_entries` | `id` (UUID) | Entradas agrupadas por proyecto (ideas, progreso, apuntes, bitácora, decisiones, fijadas) | ✅ |
| `public.project_entry_notes` | `id` (UUID) | Observaciones rápidas asociadas a cada entrada de proyecto | ✅ |

---

## 2. Funciones Atómicas (RPC)

### `public.create_board(p_model text, p_owner text) -> uuid`
- **Seguridad:** Requiere que el usuario sea `ADMIN_TI`.
- **Atomicidad:** Realiza un `UPSERT` en `board_serial_counters` sobre el año en curso:
  ```sql
  insert into public.board_serial_counters (year, last_number)
  values (v_year, 1)
  on conflict (year) do update
    set last_number = public.board_serial_counters.last_number + 1
  returning last_number into v_n;
  ```
- **Formato:** Genera seriales únicos tipo `TRJ-2026-001`, eliminando cualquier riesgo de colisión concurrente.

### `public.advance_board_step(p_board_id uuid, p_note text) -> public.board_status`
- **Bloqueo:** Usa `SELECT ... FOR UPDATE` sobre la tarjeta para evitar avances dobles por peticiones simultáneas.
- **Pipeline fijo:**
  - Si no tiene paso (`v_current IS NULL`, validado con `IF v_current IS NULL` en `20261206000001_security_and_rpc_fixes.sql`) $\longrightarrow$ Pasa a `DIAGNOSTICO` (`status = EN_REPARACION`).
  - `DIAGNOSTICO` $\longrightarrow$ Pasa a `REPARACION`.
  - `REPARACION` $\longrightarrow$ Pasa a `PRUEBAS`.
  - `PRUEBAS` $\longrightarrow$ Pasa a `ENTREGA` (`status = REPARADA`).
  - `ENTREGA` $\longrightarrow$ Finaliza el pipeline (`status = ENTREGADA`, `current_step = null`).
  - Si la tarjeta ya está en estado `ENTREGADA`, la función lanza excepción para impedir re-avances indebidos.
- Actualiza automáticamente `completed_at` en `board_steps` e inserta una entrada tipo `CAMBIO_ESTADO` en `board_logs`.

### `public.increment_view_count(p_article_id uuid) -> void`
- Requiere sesión activa (`public.current_role_nexo() is not null`, reforzado en `20261206000001_security_and_rpc_fixes.sql`) e incrementa de forma atómica y no bloqueante las lecturas de un artículo publicado en `kb_articles`.

---

## 3. Políticas de Row Level Security (RLS)

- **Anti-IDOR en Tickets:**
  - Solicitante: Solo lee y crea tickets donde `requester_id = auth.uid()`.
  - Técnico (`ADMIN_TI`): Acceso completo de lectura y actualización.
- **Notas Internas Ocultas:**
  - Solicitante: Solo lee comentarios con `is_internal = false` en sus propios tickets.
  - Técnico: Lee y escribe notas tanto públicas como internas (`is_internal = true`).
- **Taller Exclusivo:**
  - Acceso a `boards`, `board_steps`, `board_components`, `board_logs` y `board_serial_counters` restringido 100% a usuarios con rol `ADMIN_TI`. Un solicitante que consulte la tabla vía API recibe 0 filas.
- **Inmutabilidad en Auditoría:**
  - `revoke update, delete, truncate on public.audit_logs from anon, authenticated;`
  - Nadie puede alterar o borrar registros de auditoría desde PostgREST.
- **Endurecimiento adicional (`20261206000001_security_and_rpc_fixes.sql`):**
  - `kb_select` exige `is_published = true and public.current_role_nexo() is not null` (bloquea lectura a `anon` y usuarios desactivados).
  - `tickets_select` y `boards_admin` (`USING`) filtran `deleted_at is null` para no exponer registros con borrado lógico.
- **Proyectos Exclusivo (`20261229000001_projects_module.sql` y `20261229000002_project_entry_notes.sql`):**
  - `projects`, `project_entries` y `project_entry_notes` restringidas 100% a `ADMIN_TI`, filtrando `deleted_at is null` en `USING` y permitiendo borrado lógico en `WITH CHECK`.
