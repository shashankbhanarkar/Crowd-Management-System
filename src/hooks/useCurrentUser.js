import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { decodeJwtPayload } from "../utils/jwt";

const str = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);

// { name, picture } taken from the token's claims when the backend provides them (else nulls).
export const useCurrentUser = () => {
  const { token } = useAuth();
  return useMemo(() => {
    const c = decodeJwtPayload(token) ?? {};
    const name =
      str(c.name) ??
      str([c.given_name, c.family_name].filter(Boolean).join(" ")) ??
      str(c.email) ??
      str(c.preferred_username);
    return { name, picture: str(c.picture) ?? str(c.avatar) };
  }, [token]);
};
