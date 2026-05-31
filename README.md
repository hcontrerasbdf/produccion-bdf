# Producción Gelatina y Colágeno

Aplicación web para registrar y visualizar producción industrial por turno.

## Incluye

- Registro de producción por fecha, turno, producto y línea.
- Productos: Gelatina y Colágeno.
- Kg producidos.
- Kg de reproceso, sumados automáticamente a la producción total.
- Registro separado del reproceso total.
- Objetivo de kg por turno.
- Eficiencia: kg totales / objetivo.
- Velocidad de producción: kg totales / duración del turno en horas.
- Gráficos de línea:
  - Línea negra: producción real / total.
  - Línea verde: objetivo.
- Historial de registros.

## Cómo ejecutarlo en tu ordenador

1. Instala Node.js desde https://nodejs.org
2. Abre una terminal en esta carpeta.
3. Ejecuta:

```bash
npm install
npm run dev
```

4. Abre la dirección que aparezca en pantalla, normalmente:

```bash
http://localhost:5173
```

## Cómo publicarlo gratis en Vercel

1. Crea una cuenta en GitHub.
2. Sube esta carpeta como repositorio.
3. Crea una cuenta en Vercel.
4. Conecta Vercel con GitHub.
5. Importa el repositorio.
6. Pulsa Deploy.

Vercel generará una URL pública gratis.

## Próximo paso recomendado

Añadir base de datos con Supabase para guardar registros reales y usuarios por rol: operario, supervisor y administrador.
