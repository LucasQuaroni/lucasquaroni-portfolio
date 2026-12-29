# Portfolio de Lucas Quaroni

Mi experiencia contada como una pista de bolitas en 3D. El scroll suelta la bolita y cada tramo es una parte del recorrido: los servicios por los que pasa una petición en Enerminds, el looping de LumarSoft, la cancha de pádel de e-Predios (mi trabajo final de Ingeniería), los dominós del stack y el birrete.

En español (`/`) y en inglés (`/en`).

## Cómo está hecho

- Next.js y TypeScript, con páginas estáticas.
- Three.js. No hay modelos importados: toda la pista se genera por código.
- `lib/track.ts` arma el recorrido pieza por pieza (rectas, curvas, looping, saltos) y genera la malla del riel.
- `lib/scene.ts` ubica las piezas, las cámaras y lo que la bolita va activando.
- `components/Stage.tsx` conecta la escena con el scroll.
- `lib/content.ts` tiene todos los textos, en los dos idiomas.

Sin WebGL, sin JavaScript o con "reducir movimiento" activado, la página se ve completa como secciones de color.

## Desarrollo

```bash
npm install
npm run dev
```
