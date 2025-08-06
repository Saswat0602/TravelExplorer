interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  success: boolean;
  error?: string;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private activeTimers: Map<string, number> = new Map();

  startTimer(name: string): void {
    this.activeTimers.set(name, performance.now());
    console.time(`⏱️ ${name}`);
  }

  endTimer(name: string, success: boolean = true, error?: string): void {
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
      error
    });

    this.activeTimers.delete(name);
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
    
    const slowest = this.getSlowestRequests(3);
    if (slowest.length > 0) {
      console.log('\n🐌 Slowest requests:');
      slowest.forEach((metric, index) => {
        console.log(`${index + 1}. ${metric.name}: ${metric.duration?.toFixed(2)}ms`);
      });
    }
    
    console.log('========================\n');
  }
}

export const performanceMonitor = new PerformanceMonitor();

// Convenience functions
export const startTimer = (name: string) => performanceMonitor.startTimer(name);
export const endTimer = (name: string, success?: boolean, error?: string) => 
  performanceMonitor.endTimer(name, success, error);
export const getPerformanceSummary = () => performanceMonitor.printSummary(); 