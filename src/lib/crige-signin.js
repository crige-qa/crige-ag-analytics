// Sign in with Crige (workspace contract, "Crige sign-in for your App").
//
// "auth": {"mode": "crige"} in crige.json puts Crige's sign-in in front of the App only while the
// team's SUITE_SIGNIN_MODE is on. Otherwise anyone who can reach the App can open it, and the first
// visitor could create the admin account. So creating that account requires a valid CRIGE-Identity
// token from Crige whose audience is exactly "app.<this App's id>".
//
// The App's own id comes from the plain variable CRIGE_APP_ID, which Crige sets on every
// Marketplace install. Without it no token can be tied to this App, so setup is refused.
// The token is checked with keys from https://accounts.crige.com/.well-known/jwks.json, ES256 only,
// issuer https://accounts.crige.com, and exp.
import { createRemoteJWKSet, jwtVerify } from "jose";

const ISSUER = "https://accounts.crige.com";
const keys = createRemoteJWKSet(new URL(ISSUER + "/.well-known/jwks.json"));

let keySource = keys;
export function setKeySourceForTests(k) {
  keySource = k;
}

export async function crigeIdentity(request, appId) {
  const id = (appId || "").trim();
  if (!id) return null;
  const token = request.headers.get("crige-identity");
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, keySource, {
      issuer: ISSUER,
      audience: "app." + id,
      algorithms: ["ES256"],
    });
    if (typeof payload.sub !== "string" || !payload.sub) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}
