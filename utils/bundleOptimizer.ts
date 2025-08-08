// Bundle optimization utilities

// Lazy loading helper for components
export const lazyLoad = <T extends React.ComponentType<any>>(
  importFunc: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) => {
  const LazyComponent = React.lazy(importFunc);
  
  if (fallback) {
    return (props: React.ComponentProps<T>) => (
      <React.Suspense fallback={<fallback />}>
        <LazyComponent {...props} />
      </React.Suspense>
    );
  }
  
  return LazyComponent;
};

// Dynamic import helper for services
export const dynamicImport = async <T>(modulePath: string): Promise<T> => {
  try {
    const module = await import(modulePath);
    return module.default || module;
  } catch (error) {
    console.error(`Failed to dynamically import ${modulePath}:`, error);
    throw error;
  }
};

// Conditional import helper
export const conditionalImport = async <T>(
  condition: boolean,
  importFunc: () => Promise<T>,
  fallback?: T
): Promise<T | undefined> => {
  if (!condition) {
    return fallback;
  }
  
  try {
    return await importFunc();
  } catch (error) {
    console.error('Conditional import failed:', error);
    return fallback;
  }
};

// Bundle size monitoring
export const getBundleSize = async (): Promise<{
  totalSize: number;
  chunkSizes: Record<string, number>;
  dependencies: Record<string, number>;
}> => {
  // This would integrate with webpack-bundle-analyzer or similar
  // For now, return mock data
  return {
    totalSize: 0,
    chunkSizes: {},
    dependencies: {}
  };
};

// Tree shaking helpers
export const treeShakeImports = {
  // Only import what you need from large libraries
  lodash: (func: string) => import(`lodash/${func}`),
  dateFns: (func: string) => import(`date-fns/${func}`),
  ramda: (func: string) => import(`ramda/${func}`),
};

// Code splitting utilities
export const createCodeSplit = <T>(
  importFunc: () => Promise<T>,
  chunkName?: string
) => {
  return () => importFunc();
};

// Bundle optimization recommendations
export const getOptimizationRecommendations = () => {
  return [
    'Use dynamic imports for large components',
    'Implement code splitting for routes',
    'Remove unused dependencies',
    'Use tree shaking for utility libraries',
    'Optimize images and assets',
    'Enable Hermes JavaScript engine',
    'Use production builds for analysis',
  ];
};

// Dependency analysis
export const analyzeDependencies = (packageJson: any) => {
  const { dependencies, devDependencies } = packageJson;
  const allDeps = { ...dependencies, ...devDependencies };
  
  const recommendations = [];
  
  // Check for duplicate packages
  const duplicates = Object.keys(allDeps).filter(dep => 
    allDeps[dep] && allDeps[dep].includes('^') && allDeps[dep].includes('~')
  );
  
  if (duplicates.length > 0) {
    recommendations.push(`Remove duplicate dependencies: ${duplicates.join(', ')}`);
  }
  
  // Check for large packages
  const largePackages = [
    'lodash', 'moment', 'date-fns', 'ramda', 'immutable',
    'react-native-maps', 'lottie-react-native'
  ];
  
  const foundLargePackages = largePackages.filter(pkg => allDeps[pkg]);
  if (foundLargePackages.length > 0) {
    recommendations.push(`Consider alternatives for large packages: ${foundLargePackages.join(', ')}`);
  }
  
  return recommendations;
}; 