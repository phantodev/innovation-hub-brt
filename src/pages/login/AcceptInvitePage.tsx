import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Form } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { Lock, User } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useSearchParams } from "react-router";
import { z } from "zod";

import { AuthPageHeader } from "@/features/auth/components/AuthPageHeader";
import { AuthPageShell } from "@/features/auth/components/AuthPageShell";
import { authApi } from "@/features/auth/api/auth.api";
import { AUTH_HOME } from "@/features/auth/types";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { authQueryKeys } from "@/features/auth/query-keys";
import { authService } from "@/features/auth/services/auth.service";
import { useQueryClient } from "@tanstack/react-query";
import { FormTextField } from "@/components/ui/FormTextField";
import { ButtonPendingSpinner } from "@/components/ui/ButtonPendingSpinner";
import { formSubmitButtonPrimary } from "@/styles/button";
import { ApiError } from "@/lib/api-client";

type AcceptInviteValues = {
  name: string;
  password: string;
  passwordConfirm: string;
};

export function AcceptInvitePage() {
  const { t } = useTranslation("auth");
  const [search] = useSearchParams();
  const token = search.get("token") ?? "";
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const schema = useMemo(
    () =>
      z
        .object({
          name: z.string().min(1),
          password: z.string().min(8),
          passwordConfirm: z.string().min(8),
        })
        .refine((v) => v.password === v.passwordConfirm, {
          message: "passwordMismatch",
          path: ["passwordConfirm"],
        }),
    [],
  );

  const { control, handleSubmit } = useForm<AcceptInviteValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", password: "", passwordConfirm: "" },
  });

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isAuthenticated || done) {
    return <Navigate to={AUTH_HOME} replace />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    setLoading(true);
    try {
      await authApi.acceptInvite({
        token,
        password: values.password,
        name: values.name.trim(),
      });
      const session = await authService.loadSession();
      queryClient.setQueryData(authQueryKeys.session(), session);
      setDone(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : t("genericError"));
    } finally {
      setLoading(false);
    }
  });

  return (
    <AuthPageShell>
      <AuthPageHeader title={t("acceptInviteTitle", { defaultValue: "Ativar conta" })} />
      <Form className="flex w-full flex-col gap-6" onSubmit={onSubmit}>
        <FormTextField
          control={control}
          name="name"
          label={t("name", { defaultValue: "Nome" })}
          icon={User}
          isDisabled={isLoading}
          tone="auth"
        />
        <FormTextField
          control={control}
          name="password"
          type="password"
          label={t("password")}
          icon={Lock}
          isDisabled={isLoading}
          tone="auth"
        />
        <FormTextField
          control={control}
          name="passwordConfirm"
          type="password"
          label={t("confirmPassword", { defaultValue: "Confirmar senha" })}
          icon={Lock}
          isDisabled={isLoading}
          tone="auth"
        />
        {error ? (
          <p className="text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          variant="primary"
          fullWidth
          isPending={isLoading}
          className={formSubmitButtonPrimary}
        >
          {({ isPending }) =>
            isPending ? <ButtonPendingSpinner /> : t("acceptInviteCta", { defaultValue: "Ativar" })
          }
        </Button>
      </Form>
    </AuthPageShell>
  );
}