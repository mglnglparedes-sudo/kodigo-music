
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const cancionesIniciales = [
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

function Home() {
  const [canciones, setCanciones] = useState(() => {
    const guardadas = localStorage.getItem("misCanciones");

    return guardadas ? JSON.parse(guardadas) : cancionesIniciales;
  });

  const [portadas, setPortadas] = useState({});

  const playlists = [
    { nombre: "Mis favoritas", icono: "♥", color: "linear-gradient(135deg, #512da8, #a855f7)" },
    { nombre: "Rock alternativo", icono: "♫", color: "linear-gradient(135deg, #172554, #2563eb)" },
    { nombre: "Indie vibes", icono: "♪", color: "linear-gradient(135deg, #14532d, #16a34a)" },
    { nombre: "Para relajarse", icono: "☾", color: "linear-gradient(135deg, #7c2d12, #ea580c)" }
  ];

  useEffect(() => {
    const guardadas = localStorage.getItem("misCanciones");

    if (guardadas) {
      setCanciones(JSON.parse(guardadas));
    }
  }, []);

  useEffect(() => {
    const buscarPortadas = async () => {
      const resultados = await Promise.all(
        canciones.map(async (cancion) => {
          try {
            const termino = encodeURIComponent(
              `${cancion.titulo} ${cancion.artista}`
            );

            const respuesta = await fetch(
              `https://itunes.apple.com/search?term=${termino}&entity=song&limit=1`
            );

            if (!respuesta.ok) return null;

            const datos = await respuesta.json();
            const encontrada = datos.results[0];

            if (!encontrada) return null;

            return {
              id: cancion.id,
              portada: encontrada.artworkUrl100?.replace(
                "100x100",
                "500x500"
              )
            };
          } catch {
            return null;
          }
        })
      );

      const nuevasPortadas = {};

      resultados.forEach((resultado) => {
        if (resultado?.portada) {
          nuevasPortadas[resultado.id] = resultado.portada;
        }
      });

      setPortadas(nuevasPortadas);
    };

    if (canciones.length > 0) {
      buscarPortadas();
    }
  }, [canciones]);

  return (
    <main className="home-page">

      <section className="home-welcome">
        <p className="home-eyebrow">TU ESPACIO MUSICAL</p>

        <h1>
          Tu música, <span>tu mundo.</span>
        </h1>

        <p>
          Descubre, organiza y disfruta tus canciones favoritas.
          Toda tu música en un solo lugar.
        </p>

        <Link to="/biblioteca" className="home-button">
          Explorar mi biblioteca
        </Link>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <h2>Acceso rápido</h2>
          <Link to="/biblioteca">Ver biblioteca</Link>
        </div>

        <div className="quick-grid">
          {playlists.map((playlist) => (
            <Link
              to="/biblioteca"
              className="quick-card"
              key={playlist.nombre}
            >
              <div
                className="quick-cover"
                style={{ background: playlist.color }}
              >
                {playlist.icono}
              </div>

              <span>{playlist.nombre}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="section-heading">
          <h2>Tu colección musical</h2>
          <Link to="/biblioteca">Ver todas</Link>
        </div>

        {canciones.length > 0 ? (
          <div className="home-songs">
            {canciones.slice(0, 6).map((cancion) => (
              <Link
                to={`/biblioteca?reproducir=${encodeURIComponent(cancion.id)}`}
                className="home-song-card"
                key={cancion.id}
              >
                {portadas[cancion.id] ? (
                  <img
                    src={portadas[cancion.id]}
                    alt={`Álbum de ${cancion.titulo}`}
                    className="home-song-cover"
                  />
                ) : (
                  <div className="home-song-cover home-cover-fallback">
                    ♫
                  </div>
                )}

                <h3>{cancion.titulo}</h3>
                <p>{cancion.artista}</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="home-empty">
            Tu colección está esperando nuevas canciones.
          </p>
        )}
      </section>

    </main>
  );
}

export default Home;
