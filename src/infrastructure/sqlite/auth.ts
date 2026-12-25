import {createHash, randomBytes, scrypt, timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {SESSION_SECONDS, type User} from '@/domain/auth';
import type {Member, MemberRepository} from '@/domain/member';
import {BusinessRuleError, ValidationError} from '@/domain/validation';
import type {Database} from '@/infrastructure/sqlite/database';

export const MIN_PASSWORD = 8;
const MAX_FAILURES = 5;
/** Batas per alamat IP, hanya bila IP klien bisa dipercaya (TRUST_PROXY). */
const MAX_IP_FAILURES = 20;
const LOCK_MS = 15 * 60 * 1000;

const derive = promisify(scrypt) as (password: string, salt: Uint8Array, length: number) => Promise<Buffer>;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const toUser = ({id, name, email, role}: Member): User => ({id, name, email, role});

/** Kata sandi (scrypt) dan sesi. Peran dan status aktif selalu dibaca dari data pengguna terkini. */
export function createAuth(db: Database, members: MemberRepository, now: () => number = Date.now) {
  // ponytail: hitungan gagal login per proses; pindahkan ke penyimpanan bersama bila lebih dari satu instance.
  const failures = new Map<string, {count: number; since: number}>();

  function assertNotLocked(key: string, max = MAX_FAILURES) {
    const failed = failures.get(key);
    if (failed && now() - failed.since > LOCK_MS) failures.delete(key);
    else if (failed && failed.count >= max) throw new BusinessRuleError('Terlalu banyak percobaan. Coba lagi dalam 15 menit.');
  }
  const countFailure = (key: string) =>
    failures.set(key, {count: (failures.get(key)?.count ?? 0) + 1, since: failures.get(key)?.since ?? now()});

  async function setPassword(memberId: string, password: string) {
    if (password.length < MIN_PASSWORD) throw new ValidationError({password: `Minimal ${MIN_PASSWORD} karakter.`});
    if (!(await members.findAll()).some((m) => m.id === memberId)) throw new BusinessRuleError('Pengguna tidak ditemukan.');
    const salt = randomBytes(16);
    const hash = await derive(password, salt, 64);
    db.prepare('INSERT OR REPLACE INTO credentials (member_id, salt, hash) VALUES (?, ?, ?)').run(memberId, salt, hash);
    db.prepare('DELETE FROM sessions WHERE member_id = ?').run(memberId);
  }

  async function passwordMatches(memberId: string | undefined, password: string) {
    const row = db.prepare('SELECT salt, hash FROM credentials WHERE member_id = ?').get(memberId ?? '') as
      | {salt: Uint8Array; hash: Uint8Array}
      | undefined;
    // Tetap menghitung hash saat akun tidak ada, agar waktu respons tidak membocorkan email terdaftar.
    const hash = await derive(password, row?.salt ?? new Uint8Array(16), 64);
    return !!row && timingSafeEqual(hash, row.hash);
  }

  return {
    setPassword,

    async changePassword(userId: string, current: string, password: string) {
      const key = `ubah|${userId}`;
      assertNotLocked(key);
      if (!(await passwordMatches(userId, current))) {
        countFailure(key);
        throw new ValidationError({current: 'Kata sandi saat ini salah.'});
      }
      failures.delete(key);
      await setPassword(userId, password);
    },

    /** `ip` kosong bila tidak bisa dipercaya; penguncian lalu hanya per email. */
    async login(email: string, password: string, ip = ''): Promise<{token: string; user: User} | null> {
      const address = email.trim().toLowerCase();
      const key = `${address}|${ip}`;
      assertNotLocked(key);
      if (ip) assertNotLocked(ip, MAX_IP_FAILURES);

      const member = (await members.findAll()).find((m) => m.email === address && m.isActive);
      if (!(await passwordMatches(member?.id, password)) || !member) {
        countFailure(key);
        if (ip) countFailure(ip);
        return null;
      }
      failures.delete(key);
      const token = randomBytes(32).toString('base64url');
      db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now());
      db.prepare('INSERT INTO sessions (token_hash, member_id, expires_at) VALUES (?, ?, ?)').run(
        sha256(token),
        member.id,
        now() + SESSION_SECONDS * 1000,
      );
      return {token, user: toUser(member)};
    },

    async userFor(token: string | undefined): Promise<User | null> {
      if (!token) return null;
      const row = db.prepare('SELECT member_id FROM sessions WHERE token_hash = ? AND expires_at > ?').get(sha256(token), now()) as
        | {member_id: string}
        | undefined;
      const member = row && (await members.findAll()).find((m) => m.id === row.member_id && m.isActive);
      return member ? toUser(member) : null;
    },

    logout(token: string) {
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
    },

    /** Bila tidak ada admin aktif yang bisa login, buat atau pulihkan admin dari environment. */
    async ensureAdmin(email: string | undefined, password: string | undefined) {
      const all = await members.findAll();
      const hasPassword = db.prepare('SELECT 1 FROM credentials WHERE member_id = ?');
      if (all.some((m) => m.role === 'admin' && m.isActive && hasPassword.get(m.id))) return;
      if (!email || !password || password.length < MIN_PASSWORD) {
        console.warn(`Belum ada admin yang bisa login. Isi ADMIN_EMAIL dan ADMIN_PASSWORD (min. ${MIN_PASSWORD}) di .env.local.`);
        return;
      }
      const key = email.trim().toLowerCase();
      const existing = all.find((m) => m.email === key);
      const admin: Member = {id: existing?.id ?? randomBytes(16).toString('hex'), name: existing?.name ?? 'Admin', email: key, role: 'admin', isActive: true};
      await members.save(admin);
      await setPassword(admin.id, password);
    },
  };
}

export type Auth = ReturnType<typeof createAuth>;
