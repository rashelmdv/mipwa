import { useEffect, useState } from 'react';
import { listarNotas, agregarNota, borrarNota, editarNota, type Nota } from './db';
import './App.css';

function App() {
  const [notas, setNotas] = useState<Nota[]>([]);
  const [texto, setTexto] = useState('');
  const [online, setOnline] = useState(navigator.onLine);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [idEditando, setIdEditando] = useState<number | null>(null);

  async function cargar() {
    setNotas(await listarNotas());
  }

  useEffect(() => {
    cargar();
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!texto.trim()) return;
    
    if (idEditando !== null) {
      await editarNota(idEditando, texto.trim());
    } else {
      await agregarNota(texto.trim());
    }
    
    setTexto('');
    setMostrarModal(false);
    setIdEditando(null);
    cargar();
  }

  return (
    <main className="contenedor">
      <div className="header">
        <h1 style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
          <img src="/icon3.png" alt="Logo" style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
          MiPWA
        </h1>
        
        <div className={`estado ${online ? 'online' : 'offline'}`}>
          {online ? '🟢 En línea' : '🔴 Sin conexión'}
        </div>
      </div>

      <ul className="lista-notas">
        {notas.map((n) => (
          <li key={n.id} className="nota-item">
            <span>{n.texto}</span>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => {
                  setTexto(n.texto);
                  setIdEditando(n.id!);
                  setMostrarModal(true);
                }} 
                className="btn-editar"
                title="Editar nota"
              >
                ✏️
              </button>

              <button 
                onClick={() => borrarNota(n.id!).then(cargar)} 
                className="btn-borrar"
                title="Eliminar nota"
              >
                🗑️
              </button>
            </div>
          </li>
        ))}
      </ul>
      
      {notas.length === 0 && (
        <p className="vacio">No hay notas aún.</p>
      )}

      <button 
        className="btn-agregar-principal" 
        onClick={() => {
          setTexto('');
          setIdEditando(null);
          setMostrarModal(true);
        }}
      >
        + Nueva Nota
      </button>

      {mostrarModal && (
        <div className="modal-fondo">
          <div className="modal-caja">
            <h2>{idEditando ? 'Editar nota' : 'Escribe tu nota'}</h2>
            <form onSubmit={guardar}>
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="¿Qué tienes en mente hoy?"
                autoFocus
              />
              <div className="modal-botones">
                <button 
                  type="button" 
                  className="btn-cancelar"
                  onClick={() => {
                    setTexto('');
                    setMostrarModal(false);
                    setIdEditando(null);
                  }}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-guardar">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;