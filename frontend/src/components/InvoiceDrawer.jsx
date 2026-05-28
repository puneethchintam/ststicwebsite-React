import React, { useRef } from 'react';
import { X, Printer, Calendar, FileText, Landmark, ShieldCheck } from 'lucide-react';

const InvoiceDrawer = ({ invoice, isOpen, onClose }) => {
  const printRef = useRef(null);

  if (!invoice) return null;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Generate dynamic line-items split based on total for visual wow factor
  const total = parseFloat(invoice.amount) || 0;
  const item1Val = Math.round(total * 0.85 * 100) / 100;
  const item2Val = Math.round((total - item1Val) * 100) / 100;

  const lineItems = [
    {
      desc: `${invoice.category} - Core Project Deliverables`,
      qty: 1,
      rate: item1Val,
      total: item1Val
    },
    {
      desc: 'Platform Integration Fee & Reporting Dashboards',
      qty: 1,
      rate: item2Val,
      total: item2Val
    }
  ];

  // Browser-native printer triggers
  const handlePrint = () => {
    const printContent = printRef.current.innerHTML;
    const originalContent = document.body.innerHTML;
    
    // Create standalone print styles and trigger window printing
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body { background: #fff; color: #000; font-family: sans-serif; padding: 20px; }
        .no-print { display: none; }
        .print-only { display: block; }
        .invoice-print-container { border: none !important; box-shadow: none !important; }
      }
    `;
    
    document.head.appendChild(style);
    window.print();
    document.head.removeChild(style);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className={`drawer-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      {/* Slide-out Panel */}
      <div className={`drawer-content ${isOpen ? 'open' : ''}`}>
        {/* Drawer Toolbar */}
        <div className="no-print" style={{
          display: 'flex',
          justifycontent: 'space-between',
          alignItems: 'center',
          marginBottom: '2rem',
          borderBottom: '1px solid var(--border-light)',
          paddingBottom: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={18} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)' }}>Invoice Detail Preview</h3>
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={handlePrint} className="btn" style={{ padding: '6px 12px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Printer size={14} /> Print Receipt
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'var(--bg-tertiary)',
                border: 'none',
                borderRadius: '8px',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifycontent: 'center',
                cursor: 'pointer',
                color: 'var(--text-secondary)'
              }}
            >
              <X size={16} style={{ margin: 'auto' }} />
            </button>
          </div>
        </div>

        {/* Printable Area Wrapper */}
        <div ref={printRef} className="invoice-print-container" style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem',
          flex: 1
        }}>
          {/* Header branding */}
          <div style={{
            display: 'flex',
            justifycontent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid var(--border-light)',
            paddingBottom: '1.5rem',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '0.5rem' }}>
                <span style={{
                  fontSize: '1.1rem',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  color: '#fff',
                  fontWeight: 800
                }}>☀️</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>SunnyInvoice Corp</span>
              </div>
              <p style={{ fontSize: '0.775rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                100 Stellar Way, Silicon Valley<br />
                California, USA 94025<br />
                billing@sunnyinvoice.corp
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <span className={`badge badge-${invoice.status.toLowerCase()}`} style={{ marginBottom: '0.5rem', padding: '4px 12px' }}>
                {invoice.status}
              </span>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)' }}>{invoice.id}</h2>
            </div>
          </div>

          {/* Details metadata */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1.5rem',
            fontSize: '0.85rem'
          }}>
            <div>
              <span style={{ color: 'var(--text-tertiary)', textTransform: 'uppercase', fontSize: '0.7rem', fontWeight: 600, display: 'block', marginBottom: '4px' }}>
                Billed To:
              </span>
              <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem', display: 'block', marginBottom: '4px' }}>
                {invoice.customer}
              </strong>
              <span style={{ color: 'var(--text-secondary)', lineHeight: 1.4, display: 'block' }}>
                Client Domain Node<br />
                Operational Department: {invoice.category}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignSelf: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Calendar size={14} style={{ color: 'var(--primary)' }} />
                <span><strong>Issued:</strong> {invoice.date}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                <Clock size={14} style={{ color: 'var(--danger)' }} />
                <span><strong>Due Date:</strong> {invoice.dueDate}</span>
              </div>
            </div>
          </div>

          {/* Grid line-items */}
          <div style={{ flex: 1 }}>
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.825rem',
              textAlign: 'left'
            }}>
              <thead>
                <tr style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '10px 12px', fontWeight: 600 }}>Description</th>
                  <th style={{ padding: '10px 12px', width: '60px', textAlign: 'center', fontWeight: 600 }}>QTY</th>
                  <th style={{ padding: '10px 12px', width: '120px', textAlign: 'right', fontWeight: 600 }}>Rate</th>
                  <th style={{ padding: '10px 12px', width: '120px', textAlign: 'right', fontWeight: 600 }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {lineItems.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '12px', color: 'var(--text-primary)' }}>
                      <div>
                        <strong>{item.desc}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '2px' }}>
                          Contracted service delivery & auditing metrics
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px', textAlign: 'center', color: 'var(--text-primary)' }}>{item.qty}</td>
                    <td style={{ padding: '12px', textAlign: 'right', color: 'var(--text-primary)' }}>{formatCurrency(item.rate)}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)' }}>{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Aggregate computations */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            borderTop: '2px solid var(--border-light)',
            paddingTop: '1rem'
          }}>
            <div style={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal:</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Tax (0%):</span>
                <span>$0.00</span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '1.05rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                borderTop: '1px solid var(--border-light)',
                paddingTop: '0.5rem',
                marginTop: '0.25rem'
              }}>
                <span>Total Due:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>

          {/* Payment Terms and Footer */}
          <div style={{
            background: 'var(--bg-tertiary)',
            borderRadius: '12px',
            padding: '1.25rem',
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            border: '1px dashed var(--border-light)'
          }}>
            <Landmark size={28} style={{ color: 'var(--primary)' }} />
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '2px' }}>Wire Payment Details</strong>
              <span>Bank Name: Stellar Alliance Bank · IBAN: US93 4291 0029 4810 5928</span>
            </div>
            <div style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: 'var(--success)',
              fontWeight: 600
            }}>
              <ShieldCheck size={14} /> Secured
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InvoiceDrawer;
