
import { useRef, useState, useEffect } from "react";

// Control global para permitir una sola canción reproduciéndose
let audioActivo = null;

function SongCard({ cancion, onEliminar, onEditar, autoPlay = false }) {
  const audioRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState("");
  const [portada, setPortada] = useState("");
  const [reproduciendo, setReproduciendo] = useState(false);
  const [repetir, setRepetir] = useState(false);
  const [volumen, setVolumen] = useState(1);
  const [cargandoPreview, setCargandoPreview] = useState(false);
  const [errorPreview, setErrorPreview] = useState("");
  const [tiempoActual, setTiempoActual] = useState(0);
  const [duracion, setDuracion] = useState(0);

  const formatearTiempo = (tiempo) => {
    if (!Number.isFinite(tiempo)) return "0:00";

    const minutos = Math.floor(tiempo / 60);
    const segundos = Math.floor(tiempo % 60);

    return `${minutos}:${segundos.toString().padStart(2, "0")}`;
  };

  // Buscar portada y preview
  useEffect(() => {
    let cancelado = false;

    const cargarCancion = async () => {
      try {
        const termino = encodeURIComponent(
          `${cancion.titulo} ${cancion.artista}`
        );

        const respuesta = await fetch(
          `https://itunes.apple.com/search?term=${termino}&entity=song&limit=1`
        );

        if (!respuesta.ok) {
          throw new Error("Error al buscar la canción");
        }

        const datos = await respuesta.json();
        const encontrada = datos.results[0];

        if (!encontrada) {
          if (!cancelado) {
            setErrorPreview("Canción no encontrada.");
          }
          return;
        }

        if (cancelado) return;

        const nuevaPortada =
          encontrada.artworkUrl100?.replace("100x100", "500x500") || "";

        setPortada(nuevaPortada);
        setPreviewUrl(encontrada.previewUrl || "");

        // Reproducir automáticamente si viene desde Inicio
        if (autoPlay && encontrada.previewUrl) {
          const audio = audioRef.current;

          if (!audio || cancelado) return;

          audio.src = encontrada.previewUrl;
          audio.loop = repetir;
          audio.volume = volumen;
          audio.load();

          try {
            await audio.play();
          } catch {
            if (!cancelado) {
              setErrorPreview("Pulsa reproducir para iniciar la música.");
            }
          }
        }
      } catch {
        if (!cancelado) {
          setErrorPreview("No se pudo cargar la canción.");
        }
      }
    };

    cargarCancion();

    return () => {
      cancelado = true;
    };
  }, [cancion.titulo, cancion.artista, autoPlay]);

  // Limpiar el reproductor al desmontar la tarjeta
  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      // Comprobar que el audio todavía existe antes de pausarlo
      if (audio && audioActivo === audio) {
        audio.pause();
        audioActivo = null;
      }
    };
  }, []);

  // Reproducir o pausar
  const reproducirPausar = async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (!previewUrl) {
      setErrorPreview("Preview no disponible.");
      return;
    }

    if (audio.paused) {
      try {
        audio.src = previewUrl;
        audio.loop = repetir;
        audio.volume = volumen;

        await audio.play();
        setErrorPreview("");
      } catch {
        setErrorPreview("No se pudo iniciar la reproducción.");
      }
    } else {
      audio.pause();
    }
  };

  // Repetición
  const cambiarRepeticion = () => {
    const nuevoEstado = !repetir;
    setRepetir(nuevoEstado);

    if (audioRef.current) {
      audioRef.current.loop = nuevoEstado;
    }
  };

  // Volumen
  const cambiarVolumen = (e) => {
    const nuevoVolumen = Number(e.target.value);
    setVolumen(nuevoVolumen);

    if (audioRef.current) {
      audioRef.current.volume = nuevoVolumen;
    }
  };

  // Progreso
  const cambiarTiempo = (e) => {
    const nuevoTiempo = Number(e.target.value);

    if (!audioRef.current) return;

    audioRef.current.currentTime = nuevoTiempo;
    setTiempoActual(nuevoTiempo);
  };

  return (
    <div className="song-card">
      <div className="song-info">
        {portada ? (
          <img
            src={portada}
            alt={`Portada de ${cancion.titulo}`}
            className="song-cover"
          />
        ) : (
          <div className="song-cover" aria-hidden="true" />
        )}

        <div className="song-details">
          <h3>{cancion.titulo}</h3>
          <p>{cancion.artista}</p>

          <audio
            ref={audioRef}
            preload="none"
            onPlay={() => {
              const audio = audioRef.current;

              if (!audio) return;

              // Pausar la canción anterior
              if (audioActivo && audioActivo !== audio) {
                audioActivo.pause();
              }

              audioActivo = audio;
              setReproduciendo(true);
            }}
            onPause={() => {
              if (audioActivo === audioRef.current) {
                audioActivo = null;
              }

              setReproduciendo(false);
            }}
            onTimeUpdate={() => {
              if (audioRef.current) {
                setTiempoActual(audioRef.current.currentTime);
              }
            }}
            onLoadedMetadata={() => {
              if (audioRef.current) {
                setDuracion(audioRef.current.duration);
              }
            }}
            onEnded={() => {
              setReproduciendo(false);
            }}
          />

          <div className="music-player">
            <div className="player-main">
              <button
                type="button"
                className="player-button"
                onClick={reproducirPausar}
                disabled={cargandoPreview}
                aria-label={reproduciendo ? "Pausar" : "Reproducir"}
              >
                {cargandoPreview ? (
                  "…"
                ) : reproduciendo ? (
                  <span className="pause-icon">
                    <span></span>
                    <span></span>
                  </span>
                ) : (
                  "▶"
                )}
              </button>

              <div className="player-progress">
                <span>{formatearTiempo(tiempoActual)}</span>

                <input
                  type="range"
                  min="0"
                  max={duracion || 0}
                  value={Math.min(tiempoActual, duracion || 0)}
                  onChange={cambiarTiempo}
                  disabled={!previewUrl || !duracion}
                  aria-label="Progreso de la canción"
                />

                <span>{formatearTiempo(duracion)}</span>
              </div>

              <button
                type="button"
                className={`repeat-button ${repetir ? "active" : ""}`}
                onClick={cambiarRepeticion}
                title={repetir ? "Desactivar repetición" : "Repetir canción"}
                aria-label="Repetir canción"
              >
                ↻
              </button>
            </div>

            <div className="volume-control">
              <span>⌁</span>

              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volumen}
                onChange={cambiarVolumen}
                aria-label="Control de volumen"
              />
            </div>
          </div>

          {errorPreview && (
            <p className="player-error">{errorPreview}</p>
          )}
        </div>
      </div>

      <div className="song-actions">
        <button type="button" onClick={() => onEditar(cancion)}>
          Editar
        </button>

        <button type="button" onClick={() => onEliminar(cancion.id)}>
          Eliminar
        </button>
      </div>
    </div>
  );
}

export default SongCard;
