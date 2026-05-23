import type { Pokemon, PokemonDetail, PokemonListResponse } from '../types/Pokemon';

const BASE_URL = 'https://pokeapi.co/api/v2';

export const getPokemonList = async (limit: number = 1025): Promise<Pokemon[]> => {
  const response = await fetch(`${BASE_URL}/pokemon?limit=${limit}`);
  if (!response.ok) throw new Error('Failed to fetch pokemon list');
  
  const data: PokemonListResponse = await response.json();
  return data.results;
};

export const getPokemonDetails = async (url: string): Promise<PokemonDetail> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch pokemon details');
  return await response.json();
};