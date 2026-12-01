import request from '@/utils/request'

// 查询销售订单列表
export function listOrderAudit(query) {
  return request({
    url: '/sale/saleOrder/list',
    method: 'get',
    params: query
  })
}

// 查询销售订单详细
export function getOrderAudit(id) {
  return request({
    url: '/sale/saleOrder/' + id,
    method: 'get'
  })
}

// 新增销售订单
export function addOrderAudit(data) {
  return request({
    url: '/sale/saleOrder',
    method: 'post',
    data: data
  })
}

// 修改销售订单
export function updateOrderAudit(data) {
  return request({
    url: '/sale/saleOrder',
    method: 'put',
    data: data
  })
}

// 删除销售订单
export function delOrderAudit(id) {
  return request({
    url: '/sale/saleOrder/' + id,
    method: 'delete'
  })
}

// 导出销售订单
export function exportOrderAudit(query) {
  return request({
    url: '/sale/saleOrder/export',
    method: 'get',
    params: query
  })
}