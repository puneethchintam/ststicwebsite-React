import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { TrendingUp, Users, PieChart } from 'lucide-react';

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const ChartView = ({ trends, topCustomers, categoriesSpread, theme }) => {
  const isDark = theme === 'dark';
  const gridColor = isDark ? '#1e293b' : '#f1f5f9';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  // Chart configuration defaults
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: textColor,
          font: { family: 'Inter', size: 11, weight: 500 }
        }
      },
      tooltip: {
        backgroundColor: isDark ? '#131c2e' : '#fff',
        titleColor: isDark ? '#fff' : '#0f172a',
        bodyColor: isDark ? '#94a3b8' : '#475569',
        borderColor: isDark ? '#1e293b' : '#e2e8f0',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        font: { family: 'Inter' }
      }
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
      }
    }
  };

  // 1. Line Chart: Revenue Trends
  const trendLabels = trends.map(t => t.month);
  const lineChartData = {
    labels: trendLabels,
    datasets: [
      {
        label: 'Settled Payments',
        data: trends.map(t => t.paid),
        borderColor: '#10b981', // success emerald
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        fill: true,
        tension: 0.35,
        borderWidth: 2
      },
      {
        label: 'Outstanding Billings',
        data: trends.map(t => t.outstanding),
        borderColor: '#fb923c', // warning amber
        backgroundColor: 'rgba(251, 146, 60, 0.05)',
        fill: true,
        tension: 0.35,
        borderWidth: 2
      }
    ]
  };

  // 2. Doughnut Chart: Category spread
  const doughnutData = {
    labels: categoriesSpread.map(c => c.name),
    datasets: [
      {
        data: categoriesSpread.map(c => c.value),
        backgroundColor: [
          '#f59e0b', // Amber
          '#10b981', // Emerald
          '#3b82f6', // Blue
          '#a855f7', // Purple
          '#ec4899', // Pink
          '#64748b'  // Slate
        ],
        borderWidth: isDark ? 2 : 1,
        borderColor: isDark ? '#131c2e' : '#fff'
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: textColor,
          font: { family: 'Inter', size: 10 },
          boxWidth: 10,
          padding: 8
        }
      }
    },
    cutout: '65%'
  };

  // 3. Horizontal Bar Chart: Top Clients
  const barChartData = {
    labels: topCustomers.map(c => c.name),
    datasets: [
      {
        label: 'Collected Payments',
        data: topCustomers.map(c => c.paid),
        backgroundColor: '#10b981',
        borderRadius: 6
      },
      {
        label: 'Outstanding Billings',
        data: topCustomers.map(c => c.total - c.paid),
        backgroundColor: '#f59e0b',
        borderRadius: 6
      }
    ]
  };

  const barOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: textColor,
          font: { family: 'Inter', size: 10 }
        }
      }
    },
    scales: {
      x: {
        stacked: true,
        grid: { color: gridColor },
        ticks: { color: textColor }
      },
      y: {
        stacked: true,
        grid: { display: false },
        ticks: { color: textColor }
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="fade-in">
      <div className="charts-grid">
        {/* Trend Area Chart */}
        <div className="chart-card">
          <div className="chart-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} style={{ color: 'var(--primary)' }} />
              <span>Billing & Collections Trend</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Month-over-Month
            </span>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            {trends && trends.length > 0 ? (
              <Line data={lineChartData} options={chartOptions} />
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                No trend details available
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown Doughnut */}
        <div className="chart-card">
          <div className="chart-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChart size={18} style={{ color: 'var(--success)' }} />
              <span>Revenue by Service</span>
            </div>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            {categoriesSpread && categoriesSpread.length > 0 ? (
              <Doughnut data={doughnutData} options={doughnutOptions} />
            ) : (
              <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
                No segment categories
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Customers Bar */}
      <div className="chart-card" style={{ minHeight: '300px' }}>
        <div className="chart-title">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users size={18} style={{ color: 'var(--info)' }} />
            <span>Top Clients by Billing Volume</span>
          </div>
        </div>
        <div style={{ flex: 1, position: 'relative' }}>
          {topCustomers && topCustomers.length > 0 ? (
            <Bar data={barChartData} options={barOptions} />
          ) : (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-tertiary)' }}>
              No customer aggregates
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChartView;
