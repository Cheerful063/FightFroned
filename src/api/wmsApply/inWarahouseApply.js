import request from '@/utils/request'

// 查询入库申请列表
export function listInWarahouseApply(query) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit/list',
    method: 'get',
    params: query
  })
}

// 查询入库申请详细
export function getInWarahouseApply(id) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit/' + id,
    method: 'get'
  })
}

// 新增入库申请
export function addInWarahouseApply(data) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit',
    method: 'post',
    data: data
  })
}

// 修改入库申请
export function updateInWarahouseApply(data) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit',
    method: 'put',
    data: data
  })
}

// 删除入库申请
export function delInWarahouseApply(id) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit/' + id,
    method: 'delete'
  })
}

// 导出入库申请
export function exportInWarahouseApply(query) {
  return request({
    url: '/wmsApply/inWarehouseApplyAudit/export',
    method: 'get',
    params: query
  })
}