import request from '@/utils/request'

// 查询补货申请列表
export function listReplenishApply(query) {
  return request({
    url: '/wmsApply/replenishApply/list',
    method: 'get',
    params: query
  })
}

// 查询补货申请详细
export function getReplenishApply(id) {
  return request({
    url: '/wmsApply/replenishApply/' + id,
    method: 'get'
  })
}

// 新增补货申请
export function addReplenishApply(data) {
  return request({
    url: '/wmsApply/replenishApply',
    method: 'post',
    data: data
  })
}

// 修改补货申请
export function updateReplenishApply(data) {
  return request({
    url: '/wmsApply/replenishApply',
    method: 'put',
    data: data
  })
}

// 删除补货申请
export function delReplenishApply(id) {
  return request({
    url: '/wmsApply/replenishApply/' + id,
    method: 'delete'
  })
}

// 导出补货申请
export function exportReplenishApply(query) {
  return request({
    url: '/wmsApply/replenishApply/export',
    method: 'get',
    params: query
  })
}

//获取仓库列表（修改对话框-下拉）
export function listWarehouse(){
	return request({
		url: '/material/materialInventory/warehouseList',
		method: 'get'
	})
}

//获取库区（明细表）
export function listWarehouseRegion(){
	return request({
		url: '/material/materialInventory/regionList',
		method: 'get'
	})
}

//获取库位（明细表）
export function listWareLocation(){
	return request({
		url: '/material/materialInventory/locationList',
		method: 'get'
	})
}