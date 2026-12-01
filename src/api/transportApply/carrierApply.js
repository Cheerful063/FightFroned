import request from '@/utils/request'

// 查询产品承运申请列表
export function listCarrierApply(query) {
  return request({
    url: '/transportApply/carrierApply/list',
    method: 'get',
    params: query
  })
}

// 查询产品承运申请详细
export function getCarrierApply(id) {
  return request({
    url: '/transportApply/carrierApply/' + id,
    method: 'get'
  })
}

// 新增产品承运申请
export function addCarrierApply(data) {
  return request({
    url: '/transportApply/carrierApply',
    method: 'post',
    data: data
  })
}

// 修改产品承运申请
export function updateCarrierApply(data) {
  return request({
    url: '/transportApply/carrierApply',
    method: 'put',
    data: data
  })
}

// 删除产品承运申请
export function delCarrierApply(id) {
  return request({
    url: '/transportApply/carrierApply/' + id,
    method: 'delete'
  })
}

// 导出产品承运申请
export function exportCarrierApply(query) {
  return request({
    url: '/transportApply/carrierApply/export',
    method: 'get',
    params: query
  })
}