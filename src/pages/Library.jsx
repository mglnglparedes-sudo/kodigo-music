
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import SongCard from "../components/Song-Card";
import SongForm from "../components/SongForm";

import {
  obtenerCanciones,
  crearCancion,
  actualizarCancion,
  eliminarCancionAPI
} from "../data/api";

function Library() {
  const [parametros] = useSearchParams();
  const cancionSolicitada = parametros.get("reproducir");

  const [canciones, setCanciones] = useState(() => {
    const guardadas = localStorage.getItem("misCanciones");

    if (guardadas) {
      return JSON.parse(guardadas);
    }

    return [
      {
        id: 1,
        titulo: "The Less I Know The Better",
        artista: "Tame Impala"
      },
      {
        id: 2,
        titulo: "Do I Wanna Know?",
        artista: "Arctic Monkeys"
      },
      {
        id: 3,
        titulo: "Electric Feel",
        artista: "MGMT"
      }
    ];
  });

  const [nuevoTitulo, setNuevoTitulo] = useState("");
  const [nuevoArtista, setNuevoArtista] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [cancionEditando, setCancionEditando] = useState(null);
  const [tituloEditado, setTituloEditado] = useState("");
  const [artistaEditado, setArtistaEditado] = useState("");

  // GET: consultar canciones
  useEffect(() => {
    const cargarCanciones = async () => {
      const hayCancionesGuardadas = Boolean(
        localStorage.getItem("misCanciones")
      );

      try {
        const datosAPI = await obtenerCanciones();

        if (!hayCancionesGuardadas) {
          setCanciones(datosAPI);
        }
      } catch (error) {
        setError("No se pudieron cargar las canciones desde la API.");
      } finally {
        setCargando(false);
      }
    };

    cargarCanciones();
  }, []);

  // Guardar canciones localmente
  useEffect(() => {
    localStorage.setItem(
      "misCanciones",
      JSON.stringify(canciones)
    );
  }, [canciones]);

  // POST: agregar canción
  const agregarCancion = async (e) => {
    e.preventDefault();

    if (!nuevoTitulo.trim() || !nuevoArtista.trim()) {
      return;
    }

    const nuevaCancion = {
      titulo: nuevoTitulo.trim(),
      artista: nuevoArtista.trim()
    };

    try {
      const respuesta = await crearCancion(nuevaCancion);

      const cancionGuardada = {
        ...nuevaCancion,
        id: Date.now(),
        apiId: respuesta.id
      };

      setCanciones((previas) => [
        ...previas,
        cancionGuardada
      ]);

      setNuevoTitulo("");
      setNuevoArtista("");
      setError("");
    } catch (error) {
      setError("No se pudo agregar la canción a la API.");
    }
  };

  // DELETE: eliminar canción
  const eliminarCancion = async (id) => {
    const cancion = canciones.find(
      (item) => item.id === id
    );

    if (!cancion) return;

    try {
      if (cancion.apiId) {
        await eliminarCancionAPI(cancion.apiId);
      }

      setCanciones((previas) =>
        previas.filter((item) => item.id !== id)
      );

      setError("");
    } catch (error) {
      setError("No se pudo eliminar la canción.");
    }
  };

  // Preparar edición
  const iniciarEdicion = (cancion) => {
    setCancionEditando(cancion);
    setTituloEditado(cancion.titulo);
    setArtistaEditado(cancion.artista);
  };

  // PUT: guardar edición
  const guardarEdicion = async (e) => {
    e.preventDefault();

    if (!tituloEditado.trim() || !artistaEditado.trim()) {
      return;
    }

    const cancionActualizada = {
      ...cancionEditando,
      titulo: tituloEditado.trim(),
      artista: artistaEditado.trim()
    };

    try {
      if (cancionEditando.apiId) {
        await actualizarCancion(
          cancionEditando.apiId,
          cancionActualizada
        );
      }

      setCanciones((previas) =>
        previas.map((item) =>
          item.id === cancionEditando.id
            ? cancionActualizada
            : item
        )
      );

      setCancionEditando(null);
      setTituloEditado("");
      setArtistaEditado("");
      setError("");
    } catch (error) {
      setError("No se pudo actualizar la canción.");
    }
  };

  // Buscar canciones
  const cancionesFiltradas = canciones.filter((cancion) => {
    return (
      cancion.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      cancion.artista.toLowerCase().includes(busqueda.toLowerCase())
    );
  });

  return (
    <main>
      <h2>Mi Biblioteca</h2>
      <p>Aquí encontrarás todas tus canciones favoritas.</p>

      {cargando && <p>Conectando con la API...</p>}
      {error && <p>{error}</p>}

      <input
        type="text"
        placeholder="Buscar canción o artista..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <SongForm
        nuevoTitulo={nuevoTitulo}
        setNuevoTitulo={setNuevoTitulo}
        nuevoArtista={nuevoArtista}
        setNuevoArtista={setNuevoArtista}
        onAgregar={agregarCancion}
      />

      {cancionEditando && (
        <form onSubmit={guardarEdicion}>
          <h3>Editar canción</h3>

          <input
            type="text"
            placeholder="Nombre de la canción"
            value={tituloEditado}
            onChange={(e) => setTituloEditado(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Nombre del artista"
            value={artistaEditado}
            onChange={(e) => setArtistaEditado(e.target.value)}
            required
          />

          <button type="submit">Guardar cambios</button>

          <button
            type="button"
            onClick={() => setCancionEditando(null)}
          >
            Cancelar
          </button>
        </form>
      )}

      <div>
        {cancionesFiltradas.map((cancion) => (
          <SongCard
            key={cancion.id}
            cancion={cancion}
            onEliminar={eliminarCancion}
            onEditar={iniciarEdicion}
            autoPlay={String(cancion.id) === cancionSolicitada}
          />
        ))}

        {cancionesFiltradas.length === 0 && (
          <p>No se encontraron canciones.</p>
        )}
      </div>
    </main>
  );
}

export default Library;
