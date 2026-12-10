import request from '@/utils/request'

// 查询配送单列表
export function listDeliveryBill(query) {
  return request({
    url: '/transportApply/deliveryBill/list',
    method: 'get',
    params: query
  })
}

// 查询配送单详细
export function getDeliveryBill(id) {
  return request({
    url: '/transportApply/deliveryBill/' + id,
    method: 'get'
  })
}

// 新增配送单
export function addDeliveryBill(data) {
  return request({
    url: '/transportApply/deliveryBill',
    method: 'post',
    data: data
  })
}

// 修改配送单
export function updateDeliveryBill(data) {
  return request({
    url: '/transportApply/deliveryBill',
    method: 'put',
    data: data
  })
}

// 删除配送单
export function delDeliveryBill(id) {
  return request({
    url: '/transportApply/deliveryBill/' + id,
    method: 'delete'
  })
}

// 导出配送单
export function exportDeliveryBill(query) {
  return request({
    url: '/transportApply/deliveryBill/export',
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
