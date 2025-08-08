import React, { useCallback, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    SectionList,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { useTheme } from '../hooks/useThemeColor';

interface OptimizedListProps<T> {
  data: T[];
  renderItem: (item: T, index: number) => React.ReactElement;
  keyExtractor: (item: T, index: number) => string;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  loading?: boolean;
  refreshing?: boolean;
  hasMore?: boolean;
  initialNumToRender?: number;
  maxToRenderPerBatch?: number;
  windowSize?: number;
  removeClippedSubviews?: boolean;
  getItemLayout?: (data: ArrayLike<T> | null | undefined, index: number) => {
    length: number;
    offset: number;
    index: number;
  };
  ListEmptyComponent?: React.ComponentType<any> | React.ReactElement;
  ListFooterComponent?: React.ComponentType<any> | React.ReactElement;
  ListHeaderComponent?: React.ComponentType<any> | React.ReactElement;
  style?: any;
  contentContainerStyle?: any;
  showsVerticalScrollIndicator?: boolean;
  showsHorizontalScrollIndicator?: boolean;
  horizontal?: boolean;
  numColumns?: number;
}

// Optimized FlatList with virtualization
export function OptimizedFlatList<T>({
  data,
  renderItem,
  keyExtractor,
  onLoadMore,
  onRefresh,
  loading = false,
  refreshing = false,
  hasMore = false,
  initialNumToRender = 10,
  maxToRenderPerBatch = 10,
  windowSize = 10,
  removeClippedSubviews = true,
  getItemLayout,
  ListEmptyComponent,
  ListFooterComponent,
  ListHeaderComponent,
  style,
  contentContainerStyle,
  showsVerticalScrollIndicator = false,
  showsHorizontalScrollIndicator = false,
  horizontal = false,
  numColumns,
  ...props
}: OptimizedListProps<T>) {
  const theme = useTheme();
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const handleLoadMore = useCallback(async () => {
    if (onLoadMore && hasMore && !isLoadingMore && !loading) {
      setIsLoadingMore(true);
      try {
        await onLoadMore();
      } finally {
        setIsLoadingMore(false);
      }
    }
  }, [onLoadMore, hasMore, isLoadingMore, loading]);

  const renderFooter = useCallback(() => {
    if (!hasMore) return null;
    
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={theme.primary} />
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Loading more...
        </Text>
      </View>
    );
  }, [hasMore, theme]);

  const refreshControl = useMemo(() => {
    if (!onRefresh) return undefined;
    
    return (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={[theme.primary]}
        tintColor={theme.primary}
      />
    );
  }, [refreshing, onRefresh, theme.primary]);

  const optimizedRenderItem = useCallback(
    ({ item, index }: { item: T; index: number }) => renderItem(item, index),
    [renderItem]
  );

  return (
    <FlatList
      data={data}
      renderItem={optimizedRenderItem}
      keyExtractor={keyExtractor}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.1}
      initialNumToRender={initialNumToRender}
      maxToRenderPerBatch={maxToRenderPerBatch}
      windowSize={windowSize}
      removeClippedSubviews={removeClippedSubviews}
      getItemLayout={getItemLayout}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent || renderFooter}
      ListHeaderComponent={ListHeaderComponent}
      refreshControl={refreshControl}
      style={[styles.container, style]}
      contentContainerStyle={[
        data.length === 0 && styles.emptyContainer,
        contentContainerStyle
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      showsHorizontalScrollIndicator={showsHorizontalScrollIndicator}
      horizontal={horizontal}
      numColumns={numColumns}
      {...props}
    />
  );
}

// Optimized SectionList - Simplified version
export function OptimizedSectionList<T>({
  sections,
  renderItem,
  renderSectionHeader,
  keyExtractor,
  onLoadMore,
  onRefresh,
  loading = false,
  refreshing = false,
  hasMore = false,
  initialNumToRender = 10,
  maxToRenderPerBatch = 10,
  windowSize = 10,
  removeClippedSubviews = true,
  ListEmptyComponent,
  ListFooterComponent,
  ListHeaderComponent,
  style,
  contentContainerStyle,
  ...props
}: {
  sections: any[];
  renderItem: (item: T, index: number) => React.ReactElement;
  renderSectionHeader: (info: any) => React.ReactElement;
  keyExtractor: (item: T, index: number) => string;
  onLoadMore?: () => void;
  onRefresh?: () => void;
  loading?: boolean;
  refreshing?: boolean;
  hasMore?: boolean;
  initialNumToRender?: number;
  maxToRenderPerBatch?: number;
  windowSize?: number;
  removeClippedSubviews?: boolean;
  ListEmptyComponent?: React.ComponentType<any> | React.ReactElement;
  ListFooterComponent?: React.ComponentType<any> | React.ReactElement;
  ListHeaderComponent?: React.ComponentType<any> | React.ReactElement;
  style?: any;
  contentContainerStyle?: any;
  [key: string]: any;
}) {
  const theme = useTheme();
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const handleLoadMore = useCallback(async () => {
    if (onLoadMore && hasMore && !isLoadingMore && !loading) {
      setIsLoadingMore(true);
      try {
        await onLoadMore();
      } finally {
        setIsLoadingMore(false);
      }
    }
  }, [onLoadMore, hasMore, isLoadingMore, loading]);

  const renderFooter = useCallback(() => {
    if (!hasMore) return null;
    
    return (
      <View style={styles.footerContainer}>
        <ActivityIndicator size="small" color={theme.primary} />
        <Text style={[styles.footerText, { color: theme.textSecondary }]}>
          Loading more...
        </Text>
      </View>
    );
  }, [hasMore, theme]);

  const refreshControl = useMemo(() => {
    if (!onRefresh) return undefined;
    
    return (
      <RefreshControl
        refreshing={refreshing}
        onRefresh={onRefresh}
        colors={[theme.primary]}
        tintColor={theme.primary}
      />
    );
  }, [refreshing, onRefresh, theme.primary]);

  return (
    <SectionList
      sections={sections}
      renderItem={({ item, index }) => renderItem(item, index)}
      renderSectionHeader={renderSectionHeader}
      keyExtractor={keyExtractor}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.1}
      initialNumToRender={initialNumToRender}
      maxToRenderPerBatch={maxToRenderPerBatch}
      windowSize={windowSize}
      removeClippedSubviews={removeClippedSubviews}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent || renderFooter}
      ListHeaderComponent={ListHeaderComponent}
      refreshControl={refreshControl}
      style={[styles.container, style]}
      contentContainerStyle={contentContainerStyle}
      {...props}
    />
  );
}

// Pagination hook
export function usePagination<T>(
  fetchData: (page: number) => Promise<T[]>,
  initialPage = 1,
  pageSize = 20
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);

  const loadData = useCallback(async (pageNum: number, append = false) => {
    try {
      setLoading(true);
      const newData = await fetchData(pageNum);
      
      if (newData.length < pageSize) {
        setHasMore(false);
      }
      
      setData(prev => append ? [...prev, ...newData] : newData);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchData, pageSize]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadData(page + 1, true);
    }
  }, [loading, hasMore, page, loadData]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadData(initialPage, false);
      setHasMore(true);
    } finally {
      setRefreshing(false);
    }
  }, [loadData, initialPage]);

  const reset = useCallback(() => {
    setData([]);
    setPage(initialPage);
    setHasMore(true);
  }, [initialPage]);

  return {
    data,
    loading,
    refreshing,
    hasMore,
    loadMore,
    refresh,
    reset,
    loadData,
  };
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    marginLeft: 10,
    fontSize: 14,
  },
}); 