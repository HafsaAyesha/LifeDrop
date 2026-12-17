import { loginUser, registerUser, serializeAccount } from '../services/authService.js';
import {
  issueSessionToken,
  sessionCookieMaxAge,
  sessionCookieName,
  sessionCookieOptions,
} from '../utils/sessionToken.js';

export async function register(_request, response) {
  const user = await registerUser(response.locals.validated.body);
  return response.status(201).json({
    success: true,
    data: { user: serializeAccount(user) },
    message: 'Account created.',
  });
}

export async function login(_request, response) {
  const user = await loginUser(response.locals.validated.body);
  response.cookie(sessionCookieName, issueSessionToken(user.id, user.accessVersion), {
    ...sessionCookieOptions,
    maxAge: sessionCookieMaxAge,
  });
  return response.json({
    success: true,
    data: { user: serializeAccount(user) },
    message: 'Signed in.',
  });
}

export function logout(_request, response) {
  response.clearCookie(sessionCookieName, sessionCookieOptions);
  return response.json({ success: true, data: {}, message: 'Signed out.' });
}

export function currentAccount(_request, response) {
  return response.json({ success: true, data: { user: response.locals.account } });
}
