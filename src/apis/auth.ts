type LoginUserReq = {
  username: string;
  password: string;
};

type LoginUserRes = {
  accessToken: string;
  refreshToken: string;
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
};

type ApiError = {
  message: string;
};

type FormattedApiResponse<T> = { success: boolean } & (
  | { success: false; message: string }
  | { success: true; data: T }
);

const loginUser = async (
  req: LoginUserReq
): Promise<FormattedApiResponse<LoginUserRes>> => {
  try {
    const response = await fetch("https://dummyjson.com/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, message: (data as ApiError).message };
    }
    return { success: true, data };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || "An unexpected error occurred.",
    };
  }
};

export default {
  loginUser,
};
