import { Prettify } from ".";

export type PackageAPIUserResponse = Prettify<
  | {
      avatar_url: string;
      display_name: string;
      user_id: string;
      username: string;
      errorMessageCode: null;
    }
  | {
      errorMessageCode:
        "UNAUTHORIZED" | "UNKNOWN_USER_ID" | "FETCH_ERROR" | "RATE_LIMITED";
      avatar_url: undefined;
      display_name: undefined;
      username: string;
      user_id: undefined;
    }
>;
