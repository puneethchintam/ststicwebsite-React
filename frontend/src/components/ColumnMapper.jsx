import React, { useState, useEffect } from 'react';
import { AlertTriangle, ChevronRight, HelpCircle } from 'lucide-react';

const ColumnMapper = ({ mappingPayload, onConfirm, onCancel }) => {
  const { headers, rawRows, suggestedMappings, isLocalFallback } = mappingPayload;
  const [columnMap, setColumnMap] = useState({
    id: '',
    customer: '',
    date: '',
    dueDate: '',
    amount: '',
    status: '',
    category: ''
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (suggestedMappings) {
      setColumnMap(prev => ({
        ...prev,
        ...suggestedMappings
      }));
    }
  }, [suggestedMappings]);

  const handleSelectChange = (field, val) => {
    setColumnMap(prev => ({
      ...prev,
      [field]: val
    }));
    setErrorMsg('');
  };

  const validateAndSubmit = async () => {
    // Critical validation
    if (!columnMap.customer) {
      setErrorMsg('Customer/Client column is required.');
      return;
    }
    if (!columnMap.amount) {
      setErrorMsg('Amount/Value column is required.');
      return;
    }
    if (!columnMap.date) {
      setErrorMsg('Invoice/Billing Date column is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      if (isLocalFallback) {
        // Run local parsing engine calculations
        // Map headers to indices
        const mappingIndices = {
          id: headers.indexOf(columnMap.id),
          customer: headers.indexOf(columnMap.customer),
          date: headers.indexOf(columnMap.date),
          dueDate: headers.indexOf(columnMap.dueDate),
          amount: headers.indexOf(columnMap.amount),
          status: headers.indexOf(columnMap.status),
          category: headers.indexOf(columnMap.category)
        };

        // Standard parser operations
        const invoices = localParseRows([headers, ...rawRows], mappingIndices);
        const metrics = localCalculateMetrics(invoices);
        
        onConfirm(metrics);
      } else {
        // Call backend confirmation endpoint
        const response = await fetch('/api/confirm-mapping', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            headers,
            rawRows,
            columnMap
          })
        });

        if (!response.ok) {
          const err = await response.json();
          throw new Error(err.error || 'Failed to apply column bindings');
        }

        const data = await response.json();
        onConfirm(data);
      }
    } catch (err) {
      setErrorMsg(err.message);
      setIsSubmitting(false);
    }
  };

  // Duplicate helper logic inside Local context for self-contained manual alignment
  const localParseRows = (allRows, mapping) => {
    const headers = allRows[0];
    const dataRows = allRows.slice(1);
    const invoices = [];

    dataRows.forEach((row, index) => {
      if (row.filter(cell => cell !== '').length === 0) return;

      let invId = mapping.id !== -1 ? String(row[mapping.id] || '').trim() : '';
      if (!invId) invId = `INV-${new Date().getFullYear()}-${1000 + index}`;

      const customer = String(row[mapping.customer] || 'Generic Client').trim();
      
      let dateStr = '2026-05-01';
      if (mapping.date !== -1 && row[mapping.date]) {
        dateStr = parseExcelDateValue(row[mapping.date]);
      }

      let dueDateStr = '';
      if (mapping.dueDate !== -1 && row[mapping.dueDate]) {
        dueDateStr = parseExcelDateValue(row[mapping.dueDate]);
      } else {
        const temp = new Date(dateStr);
        temp.setDate(temp.getDate() + 30);
        dueDateStr = temp.toISOString().split('T')[0];
      }

      let amountVal = parseFloat(String(row[mapping.amount]).replace(/[^0-9.-]/g, '')) || 0;
      amountVal = Math.round(amountVal * 100) / 100;

      let status = 'Pending';
      if (mapping.status !== -1 && row[mapping.status]) {
        const rawStatus = String(row[mapping.status]).trim().toLowerCase();
        if (['paid', 'yes', 'settled', 'complete'].includes(rawStatus)) {
          status = 'Paid';
        } else if (['overdue', 'late', 'expired'].includes(rawStatus)) {
          status = 'Overdue';
        } else {
          status = 'Pending';
        }
      } else {
        const today = new Date();
        const due = new Date(dueDateStr);
        if (due < today) status = 'Overdue';
      }

      let category = 'Other';
      if (mapping.category !== -1 && row[mapping.category]) {
        category = String(row[mapping.category]).trim();
        if (category.length > 30) category = category.slice(0, 27) + '...';
      }

      invoices.push({
        id: invId,
        customer,
        date: dateStr,
        dueDate: dueDateStr,
        amount: amountVal,
        status,
        category,
        description: mapping.category !== -1 ? String(row[mapping.category]) : 'Billed services'
      });
    });

    return invoices;
  };

  const parseExcelDateValue = (val) => {
    if (typeof val === 'number') {
      const utcDays  = Math.floor(val - 25569);
      const utcValue = utcDays * 86400;
      const dateInfo = new Date(utcValue * 1000);
      return dateInfo.toISOString().split('T')[0];
    }
    const parsed = Date.parse(val);
    if (!isNaN(parsed)) return new Date(parsed).toISOString().split('T')[0];
    return '2026-05-01';
  };

  const localCalculateMetrics = (invoices) => {
    let totalInvoiced = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalOverdue = 0;

    invoices.forEach(inv => {
      const amt = parseFloat(inv.amount) || 0;
      totalInvoiced += amt;
      if (inv.status === 'Paid') totalPaid += amt;
      else if (inv.status === 'Pending') totalPending += amt;
      else if (inv.status === 'Overdue') totalOverdue += amt;
    });

    const monthlyData = {};
    invoices.forEach(inv => {
      const monthName = new Date(inv.date).toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthlyData[monthName]) {
        monthlyData[monthName] = { month: monthName, paid: 0, outstanding: 0, total: 0 };
      }
      const amt = parseFloat(inv.amount) || 0;
      monthlyData[monthName].total += amt;
      if (inv.status === 'Paid') monthlyData[monthName].paid += amt;
      else monthlyData[monthName].outstanding += amt;
    });

    const trends = Object.values(monthlyData).sort((a, b) => {
      const parseMonth = (mStr) => {
        const parts = mStr.split(' ');
        return new Date(Date.parse(parts[0] + " 1, 20" + parts[1]));
      };
      return parseMonth(a.month) - parseMonth(b.month);
    });

    const customerTotals = {};
    invoices.forEach(inv => {
      if (!customerTotals[inv.customer]) {
        customerTotals[inv.customer] = { name: inv.customer, total: 0, paid: 0, count: 0 };
      }
      const amt = parseFloat(inv.amount) || 0;
      customerTotals[inv.customer].total += amt;
      customerTotals[inv.customer].count += 1;
      if (inv.status === 'Paid') customerTotals[inv.customer].paid += amt;
    });
    const topCustomers = Object.values(customerTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const categoryTotals = {};
    invoices.forEach(inv => {
      if (!categoryTotals[inv.category]) categoryTotals[inv.category] = 0;
      categoryTotals[inv.category] += parseFloat(inv.amount) || 0;
    });
    const categoriesSpread = Object.keys(categoryTotals).map(cat => ({
      name: cat,
      value: Math.round(categoryTotals[cat] * 100) / 100
    }));

    return {
      metrics: {
        totalInvoiced: Math.round(totalInvoiced * 100) / 100,
        totalPaid: Math.round(totalPaid * 100) / 100,
        totalPending: Math.round(totalPending * 100) / 100,
        totalOverdue: Math.round(totalOverdue * 100) / 100,
        invoiceCount: invoices.length,
        averageInvoice: invoices.length ? Math.round((totalInvoiced / invoices.length) * 100) / 100 : 0
      },
      invoices,
      trends,
      topCustomers,
      categoriesSpread
    };
  };

  const fields = [
    { name: 'customer', label: 'Customer / Client Name', required: true, desc: 'Identifies the billed customer' },
    { name: 'amount', label: 'Invoice Amount ($)', required: true, desc: 'Numeric invoice total value' },
    { name: 'date', label: 'Billing Issue Date', required: true, desc: 'Date of invoice creation' },
    { name: 'id', label: 'Invoice Reference / ID', required: false, desc: 'Unique invoice identifier' },
    { name: 'dueDate', label: 'Payment Due Date', required: false, desc: 'Payment expiration date' },
    { name: 'status', label: 'Payment Status', required: false, desc: 'Paid, Pending, or Overdue values' },
    { name: 'category', label: 'Service Category / Desc', required: false, desc: 'Invoice classification' }
  ];

  return (
    <div className="dialog-overlay">
      <div className="dialog-box">
        {/* Header */}
        <div className="dialog-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle style={{ color: 'var(--primary)' }} size={24} />
            <div>
              <h2 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', lineHeight: 1.2 }}>Unrecognized Headers Detected</h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Please map your spreadsheet columns to standard SunnyInvoice fields below.
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="dialog-body">
          {errorMsg && (
            <div style={{
              background: 'var(--danger-light)',
              border: '1px solid var(--danger)',
              color: 'var(--danger-text)',
              borderRadius: '8px',
              padding: '0.75rem 1rem',
              fontSize: '0.85rem',
              fontWeight: 500
            }}>
              ⚠️ {errorMsg}
            </div>
          )}

          {/* Configuration Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1.5rem'
          }}>
            {/* Columns Selections */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', color: 'var(--text-primary)' }}>
                Map Fields
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem', maxHeight: '420px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                {fields.map(f => (
                  <div key={f.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {f.label} {f.required && <span style={{ color: 'var(--danger)' }}>*</span>}
                    </label>
                    <select
                      value={columnMap[f.name]}
                      onChange={(e) => handleSelectChange(f.name, e.target.value)}
                      style={{
                        padding: '0.5rem',
                        borderRadius: '8px',
                        border: '1px solid var(--border-light)',
                        background: 'var(--bg-tertiary)',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.85rem',
                        outline: 'none'
                      }}
                    >
                      <option value="">-- Ignore / None --</option>
                      {headers.map(h => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Data Preview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 style={{ fontSize: '0.95rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', color: 'var(--text-primary)' }}>
                Sheet Preview
              </h3>
              <div style={{
                overflow: 'auto',
                border: '1px solid var(--border-light)',
                borderRadius: '8px',
                maxHeight: '420px',
                background: 'var(--bg-primary)'
              }}>
                <table style={{
                  borderCollapse: 'collapse',
                  width: '100%',
                  fontSize: '0.75rem',
                  textAlign: 'left'
                }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-tertiary)' }}>
                      {headers.map((h, i) => (
                        <th key={i} style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-light)', borderRight: '1px solid var(--border-light)', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                          {h || `Col ${i+1}`}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rawRows.slice(0, 5).map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {headers.map((_, colIndex) => (
                          <td key={colIndex} style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-light)', borderRight: '1px solid var(--border-light)', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>
                            {String(row[colIndex] || '')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="dialog-footer">
          <button onClick={onCancel} className="btn" disabled={isSubmitting}>
            Cancel Upload
          </button>
          <button onClick={validateAndSubmit} className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Confirm Mapping'} <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColumnMapper;
