import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Label } from "@workspace/ui/components/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Separator } from "@workspace/ui/components/separator"

export type FilterOption = {
  value: string
  label: string
}

type FilterPopoverProps = {
  title: string
  buttonLabel: string
  selectedValues: string[]
  options: FilterOption[]
  onToggle: (value: string) => void
}

export function FilterPopover({
  title,
  buttonLabel,
  selectedValues,
  options,
  onToggle,
}: FilterPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-10 min-w-30 justify-between"
          >
            <span>{buttonLabel}</span>
            {selectedValues.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {selectedValues.length}
              </span>
            )}
          </Button>
        }
      />
      <PopoverContent className="w-48 p-3" align="start">
        <div className="space-y-2">
          <p className="px-2 text-sm font-medium">{title}</p>
          <Separator />
          {options.map((option) => (
            <div
              key={option.value}
              className="flex items-center space-x-2 px-2 py-1.5"
            >
              <Checkbox
                id={`${buttonLabel.toLowerCase()}-${option.value}`}
                checked={selectedValues.includes(option.value)}
                onCheckedChange={() => onToggle(option.value)}
              />
              <Label
                htmlFor={`${buttonLabel.toLowerCase()}-${option.value}`}
                className="flex-1 cursor-pointer text-sm"
              >
                {option.label}
              </Label>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}
