
import { Product } from "@/types/product";
import { NextRequest, NextResponse } from "next/server";

const API_URL = "http://localhost:3000/api/products";

type ProductApiResponse = {
  success: boolean;
  message?: string;
  data?: Product | Product[];
};

async function getApiResponse(
  response: Response
): Promise<ProductApiResponse> {
  return (await response.json()) as ProductApiResponse;
}

function errorResponse(message: string, status = 500) {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
    },
    { status }
  );
}

// GET ALL PRODUCTS
export async function prod(req: NextRequest) {
  void req;

  try {
    const res = await fetch(API_URL, {
      cache: "no-store",
    });

    const result = await getApiResponse(res);

    if (!res.ok || !result.success) {
      return errorResponse(
        result.message || "Failed to fetch products",
        res.status || 500
      );
    }

    return result.data;
  } catch (error: unknown) {
    console.error("Product fetch error:", error);

    return errorResponse("Unable to fetch products");
  }
}

// GET PRODUCT BY ID
export async function byId(id: number): Promise<Product | null> {
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      cache: "no-store",
    });

    const result = await getApiResponse(res);

    if (!res.ok || !result.success) {
      return null;
    }

    if (Array.isArray(result.data) || !result.data) {
      return null;
    }

    return result.data;
  } catch (error: unknown) {
    console.error("Product lookup error:", error);
    return null;
  }
}

// CREATE PRODUCT
export async function postId(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const val = await getApiResponse(res);

    if (!res.ok || !val.success) {
      return errorResponse(
        val.message || "Failed to create product",
        res.status || 500
      );
    }

    return val.data;
  } catch (error: unknown) {
    console.error("Product creation error:", error);

    return errorResponse("Unable to create product");
  }
}

// UPDATE PRODUCT
export async function updateProd(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(API_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const val = await getApiResponse(res);

    if (!res.ok || !val.success) {
      return errorResponse(
        val.message || "Failed to update product",
        res.status || 500
      );
    }

    return val.data;
  } catch (error: unknown) {
    console.error("Product update error:", error);

    return errorResponse("Unable to update product");
  }
}

// DELETE PRODUCT
export async function deleteprod(req: NextRequest) {
  try {
    const body = await req.json();

    const res = await fetch(API_URL, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const val = await getApiResponse(res);

    if (!res.ok || !val.success) {
      return errorResponse(
        val.message || "Failed to delete product",
        res.status || 500
      );
    }

    return val.data ?? {
      success: true,
      message: "Product deleted successfully",
    };
  } catch (error: unknown) {
    console.error("Product deletion error:", error);

    return errorResponse("Unable to delete product");
  }
}
