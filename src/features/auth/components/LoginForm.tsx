import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Checkbox, Form } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { Lock, Mail, TriangleAlert } from "lucide-react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

import { env } from "@/config/env";

import { FormTextField } from "@/components/ui/FormTextField";
import { ButtonPendingSpinner } from "@/components/ui/ButtonPendingSpinner";
import { useLogin } from "@/features/auth/hooks/useLogin";
import { createLoginSchema, type LoginFormValues } from "@/features/auth/validation/login.schema";
import { formSubmitButtonPrimary } from "@/styles/button";

export function LoginForm() {
  const { t } = useTranslation("auth");
  const { login, error, isLoading } = useLogin();
  const isPending = isLoading;
  const visibleErrorKey = error?.messageKey ?? null;
  const schema = useMemo(() => createLoginSchema(t), [t]);

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit((values) => {
    login(values.email, values.password);
  });

  return (
    <Form className="flex w-full flex-col gap-6" validationBehavior="aria" onSubmit={onSubmit}>
      <FormTextField
        control={control}
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        icon={Mail}
        isDisabled={isPending}
        tone="auth"
      />

      <FormTextField
        control={control}
        name="password"
        type="password"
        label={t("password")}
        placeholder="••••••••"
        icon={Lock}
        isDisabled={isPending}
        tone="auth"
      />

      <div className="flex items-center text-sm text-foreground">
        <Checkbox aria-label={t("rememberMe")}>{t("rememberMe")}</Checkbox>
      </div>

      {visibleErrorKey ? (
        <p
          className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          role="alert"
        >
          <TriangleAlert className="size-4 shrink-0" aria-hidden />
          {t(visibleErrorKey)}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        fullWidth
        isPending={isPending}
        isDisabled={isPending}
        className={formSubmitButtonPrimary}
        aria-label={t("signIn")}
      >
        {({ isPending }) => (isPending ? <ButtonPendingSpinner /> : t("signIn"))}
      </Button>

      {env.useMockApi ? (
        <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-center text-xs leading-relaxed text-muted">
          {t("demoAccountsHint")}
        </p>
      ) : null}

    </Form>
  );
}
