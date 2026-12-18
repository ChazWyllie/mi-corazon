// Memories: one entry per photo, shown in order in the recuerdos scene.
// `photo` is the original file name inside photos/ at the repo root; the
// build makes a compressed copy of it (see scripts/optimize-photos.mjs).
// `dateISO` is optional and drives the "hace X dias" caption.

export const MEMORIES = [
  {
    photo: '01-lanterns.jpeg',
    title: 'La primera vez',
    text: 'que te vi sonreír, supe que mi vida no volvería a ser la misma. Bajo la luna, con linternas en el agua, te pregunté si querías ser mía.',
    tag: 'nuestro comienzo · 10·4·25',
    dateISO: '2025-10-04',
  },
  {
    photo: 'movies-bench.jpeg',
    title: 'Después del cine',
    text: 'sentados en esa banca, compartiendo helado, las luces del cine encendidas detrás de nosotros. Los momentos más simples se sienten como una película contigo.',
    tag: 'noches sencillas',
  },
  {
    photo: '02-nye-2026.jpeg',
    title: 'Año nuevo',
    text: 'el primer beso del 2026 fue tuyo, y todos los demás también lo serán. Contigo, cada año se siente como un nuevo comienzo.',
    tag: 'noche vieja · 2026',
    dateISO: '2025-12-31',
  },
  {
    photo: '03-trees.jpeg',
    title: 'Mirando al cielo',
    text: 'entre los árboles altos, miro hacia arriba y pienso en ti. El mismo cielo, los mismos pinos, el mismo amor.',
    tag: 'momentos quietos',
  },
  {
    photo: '04-pickleball.jpeg',
    title: 'Flores y pickleball',
    text: 'flores en la cancha, tú jugando bajo el cielo azul. Las cosas pequeñas, mi amor, son las que más me llenan el corazón.',
    tag: 'lo que amo de ti',
  },
  {
    photo: '05-mountain.jpeg',
    title: 'En la cima',
    text: 'subir contigo y descansar en mis brazos al llegar arriba. No hay vista más hermosa que tú a mi lado.',
    tag: 'aventuras juntos',
  },
  {
    photo: '06-night-kiss.jpeg',
    title: 'Bajo las palmeras',
    text: 'te abrazo en medio de la calle, las palmeras nos cuidan, las luces nos bendicen. Quiero mil noches más así contigo.',
    tag: 'noches contigo',
  },
  {
    photo: 'christmas-tree.jpeg',
    title: 'Nuestra primera navidad',
    text: 'suéteres verdes, luces del árbol, un beso en la sien. Tú haces que cada fiesta se sienta como un hogar.',
    tag: 'navidad · 2025',
  },
  {
    photo: 'yoga-mirror.jpeg',
    title: 'Pilates juntos',
    text: 'tú haciéndome reír en medio del estudio, yo solo queriendo abrazarte. Hasta el ejercicio se siente bonito a tu lado.',
    tag: 'rutinas contigo',
  },
  {
    photo: 'lilies.jpeg',
    title: 'Flores para ti',
    text: 'lirios rosados y rosas blancas, porque mereces todas las flores del mundo. Y aún así, ninguna es tan hermosa como tú.',
    tag: 'pequeños detalles',
  },
];
