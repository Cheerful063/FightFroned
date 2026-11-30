import request from '@/utils/request'

// 查询产品承运申请列表
export function listCarrierApplyAudit(query) {
  return request({
    url: '/transportApply/carrierApplyAudit/list',
    method: 'get',
    params: query
  })
}

// 查询产品承运申请详细
export function getCarrierApplyAudit(id) {
  return request({
    url: '/transportApply/carrierApplyAudit/' + id,
    method: 'get'
  })
}

// 新增产品承运申请
export function addCarrierApplyAudit(data) {
  return request({
    url: '/transportApply/carrierApplyAudit',
    method: 'post',
    data: data
  })
}

// 修改产品承运申请
export function updateCarrierApplyAudit(data) {
  return request({
    url: '/transportApply/carrierApplyAudit',
    method: 'put',
    data: data
  })
}

// 删除产品承运申请
export function delCarrierApplyAudit(id) {
  return request({
    url: '/transportApply/carrierApplyAudit/' + id,
    method: 'delete'
  })
}

// 导出产品承运申请
export function exportCarrierApplyAudit(query) {
  return request({
    url: '/transportApply/carrierApplyAudit/export',
    method: 'get',
    params: query
  })
}