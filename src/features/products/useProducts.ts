import { useState, useCallback, useEffect, useMemo } from "react";
import axios from "axios";
import { getProducts, Product } from "./ProductsAPI";

export interface ProductDto
  extends Pick<
    Product,
    | "id"
    | "title"
    | "description"
    | "price"
    | "discountPercentage"
    | "rating"
    | "stock"
    | "brand"
    | "category"
    | "thumbnail"
  > {}

const PAGE_SIZE = 20;

export const useProducts = () => {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(true);
  const [isInit, setIsInit] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const totalFetched = useMemo(() => products.length, [products]);

  const loadMore = useCallback(
    async (refresh: boolean = false) => {
      if ((isLoading && isInit) || !hasMore) {
        return;
      }

      if (refresh) setIsRefreshing(true);

      setIsLoading(true);
      try {
        const response = await getProducts({
          limit: PAGE_SIZE,
          skip: refresh ? 0 : totalFetched,
          select: [
            "id",
            "title",
            "description",
            "price",
            "discountPercentage",
            "rating",
            "stock",
            "brand",
            "category",
            "thumbnail",
          ],
        });

        const fetchedProducts = response.products;

        if (fetchedProducts.length > 0) {
          setProducts((prevProducts) =>
            refresh ? fetchedProducts : [...prevProducts, ...fetchedProducts]
          );
          setHasMore(response.total > products.length + fetchedProducts.length);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
        setIsInit(true);
      }
    },
    [isLoading, hasMore, totalFetched]
  );

  useEffect(() => {
    loadMore();
  }, []);

  return { products, isLoading, isRefreshing, hasMore, loadMore };
};
