# Panel del Destino Turístico Inteligente · Marbella

Cuadro de mando web con el histórico de indicadores de las delegaciones del Ayuntamiento de Marbella, presentado con estética de *smart city* para el Ente Gestor del DTI.

**En vivo:** https://ammaconsulting.github.io/dashboard-dti-marbella/

## Áreas incluidas

Resumen ejecutivo, Turismo, Movilidad, Seguridad Ciudadana, Medio Ambiente, Limpieza y Residuos, Deportes, Empleo, Cultura y Patrimonio, más la cobertura del resto de delegaciones (26 áreas · 109 indicadores con datos).

## Datos

Series históricas reales extraídas de los Excel del cuadro de indicadores DTI. Fuentes: INE (EOH), SEPE/IECA, Ministerio del Interior, Junta de Andalucía, Red Hidrosur y las delegaciones municipales.

Para actualizar los datos: regenerar `data.js` con nuevas series y volver a subir. La estructura es un único objeto `window.DTI_DATA`.

## Estructura

- `index.html` — maquetación y estilos
- `app.js` — navegación, KPIs y gráficas (Chart.js)
- `data.js` — datos (`window.DTI_DATA`)
- `chart.min.js` — Chart.js 4.4 (local, sin CDN)

Sin dependencias externas ni servidor: funciona como sitio estático.
