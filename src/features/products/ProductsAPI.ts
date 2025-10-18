import axios from "axios";

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
  tags: string[];
  sku: string;
  weight: number;
  dimensions: {
    width: number;
    height: number;
    depth: number;
  };
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: Review[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: {
    createdAt: string;
    updatedAt: string;
    barcode: string;
    qrCode: string;
  };
}

interface Review {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

type SelectiveProduct<T extends keyof Product> = Pick<Product, T>;

interface ProductsResponse<T extends keyof Product> {
  products: SelectiveProduct<T>[];
  total: number;
  skip: number;
  limit: number;
}

interface GetProductsParams<T extends keyof Product> {
  limit?: number;
  skip?: number;
  select?: T[];
}

export const getProducts = async <T extends keyof Product = keyof Product>({
  limit = 10,
  skip = 0,
  select = [],
}: GetProductsParams<T> = {}): Promise<ProductsResponse<T>> => {
  const { data } = await axios.get<ProductsResponse<T>>(
    "https://dummyjson.com/products",
    {
      params: {
        limit,
        skip,
        select,
      },
    }
  );

  return data;
};
