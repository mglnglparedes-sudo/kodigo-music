
const API_URL = "https://jsonplaceholder.typicode.com/posts";

// GET: obtener canciones
export const obtenerCanciones = async () => {
  const respuesta = await fetch(`${API_URL}?_limit=5`);

  if (!respuesta.ok) {
    throw new Error("Error al obtener las canciones");
  }

  const datos = await respuesta.json();

  return datos.map((item) => ({
  id: item.id,
  apiId: item.id,
  titulo: item.title,
  artista: item.body
}));
};

// POST: agregar una canción
export const crearCancion = async (cancion) => {
  const respuesta = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      title: cancion.titulo,
      body: cancion.artista,
      userId: 1
    })
  });

  if (!respuesta.ok) {
    throw new Error("Error al crear la canción");
  }

  return await respuesta.json();
};

// PUT: actualizar una canción
// PUT: actualizar una canción
export const actualizarCancion = async (id, cancion) => {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      id,
      title: cancion.titulo,
      body: cancion.artista,
      userId: 1
    })
  });

  if (!respuesta.ok) {
    throw new Error("Error al actualizar la canción");
  }

  return await respuesta.json();
};

// DELETE: eliminar una canción
export const eliminarCancionAPI = async (id) => {
  const respuesta = await fetch(`${API_URL}/${id}`, {
    method: "DELETE"
  });

  if (!respuesta.ok) {
    throw new Error("Error al eliminar la canción");
  }

  return true;
};
