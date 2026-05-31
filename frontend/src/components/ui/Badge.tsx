interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger'
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-neutral-100 text-neutral-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700',
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full ${variants[variant]}`}>
      {children}
    </span>
  )
}

const statusMap: Record<string, { label: string; variant: BadgeProps['variant'] }> = {
  PENDING: { label: '待付款', variant: 'warning' },
  PAID: { label: '已付款', variant: 'success' },
  SHIPPED: { label: '已出貨', variant: 'default' },
  DELIVERED: { label: '已送達', variant: 'success' },
  CANCELLED: { label: '已取消', variant: 'danger' },
}

export function OrderStatusBadge({ status }: { status: string }) {
  const { label, variant } = statusMap[status] || { label: status, variant: 'default' as const }
  return <Badge variant={variant}>{label}</Badge>
}
