import { ImageItem } from '../types';
import sampleTobaUrl from '../assets/images/sample_toba_morning_1795087182922.jpg';
import sampleCoastUrl from '../assets/images/sample_archipelago_coast_1795087182506.jpg';
import sampleCoffeeUrl from '../assets/images/sample_street_coffee_1795087183006.jpg';

export const HERO_SAMPLE_PHOTOS = {
  toba: {
    url: sampleTobaUrl,
    name: 'danau-toba-pagi.jpg',
    ratioLabel: '3:4',
    caption: 'Danau Toba, Sumatera Utara',
  },
  coast: {
    url: sampleCoastUrl,
    name: 'pesisir-nusantara.jpg',
    ratioLabel: '16:9',
    caption: 'Pesisir Vulkanik, Senja',
  },
  coffee: {
    url: sampleCoffeeUrl,
    name: 'meja-kopi-35mm.jpg',
    ratioLabel: '4:3',
    caption: 'Cahaya Pagi, 35mm',
  },
};

async function loadImageFromAssetUrl(assetUrl: string, fileName: string): Promise<ImageItem> {
  const response = await fetch(assetUrl);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} saat memuat ${fileName}`);
  }
  const blob = await response.blob();
  const previewUrl = URL.createObjectURL(blob);
  const file = new File([blob], fileName, { type: blob.type || 'image/jpeg' });

  const element = new Image();
  element.crossOrigin = 'anonymous';

  try {
    await new Promise<void>((resolve, reject) => {
      element.onload = () => {
        if (element.naturalWidth > 0 && element.naturalHeight > 0) {
          resolve();
        } else {
          reject(new Error('Dimensi gambar tidak valid'));
        }
      };
      element.onerror = (e) => reject(e);
      element.src = previewUrl;
    });
  } catch (err) {
    URL.revokeObjectURL(previewUrl);
    throw err;
  }

  return {
    id: `sample-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    file,
    name: fileName,
    size: blob.size,
    previewUrl,
    element,
    naturalWidth: element.naturalWidth,
    naturalHeight: element.naturalHeight,
  };
}

export async function loadDefaultSampleImages(): Promise<ImageItem[]> {
  try {
    const items = await Promise.all([
      loadImageFromAssetUrl(HERO_SAMPLE_PHOTOS.toba.url, HERO_SAMPLE_PHOTOS.toba.name),
      loadImageFromAssetUrl(HERO_SAMPLE_PHOTOS.coast.url, HERO_SAMPLE_PHOTOS.coast.name),
      loadImageFromAssetUrl(HERO_SAMPLE_PHOTOS.coffee.url, HERO_SAMPLE_PHOTOS.coffee.name),
    ]);
    return items;
  } catch (err) {
    console.error('Failed loading sample images:', err);
    return [];
  }
}
