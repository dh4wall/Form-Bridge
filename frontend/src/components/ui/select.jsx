import * as React from "react"
import { cn } from "@/lib/utils"

export const Select = ({ children, onValueChange }) => {
    const [open, setOpen] = React.useState(false);
    const [val, setVal] = React.useState("");

    const handleSelect = (value, children) => {
        setVal(value);
        onValueChange(value);
        setOpen(false);
    }
    
    return (
        <div className="relative">
            {React.Children.map(children, child => 
                React.cloneElement(child, { open, setOpen, val, handleSelect })
            )}
        </div>
    )
}

export const SelectTrigger = ({ children, open, setOpen, className }) => (
    <button type="button" onClick={() => setOpen(!open)} className={cn("flex h-10 w-full items-center justify-between rounded-md border border-input bg-background text-foreground px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50", className)}>
        {children}
    </button>
)

export const SelectValue = ({ placeholder, val }) => <span>{val || placeholder}</span>

export const SelectContent = ({ children, open, handleSelect }) => {
    if (!open) return null;
    return (
        <div className="absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-80 w-full mt-1">
            <div className="p-1">
                {React.Children.map(children, child => React.cloneElement(child, { handleSelect }))}
            </div>
        </div>
    )
}

export const SelectItem = ({ value, children, handleSelect }) => (
    <div onClick={() => handleSelect(value, children)} className="relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent hover:text-accent-foreground cursor-pointer">
        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center"></span>
        {children}
    </div>
)