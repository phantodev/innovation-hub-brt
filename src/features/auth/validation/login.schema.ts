import type { TFunction } from "i18next";
import { z } from "zod";

import { EMAIL_PATTERN, PASSWORD_MIN_LENGTH } from "./constants";

export type LoginFormValues = {
  email: string;
  password: string;
};

export function createLoginSchema(t: TFunction<"auth">) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t("validation.emailRequired"))
      .refine((value) => EMAIL_PATTERN.test(value), {
        message: t("validation.emailInvalid"),
      }),
    password: z
      .string()
      .min(1, t("validation.passwordRequired"))
      .min(
        PASSWORD_MIN_LENGTH,
        t("validation.passwordMinLength", { min: PASSWORD_MIN_LENGTH }),
      ),
  });
}

export type LoginSchema = ReturnType<typeof createLoginSchema>;
