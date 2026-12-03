import { Injectable, inject } from "@angular/core";
import { AuthChangeEvent, Session } from "@supabase/supabase-js";
import { SupabaseClientService } from "../../shared/services/supabase-client.service";

/** Pure I/O wrapper around Supabase auth. Holds no state — see auth.store.ts for that. */
@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly supabase = inject(SupabaseClientService);

  getSession() {
    return this.supabase.client.auth.getSession();
  }

  onAuthStateChange(
    callback: (event: AuthChangeEvent, session: Session | null) => void,
  ) {
    return this.supabase.client.auth.onAuthStateChange(callback);
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.client.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  }

  async signUp(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: this.appUrl() },
    });
    if (error) throw error;
  }

  async sendPasswordReset(email: string): Promise<void> {
    const { error } = await this.supabase.client.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: this.appUrl(),
      },
    );
    if (error) throw error;
  }

  /**
   * The app's root under its base href (/lichen/ on GitHub Pages). The bare origin is a
   * different site, and the shared auth-email hook tells Lichen's emails apart by this path.
   */
  private appUrl(): string {
    return document.baseURI;
  }

  async updatePassword(password: string): Promise<void> {
    const { error } = await this.supabase.client.auth.updateUser({ password });
    if (error) throw error;
  }

  async signOut(): Promise<void> {
    await this.supabase.client.auth.signOut();
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
