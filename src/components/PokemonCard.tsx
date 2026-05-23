import { useEffect, useState } from 'react';
import type { PokemonDetail } from '../types/Pokemon';
import { getPokemonDetails } from '../services/PokemonService';
import { Link } from 'react-router-dom';

interface Props {
  url: string;
}

export const PokemonCard = ({ url }: Props) => {
  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);

  useEffect(() => {
    getPokemonDetails(url)
      .then(setPokemon)
      .catch(err => console.error("Error", err));
  }, [url]);

  if (!pokemon) return <div className="pokemon-row-loading">Cargando Pokémon</div>;

  const totalStats = pokemon.stats.reduce((acc, s) => acc + s.base_stat, 0);

  return (
    <Link to={`/pokemon/${pokemon.name}`} className="pokemon-card-link">
      <div className="pokemon-card">
        <img src={pokemon.sprites.front_default} alt={pokemon.name} />
        <span className="id-text">#{pokemon.id.toString().padStart(3, '0')}</span>
        <h3 className="pokemon-name">{pokemon.name.toUpperCase()}</h3>
        
        <div className="types-col">
          {pokemon.types.map(t => (
            <span key={t.type.name} className={`type-badge type-${t.type.name}`}>
              {t.type.name}
            </span>
          ))}
        </div>

        <div className="abilities-col">
          {pokemon.abilities.map(a => (
            <span key={a.ability?.name} className="ability-name">
              {a.ability?.name.replace('-', ' ')}
            </span>
          ))}
        </div>

        <div className="stats-grid">
          {pokemon.stats.map(s => (
            <div key={s.stat.name} className="stat-item">
              <span className="stat-value">{s.base_stat}</span>
            </div>
          ))}
          <div className="stat-item total-stat">
            <strong>{totalStats}</strong>
          </div>
        </div>
      </div>
    </Link>
  );
};