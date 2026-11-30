import request from '@/utils/request'

// 查询出库申请列表
export function listOutWarehouseApplyAudit(query) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit/list',
    method: 'get',
    params: query
  })
}

// 查询出库申请详细
export function getOutWarehouseApplyAudit(id) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit/' + id,
    method: 'get'
  })
}

// 新增出库申请
export function addOutWarehouseApplyAudit(data) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit',
    method: 'post',
    data: data
  })
}

// 修改出库申请
export function updateOutWarehouseApplyAudit(data) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit',
    method: 'put',
    data: data
  })
}

// 删除出库申请
export function delOutWarehouseApplyAudit(id) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit/' + id,
    method: 'delete'
  })
}

// 导出出库申请
export function exportOutWarehouseApplyAudit(query) {
  return request({
    url: '/wmsApply/outWarehouseApplyAudit/export',
    method: 'get',
    params: query
  })
}