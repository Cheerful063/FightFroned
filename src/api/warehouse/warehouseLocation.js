import request from '@/utils/request'
//获取库位（明细表）
export function listWarehouseLocation(){
	return request({
		url: '/material/materialInventory/locationList',
		method: 'get'
	})
}