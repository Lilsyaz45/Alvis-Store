import { Admin } from '../models/Admin.js'

export const auditLog = (action, resource) => {
  return (req, res, next) => {
    // We wrap the original res.send/res.json to log after successful completion
    const originalJson = res.json
    res.json = function(data) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          // Determine resource ID from params or response data
          const resourceId = req.params.id || req.params.orderId || (data && (data.id || data.orderId)) || null
          
          Admin.logAction(
            req.admin.adminId,
            action || `${req.method}_${req.path.split('/')[1].toUpperCase()}`,
            resource || req.path.split('/')[1],
            resourceId,
            JSON.stringify({ 
              params: req.params, 
              body: req.method !== 'GET' ? req.body : undefined,
              query: Object.keys(req.query).length ? req.query : undefined
            }),
            req.ip
          )
        } catch (err) {
          console.error('Audit logging failed:', err)
        }
      }
      return originalJson.call(this, data)
    }
    next()
  }
}
