import { z } from "zod";

/**
 * Data needed to create an account. The username rejects "@": an email typed
 * here would be tied to the account without proving it belongs to the person.
 */
export const newAccountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre y apellido.")
    .max(100, "El nombre es demasiado largo."),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9](?:[a-z0-9._-]{1,28})[a-z0-9]$/,
      "El usuario debe tener entre 3 y 30 letras sin tilde, números, puntos o guiones.",
    ),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres.")
    // Supabase stores passwords with bcrypt, which only reads 72 bytes.
    .refine((value) => Buffer.byteLength(value) <= 72, "La contraseña es demasiado larga."),
});
