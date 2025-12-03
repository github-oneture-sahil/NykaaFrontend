const API_URL = import.meta.env.VITE_API_URL;

export interface LoginResponse {
  access: string;
  token: string; // JWT token
}

export async function login( storeId: string,password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: storeId,
      password,
    }),
  });
  if (!response.ok) {
    throw new Error("Login failed");
  }
  return response.json();
}

export const fetchEnhancedQuestions = async (category: string) => {
  const response = await fetch(`${API_URL}/questions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ category }),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch questions");
  }

  const data = await response.json();
  return data;
};

export const fetchCategories = async () => {
  const response = await fetch(`${API_URL}/categories`);
  if (response.ok) {
    const data = await response.json();
    return data;
  } else {
    throw new Error("Error fetching categories.");
  }
};

export const fetchEnhancedRecommendation = async (
  selectedCategory: string,
  selectedAnswers: any,
  customFilters: any,
  customQuery: string,
  storeId: string
) => {
  const response = await fetch(`${API_URL}/reco`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      category: selectedCategory,
      answers: selectedAnswers,
      custom_filters:
        Object.keys(customFilters).length > 0 ? customFilters : null,
      textual_input: customQuery.trim() ? customQuery.trim() : null,
      additional_requirements: customQuery.trim() ? customQuery.trim() : null,
      store_id: storeId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("API Error:", response.status, response.statusText);
    console.error("Error details:", errorData);
    if (response.status === 422) {
      console.error("Validation error - check data types and required fields");
    }
    throw new Error(
      `Failed to fetch recommendation: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();

  return data;
};

export async function advisory(auth) {
  const response = await fetch(`${API_URL}/store/stores/L32/beauty-advisors`, {
    method: "GET",
    headers: {
     "Content-Type": "application/json",
     "ngrok-skip-browser-warning": "true",
      Authorization: `Bearer ${auth}`,
    },
  });

  if(!response.ok){
    throw new Error("Error while calling advisory data");
  }
  return response.json();
}

export async function StoreList(){
  const response = await fetch(`${API_URL}/auth/stores`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
  });
  if (!response.ok) {
    throw new Error("Error while calling list of store data");
  }
  return response.json();
}

export async function SignUp(data){
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
    full_name: data.full_name,
    email: data.email,
    password: data.password,
    store_id: data.store_id,
    role: data.role,
    }),
  });
  if (!response.ok) {
    throw new Error("Getting an error for signup");
  }
  return response.json();
}