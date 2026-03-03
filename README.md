# Link Rotator (Stateless & Persistente) 🚀

Este es un rotador de enlaces diseñado para ejecutarse en la infraestructura de **Netlify Edge Functions**. Permite redirigir a los usuarios a diferentes enlaces (N enlaces) basándose en una estrategia configurable, manteniendo la persistencia del enlace asignado a cada usuario.

## Características Principales ✨

-   **Redireccionamiento Dinámico**: Rotación entre múltiples enlaces configurables en variables de entorno.
-   **Estrategias de Rotación**: Soporta rotación **aleatoria** (`random`) y una simulación de **round-robin** mediante timestamps.
-   **Persistencia (Stickiness)**: Utiliza cookies para asegurar que si un usuario es redirigido al enlace X la primera vez, las sucesivas veces siempre vea el mismo enlace.
-   **Logging**: Registra cada acceso en un formato compatible con CSV directamente en los logs de Netlify.
-   **Arquitectura Ultra-Simple**: Implementado en un solo archivo de lógica (`rotate.js`) utilizando Edge Functions para máximo rendimiento y mínima latencia.

## Configuración (Variables de Entorno) 🛠️

Para que el rotador funcione, debes configurar las siguientes variables de entorno en el panel de Netlify:

| Variable | Descripción | Ejemplo |
| :--- | :--- | :--- |
| `LINK_LIST` | Lista de enlaces separados por comas. | `https://google.com,https://github.com` |
| `ROTATION_STRATEGY` | Estrategia de selección (`random` o `round_robin`). | `round_robin` |
| `USER_COOKIE_NAME` | Nombre de la cookie para persistencia. | `assigned_link` |
| `COOKIE_MAX_AGE` | Tiempo de vida de la cookie en segundos (defecto: 30 días). | `2592000` |

> [!IMPORTANT]
> **Nota sobre Round Robin**: Dado que las Edge Functions son "stateless" (sin estado), la estrategia `round_robin` utiliza un algoritmo basado en el tiempo actual para seleccionar el enlace de forma secuencial aproximada. Para un Round Robin exacto se requeriría una base de datos externa como Redis.

## Despliegue en Netlify ☁️

1.  Sube este repositorio a GitHub/GitLab/Bitbucket.
2.  Conecta el repositorio a un nuevo sitio en **Netlify**.
3.  Ve a `Site settings` > `Environment variables` y agrega las variables mencionadas arriba.
4.  ¡Listo! Cualquier usuario que ingrese a la URL de tu sitio será redirigido automáticamente.

## Visualización de Logs (CSV) 📊

Dado que Netlify Edge Functions no tiene un sistema de archivos persistente, los logs de acceso se emiten a la consola en formato CSV. Puedes acceder a ellos de dos maneras:

### 1. Desde el Panel de Netlify (Tiempo Real)
1. Inicia sesión en [Netlify](https://app.netlify.com/).
2. Selecciona tu sitio y ve a la pestaña **Logs**.
3. En el menú lateral, selecciona **Edge Functions**.
4. Verás las entradas etiquetadas como `ACCESS_LOG:`. Estas líneas contienen los datos en formato CSV.

### 2. Exportar a un archivo local (CLI)
Si tienes el [Netlify CLI](https://docs.netlify.com/cli/get-started/) instalado, puedes guardar los logs directamente en un archivo `.csv` en tu computadora:

```bash
# Reemplaza 'nombre-de-tu-sitio' por el nombre real en Netlify
netlify logs:functions --edge -s nombre-de-tu-sitio > accesos.csv
```

### Formato de los datos
El formato registrado es el siguiente:
`"TIMESTAMP","IP","TARGET_LINK","USER_TYPE (NEW/PERSISTED)","USER_AGENT"`

## Desarrollo Local 💻

Puedes probar el rotador localmente usando el [Netlify CLI](https://docs.netlify.com/cli/get-started/):

```bash
npm install -g netlify-cli
netlify dev
```

Esto levantará un servidor local que respeta el archivo `netlify.toml` y emula el comportamiento de las Edge Functions.

