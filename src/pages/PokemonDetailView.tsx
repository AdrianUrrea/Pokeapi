import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPokemonDetails } from '../services/PokemonService';
import type { PokemonDetail } from '../types/Pokemon';

export const PokemonDetailView = () => {
  const { name } = useParams();
  const navigate = useNavigate();
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);

  useEffect(() => {
    if (name) {
      const url = `https://pokeapi.co/api/v2/pokemon/${name}`;
      getPokemonDetails(url).then(setPokemon);
    }
  }, [name]);

  if (!pokemon) return <p>Cargando detalles...</p>;

  return (
    <div className="container">
      <button className="back-button" onClick={() => navigate(-1)}>← VOLVER</button>

      <div className="detail-view">
        <div className="detail-header">
          <img src={pokemon.sprites.other?.['official-artwork'].front_default} alt={pokemon.name} />
          <h1>{pokemon.name.toUpperCase()}</h1>
        </div>

        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Peso</span>
            <span className="info-value">{pokemon.weight / 10} kg</span>
          </div>
          <div className="info-item">
            <span className="info-label">Altura</span>
            <span className="info-value">{pokemon.height / 10} m</span>
          </div>
        </div>

        <div className="detail-sections">
          <div className="detail-section">
            <h3>Habilidades</h3>
            <div className="ability-list">
              {pokemon.abilities.map(a => (
                <span key={a.ability?.name} className="ability-tag">
                  {a.ability?.name.replace('-', ' ')}
                </span>
              ))}
            </div>
          </div>

          <div className="detail-section">
            <h3>Estadísticas</h3>
            {pokemon.stats.map(s => (
              <div key={s.stat.name} className="stat-row">
                <span className="stat-name">{s.stat.name.replace('special-', 'sp. ')}</span>
                <div className="stat-bar-container">
                  <div
                    className="stat-bar-fill"
                    style={{ width: `${Math.min((s.base_stat / 255) * 100, 100)}%` }}
                  ></div>
                </div>
                <span className="stat-num">{s.base_stat}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};