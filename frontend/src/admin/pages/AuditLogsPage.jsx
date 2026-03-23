import { useState, useEffect } from 'react'
import { adminApi } from '../utils/api'
import toast from 'react-hot-toast'

const cardStyle = {
  background: '#ffffff',
  borderRadius: '16px',
  border: '1px solid rgba(0,0,0,0.06)',
  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
  overflow: 'hidden',
}

const ACTION_COLORS = {
  'CREATE': '#10b981',
  'UPDATE': '#6366f1',
  'DELETE': '#ef4444',
  'EXPORT': '#6b7280',
  'LOGIN': '#8b5cf6',
}

function getActionColor(action) {
  for (const key in ACTION_COLORS) {
    if (action.includes(key)) return ACTION_COLORS[key]
  }
  return '#374151'
}

export function AuditLogsPage() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchLogs() }, [])

  async function fetchLogs() {
    try {
      setLoading(true)
      const data = await adminApi.audit.list()
      setLogs(data.logs || [])
    } catch (err) {
      toast.error('Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '26px', fontWeight: '800', color: '#111827', margin: 0, letterSpacing: '-0.5px' }}>System Audit Logs</h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '4px 0 0' }}>Track and monitor all administrative actions across the platform</p>
      </div>

      {loading ? (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Time', 'Admin', 'Action', 'Resource', 'Details', 'IP Address'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <tr key={i} style={{ borderBottom: '1px solid #f9fafb' }}>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '80px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '100px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '120px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '100px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '150px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                  <td style={{ padding: '16px' }}><div className="skeleton" style={{ width: '120px', height: '14px', background: '#f3f4f6', borderRadius: '4px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <style>{`
            .skeleton {
              position: relative; overflow: hidden;
            }
            .skeleton::after {
              content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 100%;
              background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
              animation: shimmer 1.5s infinite;
            }
            @keyframes shimmer { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
          `}</style>
        </div>
      ) : (
        <div style={cardStyle}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #f3f4f6', background: '#fafafa' }}>
                {['Time', 'Admin', 'Action', 'Resource', 'Details', 'IP Address'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '14px 16px', color: '#6b7280', fontWeight: '600', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} style={{ borderBottom: '1px solid #f9fafb', transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px', color: '#6b7280', whiteSpace: 'nowrap' }}>
                    <div style={{ fontWeight: '600', color: '#374151' }}>{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    <div style={{ fontSize: '11px' }}>{new Date(log.created_at).toLocaleDateString()}</div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700', color: '#6b7280' }}>
                        {log.username?.slice(0, 1).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: '600', color: '#111827' }}>{log.username}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{
                      padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '700',
                      background: `${getActionColor(log.action)}15`,
                      color: getActionColor(log.action),
                      border: `1px solid ${getActionColor(log.action)}30`,
                    }}>{log.action}</span>
                  </td>
                  <td style={{ padding: '16px', color: '#374151' }}>
                    <div style={{ textTransform: 'capitalize', fontWeight: '500' }}>{log.resource}</div>
                    {log.resource_id && <div style={{ fontSize: '11px', color: '#9ca3af' }}>ID: {log.resource_id}</div>}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ maxWidth: '300px', fontSize: '12px', color: '#6b7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.details ? log.details : '—'}
                    </div>
                  </td>
                  <td style={{ padding: '16px', color: '#9ca3af', fontFamily: 'monospace' }}>{log.ip_address || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && (
            <div style={{ padding: '80px', textAlign: 'center' }}>
              <div style={{ marginBottom: '16px', color: '#e5e7eb' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              </div>
              <div style={{ color: '#9ca3af', fontSize: '14px' }}>No system activity recorded yet.</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
