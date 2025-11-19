// src/services/api.ts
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

const API_BASE = '/api';

// Константа для изображения по умолчанию
const DEFAULT_ISOTOPE_IMAGE = '/images/default-isotope.jpg';

// Mock данные для изотопов (только для fallback)
const mockIsotopes: Isotope[] = [
  {
    id: 1,
    name: 'Углерод-14',
    description: 'Радиоактивный изотоп углерода с периодом полураспада около 5730 лет. Используется для радиоуглеродного датирования органических материалов.',
    half_life: 5730,
    atomic_mass: 14.003241,
    decay_type: 'β-',
    application: 'Археологическое датирование, геологические исследования',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  },
  {
    id: 2,
    name: 'Кобальт-60',
    description: 'Искусственный радиоактивный изотоп кобальта, источник гамма-излучения.',
    half_life: 5.27,
    atomic_mass: 59.933822,
    decay_type: 'β-',
    application: 'Медицинская стерилизация, лучевая терапия, промышленная дефектоскопия',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  },
  {
    id: 3,
    name: 'Йод-131',
    description: 'Радиоактивный изотоп йода, важный в ядерной медицине.',
    half_life: 8.02,
    atomic_mass: 130.9061246,
    decay_type: 'β-',
    application: 'Диагностика и лечение заболеваний щитовидной железы',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  },
  {
    id: 4,
    name: 'Уран-238',
    description: 'Наиболее распространенный изотоп урана в природе.',
    half_life: 4.468e9,
    atomic_mass: 238.050788,
    decay_type: 'α',
    application: 'Ядерное топливо, производство плутония-239',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  },
  {
    id: 5,
    name: 'Тритий',
    description: 'Радиоактивный изотоп водорода.',
    half_life: 12.32,
    atomic_mass: 3.016049,
    decay_type: 'β-',
    application: 'Термоядерное оружие, подсветка, научные исследования',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  },
  {
    id: 6,
    name: 'Цезий-137',
    description: 'Радиоактивный изотоп цезия, продукт деления ядер.',
    half_life: 30.17,
    atomic_mass: 136.907089,
    decay_type: 'β-',
    application: 'Медицинская радиология, промышленные измерения',
    image_url: DEFAULT_ISOTOPE_IMAGE,
    is_active: true,
  }
];

export const isotopeService = {
  // Получение изотопов с фильтрацией
  async getIsotopes(filters: IsotopeFilters = {}): Promise<Isotope[]> {
    try {
      const queryParams = new URLSearchParams();
      
      // Параметры для Django REST Framework
      if (filters.name) queryParams.append('search', filters.name);
      if (filters.min_half_life) queryParams.append('half_life_min', filters.min_half_life.toString());
      if (filters.max_half_life) queryParams.append('half_life_max', filters.max_half_life.toString());
      if (filters.decay_type) queryParams.append('decay_type', filters.decay_type);

      console.log('Fetching isotopes from:', `${API_BASE}/isotopes/?${queryParams}`);
      
      const response = await fetch(`${API_BASE}/isotopes/?${queryParams}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Обрабатываем пагинацию DRF
      const isotopes = data.results || data;
      
      // Обрабатываем изображения - заменяем URL на проксированные и добавляем fallback
      const isotopesWithProxyImages = isotopes.map((isotope: Isotope) => ({
        ...isotope,
        image_url: this.processImageUrl(isotope.image_url)
      }));
      
      return isotopesWithProxyImages;
      
    } catch (error) {
      console.warn('API недоступен, используем mock данные:', error);
      return this.getMockIsotopesWithFilters(filters);
    }
  },

  // Получение одного изотопа
  async getIsotope(id: number): Promise<Isotope> {
    try {
      console.log('Fetching isotope from:', `${API_BASE}/isotopes/${id}/`);
      
      const response = await fetch(`${API_BASE}/isotopes/${id}/`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const isotope = await response.json();
      
      // Обрабатываем изображение - заменяем URL на проксированный и добавляем fallback
      return {
        ...isotope,
        image_url: this.processImageUrl(isotope.image_url)
      };
      
    } catch (error) {
      console.warn('API недоступен, используем mock данные:', error);
      const mockIsotope = mockIsotopes.find(iso => iso.id === id);
      if (mockIsotope) {
        return {
          ...mockIsotope,
          image_url: this.processImageUrl(mockIsotope.image_url)
        };
      }
      throw new Error('Изотоп не найден');
    }
  },

  // Обработка URL изображений
  processImageUrl(image_url: string | null): string {
    // Если изображение отсутствует или URL пустой, возвращаем картинку по умолчанию
    if (!image_url || image_url.trim() === '') {
      return DEFAULT_ISOTOPE_IMAGE;
    }
    
    // Заменяем URL MinIO на проксированный
    if (image_url.includes('localhost:9000') || image_url.includes('/minio/')) {
      return image_url.replace('http://localhost:9000', '/minio')
                     .replace('/minio/isotopes/', '/minio/isotopes/');
    }
    
    return image_url;
  },

  // Фильтрация mock данных
  getMockIsotopesWithFilters(filters: IsotopeFilters): Isotope[] {
    let filtered = [...mockIsotopes];
    
    if (filters.name) {
      filtered = filtered.filter(iso => 
        iso.name.toLowerCase().includes(filters.name!.toLowerCase()) ||
        iso.application.toLowerCase().includes(filters.name!.toLowerCase()) ||
        iso.description.toLowerCase().includes(filters.name!.toLowerCase())
      );
    }
    
    if (filters.min_half_life) {
      filtered = filtered.filter(iso => iso.half_life >= filters.min_half_life!);
    }
    
    if (filters.max_half_life) {
      filtered = filtered.filter(iso => iso.half_life <= filters.max_half_life!);
    }
    
    if (filters.decay_type) {
      filtered = filtered.filter(iso => 
        iso.decay_type.toLowerCase().includes(filters.decay_type!.toLowerCase())
      );
    }
    
    // Гарантируем, что у всех изотопов есть изображение (используем картинку по умолчанию)
    return filtered.map(iso => ({
      ...iso,
      image_url: this.processImageUrl(iso.image_url)
    }));
  }
};

export const cartService = {
  async getCartCount(): Promise<number> {
    try {
      // Временная реализация - всегда 0
      // В будущем можно добавить запрос к API для получения реального количества
      return 0;
    } catch (error) {
      console.warn('Ошибка корзины:', error);
      return 0;
    }
  }
};

// Экспортируем константу для использования в компонентах
export { DEFAULT_ISOTOPE_IMAGE };