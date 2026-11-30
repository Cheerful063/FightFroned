import request from '@/utils/request'

// 查询采购计划列表
export function listPlanAudit(query) {
  return request({
    url: '/purchase/planAudit/list',
    method: 'get',
    params: query
  })
}

// 查询采购计划详细
export function getPlanAudit(id) {
  return request({
    url: '/purchase/planAudit/' + id,
    method: 'get'
  })
}

// 新增采购计划
export function addPlanAudit(data) {
  return request({
    url: '/purchase/planAudit',
    method: 'post',
    data: data
  })
}

// 修改采购计划
export function updatePlanAudit(data) {
  return request({
    url: '/purchase/planAudit',
    method: 'put',
    data: data
  })
}

// 删除采购计划
export function delPlanAudit(id) {
  return request({
    url: '/purchase/planAudit/' + id,
    method: 'delete'
  })
}

// 导出采购计划
export function exportPlanAudit(query) {
  return request({
    url: '/purchase/planAudit/export',
    method: 'get',
    params: query
  })
}