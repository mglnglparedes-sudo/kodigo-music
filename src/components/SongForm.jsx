
function SongForm({
  nuevoTitulo,
  setNuevoTitulo,
  nuevoArtista,
  setNuevoArtista,
  onAgregar
}) {
  return (
    <form onSubmit={onAgregar}>
      <input
        type="text"
        placeholder="Nombre de la canción"
        value={nuevoTitulo}
        onChange={(e) => setNuevoTitulo(e.target.value)}
        required
      />

      <input
        type="text"
        placeholder="Nombre del artista"
        value={nuevoArtista}
        onChange={(e) => setNuevoArtista(e.target.value)}
        required
      />

      <button type="submit">Agregar canción</button>
    </form>
  );
}

export default SongForm;
