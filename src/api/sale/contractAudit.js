import request from '@/utils/request'

// 查询销售合同列表
export function listContractAudit(query) {
  return request({
    url: '/sale/contract/list',
    method: 'get',
    params: query
  })
}

// 查询销售合同详细
export function getContractAudit(id) {
  return request({
    url: '/sale/contract/' + id,
    method: 'get'
  })
}

// 新增销售合同
export function addContractAudit(data) {
  return request({
    url: '/sale/contract',
    method: 'post',
    data: data
  })
}

// 修改销售合同
export function updateContractAudit(data) {
  return request({
    url: '/sale/contract',
    method: 'put',
    data: data
  })
}

// 删除销售合同
export function delContractAudit(id) {
  return request({
    url: '/sale/contract/' + id,
    method: 'delete'
  })
}

// 导出销售合同
export function exportContractAudit(query) {
  return request({
    url: '/sale/contract/export',
    method: 'get',
    params: query
  })
}