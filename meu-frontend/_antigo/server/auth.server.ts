import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";

type PublicUser = {
  id: number;
  email: string;
};

export const getCurrentUserFn = createServerFn({
  method: "GET",
}).handler(async (): Promise<PublicUser | null> => {
  const token = getCookie("accessToken");
  if (!token) {
    return null;
  }

  const apiUrl = process.env.API_INTERNAL_URL;

  if (!apiUrl) {
    throw new Error("API_INTERNAL_URL não configurada");
  }

  const response = await fetch(`${apiUrl}/api/auth/me`, {
    headers: {
      cookie: `accessToken=${token}`,
    },

    cache: "no-store",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Não foi possível validar a sessão");
  }

  const data = (await response.json()) as {
    user: PublicUser;
  };

  return data.user;
});
