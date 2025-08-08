import { Image } from 'react-native';
import { Image as ExpoImage } from 'expo-image';

// Image optimization configuration
interface ImageConfig {
  width?: number;
  height?: number;
  quality?: number;
  format?: 'webp' | 'jpeg' | 'png';
  placeholder?: string;
  blurhash?: string;
}

// Lazy loading image component
export const OptimizedImage = ({ 
  source, 
  style, 
  config = {},
  ...props 
}: {
  source: any;
  style?: any;
  config?: ImageConfig;
  [key: string]: any;
}) => {
  const { width, height, quality = 0.8, format = 'webp', placeholder, blurhash } = config;

  // Generate optimized image URL
  const getOptimizedUrl = (url: string) => {
    if (!url || url.startsWith('data:')) return url;
    
    // For external images, you could use a CDN service like Cloudinary or ImageKit
    // For now, return the original URL
    return url;
  };

  const optimizedSource = typeof source === 'string' 
    ? { uri: getOptimizedUrl(source) }
    : source;

  return (
    <ExpoImage
      source={optimizedSource}
      style={style}
      placeholder={placeholder || blurhash}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      {...props}
    />
  );
};

// Image preloader
export const preloadImages = async (urls: string[]): Promise<void> => {
  const preloadPromises = urls.map(url => 
    ExpoImage.prefetch(url)
  );
  
  try {
    await Promise.all(preloadPromises);
    console.log(`✅ Preloaded ${urls.length} images`);
  } catch (error) {
    console.error('❌ Failed to preload images:', error);
  }
};

// Image compression utility
export const compressImage = async (
  uri: string,
  options: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    format?: 'jpeg' | 'png' | 'webp';
  } = {}
): Promise<string> => {
  // This would integrate with a native image compression library
  // For now, return the original URI
  return uri;
};

// Image cache management
export const clearImageCache = async (): Promise<void> => {
  try {
    await ExpoImage.clearMemoryCache();
    await ExpoImage.clearDiskCache();
    console.log('✅ Image cache cleared');
  } catch (error) {
    console.error('❌ Failed to clear image cache:', error);
  }
};

// Image size calculator
export const calculateImageSize = (
  originalWidth: number,
  originalHeight: number,
  maxWidth: number,
  maxHeight: number
): { width: number; height: number } => {
  const aspectRatio = originalWidth / originalHeight;
  
  let width = originalWidth;
  let height = originalHeight;
  
  if (width > maxWidth) {
    width = maxWidth;
    height = width / aspectRatio;
  }
  
  if (height > maxHeight) {
    height = maxHeight;
    width = height * aspectRatio;
  }
  
  return { width: Math.round(width), height: Math.round(height) };
};

// Progressive image loading
export const ProgressiveImage = ({ 
  lowResSource, 
  highResSource, 
  style, 
  ...props 
}: {
  lowResSource: any;
  highResSource: any;
  style?: any;
  [key: string]: any;
}) => {
  return (
    <ExpoImage
      source={[lowResSource, highResSource]}
      style={style}
      contentFit="cover"
      transition={300}
      cachePolicy="memory-disk"
      {...props}
    />
  );
};

// Image placeholder generator
export const generatePlaceholder = (width: number, height: number): string => {
  // Generate a simple colored placeholder
  const colors = ['#f0f0f0', '#e0e0e0', '#d0d0d0'];
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  return `data:image/svg+xml;base64,${btoa(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="${color}"/>
      <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#999" font-size="14">
        Loading...
      </text>
    </svg>
  `)}`;
};

// Image optimization recommendations
export const getImageOptimizationTips = () => {
  return [
    'Use WebP format for better compression',
    'Implement lazy loading for images',
    'Use appropriate image sizes for different screen densities',
    'Preload critical images',
    'Use progressive loading for large images',
    'Implement proper caching strategies',
    'Compress images before uploading',
    'Use CDN for image delivery',
  ];
};

// Image quality settings for different use cases
export const imageQualityPresets = {
  thumbnail: { quality: 0.6, maxWidth: 150, maxHeight: 150 },
  preview: { quality: 0.8, maxWidth: 300, maxHeight: 300 },
  full: { quality: 0.9, maxWidth: 800, maxHeight: 800 },
  original: { quality: 1.0, maxWidth: 1920, maxHeight: 1920 },
}; 