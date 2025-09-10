const { insertPlace } = require('../database/Repository/placeRepository');

// Sample places data for testing maps functionality
const samplePlaces = [
  {
    id: 'place_1',
    name: 'Red Fort',
    category: 'historical_site',
    address: 'Netaji Subhash Marg, Lal Qila, Old Delhi, New Delhi, Delhi 110006',
    latitude: 28.6562,
    longitude: 77.2410,
    rating: 4.3,
    cityId: 'delhi',
    description: 'A historic fort and palace complex in Old Delhi, built by Mughal Emperor Shah Jahan.',
    image_url: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&h=300&fit=crop&q=80',
    website: 'https://www.delhitourism.gov.in/delhitourism/tourist_place/red_fort.jsp',
    phone: '+91-11-23277705',
    opening_hours: '9:30 AM - 4:30 PM (Closed on Mondays)',
    price_level: '₹50 for Indians, ₹500 for foreigners',
    types: 'historical_site,monument,fort',
    distance: 0
  },
  {
    id: 'place_2',
    name: 'India Gate',
    category: 'monument',
    address: 'Rajpath, India Gate, New Delhi, Delhi 110003',
    latitude: 28.6129,
    longitude: 77.2295,
    rating: 4.2,
    cityId: 'delhi',
    description: 'A war memorial dedicated to the soldiers of the British Indian Army who died in World War I.',
    image_url: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop&q=80',
    website: 'https://www.delhitourism.gov.in/delhitourism/tourist_place/india_gate.jsp',
    phone: '+91-11-23365358',
    opening_hours: '24 hours',
    price_level: 'Free',
    types: 'monument,war_memorial,landmark',
    distance: 2.5
  },
  {
    id: 'place_3',
    name: 'Lotus Temple',
    category: 'religious_site',
    address: 'Lotus Temple Rd, Bahapur, Shambhu Dayal Bagh, Kalkaji, New Delhi, Delhi 110019',
    latitude: 28.5535,
    longitude: 77.2588,
    rating: 4.4,
    cityId: 'delhi',
    description: 'A Baháʼí House of Worship notable for its flowerlike shape, completed in 1986.',
    image_url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&q=80',
    website: 'https://www.bahaihouseofworship.in/',
    phone: '+91-11-26444029',
    opening_hours: '9:00 AM - 7:00 PM (Closed on Mondays)',
    price_level: 'Free',
    types: 'religious_site,temple,architecture',
    distance: 8.2
  },
  {
    id: 'place_4',
    name: 'Connaught Place',
    category: 'shopping_area',
    address: 'Connaught Place, New Delhi, Delhi 110001',
    latitude: 28.6315,
    longitude: 77.2167,
    rating: 4.0,
    cityId: 'delhi',
    description: 'One of the largest financial, commercial and business centers in New Delhi.',
    image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop&q=80',
    website: 'https://www.delhitourism.gov.in/delhitourism/tourist_place/connaught_place.jsp',
    phone: '+91-11-23365358',
    opening_hours: '10:00 AM - 10:00 PM',
    price_level: 'Varies by store',
    types: 'shopping_area,commercial,restaurants',
    distance: 1.8
  },
  {
    id: 'place_5',
    name: 'Humayun\'s Tomb',
    category: 'historical_site',
    address: 'Mathura Rd, Nizamuddin, New Delhi, Delhi 110013',
    latitude: 28.5931,
    longitude: 77.2506,
    rating: 4.5,
    cityId: 'delhi',
    description: 'The tomb of the Mughal Emperor Humayun, built by his widow Bega Begum in 1569-70.',
    image_url: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=400&h=300&fit=crop&q=80',
    website: 'https://www.delhitourism.gov.in/delhitourism/tourist_place/humayun_tomb.jsp',
    phone: '+91-11-24352760',
    opening_hours: '6:00 AM - 6:00 PM',
    price_level: '₹30 for Indians, ₹500 for foreigners',
    types: 'historical_site,tomb,unesco_world_heritage',
    distance: 5.1
  }
];

async function addSamplePlaces() {
  try {
    console.log('🚀 Adding sample places to database...');
    
    for (const place of samplePlaces) {
      await insertPlace(place);
      console.log(`✅ Added: ${place.name}`);
    }
    
    console.log('🎉 Successfully added all sample places!');
    console.log(`📊 Total places added: ${samplePlaces.length}`);
    
  } catch (error) {
    console.error('❌ Error adding sample places:', error);
  }
}

// Run the script
addSamplePlaces();
