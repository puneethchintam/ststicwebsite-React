import React from 'react';
import { DollarSign, CheckCircle2, AlertCircle, Clock, TrendingUp } from 'lucide-react';

const Metrics = ({ metrics }) => {
  const { totalInvoiced, totalPaid, totalPending, totalOverdue, invoiceCount, averageInvoice } = metrics;

  // Formatting helpers
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const paidRatio = totalInvoiced ? (totalPaid / totalInvoiced) * 100 : 0;
  const overdueRatio = totalInvoiced ? (totalOverdue / totalInvoiced) * 100 : 0;

  const cards = [
    {
      title: 'Total Invoiced',
      val: formatCurrency(totalInvoiced),
      sub: `${invoiceCount} Invoices generated`,
      icon: DollarSign,
      color: 'var(--primary)',
      bg: 'var(--primary-light)',
      barColor: 'var(--primary)',
      ratio: 100
    },
    {
      title: 'Settled / Paid',
      val: formatCurrency(totalPaid),
      sub: `${Math.round(paidRatio)}% of billing collected`,
      icon: CheckCircle2,
      color: 'var(--success)',
      bg: 'var(--success-light)',
      barColor: 'var(--success)',
      ratio: paidRatio
    },
    {
      title: 'Pending (Unpaid)',
      val: formatCurrency(totalPending),
      sub: `Awaiting customer clearing`,
      icon: Clock,
      color: 'var(--warning)',
      bg: 'var(--warning-light)',
      barColor: 'var(--warning)',
      ratio: totalInvoiced ? (totalPending / totalInvoiced) * 100 : 0
    },
    {
      title: 'Overdue Amount',
      val: formatCurrency(totalOverdue),
      sub: `${Math.round(overdueRatio)}% requires recovery`,
      icon: AlertCircle,
      color: 'var(--danger)',
      bg: 'var(--danger-light)',
      barColor: 'var(--danger)',
      ratio: overdueRatio
    }
  ];

  return (
    <div className="metrics-grid fade-in">
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div key={i} className="metric-card">
            <div className="metric-header">
              <span>{c.title}</span>
              <div className="metric-icon-box" style={{ background: c.bg, color: c.color }}>
                <Icon size={18} />
              </div>
            </div>
            
            <div className="metric-val">{c.val}</div>
            
            {/* Progress track */}
            <div style={{
              width: '100%',
              height: '4px',
              background: 'var(--bg-tertiary)',
              borderRadius: '99px',
              overflow: 'hidden',
              margin: '0.5rem 0'
            }}>
              <div style={{
                height: '100%',
                width: `${c.ratio}%`,
                background: c.barColor,
                borderRadius: '99px',
                transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
              }}></div>
            </div>

            <div className="metric-sub">
              {c.title === 'Settled / Paid' && paidRatio > 70 ? (
                <span style={{ color: 'var(--success)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                  <TrendingUp size={10} /> Strong health
                </span>
              ) : null}
              {c.title === 'Overdue Amount' && overdueRatio > 25 ? (
                <span style={{ color: 'var(--danger)', fontWeight: 600 }}>⚠️ Critical recovery needed</span>
              ) : null}
              <span>{c.sub}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Metrics;
