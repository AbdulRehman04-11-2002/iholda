interface ProductVariant {
    _id: string;
    product: string;
    color: string;
    size: string;
    price: number;
    stock: number;
    image?: string[];
    discount?: Join2SaveDiscount | null;
    isDeleted?: boolean;
    __v: number;
    createdAt: string;
    updatedAt: string;
  }

  export interface Shop {
    _id: string;
    name: string;
    description: string;
    coverImage: string;
  }
  
 export interface Product {
    _id: string;
    shop: string | Shop;
    name: string;
    category: string;
    description: string;
    brand: string;
    measurementType: string;
    measurementUnit: string[];
    isDeleted?: boolean;
    isHighlighted?: boolean;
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
      wishlist: wishlist[];
      join2save?: Join2SaveDiscount;
    };
  }
  
  export interface ProductDetailApiResponse {
    product: Product | null;
    variants: ProductVariant[];
    wishlist: wishlist[];
    join2save?: Join2SaveDiscount;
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
    creator: string | null;
    shop: string;
    users: string[];
    completedUsers: string[];
    product: {
      _id: string;
      name: string;
      image: string[];
      price: number;
      description: string;
      discount: {
        _id: string;
        shop: string;
        benfits: number;
        discount: number;
        validDuration: string;
        discountType: string;
        condition: string;
      };
      variantAttrs: {
        color: string;
        size: string;
      };
    };
    post?: string;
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

  export interface Join2SaveDiscount {
    _id: string;
    discount: number;
    validDuration: string;
    condition: string;
    discountType: string;
    shop: string;
    benfits: number;
    isValid: boolean;
  }

  