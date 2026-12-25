import {isUser, type AuthGateway} from '@/domain/auth';
import {ValidationError} from '@/domain/validation';
import type {HttpClient} from '@/infrastructure/http/httpClient';

/** Sesi disimpan server di cookie HttpOnly; browser tidak pernah memegang token. */
export function createHttpAuthGateway(request: HttpClient, authorized: HttpClient): AuthGateway {
  return {
    async currentUser() {
      const user = await request<unknown>('GET', '/auth/me');
      return isUser(user) ? user : null;
    },
    async signIn(email, password) {
      const user = await request<unknown>('POST', '/auth/login', {email, password});
      if (!isUser(user)) throw new Error('Respons login dari server tidak dikenali.');
      return user;
    },
    signOut: () => request<void>('POST', '/auth/logout', {}),
    // 422 diteruskan apa adanya agar tampil per field di form.
    changePassword: (current, password) => authorized<void>('POST', '/rpc/auth.changePassword', [current, password]),
    setPassword: (memberId, password) =>
      authorized<void>('POST', '/rpc/auth.setPassword', [memberId, password]).catch((error) => {
        if (error instanceof ValidationError) throw new Error(Object.values(error.errors).join(' '));
        throw error;
      }),
  };
}
