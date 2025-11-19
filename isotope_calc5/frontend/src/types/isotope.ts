export interface Isotope {
  id: number;
  name: string;
  description: string;
  half_life: number;
  atomic_mass: number;
  decay_type: string;
  application: string;
  image_url: string | null;
  is_active: boolean;
}

export interface IsotopeFilters {
  name?: string;
  min_half_life?: number;
  max_half_life?: number;
  decay_type?: string;
}