import { Link } from 'react-router-dom'
import type { ComponentProps, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'outlineLight'
type ButtonSize = 'md' | 'lg'

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-champagne text-bg hover:bg-champagne-soft shadow-[var(--shadow-lift)] hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:bg-champagne',
  secondary:
    'bg-transparent text-text border border-line hover:border-champagne hover:text-text disabled:pointer-events-none disabled:opacity-45',
  ghost:
    'bg-surface text-text hover:bg-elevated disabled:pointer-events-none disabled:opacity-45',
  inverse:
    'bg-text text-bg hover:bg-text-soft shadow-[var(--shadow-lift)] hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-45',
  outlineLight:
    'bg-transparent text-text border border-text/25 hover:border-champagne-soft hover:text-text disabled:pointer-events-none disabled:opacity-45',
}

const sizes: Record<ButtonSize, string> = {
  md: 'h-11 px-6 text-[0.875rem]/[line-height:1]',
  lg: 'h-12 px-8 text-[0.875rem]/[line-height:1] sm:text-[0.95rem]',
}

type CommonProps = {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
}

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<'button'>, 'children' | 'className'> & {
    href?: undefined
    to?: undefined
  }

type ButtonAsAnchor = CommonProps &
  Omit<ComponentProps<'a'>, 'children' | 'className' | 'href'> & {
    href: string
    to?: undefined
  }

type ButtonAsLink = CommonProps & {
  to: string
  href?: undefined
  target?: string
  rel?: string
  onClick?: () => void
  [dataAttr: `data-${string}`]: string | undefined
}

type ButtonProps = ButtonAsButton | ButtonAsAnchor | ButtonAsLink

function classes(
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string,
) {
  return [
    'inline-grid place-items-center rounded-full text-center font-medium tracking-[0.04em] transition-all duration-300 ease-out',
    'py-0 leading-none',
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champagne',
    variants[variant],
    sizes[size],
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export function Button(props: ButtonProps) {
  const { children, variant = 'primary', size = 'md', className } = props
  const cls = classes(variant, size, className)

  if ('to' in props && props.to) {
    const {
      to,
      onClick,
      children: _c,
      variant: _v,
      size: _s,
      className: _cl,
      href: _h,
      ...rest
    } = props
    return (
      <Link to={to} className={cls} onClick={onClick} {...rest}>
        <span className="leading-none">{children}</span>
      </Link>
    )
  }

  if ('href' in props && props.href) {
    const {
      href,
      target,
      rel,
      children: _c,
      variant: _v,
      size: _s,
      className: _cl,
      to: _t,
      ...rest
    } = props
    return (
      <a href={href} target={target} rel={rel} className={cls} {...rest}>
        <span className="leading-none">{children}</span>
      </a>
    )
  }

  const {
    type = 'button',
    children: _c,
    variant: _v,
    size: _s,
    className: _cl,
    href: _h,
    to: _t,
    ...rest
  } = props as ButtonAsButton

  return (
    <button type={type} className={cls} {...rest}>
      <span className="leading-none">{children}</span>
    </button>
  )
}
