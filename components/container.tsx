import { cn } from "@/lib/utils"

export const Container = ({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1300px] px-4", className)}
      {...props}
    >
      {children}
    </div>
  )
}
