interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  success: boolean;
  error?: string;
  metadata?: Record<string, any>;
}

interface CacheMetrics {
  hitRate: number;
  size: number;
  maxSize: number;
  totalAccesses: number;
}

interface BundleMetrics {
  totalSize: number;
  chunkSizes: Record<string, number>;
  dependencies: Record<string, number>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private activeTimers: Map<string, number> = new Map();
  private cacheMetrics: Map<string, CacheMetrics> = new Map();
  private bundleMetrics: BundleMetrics | null = null;

  startTimer(name: string, metadata?: Record<string, any>): void {
    this.activeTimers.set(name, performance.now());
    console.time(`⏱️ ${name}`);
  }

  endTimer(name: string, success: boolean = true, error?: string, metadata?: Record<string, any>): void {
    const startTime = this.activeTimers.get(name);
    if (!startTime) {
      console.warn(`Timer ${name} was not started`);
      return;
    }

    const endTime = performance.now();
    const duration = endTime - startTime;

    console.timeEnd(`⏱️ ${name}`);
    console.log(`📊 ${name}: ${duration.toFixed(2)}ms`);

    this.metrics.push({
      name,
      startTime,
      endTime,
      duration,
      success,
      error,
      metadata
    });

    this.activeTimers.delete(name);
  }

  // Cache performance monitoring
  updateCacheMetrics(cacheName: string, metrics: CacheMetrics): void {
    this.cacheMetrics.set(cacheName, metrics);
  }

  getCacheMetrics(cacheName: string): CacheMetrics | undefined {
    return this.cacheMetrics.get(cacheName);
  }

  getAllCacheMetrics(): Map<string, CacheMetrics> {
    return this.cacheMetrics;
  }

  // Bundle performance monitoring
  updateBundleMetrics(metrics: BundleMetrics): void {
    this.bundleMetrics = metrics;
  }

  getBundleMetrics(): BundleMetrics | null {
    return this.bundleMetrics;
  }

  // API performance monitoring
  async measureApiCall<T>(
    name: string,
    apiCall: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> {
    this.startTimer(name, metadata);
    
    try {
      const result = await apiCall();
      this.endTimer(name, true, undefined, metadata);
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.endTimer(name, false, errorMessage, metadata);
      throw error;
    }
  }

  // Component render performance monitoring
  measureComponentRender(componentName: string, renderFn: () => void): void {
    this.startTimer(`render_${componentName}`);
    renderFn();
    this.endTimer(`render_${componentName}`);
  }

  // Memory usage monitoring
  getMemoryUsage(): { used: number; total: number; percentage: number } {
    if (typeof performance !== 'undefined' && 'memory' in performance) {
      const memory = (performance as any).memory;
      return {
        used: memory.usedJSHeapSize,
        total: memory.totalJSHeapSize,
        percentage: (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100
      };
    }
    return { used: 0, total: 0, percentage: 0 };
  }

  // Performance recommendations
  getPerformanceRecommendations(): string[] {
    const recommendations: string[] = [];
    
    // Check API response times
    const apiMetrics = this.metrics.filter(m => m.name.includes('api') && m.success);
    const avgApiTime = apiMetrics.reduce((sum, m) => sum + (m.duration || 0), 0) / apiMetrics.length;
    
    if (avgApiTime > 2000) {
      recommendations.push('API response times are slow. Consider implementing caching.');
    }

    // Check cache hit rates
    for (const [cacheName, metrics] of this.cacheMetrics) {
      if (metrics.hitRate < 0.5) {
        recommendations.push(`Cache hit rate for ${cacheName} is low. Consider adjusting cache strategy.`);
      }
    }

    // Check bundle size
    if (this.bundleMetrics && this.bundleMetrics.totalSize > 50 * 1024 * 1024) { // 50MB
      recommendations.push('Bundle size is large. Consider code splitting and tree shaking.');
    }

    // Check memory usage
    const memoryUsage = this.getMemoryUsage();
    if (memoryUsage.percentage > 80) {
      recommendations.push('Memory usage is high. Consider optimizing memory usage.');
    }

    return recommendations;
  }

  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  getAverageResponseTime(apiName: string): number {
    const apiMetrics = this.metrics.filter(m => m.name.includes(apiName) && m.success);
    if (apiMetrics.length === 0) return 0;
    
    const totalTime = apiMetrics.reduce((sum, m) => sum + (m.duration || 0), 0);
    return totalTime / apiMetrics.length;
  }

  getSlowestRequests(limit: number = 5): PerformanceMetric[] {
    return [...this.metrics]
      .filter(m => m.success && m.duration)
      .sort((a, b) => (b.duration || 0) - (a.duration || 0))
      .slice(0, limit);
  }

  clearMetrics(): void {
    this.metrics = [];
    this.activeTimers.clear();
    this.cacheMetrics.clear();
    this.bundleMetrics = null;
  }

  printSummary(): void {
    console.log('\n📈 Performance Summary:');
    console.log('========================');
    
    const successfulMetrics = this.metrics.filter(m => m.success);
    const failedMetrics = this.metrics.filter(m => !m.success);
    
    if (successfulMetrics.length > 0) {
      const avgTime = successfulMetrics.reduce((sum, m) => sum + (m.duration || 0), 0) / successfulMetrics.length;
      console.log(`✅ Successful requests: ${successfulMetrics.length} (avg: ${avgTime.toFixed(2)}ms)`);
    }
    
    if (failedMetrics.length > 0) {
      console.log(`❌ Failed requests: ${failedMetrics.length}`);
    }
    
    // Cache metrics
    if (this.cacheMetrics.size > 0) {
      console.log('\n🗄️ Cache Performance:');
      for (const [cacheName, metrics] of this.cacheMetrics) {
        console.log(`  ${cacheName}: ${(metrics.hitRate * 100).toFixed(1)}% hit rate, ${metrics.size}/${metrics.maxSize} items`);
      }
    }
    
    // Bundle metrics
    if (this.bundleMetrics) {
      console.log('\n📦 Bundle Size:');
      console.log(`  Total: ${(this.bundleMetrics.totalSize / 1024 / 1024).toFixed(2)}MB`);
    }
    
    // Memory usage
    const memoryUsage = this.getMemoryUsage();
    if (memoryUsage.total > 0) {
      console.log('\n💾 Memory Usage:');
      console.log(`  Used: ${(memoryUsage.used / 1024 / 1024).toFixed(2)}MB / ${(memoryUsage.total / 1024 / 1024).toFixed(2)}MB (${memoryUsage.percentage.toFixed(1)}%)`);
    }
    
    const slowest = this.getSlowestRequests(3);
    if (slowest.length > 0) {
      console.log('\n🐌 Slowest requests:');
      slowest.forEach((metric, index) => {
        console.log(`${index + 1}. ${metric.name}: ${metric.duration?.toFixed(2)}ms`);
      });
    }
    
    // Performance recommendations
    const recommendations = this.getPerformanceRecommendations();
    if (recommendations.length > 0) {
      console.log('\n💡 Performance Recommendations:');
      recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. ${rec}`);
      });
    }
    
    console.log('========================\n');
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Convenience functions
export const startTimer = (name: string, metadata?: Record<string, any>) => performanceMonitor.startTimer(name, metadata);
export const endTimer = (name: string, success?: boolean, error?: string, metadata?: Record<string, any>) => 
  performanceMonitor.endTimer(name, success, error, metadata);
export const measureApiCall = <T>(name: string, apiCall: () => Promise<T>, metadata?: Record<string, any>) =>
  performanceMonitor.measureApiCall(name, apiCall, metadata);
export const getPerformanceSummary = () => performanceMonitor.printSummary();
export const getPerformanceRecommendations = () => performanceMonitor.getPerformanceRecommendations(); 