import request from '@/utils/request'

// 查询供应商审核列表
export function listSupplierAudit(query) {
  return request({
    url: '/purchase/supplierAudit/list',
    method: 'get',
    params: query
  })
}

// 查询供应商审核详细
export function getSupplierAudit(id) {
  return request({
    url: '/purchase/supplierAudit/' + id,
    method: 'get'
  })
}

// 新增供应商审核
export function addSupplierAudit(data) {
  return request({
    url: '/purchase/supplierAudit',
    method: 'post',
    data: data
  })
}

// 修改供应商审核
export function updateSupplierAudit(data) {
  return request({
    url: '/purchase/supplierAudit',
    method: 'put',
    data: data
  })
}

// 删除供应商审核
export function delSupplierAudit(id) {
  return request({
    url: '/purchase/supplierAudit/' + id,
    method: 'delete'
  })
}

// 导出供应商审核
export function exportSupplierAudit(query) {
  return request({
    url: '/purchase/supplierAudit/export',
    method: 'get',
    params: query
  })
}