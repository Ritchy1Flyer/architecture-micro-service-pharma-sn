import { LucideIcon } from '@tabler/icons-react';
import { ReactNode } from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
}

export const KpiCard = ({ title, value, icon: Icon, trend, trendUp, color = 'primary' }: KpiCardProps) => {
  return (
    <div className="card kpi-card">
      <div className="card-body">
        <div className="d-flex align-items-center">
          <div className="subheader">{title}</div>
        </div>
        <div className="d-flex align-items-baseline mt-2">
          <div className="h1 mb-0 me-2">{value}</div>
          {trend && (
            <div className="me-auto">
              <span className={`text-${trendUp ? 'success' : 'danger'} d-inline-flex align-items-center lh-1`}>
                {trend}
              </span>
            </div>
          )}
        </div>
      </div>
      <div className={`card-chart-bg bg-${color}-lt`}></div>
    </div>
  );
};
