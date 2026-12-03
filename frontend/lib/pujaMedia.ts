export interface PujaMediaInfo {
  image: string;
  temple: string;
  category: string;
}

const PUJA_MEDIA_MAP: Record<string, PujaMediaInfo> = {
  'Maha Mrityunjaya Jaap': {
    image: '/images/temple-hero.jpg',
    temple: 'Kashi Vishwanath Kshetra',
    category: 'Vedic Jaap',
  },
  'Rudrabhishek Puja': {
    image: '/images/temple-hero.jpg',
    temple: 'Trimbakeshwar Jyotirlinga',
    category: 'Abhishek Seva',
  },
  'Satyanarayan Katha': {
    image: '/images/puja-ganesh.jpg',
    temple: 'Badrinath & Haridwar Dham',
    category: 'Vrat Katha',
  },
  'Ganesh Puja': {
    image: '/images/puja-ganesh.jpg',
    temple: 'Siddhivinayak Kshetra',
    category: 'Mangal Puja',
  },
  'Navgraha Shanti Puja': {
    image: '/images/puja-havan.jpg',
    temple: 'Ujjain Mahakal Kshetra',
    category: 'Graha Shanti',
  },
  'Durga Saptashati Path': {
    image: '/images/puja-havan.jpg',
    temple: 'Vindhyachal Shaktipeeth',
    category: 'Chandi Path',
  },
  'Mahamrityunjaya Havan': {
    image: '/images/puja-havan.jpg',
    temple: 'Omkareshwar Jyotirlinga',
    category: 'Vedic Havan',
  },
};

export function getPujaMedia(pujaName: string): PujaMediaInfo {
  if (PUJA_MEDIA_MAP[pujaName]) {
    return PUJA_MEDIA_MAP[pujaName];
  }
  const lower = pujaName.toLowerCase();
  if (lower.includes('havan') || lower.includes('shanti') || lower.includes('durga')) {
    return {
      image: '/images/puja-havan.jpg',
      temple: 'Aaradhya Setu Partner Temple',
      category: 'Vedic Havan',
    };
  }
  if (lower.includes('ganesh') || lower.includes('satyanarayan')) {
    return {
      image: '/images/puja-ganesh.jpg',
      temple: 'Aaradhya Setu Partner Temple',
      category: 'Devotional Puja',
    };
  }
  return {
    image: '/images/temple-hero.jpg',
    temple: 'Aaradhya Setu Partner Temple',
    category: 'Temple Seva',
  };
}
