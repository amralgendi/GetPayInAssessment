import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { storage } from "../../utils/storage";
import { useAppSelector } from "../../store/hooks";

interface User {
  email: string;
  firstName: string;
  gender: "male" | "female";
  id: number;
  image: string;
  lastName: string;
  username: string;
}

type AuthState = {
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
} & (
  | {
      isAuthenticated: true;
      user: User;
      accessToken: string;
      refreshToken: string;
    }
  | {
      isAuthenticated: false;
      user: null;
      accessToken: null;
      refreshToken: null;
    }
);

interface LoginCredentials {
  username: string;
  password?: string;
}

interface LoginResponse extends User {
  accessToken: string;
  refreshToken: string;
}

interface AuthError {
  error: string;
}

export const loginUser = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: AuthError }
>("auth/loginUser", async ({ username, password }, { rejectWithValue }) => {
  try {
    const response = await axios.post<LoginResponse>(
      "https://dummyjson.com/auth/login",
      { username, password }
    );

    console.log({ response });

    const { accessToken, refreshToken, ...user } = response.data;

    storage.set("accessToken", accessToken);
    storage.set("refreshToken", refreshToken);
    storage.set("user", JSON.stringify(user));
    return response.data;
  } catch (error) {
    let errorMsg: AuthError = {
      error: "An unknown error occurred during login.",
    };
    if (axios.isAxiosError(error) && error.response?.data?.error) {
      errorMsg = { error: error.response.data.error };
    }
    return rejectWithValue(errorMsg);
  }
});

const getInitialState = (): AuthState => {
  try {
    const accessToken = storage.getString("accessToken");
    const refreshToken = storage.getString("refreshToken");
    const userString = storage.getString("user");

    if (accessToken && refreshToken && userString) {
      const user: User = JSON.parse(userString);
      return {
        user,
        accessToken,
        refreshToken: refreshToken,
        isLoading: false,
        error: null,
        isAuthenticated: true,
      };
    }
  } catch (e) {
    console.error(
      "Failed to load state from storage, returning default state.",
      e
    );
  }

  return {
    user: null,
    accessToken: null,
    refreshToken: null,
    isLoading: false,
    error: null,
    isAuthenticated: false,
  };
};

const initialState: AuthState = getInitialState();

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      storage.delete("accessToken");
      storage.delete("refreshToken");
      storage.delete("user");

      return {
        ...state,
        accessToken: null,
        refreshToken: null,
        user: null,
        isAuthenticated: false,
      };
    },
    clearError: (state) => {
      return {
        ...state,
        error: null,
      };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        return {
          ...state,
          isLoading: true,
          error: null,
        };
      })
      .addCase(
        loginUser.fulfilled,
        (state, action: PayloadAction<LoginResponse>) => {
          const { accessToken, refreshToken, ...user } = action.payload;
          return {
            ...state,
            isLoading: false,
            isAuthenticated: true,
            user,
            accessToken,
            refreshToken,
            error: null,
          };
        }
      )
      .addCase(loginUser.rejected, (state, action) => {
        return {
          ...state,
          isLoading: false,
          isAuthenticated: false,
          user: null,
          accessToken: null,
          refreshToken: null,
          error: action.payload?.error || "An unknown error occurred",
        };
      });
  },
});

export const useAuth = () => useAppSelector((state) => state.auth);
export const useAuthenticatedAuth = () => {
  const auth = useAuth();

  if (!auth.isAuthenticated)
    throw new Error("useAuthenticatedAuth must be used when authenticated");

  return auth;
};

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
