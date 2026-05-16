import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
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

import { supabase } from "@/lib/supabase"
import { RegisterSchema, type RegisterPayload } from "@/schemas/auth.schema"

export function RegisterPage() {
  const navigate = useNavigate()
  const form = useForm<RegisterPayload>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  })

  async function onSubmit(values: RegisterPayload) {
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
    })
    if (error) {
      toast.error(error.message)
      return
    }

    if (data.session) {
      toast.success("Account created")
      navigate("/issues", { replace: true })
      return
    }

    toast.success("Check your email to confirm your account.")
    navigate("/login", { replace: true })
  }

  return (
    <AuthCard
      title="Create account"
      subtitle="Enter your details to register"
      footer={
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            className="font-medium text-primary underline-offset-4 hover:underline"
            to="/login"
          >
            Sign in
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
              autoComplete="new-password"
              {...form.register("password")}
            />
          </FieldContent>
          <FieldError errors={[form.formState.errors.password]} />
        </Field>

        <Field data-invalid={!!form.formState.errors.confirmPassword}>
          <FieldLabel>Confirm password</FieldLabel>
          <FieldContent>
            <Input
              type="password"
              autoComplete="new-password"
              {...form.register("confirmPassword")}
            />
          </FieldContent>
          <FieldError errors={[form.formState.errors.confirmPassword]} />
        </Field>

        <AuthSubmitButton submitting={form.formState.isSubmitting}>
          Register
        </AuthSubmitButton>
      </form>
    </AuthCard>
  )
}
