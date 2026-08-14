# Sistema de Automatización Autónoma de Coding: Idea y Arquitectura

## 1. Visión General
El objetivo de este proyecto es construir un flujo de desarrollo autónomo y asistido que permita transformar requerimientos, tareas e ideas en código ejecutable, probado y versionado sin necesidad de codificación manual continua. 

El sistema utiliza **n8n** como orquestador de eventos, **Gemini API** como motor de razonamiento y generación de código, y un entorno de ejecución local / agente en una pantalla dedicada para supervisar la ejecución en tiempo real.

---

## 2. Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                    Entrada / Disparador                     │
│    (Prompt, Tarjeta de Tarea, Issue de GitHub, Webhook)     │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                     Orquestador (n8n)                       │
│  - Captura del contexto del proyecto                        │
│  - Estructuración de prompts y control de estado            │
│  - Gestión de reintentos y notificaciones                   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Cerebro Razonador (Gemini)                │
│  - Fase 1 (Planner): Plan de acción, arquitectura y tareas  │
│  - Fase 2 (Coder): Generación modular de archivos / parches │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                Entorno de Ejecución Aislado                 │
│  - Creación de rama de Git (`feature/auto-...`)             │
│  - Aplicación de cambios y formateo                         │
│  - Ejecución de pruebas unitarias y linters                 │
└──────────────────────────────┬──────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼                                     ▼
   [Pruebas Exitosas]                    [Pruebas Fallidas]
            │                                     │
            ▼                                     ▼
┌──────────────────────┐              ┌──────────────────────┐
│  Apertura de PR /    │              │  Reintento de Gemini │
│  Merge Automatizado  │              │  (Máximo N intentos) │
└──────────────────────┘              └──────────────────────┘
```

---

## 3. Secuencia de Operación Paso a Paso

1. **Definición de Tarea:**
   - Se ingresa una solicitud concisa en el panel de control o mediante webhook (ejemplo: *"Crear endpoint `/api/v1/auth/login` con validación JWT y pruebas unitarias"*).
2. **Extracción y Enriquecimiento de Contexto:**
   - n8n lee la estructura del repositorio y los archivos relevantes necesarios para la tarea.
3. **Fase de Planificación (Planner):**
   - Gemini analiza el contexto y devuelve un plan de acción estructurado en formato JSON, detallando archivos a crear, modificar o eliminar.
4. **Fase de Generación de Código (Coder):**
   - Gemini genera el contenido exacto de los archivos siguiendo los lineamientos de arquitectura y estilo del proyecto.
5. **Ejecución y Verificación:**
   - El entorno local o sandbox aplica los cambios en una rama aislada de Git y corre la suite de pruebas automatizadas.
6. **Autocorrección (Loop de Feedback):**
   - Si se detecta un error de sintaxis o falla una prueba, la salida del error se envía de vuelta a Gemini para que ajuste el código (con un límite estricto de reintentos).
7. **Consolidación:**
   - Una vez superadas las pruebas, se genera el Pull Request o se realiza la integración en la rama principal.
