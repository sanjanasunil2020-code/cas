import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

export function Layout({ children, className }) {
    return (
        <div className={twMerge(clsx("mx-auto max-w-5xl px-4 py-8 md:px-8", className))}>
            {children}
        </div>
    );
}

export function AuthLayout({ children }) {
    return (
        <div className="flex min-h-[80vh] flex-col items-center justify-center py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
                {children}
            </div>
        </div>
    );
}
