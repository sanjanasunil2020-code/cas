import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Button({ className, variant = 'primary', size = 'default', children, ...props }) {
    const baseStyles = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accentBlue disabled:pointer-events-none disabled:opacity-50";

    const variants = {
        primary: "bg-primaryText text-white hover:bg-black/90 shadow-sm",
        secondary: "bg-secondaryBg text-primaryText hover:bg-gray-200 border border-border shadow-sm",
        ghost: "hover:bg-secondaryBg text-primaryText",
        outline: "border border-border bg-transparent hover:bg-secondaryBg text-primaryText"
    };

    const sizes = {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9"
    };

    return (
        <button
            className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
            {...props}
        >
            {children}
        </button>
    );
}
