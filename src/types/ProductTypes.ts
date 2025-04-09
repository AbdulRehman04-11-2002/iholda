interface ProductVariant {
    _id: string;
    product: string;
    color: string;
    size: string;
    price: number;
    stock: number;
    __v: number;
    createdAt: string;
    updatedAt: string;
  }
  
 export interface Product {
    _id: string;
    shop: string;
    name: string;
    category: string;
    description: string;
    brand: string;
    measurementType: string;
    measurementUnit: string[];
    createdAt: string;
    updatedAt: string;
    __v: number;
  }
  
  export interface ProductDetailResponse {
    code: number;
    status: boolean;
    msg: string;
    data: {
      product: Product ;
      variants: ProductVariant[];
      wishlist: wishlist[]
    };
  }
  
  export interface ProductDetailApiResponse {
    product: Product | null;
    variants: ProductVariant[];
    wishlist: wishlist[]
    message: string;
  }

  export interface wishlist {
    _id: string;
    user: string;
    product: string;
    createdAt: string;
    updatedAt: string;
  }
 export interface WishlistResponse {
    code: number;
    status: boolean;
    msg: string;
    data: {
      user: string;
      product: string;
      _id: string;
      createdAt: string;
      updatedAt: string;
      __v: number;
    };
  }
  
  export interface WishlistApiResponse {
    message: string;
    wishlistItem: WishlistResponse['data'] | null;
    status: boolean;
  }

  export  interface RemoveWishlistResponse {
    code: number;
    status: boolean;
    msg: string;
  }
  
  export  interface RemoveWishlistApiResponse {
    message: string;
    status: boolean;
  }

 export interface BookmarkResponse {
    code: number;
    status: boolean;
    msg: string;
    data: BookmarkData | string;
  }
  
 export interface BookmarkData {
    user: string;
    entity: string;
    entityType: string;
    _id: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  }
  
 export interface BookmarkApiResponse {
    message: string;
    bookmarkItem: BookmarkData | null;
    status: boolean;
  }

 export interface Join2SaveResponse {
    code: number;
    status: boolean;
    msg: string;
    data: {
      joinToSave: Join2SaveGroup[];
      pagination: Pagination;
    };
  }
  
  export interface Join2SaveGroup {
    _id: string;
    creator: string;
    users: string[];
    product: string;
    post: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  }
  
  export interface Pagination {
    totalItems: number;
    perPage: number;
    currentPage: number;
    totalPages: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage: null | number;
    nextPage: null | number;
  }
  
  export interface Join2SaveApiResponse {
    status: boolean;
    message: string;
    data: {
      joinToSave: Join2SaveGroup[];
      pagination: Pagination;
    };
  }

  