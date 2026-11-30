import request from '@/utils/request'

// 查询采购合同列表
export function listContractAudit(query) {
  return request({
    url: '/purchase/contractAudit/list',
    method: 'get',
    params: query
  })
}

// 查询采购合同详细
export function getContractAudit(id) {
  return request({
    url: '/purchase/contractAudit/' + id,
    method: 'get'
  })
}

// 新增采购合同
export function addContractAudit(data) {
  return request({
    url: '/purchase/contractAudit',
    method: 'post',
    data: data
  })
}

// 修改采购合同
export function updateContractAudit(data) {
  return request({
    url: '/purchase/contractAudit',
    method: 'put',
    data: data
  })
}

// 删除采购合同
export function delContractAudit(id) {
  return request({
    url: '/purchase/contractAudit/' + id,
    method: 'delete'
  })
}

// 导出采购合同
export function exportContractAudit(query) {
  return request({
    url: '/purchase/contractAudit/export',
    method: 'get',
    params: query
  })
}