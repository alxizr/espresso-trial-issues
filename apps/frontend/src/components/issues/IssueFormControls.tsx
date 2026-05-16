import { AlertCircle, CheckCircle2, Circle, Clock, Loader2 } from "lucide-react"

import type {
  FieldError as ReactHookFormFieldError,
  UseFormRegister,
} from "react-hook-form"
import type { LucideIcon } from "lucide-react"
import type { CreateIssuePayload, Severity, Status } from "@workspace/types"
import { Button } from "@workspace/ui/components/button"
import {
  Field,
  FieldContent,
  FieldError,
  FieldLabel,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import {
  RadioGroup,
  RadioGroupItem,
} from "@workspace/ui/components/radio-group"
import { Textarea } from "@workspace/ui/components/textarea"

import { isSeverity, isStatus } from "@/types/issues"

type TextFieldName = "title" | "site"

type IssueTextFieldProps = {
  name: TextFieldName
  label: string
  placeholder: string
  icon: LucideIcon
  register: UseFormRegister<CreateIssuePayload>
  error?: ReactHookFormFieldError
}

export function IssueTextField({
  name,
  label,
  placeholder,
  icon: Icon,
  register,
  error,
}: IssueTextFieldProps) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel>{label}</FieldLabel>
      <FieldContent>
        <div className="relative">
          <Input
            {...register(name)}
            placeholder={placeholder}
            className="h-11 pl-12"
          />
          <Icon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </FieldContent>
      <FieldError errors={[error]} />
    </Field>
  )
}

export function IssueTextareaField({
  register,
  error,
}: {
  register: UseFormRegister<CreateIssuePayload>
  error?: ReactHookFormFieldError
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel>Description</FieldLabel>
      <FieldContent>
        <Textarea
          rows={5}
          {...register("description")}
          placeholder="Provide a detailed description including steps to reproduce, expected behavior, and actual behavior..."
          className="min-h-40 resize-none"
        />
      </FieldContent>
      <FieldError errors={[error]} />
    </Field>
  )
}

const severityOptions: Array<{
  value: Severity
  label: string
  description: string
  icon: LucideIcon
  className: string
  iconClassName: string
  labelClassName: string
  descriptionClassName: string
}> = [
  {
    value: "minor",
    label: "Minor",
    description: "Low impact",
    icon: CheckCircle2,
    className:
      "border-green-200 bg-card peer-aria-checked:border-green-600 peer-aria-checked:bg-green-100 hover:border-green-300 hover:bg-green-50 dark:border-green-900 dark:peer-aria-checked:bg-green-950/60 dark:hover:bg-green-950/40",
    iconClassName: "text-green-500 peer-aria-checked:text-green-600",
    labelClassName: "text-green-700 peer-aria-checked:text-green-800",
    descriptionClassName: "text-green-600",
  },
  {
    value: "major",
    label: "Major",
    description: "Medium impact",
    icon: AlertCircle,
    className:
      "border-orange-200 bg-card peer-aria-checked:border-orange-600 peer-aria-checked:bg-orange-100 hover:border-orange-300 hover:bg-orange-50 dark:border-orange-900 dark:peer-aria-checked:bg-orange-950/60 dark:hover:bg-orange-950/40",
    iconClassName: "text-orange-500 peer-aria-checked:text-orange-600",
    labelClassName: "text-orange-700 peer-aria-checked:text-orange-800",
    descriptionClassName: "text-orange-600",
  },
  {
    value: "critical",
    label: "Critical",
    description: "High impact",
    icon: AlertCircle,
    className:
      "border-red-200 bg-card peer-aria-checked:border-red-600 peer-aria-checked:bg-red-100 hover:border-red-300 hover:bg-red-50 dark:border-red-900 dark:peer-aria-checked:bg-red-950/60 dark:hover:bg-red-950/40",
    iconClassName: "text-red-500 peer-aria-checked:text-red-600",
    labelClassName: "text-red-700 peer-aria-checked:text-red-800",
    descriptionClassName: "text-red-600",
  },
]

export function SeveritySelector({
  value,
  onChange,
  error,
}: {
  value: Severity
  onChange: (value: Severity) => void
  error?: ReactHookFormFieldError
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel>Severity</FieldLabel>
      <FieldContent>
        <RadioGroup
          value={value}
          onValueChange={(nextValue) => {
            if (isSeverity(nextValue)) onChange(nextValue)
          }}
          className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3"
        >
          {severityOptions.map((option) => {
            const Icon = option.icon
            return (
              <div className="relative h-full" key={option.value}>
                <RadioGroupItem
                  value={option.value}
                  id={`severity-${option.value}`}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={`severity-${option.value}`}
                  className={`flex h-full min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-all ${option.className}`}
                >
                  <Icon
                    className={`mb-2 h-6 w-6 transition-all ${option.iconClassName}`}
                  />
                  <span
                    className={`font-semibold transition-colors ${option.labelClassName}`}
                  >
                    {option.label}
                  </span>
                  <span
                    className={`mt-1 text-center text-xs ${option.descriptionClassName}`}
                  >
                    {option.description}
                  </span>
                </Label>
              </div>
            )
          })}
        </RadioGroup>
      </FieldContent>
      <FieldError errors={[error]} />
    </Field>
  )
}

const statusOptions: Array<{
  value: Status
  label: string
  description: string
  icon: LucideIcon
  className: string
  iconClassName: string
  labelClassName: string
  descriptionClassName: string
}> = [
  {
    value: "open",
    label: "Open",
    description: "Needs review",
    icon: Circle,
    className:
      "border-blue-200 bg-card peer-aria-checked:border-blue-600 peer-aria-checked:bg-blue-100 hover:border-blue-300 hover:bg-blue-50 dark:border-blue-900 dark:peer-aria-checked:bg-blue-950/60 dark:hover:bg-blue-950/40",
    iconClassName: "text-blue-500 peer-aria-checked:text-blue-600",
    labelClassName: "text-blue-700 peer-aria-checked:text-blue-800",
    descriptionClassName: "text-blue-600",
  },
  {
    value: "in_progress",
    label: "In Progress",
    description: "Being handled",
    icon: Clock,
    className:
      "border-yellow-200 bg-card peer-aria-checked:border-yellow-600 peer-aria-checked:bg-yellow-100 hover:border-yellow-300 hover:bg-yellow-50 dark:border-yellow-900 dark:peer-aria-checked:bg-yellow-950/60 dark:hover:bg-yellow-950/40",
    iconClassName: "text-yellow-500 peer-aria-checked:text-yellow-600",
    labelClassName: "text-yellow-700 peer-aria-checked:text-yellow-800",
    descriptionClassName: "text-yellow-600",
  },
  {
    value: "resolved",
    label: "Resolved",
    description: "Completed",
    icon: CheckCircle2,
    className:
      "border-green-200 bg-card peer-aria-checked:border-green-600 peer-aria-checked:bg-green-100 hover:border-green-300 hover:bg-green-50 dark:border-green-900 dark:peer-aria-checked:bg-green-950/60 dark:hover:bg-green-950/40",
    iconClassName: "text-green-500 peer-aria-checked:text-green-600",
    labelClassName: "text-green-700 peer-aria-checked:text-green-800",
    descriptionClassName: "text-green-600",
  },
]

export function StatusSelector({
  value,
  onChange,
  error,
}: {
  value: Status
  onChange: (value: Status) => void
  error?: ReactHookFormFieldError
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel>Status</FieldLabel>
      <FieldContent>
        <RadioGroup
          value={value}
          onValueChange={(nextValue) => {
            if (isStatus(nextValue)) onChange(nextValue)
          }}
          className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-3"
        >
          {statusOptions.map((option) => {
            const Icon = option.icon
            return (
              <div className="relative h-full" key={option.value}>
                <RadioGroupItem
                  value={option.value}
                  id={`status-${option.value}`}
                  className="peer sr-only"
                />
                <Label
                  htmlFor={`status-${option.value}`}
                  className={`flex h-full min-h-28 cursor-pointer flex-col items-center justify-center rounded-lg border-2 p-4 text-center transition-all ${option.className}`}
                >
                  <Icon
                    className={`mb-2 h-6 w-6 transition-all ${option.iconClassName}`}
                  />
                  <span
                    className={`font-semibold transition-colors ${option.labelClassName}`}
                  >
                    {option.label}
                  </span>
                  <span
                    className={`mt-1 text-center text-xs ${option.descriptionClassName}`}
                  >
                    {option.description}
                  </span>
                </Label>
              </div>
            )
          })}
        </RadioGroup>
      </FieldContent>
      <FieldError errors={[error]} />
    </Field>
  )
}

export function IssueSubmitButton({
  isEditing,
  pending,
}: {
  isEditing: boolean
  pending: boolean
}) {
  return (
    <div className="pt-4">
      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full text-base font-medium"
        size="lg"
      >
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {isEditing ? "Saving changes..." : "Creating issue..."}
          </>
        ) : isEditing ? (
          <>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            Save Changes
          </>
        ) : (
          <>
            <AlertCircle className="mr-2 h-4 w-4" />
            Create Issue
          </>
        )}
      </Button>
    </div>
  )
}
