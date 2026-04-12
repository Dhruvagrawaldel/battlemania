export type AuthResponse =
    | { error: string; success?: never; message?: never }
    | { success: true; message: string; error?: never }
