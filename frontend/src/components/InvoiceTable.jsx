import React from 'react';

const InvoiceTable = ({ rows = [] }) => {
  if (!rows || rows.length === 0) return null;

  // Grab the exact column keys found inside row 1 dynamically
  const tableHeaders = Object.keys(rows[0]);

  return (
    <div style={{ width: '100%', overflowX: 'auto', border: '2px solid #000000', borderRadius: '12px', boxShadow: '4px 4px 0px #000' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', background: '#ffffff', fontSize: '0.95rem' }}>
        
        {/* DYNAMIC SPREADSHEET HEADERS */}
        <thead>
          <tr style={{ background: '#f3f4f6', borderBottom: '2px solid #000000' }}>
            {tableHeaders.map((header, index) => (
              <th key={index} style={{ padding: '1rem', fontWeight: 800, textTransform: 'capitalize', color: '#111111' }}>
                {header}
              </th>
            ))}
          </tr>
        </thead>

        {/* DYNAMIC CELLS CONTENT */}
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              style={{ 
                borderBottom: rowIndex === rows.length - 1 ? 'none' : '1px solid #e5e7eb',
                backgroundColor: rowIndex % 2 === 0 ? '#ffffff' : '#fafafa'
              }}
            >
              {tableHeaders.map((header, colIndex) => (
                <td key={colIndex} style={{ padding: '1rem', color: '#374151', fontWeight: colIndex === 0 ? 700 : 400 }}>
                  {row[header] !== undefined && row[header] !== null ? String(row[header]) : '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  );
};

export default InvoiceTable;