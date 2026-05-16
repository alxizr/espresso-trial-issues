import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { AuthCard } from "@/components/auth/AuthCard"
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton"
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"

import { getSafeInternalRedirect } from "@/lib/redirect"
import { supabase } from "@/lib/supabase"
import { LoginSchema, type LoginPayload } from "@/schemas/auth.schema"

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const fromLocation = (location.state as { from?: Location } | undefined)?.from
  const redirectParam = new URLSearchParams(location.search).get("redirect")
  const from = getSafeInternalRedirect(
    redirectParam ??
      (fromLocation
        ? `${fromLocation.pathname}${fromLocation.search}${fromLocation.hash}`
        : undefined)
  )

  const form = useForm<LoginPayload>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { email: "", password: "" },
  })

  async function onSubmit(values: LoginPayload) {
    const { error } = await supabase.auth.signInWithPassword(values)
    if (error) {
      toast.error(error.message)
      return
    }
    navigate(from ?? "/issues", { replace: true })
  }

  return (
    <AuthCard
      title="Trial Issue Log"
      subtitle="Sign in to your account"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Don't have an account?{" "}
          <Link
            className="font-medium text-primary underline-offset-4 hover:underline"
            to="/register"
          >
            Register
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
        <Field data-invalid={!!form.formState.errors.email}>
          <FieldLabel>Email</FieldLabel>
          <FieldContent>
            <Input
              type="email"
              autoComplete="email"
              {...form.register("email")}
            />
          </FieldContent>
          <FieldError errors={[form.formState.errors.email]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.password}>
          <FieldLabel>Password</FieldLabel>
          <FieldContent>
            <Input
              type="password"
              autoComplete="current-password"
              {...form.register("password")}
            />
          </FieldContent>
          <FieldError errors={[form.formState.errors.password]} />
        </Field>

        <AuthSubmitButton submitting={form.formState.isSubmitting}>
          Sign in
        </AuthSubmitButton>
      </form>
    </AuthCard>
  )
}
