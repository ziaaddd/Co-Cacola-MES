const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiBaseUrl) {
  throw new Error(
    "NEXT_PUBLIC_API_URL is required. Set it in frontend/.env.local or the deployment environment.",
  );
}

export const API_BASE_URL = apiBaseUrl;
