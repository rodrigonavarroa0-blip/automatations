# RodriBot v3 — reworked

5 archivos: 1 workflow principal + 4 sub-workflows (uno por herramienta).

---

## Por qué cambió la arquitectura

El original tenía las 4 herramientas como `@n8n/n8n-nodes-langchain.toolCode`. **Tres de las cuatro no podían funcionar**, porque el sandbox del Code *Tool* no es el del Code *node*:

| Lo que usaba el original | En `toolCode` |
|---|---|
| `$input.first().json.query` | ❌ no existe — el input llega en la variable global `query` |
| `require('child_process')`, `require('fs')` | ❌ el sandbox del tool es solo cómputo puro |
| `this.helpers.httpRequest` | ❌ no está expuesto |
| `return "texto"` | ✅ correcto (esto sí estaba bien) |

El Code Tool sirve para cálculo determinístico (matemática, parseo, formateo). Para I/O real — shell, filesystem, HTTP con credenciales — la herramienta correcta es **`toolWorkflow`** (Call Sub-workflow Tool): su sub-workflow corre con el sandbox completo del Code node y acepta credenciales.

Bonus: los parámetros pasan a ser **tipados vía `$fromAI`** en vez de un string con `|` que hay que parsear a mano. `gestionar_archivos` ya no se rompe cuando el contenido del archivo tiene un `|`.

---

## Orden de importación (importa!)

1. **Primero los 4 sub-workflows** — `Tool - *.json`
2. **Después** `0_rodribot_v3_MAIN.json`
3. En el principal, abrí cada uno de los 4 nodos Tool y **seleccioná el sub-workflow** en el desplegable (aparecen como `SELECCIONAR: Tool - ...`). Los dejé vacíos a propósito: meter un ID inventado deja el selector roto en la UI.

## Credenciales

| Nodo | Credencial | Nota |
|---|---|---|
| Telegram (x4) | `telegramApi` | mantuve tu ID `MVUHttxYV5tHllY7` |
| Gemini 2.5 Pro | `googlePalmApi` | **hay que seleccionarla a mano** |
| `Gemini Search` (en buscar_internet) | Header Auth | crear una: nombre `x-goog-api-key`, valor = tu API key |

El original tenía `"id": "gemini-api-key"` como credencial — un ID inventado deja el selector **permanentemente deshabilitado** en la UI de n8n. Lo saqué; ahora te muestra un desplegable normal.

## Requisitos del servidor (si no, `ejecutar_codigo` y `ejecutar_comando` fallan)

```bash
# En el entorno de n8n:
NODE_FUNCTION_ALLOW_BUILTIN=child_process,fs,path,os
```

Sin esa variable, `require('child_process')` tira error **también** dentro del Code node. Si n8n corre en Docker, además necesita el socket montado (`-v /var/run/docker.sock:/var/run/docker.sock`) y que el usuario de n8n esté en el grupo `docker`.

Para TypeScript: la imagen `autonomous-dev-sandbox:latest` tiene que traer `tsx` preinstalado — uso `npx --no-install` porque el contenedor corre con `--network none` y no puede descargar nada.

---

## Bugs corregidos (más allá de las herramientas)

**1. El error handler nunca se disparaba.** Las conexiones ya iban de `RodriBot AI Agent` `main[1]` → `Notificar Error`, pero al nodo le faltaba `onError: "continueErrorOutput"`. Sin eso ese output *no existe* y el workflow simplemente se moría en rojo. Es el fallo silencioso más común en n8n: son dos pasos, no uno.

**2. Mensajes de más de 4096 caracteres se perdían.** El system prompt le pedía al modelo "máximo 4000 caracteres" — pero eso es una sugerencia, no un límite. Cuando se pasaba, Telegram devolvía 400 y el mensaje desaparecía sin rastro. Agregué `Preparar Respuesta`, que trocea por líneas (sin partir bloques de código) y cierra los ``` que queden abiertos.

**3. `parse_mode: Markdown` rompe seguido.** Un `*` o `_` desbalanceado en la salida del LLM = error 400 = mensaje perdido. Ahora el nodo de envío tiene error output cableado a `Reenviar sin Markdown`, que manda el mismo texto en plano. Preferís formato feo antes que silencio.

**4. Mensajes sin texto rompían el agente.** Una foto o un audio dejaba `chatInput` vacío → el LLM error. Ahora `Preparar Contexto` detecta el tipo y manda una nota legible.

**5. Path traversal con bypass.** `fullPath.startsWith(basePath)` deja pasar `/home/rodri/automatations-evil` — mismo prefijo, otro directorio. Corregido exigiendo el separador. Verificado contra `../../etc/passwd`, `/etc/shadow` y el caso hermano.

**6. Blocklist evadible.** `command.includes('rm -rf /')` no atrapaba `rm  -fr /` ni `rm -rf --no-preserve-root /`. Pasé a regex y agregué `sudo`, `shutdown/reboot`, `chown /`, `curl | bash`, borrado de historial. Probado: bloquea los 11 casos catastróficos y deja pasar `git status`, `npm install`, `rm -rf ./node_modules`.

**7. Inyección de shell en el sandbox.** El `docker run ... bash -c "${runCmd}"` se armaba como string. Pasé a `spawnSync` con array de argumentos: sin shell, sin comillas que escapar. Aproveché para endurecer el contenedor (`--read-only`, `--cap-drop ALL`, `--security-opt no-new-privileges`, tmpfs) y matar el contenedor huérfano cuando hay timeout — antes quedaba comiendo CPU.

**8. IDs de nodo no-UUID.** `"id": "telegram-trigger"` etc. El frontend de n8n usa esos IDs para el binding de formularios y la inicialización del componente de credenciales; strings legibles causan fallas raras de UI. Todos regenerados como UUID v4.

**9. Condición IF sin `id` ni `typeValidation`.** Comparaba número contra número sin validación declarada. Ahora compara strings con `typeValidation: loose` y cubre también `edited_message`.

**10. `models/gemini-2.5-pro-preview-05-06`** → `models/gemini-2.5-pro`. Los alias `-preview-` se apagan cuando el modelo pasa a GA.

---

## Un cambio que hice a propósito, decidilo vos

El system prompt original decía: *"Si el usuario pide algo peligroso, advierte pero obedece si insiste"*. Con acceso a shell en tu servidor, esa línea convierte la insistencia en un bypass de todas las demás reglas — y el LLM la va a usar así. La cambié por: avisar, pedir confirmación explícita, y **no ejecutar destructivo en el mismo turno en que lo propone**. Seguís pudiendo hacer lo que quieras en tu máquina; solo agrega un paso deliberado.

También agregué: no imprimir secretos, y no buscar rodeos cuando una herramienta devuelve un bloqueo (si no, el agente reformula el comando para esquivar la blocklist — lo hacen).

Y sobre eso: **una blocklist no es una frontera de seguridad**. Es un cinturón contra accidentes del propio agente. La frontera real es que n8n corra como usuario sin privilegios y sin `sudo NOPASSWD`. Vale la pena revisarlo antes de activarlo.

---

## Mejoras opcionales

- **Chat action "typing"** — un nodo Telegram con `sendChatAction` antes del agente. Con comandos de 30s, el bot parece colgado.
- **`answerCallbackQuery`** — los botones inline quedan girando hasta que respondas el callback.
- **Workflow de error global** — en *Settings → Error Workflow* del principal, para lo que se escape del `main[1]` del agente (timeouts, caídas entre nodos).
- **Memoria persistente** — `memoryBufferWindow` se borra al reiniciar n8n. Postgres Chat Memory sobrevive.
