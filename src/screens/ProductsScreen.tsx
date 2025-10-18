import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Image,
} from "react-native";
import { useProducts, ProductDto } from "../features/products/useProducts";

const ProductItem = React.memo(({ item }: { item: ProductDto }) => {
  const finalPrice = item.price * (1 - item.discountPercentage / 100);

  return (
    <View style={styles.productContainer}>
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
      <View style={styles.productDetails}>
        <Text style={styles.productTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.productBrand}>{item.brand}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingText}>⭐ {item.rating.toFixed(1)}</Text>
        </View>
        <View style={styles.priceContainer}>
          <Text style={styles.finalPrice}>${finalPrice.toFixed(2)}</Text>
          <Text style={styles.originalPrice}>${item.price.toFixed(2)}</Text>
        </View>
      </View>

      {item.discountPercentage > 0 && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>
            -{Math.round(item.discountPercentage)}%
          </Text>
        </View>
      )}
    </View>
  );
});

const ListFooter = ({
  isLoading,
  hasMore,
}: {
  isLoading: boolean;
  hasMore: boolean;
}) => {
  if (isLoading) {
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="large" color="#bb86fc" />
      </View>
    );
  }
  if (!hasMore) {
    return (
      <View style={styles.footer}>
        <Text style={styles.footerText}>No more products</Text>
      </View>
    );
  }
  return null;
};

const ProductsScreen = () => {
  const { products, isLoading, hasMore, loadMore, isRefreshing } =
    useProducts();

  if (isLoading && products.length === 0) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#bb86fc" />
        <Text style={styles.loadingText}>Fetching products...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={({ item }) => <ProductItem item={item} />}
        keyExtractor={(item) => item.id.toString()}
        onEndReached={() => loadMore()}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          <ListFooter isLoading={isLoading} hasMore={hasMore} />
        }
        ListEmptyComponent={
          <View style={[styles.container, styles.center]}>
            <Text style={styles.footerText}>No products found.</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        onRefresh={() => loadMore(true)}
        refreshing={isRefreshing}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#fff",
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  productContainer: {
    flexDirection: "row",
    backgroundColor: "#1e1e1e",
    borderRadius: 12,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  thumbnail: {
    width: 120,
    height: "100%",
    resizeMode: "cover",
  },
  productDetails: {
    flex: 1,
    padding: 12,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
  },
  productBrand: {
    fontSize: 14,
    color: "#aaa",
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    color: "#fff",
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginTop: "auto",
  },
  finalPrice: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#bb86fc",
  },
  originalPrice: {
    fontSize: 14,
    color: "#777",
    textDecorationLine: "line-through",
    marginLeft: 8,
  },
  discountBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#e91e63",
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  discountText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  footer: {
    paddingVertical: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 16,
    color: "#888",
  },
});

export default ProductsScreen;
